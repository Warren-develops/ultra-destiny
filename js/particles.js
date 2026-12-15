// particles.js — Particle system pool: fire, lightning, ice, void, wind, light, cosmic, explosions, shockwaves.
class UDParticles {
  constructor(engine) {
    this.engine = engine;
    this.active = [];
    engine.registerUpdater((dt, t) => this.update(dt, t));
  }

  burst(opts) {
    const o = Object.assign({
      position: new THREE.Vector3(), count: 30, color: 0xff8800, size: 0.3, speed: 8,
      spread: Math.PI * 2, lifetime: 0.8, gravity: 0, shrink: true, fade: true, upward: 0, emissive: true, shape: 'sphere'
    }, opts);
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(o.count * 3);
    const velocities = [];
    for (let i = 0; i < o.count; i++) {
      positions[i*3] = o.position.x; positions[i*3+1] = o.position.y; positions[i*3+2] = o.position.z;
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.acos(Math.random() * 2 - 1);
      const sp = o.speed * (0.4 + Math.random() * 0.8);
      velocities.push(new THREE.Vector3(Math.sin(theta) * Math.cos(phi) * sp, Math.cos(theta) * sp + o.upward, Math.sin(theta) * Math.sin(phi) * sp));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: o.color, size: o.size, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.engine.scene.add(pts);
    const entry = { pts, mat, geo, velocities, age: 0, lifetime: o.lifetime, gravity: o.gravity, shrink: o.shrink, fade: o.fade, startSize: o.size };
    this.active.push(entry);
    return entry;
  }

  projectile(opts) {
    const o = Object.assign({ position: new THREE.Vector3(), direction: new THREE.Vector3(0,0,-1), color: 0xff8800, radius: 0.3, speed: 30, lifetime: 3, trail: true, glow: true }, opts);
    const mat = UDAssets.energyMaterial(o.color, o.color, 0.95);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(o.radius, 12, 12), mat);
    mesh.position.copy(o.position);
    this.engine.scene.add(mesh);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(o.radius * 2, 12, 12), new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
    mesh.add(halo);
    const entry = { type: 'projectile', mesh, mat, halo, velocity: o.direction.clone().multiplyScalar(o.speed), age: 0, lifetime: o.lifetime, trailTimer: 0, trailColor: o.color, trail: o.trail, radius: o.radius };
    this.active.push(entry);
    return entry;
  }

