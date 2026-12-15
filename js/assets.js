// assets.js — Procedural model & texture factory for ULTRA DESTINY
// Builds a detailed humanoid player, boss creatures, and canvas textures.
// All assets are generated at runtime (no external downloads required),
// guaranteeing the game runs offline and reliably across browsers.

const UDAssets = (function () {
  const cache = { textures: {}, geometries: {}, materials: {} };

  // ---------- Capsule geometry helper (cylinder + 2 hemispheres) ----------
  // Replaces THREE.CapsuleGeometry (not available in r128).
  function makeCapsule(radius, length, radialSeg, capSeg) {
    radius = Math.max(0.01, radius || 0.2);
    length = Math.max(0.01, length || 0.3);
    radialSeg = radialSeg || 12;
    capSeg = capSeg || 6;
    const geo = new THREE.CylinderGeometry(radius, radius, length, radialSeg);
    const top = new THREE.SphereGeometry(radius, radialSeg, capSeg, 0, Math.PI*2, 0, Math.PI/2);
    top.translate(0, length/2, 0);
    const bot = new THREE.SphereGeometry(radius, radialSeg, capSeg, 0, Math.PI*2, 0, Math.PI/2);
    bot.rotateX(Math.PI);
    bot.translate(0, -length/2, 0);
    const merged = mergeGeometries([geo, top, bot]);
    return merged;
  }

  function mergeGeometries(geos) {
    let totalVerts = 0, totalIdx = 0;
    const lists = geos.map(g => {
      const pos = g.attributes.position.array;
      let idx = null;
      if (g.index) { idx = g.index.array; }
      else { idx = new Uint32Array(pos.length / 3); for (let i = 0; i < idx.length; i++) idx[i] = i; }
      totalVerts += pos.length / 3;
      totalIdx += idx.length;
      return { pos, idx, norm: g.attributes.normal ? g.attributes.normal.array : null };
    });
    const positions = new Float32Array(totalVerts * 3);
    const indices = new Uint32Array(totalIdx);
    let normals = null;
    if (lists.every(l => l.norm)) normals = new Float32Array(totalVerts * 3);
    let vOff = 0, iOff = 0;
    for (const l of lists) {
      positions.set(l.pos, vOff * 3);
      if (normals && l.norm) normals.set(l.norm, vOff * 3);
      for (let i = 0; i < l.idx.length; i++) indices[iOff + i] = l.idx[i] + vOff;
      vOff += l.pos.length / 3;
      iOff += l.idx.length;
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    if (normals) mg.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    mg.setIndex(new THREE.BufferAttribute(indices, 1));
    mg.computeVertexNormals();
    return mg;
  }

  // ---------- Texture generators (canvas-based) ----------
  function makeCanvas(size = 256) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return c;
  }

  function armorTexture(baseHex, accentHex, scratches = true) {
    const key = 'armor_' + baseHex + '_' + accentHex;
    if (cache.textures[key]) return cache.textures[key];
    const c = makeCanvas(256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 42); ctx.lineTo(256, i * 42 + 12); ctx.stroke();
    }
    ctx.fillStyle = accentHex;
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 2, 0, Math.PI * 2); ctx.fill();
    }
    if (scratches) {
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 30; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 256, Math.random() * 256);
        ctx.lineTo(Math.random() * 256, Math.random() * 256); ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    cache.textures[key] = tex;
    return tex;
  }

  function gradientTexture(stops) {
    const key = 'grad_' + JSON.stringify(stops);
    if (cache.textures[key]) return cache.textures[key];
    const c = makeCanvas(256);
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    stops.forEach(s => g.addColorStop(s[0], s[1]));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    cache.textures[key] = tex;
    return tex;
  }

  function noiseTexture(baseHex, dotHex, density = 2000) {
    const key = 'noise_' + baseHex + '_' + dotHex + '_' + density;
    if (cache.textures[key]) return cache.textures[key];
    const c = makeCanvas(256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = dotHex;
    for (let i = 0; i < density; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      const r = Math.random() * 2.2;
      ctx.globalAlpha = 0.3 + Math.random() * 0.6;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    cache.textures[key] = tex;
    return tex;
  }

  function glowingEyesTexture(color = '#ffeebb') {
    const c = makeCanvas(128);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.arc(36, 64, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(92, 64, 8, 0, Math.PI * 2); ctx.fill();
    return new THREE.CanvasTexture(c);
  }

  // ---------- Material helpers ----------
  function armorMaterial(baseHex, accentHex) {
    const tex = armorTexture(baseHex, accentHex);
    return new THREE.MeshStandardMaterial({ map: tex, metalness: 0.6, roughness: 0.45 });
  }

  function energyMaterial(color, emissive = null, opacity = 1) {
    return new THREE.MeshStandardMaterial({
      color: color, emissive: emissive || color, emissiveIntensity: 1.4,
      metalness: 0.2, roughness: 0.3, transparent: opacity < 1, opacity: opacity
    });
  }

  // ---------- Humanoid player model ----------
  function buildHumanoid(opts) {
    opts = opts || {};
    const skin = opts.skin || '#c98';
    const armorBase = opts.armorBase || '#3a4a6a';
    const armorAccent = opts.armorAccent || '#c8b06a';
    const accentGlow = opts.glow || '#ffcc66';
    const scale = opts.scale || 1;

    const root = new THREE.Group();
    root.name = 'humanoidRoot';
    const bones = {};

    const hips = new THREE.Group();
    hips.position.set(0, 1.0, 0);
    root.add(hips);
    bones.hips = hips;

    const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7, metalness: 0.05 });
    const armorMat = armorMaterial(armorBase, armorAccent);
    const darkMat = new THREE.MeshStandardMaterial({ color: '#222a36', metalness: 0.7, roughness: 0.4 });
    const glowMat = energyMaterial(accentGlow);

    const chest = new THREE.Group();
    chest.position.set(0, 0.35, 0);
    hips.add(chest);
    bones.chest = chest;

    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.6, 0.36), armorMat);
    chestPlate.castShadow = true;
    chest.add(chestPlate);

    const abs = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.32), darkMat);
    abs.position.set(0, -0.4, 0);
    chest.add(abs);

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), glowMat);
    core.position.set(0, -0.05, 0.2);
    chest.add(core);
    bones.core = core;

    function makePauldron(side) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2), armorMat);
      p.castShadow = true;
      p.position.set(side * 0.36, 0.18, 0);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 8), glowMat);
      spike.position.set(side * 0.36, 0.34, 0);
      chest.add(p); chest.add(spike);
      return p;
    }
    makePauldron(1); makePauldron(-1);

    const neck = new THREE.Group();
    neck.position.set(0, 0.36, 0);
    chest.add(neck);
    bones.neck = neck;

    const head = new THREE.Group();
    head.position.set(0, 0.08, 0);
    neck.add(head);
    bones.head = head;

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.34), skinMat);
    skull.castShadow = true;
    head.add(skull);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12, 0, Math.PI * 2, 0, Math.PI / 1.6), armorMat);
    helmet.position.set(0, 0.12, 0);
    head.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.02), glowMat);
    visor.position.set(0, 0.02, 0.18);
    head.add(visor);

    function makeArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.38, 0.16, 0);
      chest.add(shoulder);
      const upperArm = new THREE.Mesh(UDAssets.makeCapsule(0.1, 0.32), armorMat);
      upperArm.position.set(0, -0.22, 0);
      upperArm.castShadow = true;
      shoulder.add(upperArm);
      const elbow = new THREE.Group();
      elbow.position.set(0, -0.42, 0);
      shoulder.add(elbow);
      const foreArm = new THREE.Mesh(UDAssets.makeCapsule(0.09, 0.3), armorMat);
      foreArm.position.set(0, -0.2, 0);
      foreArm.castShadow = true;
      elbow.add(foreArm);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), darkMat);
      gauntlet.position.set(0, -0.4, 0);
      elbow.add(gauntlet);
      const hand = new THREE.Group();
      hand.position.set(0, -0.48, 0);
      elbow.add(hand);
      const fist = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), skinMat);
      hand.add(fist);
      bones[side > 0 ? 'armR' : 'armL'] = shoulder;
      bones[side > 0 ? 'elbowR' : 'elbowL'] = elbow;
      bones[side > 0 ? 'handR' : 'handL'] = hand;
      return shoulder;
    }
    makeArm(1); makeArm(-1);

    function makeLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.18, -0.08, 0);
      hips.add(hip);
      const thigh = new THREE.Mesh(UDAssets.makeCapsule(0.13, 0.36), armorMat);
      thigh.position.set(0, -0.26, 0);
      thigh.castShadow = true;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.set(0, -0.48, 0);
      hip.add(knee);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.18), glowMat);
      guard.position.set(0, 0, 0.08);
      knee.add(guard);
      const shin = new THREE.Mesh(UDAssets.makeCapsule(0.11, 0.34), armorMat);
      shin.position.set(0, -0.24, 0);
      shin.castShadow = true;
      knee.add(shin);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.3), darkMat);
      boot.position.set(0, -0.46, 0.04);
      boot.castShadow = true;
      knee.add(boot);
      bones[side > 0 ? 'legR' : 'legL'] = hip;
      bones[side > 0 ? 'kneeR' : 'kneeL'] = knee;
      return hip;
    }
    makeLeg(1); makeLeg(-1);

    const cape = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.9),
      new THREE.MeshStandardMaterial({ color: armorAccent, side: THREE.DoubleSide, roughness: 0.8 })
    );
    cape.position.set(0, 0.05, -0.2);
    cape.rotation.x = 0.1;
    chest.add(cape);
    bones.cape = cape;

    root.scale.setScalar(scale);
    root.userData.bones = bones;
    root.userData.glowMat = glowMat;
    root.userData.coreMat = glowMat;
    return root;
  }

  // ---------- Boss builders ----------
  function buildFallenGuardian() {
    const root = new THREE.Group();
    const armorMat = armorMaterial('#5a4a3a', '#b08a4a');
    const glowMat = energyMaterial('#ffaa44');
    const darkMat = new THREE.MeshStandardMaterial({ color: '#241c14', metalness: 0.7, roughness: 0.4 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.4), armorMat);
    torso.position.y = 4; torso.castShadow = true; root.add(torso);
    const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), glowMat);
    chestCore.position.set(0, 4.2, 0.7); root.add(chestCore);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), darkMat);
    head.position.y = 5.6; head.castShadow = true; root.add(head);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.6, 6), glowMat);
    crown.position.y = 6.2; root.add(crown);
    function arm(side) {
      const g = new THREE.Group(); g.position.set(side * 1.5, 4.8, 0); root.add(g);
      const u = new THREE.Mesh(UDAssets.makeCapsule(0.4, 1.4), armorMat);
      u.position.y = -0.8; u.castShadow = true; g.add(u);
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.7), darkMat);
      f.position.y = -1.9; g.add(f);
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 0.1), glowMat);
      sword.position.set(0, -3.2, 0.2); g.add(sword);
      g.userData.arm = g;
      return g;
    }
    const armR = arm(1), armL = arm(-1);
    function leg(side) {
      const g = new THREE.Group(); g.position.set(side * 0.7, 2.8, 0); root.add(g);
      const l = new THREE.Mesh(UDAssets.makeCapsule(0.5, 1.6), armorMat);
      l.position.y = -0.9; l.castShadow = true; g.add(l);
    }
    leg(1); leg(-1);
    root.userData.bones = { armR, armL, head, core: chestCore };
    root.userData.glowMat = glowMat;
    root.userData.name = 'The Fallen Guardian';
    return root;
  }

  function buildIgnaroth() {
    const root = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#3a1206', emissive: '#ff3300', emissiveIntensity: 0.5, roughness: 0.6, metalness: 0.3 });
    const glowMat = energyMaterial('#ff5500');
    const cracks = new THREE.MeshStandardMaterial({ color: '#ffcc00', emissive: '#ffaa00', emissiveIntensity: 2, roughness: 0.3 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 2), bodyMat);
    torso.position.y = 5; torso.castShadow = true; root.add(torso);
    for (let i = 0; i < 6; i++) {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2 + Math.random(), 0.05), cracks);
      cr.position.set((Math.random() - 0.5) * 2.4, 4 + Math.random() * 2, 1.0);
      root.add(cr);
    }
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), bodyMat);
    head.position.y = 7; head.castShadow = true; root.add(head);
    function horn(side) {
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.2, 8), cracks);
      h.position.set(side * 0.5, 7.8, 0); h.rotation.z = side * 0.4; root.add(h);
    }
    horn(1); horn(-1);
    const eyes = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), cracks);
    eyes.position.set(0, 7, 0.6); eyes.scale.x = 3; root.add(eyes);
    function arm(side) {
      const g = new THREE.Group(); g.position.set(side * 2, 5.5, 0); root.add(g);
      const u = new THREE.Mesh(UDAssets.makeCapsule(0.55, 1.8), bodyMat);
      u.position.y = -1; u.castShadow = true; g.add(u);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 5), glowMat);
      claw.position.y = -2.2; g.add(claw);
      return g;
    }
    const armR = arm(1), armL = arm(-1);
    function leg(side) {
      const l = new THREE.Mesh(UDAssets.makeCapsule(0.65, 2), bodyMat);
      l.position.set(side * 1, 2.2, 0); l.castShadow = true; root.add(l);
    }
    leg(1); leg(-1);
    root.userData.bones = { armR, armL, head, core: eyes };
    root.userData.glowMat = glowMat;
    root.userData.name = 'Ignaroth, the Flame Titan';
    return root;
  }

  function buildCryon() {
    const root = new THREE.Group();
    const iceMat = new THREE.MeshStandardMaterial({ color: '#9fd8ff', emissive: '#3399ff', emissiveIntensity: 0.4, roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.85 });
    const glowMat = energyMaterial('#66ccff');
    const torso = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 0), iceMat);
    torso.position.y = 5; torso.scale.y = 1.3; torso.castShadow = true; root.add(torso);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 16), glowMat);
    core.position.set(0, 5, 0.8); root.add(core);
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), iceMat);
    head.position.y = 7.2; head.castShadow = true; root.add(head);
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.9, 6), glowMat);
      const a = (i / 6) * Math.PI * 2;
      s.position.set(Math.cos(a) * 0.5, 7.9, Math.sin(a) * 0.5);
      root.add(s);
    }
    function arm(side) {
      const g = new THREE.Group(); g.position.set(side * 2, 5.5, 0); root.add(g);
      const u = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.4, 2.2, 6), iceMat);
      u.position.y = -1; u.castShadow = true; g.add(u);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 5), glowMat);
      claw.position.y = -2.4; g.add(claw);
      return g;
    }
    const armR = arm(1), armL = arm(-1);
    function leg(side) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.5, 2.4, 6), iceMat);
      l.position.set(side * 1, 2.4, 0); l.castShadow = true; root.add(l);
    }
    leg(1); leg(-1);
    root.userData.bones = { armR, armL, head, core };
    root.userData.glowMat = glowMat;
    root.userData.name = 'Cryon, the Eternal Frost';
    return root;
  }

  function buildVorthak() {
    const root = new THREE.Group();
    const voidMat = new THREE.MeshStandardMaterial({ color: '#1a0a2a', emissive: '#9933ff', emissiveIntensity: 0.6, roughness: 0.5, metalness: 0.4 });
    const glowMat = energyMaterial('#bb44ff');
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 1.6), voidMat);
    torso.position.y = 5; torso.castShadow = true; root.add(torso);
    const core = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.18, 12, 24), glowMat);
    core.position.set(0, 5, 0.8); root.add(core);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1, 1.2, 1), voidMat);
    head.position.y = 7; head.castShadow = true; root.add(head);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.4, 8), voidMat);
    hood.position.y = 7.7; root.add(hood);
    const eyes = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), glowMat);
    eyes.position.set(0, 7, 0.5); eyes.scale.x = 3.5; root.add(eyes);
    function arm(side) {
      const g = new THREE.Group(); g.position.set(side * 1.8, 5.5, 0); root.add(g);
      const u = new THREE.Mesh(UDAssets.makeCapsule(0.45, 1.8), voidMat);
      u.position.y = -1; u.castShadow = true; g.add(u);
      const claw = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), glowMat);
      claw.position.y = -2.4; g.add(claw);
      return g;
    }
    const armR = arm(1), armL = arm(-1);
    function leg(side) {
      const l = new THREE.Mesh(UDAssets.makeCapsule(0.55, 2), voidMat);
      l.position.set(side * 0.8, 2.4, 0); l.castShadow = true; root.add(l);
    }
    leg(1); leg(-1);
    for (let i = 0; i < 5; i++) {
      const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.3, 0), glowMat);
      const a = (i / 5) * Math.PI * 2;
      sh.position.set(Math.cos(a) * 2.5, 4 + Math.sin(i) * 0.5, Math.sin(a) * 2.5);
      root.add(sh);
    }
    root.userData.bones = { armR, armL, head, core };
    root.userData.glowMat = glowMat;
    root.userData.name = 'Vorthak, the Void Emperor';
    return root;
  }

  function buildRaijin() {
    const root = new THREE.Group();
    const stormMat = new THREE.MeshStandardMaterial({ color: '#2a3a5a', emissive: '#66ddff', emissiveIntensity: 0.5, roughness: 0.4, metalness: 0.6 });
    const glowMat = energyMaterial('#99eeff');
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 3, 8), stormMat);
    torso.position.y = 5; torso.castShadow = true; root.add(torso);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), glowMat);
    core.position.set(0, 5, 1); root.add(core);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), stormMat);
    head.position.y = 7.2; head.castShadow = true; root.add(head);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.1, 8, 24), glowMat);
    ring.position.y = 7.2; ring.rotation.x = Math.PI / 2; root.add(ring);
    function arm(side) {
      const g = new THREE.Group(); g.position.set(side * 2, 5.5, 0); root.add(g);
      const u = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 2, 6), stormMat);
      u.position.y = -1; u.castShadow = true; g.add(u);
      const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.8), glowMat);
      hammer.position.y = -2.3; g.add(hammer);
      return g;
    }
    const armR = arm(1), armL = arm(-1);
    function leg(side) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 2.4, 6), stormMat);
      l.position.set(side * 0.9, 2.4, 0); l.castShadow = true; root.add(l);
    }
    leg(1); leg(-1);
    root.userData.bones = { armR, armL, head, core, ring };
    root.userData.glowMat = glowMat;
    root.userData.name = 'Raijin, the Storm Colossus';
    return root;
  }

  function buildSeraphiel() {
    const root = new THREE.Group();
    const holyMat = new THREE.MeshStandardMaterial({ color: '#fff4cc', emissive: '#ffdd88', emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.5 });
    const glowMat = energyMaterial('#ffeeaa');
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2, 2.4, 1.3), holyMat);
    torso.position.y = 5; torso.castShadow = true; root.add(torso);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), glowMat);
    core.position.set(0, 5, 0.7); root.add(core);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 16), holyMat);
    head.position.y = 6.9; head.castShadow = true; root.add(head);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.08, 8, 24), glowMat);
    halo.position.y = 7.6; halo.rotation.x = Math.PI / 2; root.add(halo);
    function wing(side) {
      const g = new THREE.Group(); g.position.set(side * 1.2, 5.4, -0.3); root.add(g);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.6),
        new THREE.MeshStandardMaterial({ color: '#fff8dd', emissive: '#ffdd88', emissiveIntensity: 0.4, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
      w.position.set(side * 1.2, 0.2, 0);
      w.rotation.y = side * 0.4;
      g.add(w);
      return g;
    }
    const wingR = wing(1), wingL = wing(-1);
    function arm(side) {
      const g = new THREE.Group(); g.position.set(side * 1.6, 5.5, 0); root.add(g);
      const u = new THREE.Mesh(UDAssets.makeCapsule(0.35, 1.6), holyMat);
      u.position.y = -0.9; u.castShadow = true; g.add(u);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.08), glowMat);
      blade.position.y = -2.4; g.add(blade);
      return g;
    }
    const armR = arm(1), armL = arm(-1);
    function leg(side) {
      const l = new THREE.Mesh(UDAssets.makeCapsule(0.45, 2), holyMat);
      l.position.set(side * 0.7, 2.4, 0); l.castShadow = true; root.add(l);
    }
    leg(1); leg(-1);
    root.userData.bones = { armR, armL, head, core, halo, wingR, wingL };
    root.userData.glowMat = glowMat;
    root.userData.name = 'Seraphiel, the Divine Destroyer';
    return root;
  }

  function buildAstrax() {
    const root = new THREE.Group();
    const cosmicMat = new THREE.MeshStandardMaterial({ color: '#0a0a2a', emissive: '#aa44ff', emissiveIntensity: 0.7, roughness: 0.4, metalness: 0.5 });
    const glowMat = energyMaterial('#cc66ff');
    const starMat = energyMaterial('#ffffff');
    const torso = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), cosmicMat);
    torso.position.y = 6; torso.scale.y = 1.4; torso.castShadow = true; root.add(torso);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 24), glowMat);
    core.position.set(0, 6, 1); root.add(core);
    const orbitGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), starMat);
      const a = (i / 8) * Math.PI * 2;
      s.position.set(Math.cos(a) * 1.5, Math.sin(i) * 0.5, Math.sin(a) * 1.5);
      orbitGroup.add(s);
    }
    core.add(orbitGroup);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), cosmicMat);
    head.position.y = 8.5; head.castShadow = true; root.add(head);
    for (let i = 0; i < 3; i++) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), starMat);
      e.position.set((i - 1) * 0.4, 8.5, 0.8);
      root.add(e);
    }
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.25 + Math.random() * 0.15, 8, 8), glowMat);
      const a = (i / 4) * Math.PI;
      p.position.set(Math.cos(a) * 1, 9.4, Math.sin(a) * 0.6);
      root.add(p);
    }
    function arm(side) {
      const g = new THREE.Group(); g.position.set(side * 2.5, 6.5, 0); root.add(g);
      const u = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.4, 2.4, 8), cosmicMat);
      u.position.y = -1.2; u.castShadow = true; g.add(u);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 16), glowMat);
      orb.position.y = -2.8; g.add(orb);
      return g;
    }
    const armR = arm(1), armL = arm(-1);
    root.userData.bones = { armR, armL, head, core, orbit: orbitGroup };
    root.userData.glowMat = glowMat;
    root.userData.name = 'ASTRAX, THE DESTINY DEVOURER';
    return root;
  }

  const bossBuilders = {
    1: buildFallenGuardian, 2: buildIgnaroth, 3: buildCryon, 4: buildVorthak,
    5: buildRaijin, 6: buildSeraphiel, 7: buildAstrax
  };

  // ---------- Environment builders ----------
  function buildGround(color, fogColor, size = 200) {
    const geo = new THREE.PlaneGeometry(size, size, 64, 64);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setZ(i, Math.sin(pos.getX(i) * 0.1) * 0.4 + Math.cos(pos.getY(i) * 0.13) * 0.4);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.9, metalness: 0.1 });
    const ground = new THREE.Mesh(geo, mat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    return ground;
  }

  function buildProp(kind, palette) {
    const g = new THREE.Group();
    if (kind === 'pillar') {
      const m = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.8, metalness: 0.2 });
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 5, 12), m);
      c.position.y = 2.5; c.castShadow = c.receiveShadow = true; g.add(c);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 1.6), m);
      top.position.y = 5.2; g.add(top);
    } else if (kind === 'rock') {
      const m = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.95 });
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1 + Math.random(), 0), m);
      r.castShadow = r.receiveShadow = true; g.add(r);
    } else if (kind === 'crystal') {
      const m = energyMaterial(palette.glow, palette.glow, 0.85);
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.2, 6), m);
      c.position.y = 1.1; c.castShadow = true; g.add(c);
    } else if (kind === 'spike') {
      const m = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.4, metalness: 0.3 });
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3, 6), m);
      c.position.y = 1.5; c.castShadow = true; g.add(c);
    } else if (kind === 'totem') {
      const m = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.7, metalness: 0.3 });
      const t = new THREE.Mesh(new THREE.BoxGeometry(1, 4, 1), m);
      t.position.y = 2; t.castShadow = true; g.add(t);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), energyMaterial(palette.glow));
      orb.position.y = 4.2; g.add(orb);
    } else if (kind === 'floating') {
      const m = new THREE.MeshStandardMaterial({ color: palette.base, roughness: 0.9 });
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5 + Math.random(), 0), m);
      r.castShadow = true; g.add(r);
      g.userData.float = true;
    }
    return g;
  }

  function scatterProps(scene, kind, count, palette, radius = 60) {
    const items = [];
    for (let i = 0; i < count; i++) {
      const p = buildProp(kind, palette);
      const a = Math.random() * Math.PI * 2;
      const d = 15 + Math.random() * radius;
      p.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      p.rotation.y = Math.random() * Math.PI * 2;
      if (p.userData.float) p.position.y = 3 + Math.random() * 8;
      scene.add(p);
      items.push(p);
    }
    return items;
  }

  return {
    makeCapsule,
    buildHumanoid,
    bossBuilders,
    buildGround,
    buildProp,
    scatterProps,
    armorTexture,
    gradientTexture,
    noiseTexture,
    glowingEyesTexture,
    energyMaterial,
    armorMaterial,
    cache
  };
})();
