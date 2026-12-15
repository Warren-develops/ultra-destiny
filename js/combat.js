// combat.js — Combat: melee strikes, ability impacts, damage numbers, hit reactions.
class UDCombat {
  constructor(engine, particles, audio, ui) {
    this.engine = engine;
    this.particles = particles;
    this.audio = audio;
    this.ui = ui;
    this.damageNumbers = [];
  }

  dealDamage(target, amount, opts) {
    opts = opts || {};
    if (!target || !target.takeDamage) return;
    const crit = opts.crit || false;
    const dmg = crit ? Math.floor(amount * 1.8) : Math.floor(amount);
    const died = target.takeDamage(dmg);
    this.spawnDamageNumber(target, dmg, crit ? '#ffcc44' : '#ffffff', crit);
    if (opts.impactColor) {
      this.particles.burst({ position: this._targetPos(target), count: opts.impactCount || 12, color: opts.impactColor, speed: 8, size: 0.3, lifetime: 0.5 });
    }
    if (opts.shockwave) {
      this.particles.shockwave({ position: this._targetPos(target), color: opts.impactColor || 0xffffff, maxRadius: 5 });
    }
    if (opts.shake) {
      if (this.engine.udCamera) this.engine.udCamera.shake(opts.shake, opts.shakeDur || 0.2);
    }
    if (opts.sound) this.audio.play(opts.sound);
    return died;
  }

  _targetPos(target) {
    if (target.model) return target.model.position.clone().setY(2);
    if (target.position) return target.position.clone().setY(2);
    return new THREE.Vector3();
  }

  spawnDamageNumber(target, amount, color, crit) {
    const pos = this._targetPos(target);
    const v = pos.clone();
    v.project(this.engine.camera);
    const x = (v.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-v.y * 0.5 + 0.5) * window.innerHeight;
    const el = document.createElement('div');
    el.className = 'damage-number' + (crit ? ' crit' : '');
    el.textContent = (crit ? '★' : '') + amount;
    el.style.color = color;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    document.body.appendChild(el);
    this.damageNumbers.push({ el, age: 0, x, y, vy: -60 });
  }

  updateDamageNumbers(dt) {
    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      const d = this.damageNumbers[i];
      d.age += dt;
      d.y += d.vy * dt;
      d.vy += 80 * dt;
      d.el.style.transform = `translate(-50%,-50%) translateY(${d.y - (-60*0)}) scale(${1 + Math.max(0, 0.4 - d.age*2)})`;
      d.el.style.top = (parseFloat(d.el.style.top) + d.vy * dt * 0) + 'px';
      d.el.style.opacity = Math.max(0, 1 - d.age / 1.0);
      if (d.age > 1.0) { d.el.remove(); this.damageNumbers.splice(i, 1); }
    }
  }

  meleeSwing(player, enemies, damage, range = 3.5, arc = Math.PI * 0.5) {
    const pp = player.model.position;
    const fwd = new THREE.Vector3(Math.sin(player.facing), 0, Math.cos(player.facing));
    let hits = 0;
    for (const e of enemies) {
      if (!e.alive) continue;
      const ep = e.model.position;
      const d = pp.distanceTo(ep);
      if (d > range) continue;
      const to = new THREE.Vector3().subVectors(ep, pp).normalize();
      if (fwd.dot(to) > Math.cos(arc)) {
        this.dealDamage(e, damage, { impactColor: 0xffaa66, sound: 'meleeHit', shake: 0.15, shakeDur: 0.15 });
        hits++;
      }
    }
    this.audio.play('melee');
    if (player.model) {
      this.particles.shockwave({ position: pp.clone().setY(1.5), color: 0xffaa66, maxRadius: range, lifetime: 0.3 });
    }
    return hits;
  }

  aoeDamage(point, enemies, radius, damage, opts) {
    for (const e of enemies) {
      if (!e.alive) continue;
      const d = point.distanceTo(e.model.position);
      if (d <= radius) {
        const falloff = 1 - (d / radius) * 0.4;
        this.dealDamage(e, damage * falloff, opts);
      }
    }
  }

  projectileHit(pos, enemies, radius, damage, opts) {
    for (const e of enemies) {
      if (!e.alive) continue;
      const d = pos.distanceTo(e.model.position);
      if (d <= radius + (e.hitRadius || 1.5)) {
        this.dealDamage(e, damage, opts);
        return true;
      }
    }
    return false;
  }

  update(dt) { this.updateDamageNumbers(dt); }
}