  shockwave(opts) {
    const o = Object.assign({ position: new THREE.Vector3(), color: 0xffffff, maxRadius: 8, lifetime: 0.6, thickness: 0.4 }, opts);
    const mat = new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.7, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, o.thickness, 8, 32), mat);
    ring.position.copy(o.position); ring.rotation.x = -Math.PI / 2;
    this.engine.scene.add(ring);
    this.active.push({ type: 'shockwave', mesh: ring, mat, age: 0, lifetime: o.lifetime, maxRadius: o.maxRadius, startScale: 1 });
  }

  pillar(opts) {
    const o = Object.assign({ position: new THREE.Vector3(), color: 0xff8800, height: 12, radius: 1.5, lifetime: 1.2 }, opts);
    const mat = UDAssets.energyMaterial(o.color, o.color, 0.6);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(o.radius, o.radius * 0.5, o.height, 16, 1, true), mat);
    cyl.position.set(o.position.x, o.position.y + o.height / 2, o.position.z);
    this.engine.scene.add(cyl);
    this.active.push({ type: 'pillar', mesh: cyl, mat, age: 0, lifetime: o.lifetime, baseOpacity: 0.6 });
  }

  explosion(opts) {
    const o = Object.assign({ position: new THREE.Vector3(), color: 0xff6600, maxRadius: 5, lifetime: 0.7 }, opts);
    const mat = new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const sph = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 20), mat);
    sph.position.copy(o.position);
    this.engine.scene.add(sph);
    this.active.push({ type: 'explosion', mesh: sph, mat, age: 0, lifetime: o.lifetime, maxRadius: o.maxRadius });
    this.burst({ position: o.position, count: 25, color: o.color, speed: 14, size: 0.4, lifetime: 0.6 });
  }

  lightning(opts) {
    const o = Object.assign({ from: new THREE.Vector3(), to: new THREE.Vector3(0,5,0), color: 0x99eeff, lifetime: 0.25, segments: 8, jitter: 1.2 }, opts);
    const pts = [];
    for (let i = 0; i <= o.segments; i++) {
      const k = i / o.segments;
      const p = new THREE.Vector3().lerpVectors(o.from, o.to, k);
      p.x += (Math.random() - 0.5) * o.jitter; p.y += (Math.random() - 0.5) * o.jitter; p.z += (Math.random() - 0.5) * o.jitter;
      pts.push(p);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: o.color, transparent: true, opacity: 1, linewidth: 3, blending: THREE.AdditiveBlending });
    const line = new THREE.Line(geo, mat);
    this.engine.scene.add(line);
    this.active.push({ type: 'lightning', mesh: line, mat, geo, age: 0, lifetime: o.lifetime });
    this.burst({ position: o.to, count: 15, color: o.color, speed: 8, size: 0.3, lifetime: 0.4, upward: 2 });
  }

  aura(opts) {
    const o = Object.assign({ target: null, color: 0xffeebb, radius: 2.2, lifetime: 2 }, opts);
    const mat = new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.5, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(o.radius, 0.12, 8, 32), mat);
    ring.rotation.x = -Math.PI / 2;
    this.engine.scene.add(ring);
    this.active.push({ type: 'aura', mesh: ring, mat, target: o.target, age: 0, lifetime: o.lifetime });
  }

  tornado(opts) {
    const o = Object.assign({ position: new THREE.Vector3(), color: 0xccffee, height: 10, radius: 2.5, lifetime: 3, count: 80 }, opts);
    const group = new THREE.Group();
    group.position.copy(o.position);
    const mat = new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
    const parts = [];
    for (let i = 0; i < o.count; i++) {
      const y = Math.random() * o.height;
      const r = o.radius * (0.3 + (y/o.height) * 0.7);
      const a = Math.random() * Math.PI * 2;
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), mat);
      m.position.set(Math.cos(a)*r, y, Math.sin(a)*r);
      group.add(m);
      parts.push({ r, a, y, speed: 4 + Math.random()*3 });
    }
    this.engine.scene.add(group);
    this.active.push({ type: 'tornado', mesh: group, mat, parts, age: 0, lifetime: o.lifetime, baseY: o.position.y });
  }

  meteor(opts) {
    const o = Object.assign({ target: new THREE.Vector3(), color: 0xff6622, radius: 0.8, lifetime: 1.6, height: 40 }, opts);
    const start = o.target.clone(); start.y += o.height; start.x += (Math.random()-0.5)*20; start.z += (Math.random()-0.5)*20;
    const mat = UDAssets.energyMaterial(o.color);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(o.radius, 12, 12), mat);
    mesh.position.copy(start);
    this.engine.scene.add(mesh);
    const dir = new THREE.Vector3().subVectors(o.target, start).normalize();
    this.active.push({ type: 'meteor', mesh, mat, dir, target: o.target.clone(), speed: 60, age: 0, lifetime: o.lifetime, color: o.color, exploded: false });
  }

  update(dt, t) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const e = this.active[i];
      e.age += dt;
      const k = e.age / e.lifetime;
      if (k >= 1) { this._dispose(e); this.active.splice(i, 1); continue; }
      if (e.type === 'projectile') {
        e.mesh.position.addScaledVector(e.velocity, dt);
        e.trailTimer += dt;
        if (e.trail && e.trailTimer > 0.02) { e.trailTimer = 0; this.burst({ position: e.mesh.position.clone(), count: 2, color: e.trailColor, speed: 1, size: e.radius * 0.6, lifetime: 0.3 }); }
      } else if (e.type === 'shockwave') {
        const r = THREE.MathUtils.lerp(0.3, e.maxRadius, k);
        e.mesh.scale.setScalar(r / 0.3);
        e.mat.opacity = 0.7 * (1 - k);
      } else if (e.type === 'explosion') {
        const r = THREE.MathUtils.lerp(0.5, e.maxRadius, k);
        e.mesh.scale.setScalar(r);
        e.mat.opacity = 0.85 * (1 - k);
      } else if (e.type === 'pillar') {
        e.mat.opacity = e.baseOpacity * (1 - k * k);
        e.mesh.scale.x = e.mesh.scale.z = 1 + Math.sin(e.age * 20) * 0.05;
      } else if (e.type === 'lightning') {
        e.mat.opacity = 1 - k;
      } else if (e.type === 'aura') {
        if (e.target) e.mesh.position.copy(e.target.position);
        e.mesh.rotation.z += dt * 4;
        e.mat.opacity = 0.5 * (0.5 + Math.sin(e.age * 10) * 0.5) * (1 - k * 0.5);
      } else if (e.type === 'tornado') {
        e.mesh.rotation.y += dt * 3;
        for (const p of e.parts) { p.a += dt * p.speed; p.y += dt * 1.5; if (p.y > 10) p.y = 0; }
        e.mesh.children.forEach((m, idx) => { const p = e.parts[idx]; m.position.set(Math.cos(p.a)*p.r, p.y, Math.sin(p.a)*p.r); });
        e.mat.opacity = 0.6 * (1 - k);
      } else if (e.type === 'meteor') {
        e.mesh.position.addScaledVector(e.dir, e.speed * dt);
        if (Math.random() < 0.6) this.burst({ position: e.mesh.position.clone(), count: 1, color: e.color, speed: 1, size: 0.3, lifetime: 0.4 });
        if (e.mesh.position.y <= e.target.y + 0.5 && !e.exploded) {
          e.exploded = true;
          this.explosion({ position: e.target.clone(), color: e.color, maxRadius: 4, lifetime: 0.7 });
          if (e.onImpact) e.onImpact();
          e.age = e.lifetime;
        }
      } else if (e.velocities) {
        const pos = e.geo.attributes.position;
        for (let j = 0; j < e.velocities.length; j++) {
          e.velocities[j].y -= e.gravity * dt;
          pos.array[j*3] += e.velocities[j].x * dt;
          pos.array[j*3+1] += e.velocities[j].y * dt;
          pos.array[j*3+2] += e.velocities[j].z * dt;
        }
        pos.needsUpdate = true;
        if (e.fade) e.mat.opacity = 1 - k;
        if (e.shrink) e.mat.size = e.startSize * (1 - k * 0.7);
      }
    }
  }

  _dispose(e) {
    if (e.mesh) {
      this.engine.scene.remove(e.mesh);
      if (e.geo) e.geo.dispose();
      if (e.mat) e.mat.dispose();
      if (e.mesh.geometry && e.type !== 'tornado') e.mesh.geometry.dispose();
    }
  }

  clear() { for (const e of this.active) this._dispose(e); this.active = []; }
}
