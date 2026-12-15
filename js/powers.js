// powers.js — 7 powers × 5 abilities = 35 abilities, with cooldowns, energy, VFX, damage.
const UDPOWERS = [
  {
    id: 'inferno', name: 'INFERNO', element: 'Fire', color: '#ff6622', glow: 0xff6622,
    ambient: 'fire', sfx: 'fire',
    abilities: [
      { name: 'Flame Burst', key:1, dmg:18, cd:1.2, cost:15, cast:0.3, type:'aoe_self', radius:5, desc:'Release a powerful fire explosion around you.' },
      { name: 'Inferno Dash', key:2, dmg:12, cd:3, cost:20, cast:0.25, type:'dash', dist:12, radius:3, desc:'Dash forward surrounded by flames, burning enemies.' },
      { name: 'Firestorm', key:3, dmg:24, cd:6, cost:35, cast:0.7, type:'storm', radius:8, dur:2, desc:'Summon a massive circular firestorm.' },
      { name: 'Dragon Fang', key:4, dmg:32, cd:5, cost:30, cast:0.5, type:'projectile', speed:35, radius:1.2, projColor:0xff4400, desc:'Launch a dragon-shaped fire projectile.' },
      { name: 'Solar Cataclysm', key:5, dmg:90, cd:18, cost:70, cast:1.2, type:'ultimate_aoe', radius:14, ult:true, desc:'Ultimate: gigantic fiery explosion.' }
    ]
  },
  {
    id: 'thunder', name: 'THUNDER', element: 'Lightning', color: '#66ddff', glow: 0x66ddff,
    ambient: null, sfx: 'thunder',
    abilities: [
      { name: 'Thunder Strike', key:1, dmg:20, cd:1.5, cost:18, cast:0.3, type:'targeted_lightning', radius:3, desc:'Lightning hits the targeted enemy.' },
      { name: 'Volt Dash', key:2, dmg:10, cd:2.5, cost:22, cast:0.2, type:'teleport_dash', dist:15, radius:2, desc:'Teleport a short distance with lightning.' },
      { name: 'Storm Cage', key:3, dmg:14, cd:7, cost:30, cast:0.6, type:'cage', radius:6, dur:3, desc:'Trap enemies inside electrical energy.' },
      { name: 'Thunder Dragon', key:4, dmg:34, cd:5, cost:32, cast:0.5, type:'projectile', speed:38, radius:1.4, projColor:0x99eeff, desc:'Summon a lightning dragon projectile.' },
      { name: 'Divine Thunder', key:5, dmg:85, cd:16, cost:65, cast:1.1, type:'ultimate_lightning', radius:12, ult:true, desc:'Massive lightning covering a large area.' }
    ]
  },
  {
    id: 'frost', name: 'FROST', element: 'Ice', color: '#88ccff', glow: 0x88ccff,
    ambient: 'wind', sfx: 'ice',
    abilities: [
      { name: 'Ice Spear', key:1, dmg:22, cd:1.2, cost:16, cast:0.35, type:'projectile', speed:32, radius:0.8, projColor:0xaaddff, desc:'Launch an ice projectile.' },
      { name: 'Frozen Ground', key:2, dmg:8, cd:4, cost:20, cast:0.4, type:'ground_freeze', radius:6, dur:3, slow:true, desc:'Freeze the area around the player.' },
      { name: 'Blizzard', key:3, dmg:20, cd:6, cost:35, cast:0.7, type:'storm', radius:8, dur:2.5, desc:'Summon a large snowstorm.' },
      { name: 'Crystal Prison', key:4, dmg:12, cd:8, cost:30, cast:0.6, type:'freeze_target', dur:3, desc:'Temporarily immobilize the boss.' },
      { name: 'Absolute Zero', key:5, dmg:80, cd:17, cost:68, cast:1.2, type:'ultimate_aoe', radius:13, ult:true, freeze:true, desc:'Enormous freezing energy blast.' }
    ]
  },
  {
    id: 'void', name: 'VOID', element: 'Dark', color: '#aa44ff', glow: 0xaa44ff,
    ambient: null, sfx: 'void',
    abilities: [
      { name: 'Shadow Orb', key:1, dmg:20, cd:1.3, cost:16, cast:0.3, type:'projectile', speed:28, radius:0.9, projColor:0xaa44ff, desc:'Launch a dark energy projectile.' },
      { name: 'Void Step', key:2, dmg:0, cd:3, cost:20, cast:0.15, type:'teleport_dash', dist:16, radius:0, desc:'Short-range teleport.' },
      { name: 'Gravity Well', key:3, dmg:6, cd:7, cost:32, cast:0.5, type:'gravity_well', radius:7, dur:3, pull:true, desc:'Create a gravitational field.' },
      { name: 'Dark Rift', key:4, dmg:30, cd:6, cost:34, cast:0.6, type:'rift', radius:5, dur:2, desc:'Open a dimensional portal that damages enemies.' },
      { name: 'Black Sun', key:5, dmg:88, cd:18, cost:72, cast:1.3, type:'ultimate_aoe', radius:14, ult:true, desc:'Create a massive dark energy sphere.' }
    ]
  },
  {
    id: 'wind', name: 'WIND', element: 'Air', color: '#aaffee', glow: 0xaaffee,
    ambient: 'wind', sfx: 'wind',
    abilities: [
      { name: 'Wind Slash', key:1, dmg:18, cd:1.1, cost:14, cast:0.3, type:'projectile', speed:40, radius:0.7, projColor:0xaaffee, desc:'Send a cutting wind projectile.' },
      { name: 'Cyclone Dash', key:2, dmg:14, cd:3, cost:20, cast:0.25, type:'dash', dist:13, radius:3, desc:'Move rapidly through enemies.' },
      { name: 'Tornado', key:3, dmg:22, cd:6, cost:35, cast:0.7, type:'tornado', radius:3, dur:3, desc:'Summon a large tornado.' },
      { name: 'Sky Breaker', key:4, dmg:28, cd:5, cost:30, cast:0.5, type:'launch', radius:6, desc:'Launch enemies into the air.' },
      { name: 'Tempest', key:5, dmg:82, cd:16, cost:66, cast:1.1, type:'ultimate_storm', radius:13, ult:true, desc:'Create a gigantic storm.' }
    ]
  },
  {
    id: 'light', name: 'LIGHT', element: 'Holy', color: '#ffeeaa', glow: 0xffeeaa,
    ambient: null, sfx: 'light',
    abilities: [
      { name: 'Light Beam', key:1, dmg:24, cd:1.4, cost:18, cast:0.35, type:'beam', range:40, desc:'Fire a concentrated energy beam.' },
      { name: 'Radiant Dash', key:2, dmg:10, cd:2.5, cost:20, cast:0.2, type:'dash', dist:12, radius:2, desc:'Dash with a bright light trail.' },
      { name: 'Divine Shield', key:3, dmg:0, cd:10, cost:30, cast:0.3, type:'shield', dur:5, desc:'Generate a protective energy shield.' },
      { name: 'Starfall', key:4, dmg:26, cd:6, cost:34, cast:0.6, type:'starfall', radius:8, count:6, desc:'Summon multiple falling energy projectiles.' },
      { name: 'Celestial Judgment', key:5, dmg:90, cd:18, cost:72, cast:1.2, type:'ultimate_aoe', radius:14, ult:true, desc:'Gigantic celestial explosion.' }
    ]
  },
  {
    id: 'cosmic', name: 'COSMIC', element: 'Cosmic', color: '#cc88ff', glow: 0xcc88ff,
    ambient: 'cosmic', sfx: 'cosmic',
    abilities: [
      { name: 'Cosmic Shot', key:1, dmg:24, cd:1.3, cost:18, cast:0.35, type:'projectile', speed:34, radius:1, projColor:0xcc88ff, desc:'Fire a cosmic projectile.' },
      { name: 'Gravity Shift', key:2, dmg:8, cd:4, cost:22, cast:0.4, type:'gravity_well', radius:7, dur:2.5, pull:true, desc:'Manipulate nearby enemy positioning.' },
      { name: 'Meteor Crash', key:3, dmg:30, cd:6, cost:35, cast:0.6, type:'meteor', radius:5, desc:'Summon a meteor.' },
      { name: 'Galaxy Rift', key:4, dmg:28, cd:6, cost:34, cast:0.6, type:'rift', radius:5, dur:2, desc:'Open a cosmic energy portal.' },
      { name: 'Universe Collapse', key:5, dmg:120, cd:20, cost:80, cast:1.5, type:'ultimate_aoe', radius:16, ult:true, desc:'Ultimate: large cinematic area effect.' }
    ]
  }
];

class UDPowerSystem {
  constructor(player, combat, particles, audio, ui, progression) {
    this.player = player;
    this.combat = combat;
    this.particles = particles;
    this.audio = audio;
    this.ui = ui;
    this.progression = progression;
    this.enemies = [];
    this.equipped = progression.getEquippedPower() || 'inferno';
    this.cooldowns = {};
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.casting = false;
    this._applyGlow();
    player.engine.registerUpdater((dt) => this._tick(dt));
  }

  setEnemies(enemies) { this.enemies = enemies; }

  _applyGlow() {
    const p = UDPOWERS.find(p => p.id === this.equipped);
    if (p && this.player.setGlowColor) this.player.setGlowColor(p.color);
  }

  equip(powerId) {
    if (!this.progression.isPowerUnlocked(powerId)) return false;
    this.equipped = powerId;
    this.progression.setEquippedPower(powerId);
    this._applyGlow();
    this.ui.refreshPowerBar();
    return true;
  }

  getEquippedPower() { return UDPOWERS.find(p => p.id === this.equipped); }
  _cdKey(idx) { return this.equipped + '_' + idx; }

  _tick(dt) {
    for (const k in this.cooldowns) {
      if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
    }
    if (this.shieldTimer > 0) {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) {
        this.shieldActive = false;
        if (this.shieldMesh) { this.player.engine.scene.remove(this.shieldMesh); this.shieldMesh = null; }
      }
    }
    this.ui.updateCooldowns(this.cooldowns, this.getEquippedPower());
  }

  getCooldown(idx) { return this.cooldowns[this._cdKey(idx)] || 0; }

  canActivate(idx) {
    const power = this.getEquippedPower();
    const ab = power.abilities[idx];
    if (!ab) return false;
    if (this.getCooldown(idx) > 0) return false;
    if (this.player.energy < ab.cost) return false;
    if (this.player.state === 'defeat') return false;
    return true;
  }

  activate(idx) {
    if (!this.canActivate(idx)) { this.audio.play('uiClick'); return false; }
    const power = this.getEquippedPower();
    const ab = power.abilities[idx];
    this.player.spendEnergy(ab.cost);
    this.cooldowns[this._cdKey(idx)] = ab.cd;
    this.audio.play(power.sfx);
    this.ui.flashAbility(idx);
    const isQuick = ['aoe_self','dash','teleport_dash','ground_freeze','shield','gravity_well'].includes(ab.type);
    const execute = () => this._executeAbility(power, ab);
    if (isQuick) {
      this.player.startAttack(ab, execute);
    } else {
      this.player.startCast(ab, execute);
      if (ab.ult) {
        this.audio.play('ultimate');
        if (this.player.engine.udCamera) {
          this.player.engine.udCamera.playCinematic(1.0, (k, cam, target) => {
            const tp = target.position;
            const a = k * Math.PI * 2;
            cam.position.set(tp.x + Math.cos(a)*12, tp.y + 6 + k*4, tp.z + Math.sin(a)*12);
            cam.lookAt(tp.x, tp.y+1, tp.z);
          });
        }
      }
    }
    return true;
  }

  _executeAbility(power, ab) {
    const engine = this.player.engine;
    const pp = this.player.model.position.clone();
    const fwd = new THREE.Vector3(Math.sin(this.player.facing), 0, Math.cos(this.player.facing));
    const color = power.glow;
    const opts = { impactColor: color, sound: power.sfx };

    switch (ab.type) {
      case 'aoe_self': {
        this.particles.explosion({ position: pp.clone().setY(1), color, maxRadius: ab.radius, lifetime: 0.7 });
        this.particles.shockwave({ position: pp.clone().setY(0.1), color, maxRadius: ab.radius });
        this.combat.aoeDamage(pp, this.enemies, ab.radius, ab.dmg, opts);
        if (engine.udCamera) engine.udCamera.shake(0.2, 0.2);
        break;
      }
      case 'dash': {
        const dest = pp.clone().addScaledVector(fwd, ab.dist);
        for (let i = 0; i < 8; i++) {
          const p = pp.clone().lerp(dest, i/8).setY(1.2);
          setTimeout(() => { this.particles.burst({ position: p, count: 12, color, speed: 5, size: 0.35, lifetime: 0.5, upward: 1 }); }, i * 20);
        }
        this.player.model.position.copy(dest);
        this.player.model.position.y = 0;
        this.combat.aoeDamage(dest, this.enemies, ab.radius, ab.dmg, opts);
        this.audio.play('teleport');
        break;
      }
      case 'teleport_dash': {
        const dest = pp.clone().addScaledVector(fwd, ab.dist);
        this.particles.burst({ position: pp.clone().setY(1.5), count: 20, color, speed: 6, size: 0.3, lifetime: 0.5 });
        this.player.model.position.copy(dest);
        this.player.model.position.y = 0;
        this.particles.burst({ position: dest.clone().setY(1.5), count: 20, color, speed: 6, size: 0.3, lifetime: 0.5 });
        if (ab.dmg > 0) this.combat.aoeDamage(dest, this.enemies, ab.radius || 2, ab.dmg, opts);
        this.audio.play('teleport');
        break;
      }
      case 'projectile': {
        const start = pp.clone().setY(1.4).addScaledVector(fwd, 0.8);
        const proj = this.particles.projectile({ position: start, direction: fwd, color: ab.projColor || color, speed: ab.speed, radius: ab.radius || 0.8, lifetime: 3 });
        const checkInterval = setInterval(() => {
          if (!proj || proj.age >= proj.lifetime) { clearInterval(checkInterval); return; }
          if (proj.mesh.parent === null) { clearInterval(checkInterval); return; }
          const hit = this.combat.projectileHit(proj.mesh.position, this.enemies, ab.radius || 1, ab.dmg, Object.assign({}, opts, { shake: 0.15 }));
          if (hit) {
            this.particles.explosion({ position: proj.mesh.position.clone(), color, maxRadius: 3, lifetime: 0.5 });
            engine.scene.remove(proj.mesh);
            proj.age = proj.lifetime;
            clearInterval(checkInterval);
          }
        }, 30);
        break;
      }
      case 'storm': {
        const center = pp.clone().addScaledVector(fwd, 4).setY(0);
        this.particles.tornado({ position: center, color, height: 8, radius: ab.radius*0.4, lifetime: ab.dur, count: 60 });
        let ticks = 0;
        const stormTick = setInterval(() => {
          ticks++;
          this.particles.burst({ position: center.clone().setY(Math.random()*6), count: 8, color, speed: 4, size: 0.3, lifetime: 0.5 });
          this.particles.lightning({ from: center.clone().setY(8), to: center.clone().setY(0).add(new THREE.Vector3((Math.random()-0.5)*ab.radius,0,(Math.random()-0.5)*ab.radius)), color });
          this.combat.aoeDamage(center, this.enemies, ab.radius, ab.dmg / (ab.dur/0.5), opts);
          if (ticks > ab.dur/0.5) clearInterval(stormTick);
        }, 500);
        break;
      }
      case 'tornado': {
        const center = pp.clone().addScaledVector(fwd, 3).setY(0);
        this.particles.tornado({ position: center, color, height: 9, radius: ab.radius, lifetime: ab.dur, count: 80 });
        let ticks = 0;
        const tk = setInterval(() => {
          ticks++;
          this.combat.aoeDamage(center, this.enemies, ab.radius + 1, ab.dmg / (ab.dur/0.4), opts);
          if (ticks > ab.dur/0.4) clearInterval(tk);
        }, 400);
        if (engine.udCamera) engine.udCamera.shake(0.15, 0.3);
        break;
      }
      case 'targeted_lightning': {
        const target = this._findNearestEnemy(pp, 30) || (this.enemies[0] && this.enemies[0].alive ? this.enemies[0] : null);
        if (target) {
          const tp = target.model.position.clone().setY(target.model.position.y + 4);
          this.particles.lightning({ from: tp.clone().setY(20), to: tp.clone().setY(0.5), color });
          this.particles.explosion({ position: tp.clone().setY(1), color, maxRadius: ab.radius, lifetime: 0.5 });
          this.combat.aoeDamage(target.model.position, this.enemies, ab.radius, ab.dmg, Object.assign({}, opts, {shake:0.2}));
        } else {
          const tp = pp.clone().addScaledVector(fwd, 6).setY(0.5);
          this.particles.lightning({ from: tp.clone().setY(20), to: tp, color });
          this.particles.explosion({ position: tp.clone().setY(1), color, maxRadius: ab.radius, lifetime: 0.5 });
          this.combat.aoeDamage(tp, this.enemies, ab.radius, ab.dmg, opts);
        }
        if (engine.udCamera) engine.udCamera.shake(0.25, 0.25);
        break;
      }
      case 'cage': {
        const center = pp.clone().addScaledVector(fwd, 5).setY(0);
        for (let i = 0; i < 6; i++) {
          const a = (i/6)*Math.PI*2;
          const p = center.clone().add(new THREE.Vector3(Math.cos(a)*ab.radius, 0, Math.sin(a)*ab.radius));
          this.particles.lightning({ from: p.clone().setY(8), to: p.clone().setY(0.5), color });
        }
        this.particles.shockwave({ position: center.clone().setY(0.1), color, maxRadius: ab.radius, lifetime: ab.dur });
        let ticks = 0;
        const tk = setInterval(() => {
          ticks++;
          this.combat.aoeDamage(center, this.enemies, ab.radius, ab.dmg / (ab.dur/0.4), opts);
          if (ticks > ab.dur/0.4) clearInterval(tk);
        }, 400);
        break;
      }
      case 'ground_freeze': {
        const center = pp.clone().setY(0.1);
        this.particles.shockwave({ position: center, color, maxRadius: ab.radius, lifetime: ab.dur });
        this.particles.pillar({ position: center, color, height: 1.5, radius: ab.radius, lifetime: 0.5 });
        let ticks = 0;
        const tk = setInterval(() => {
          ticks++;
          this.particles.burst({ position: center.clone().add(new THREE.Vector3((Math.random()-0.5)*ab.radius, 0.3, (Math.random()-0.5)*ab.radius)), count: 6, color, speed: 3, size: 0.2, lifetime: 0.5 });
          this.combat.aoeDamage(center, this.enemies, ab.radius, ab.dmg / (ab.dur/0.4), opts);
          if (ticks > ab.dur/0.4) clearInterval(tk);
        }, 400);
        if (ab.slow) { for (const e of this.enemies) { if (e.alive && e.slow) e.slow(ab.dur); } }
        break;
      }
      case 'freeze_target': {
        const target = this._findNearestEnemy(pp, 30);
        if (target) {
          this.particles.aura({ target: target.model, color, radius: 2.5, lifetime: ab.dur });
          this.particles.burst({ position: target.model.position.clone().setY(2), count: 30, color, speed: 6, size: 0.3, lifetime: 0.8 });
          this.combat.dealDamage(target, ab.dmg, opts);
          if (target.freeze) target.freeze(ab.dur);
        }
        break;
      }
      case 'gravity_well': {
        const center = pp.clone().addScaledVector(fwd, 5).setY(0);
        const wellMat = UDAssets.energyMaterial(0x000000, color, 0.6);
        const well = new THREE.Mesh(new THREE.SphereGeometry(ab.radius*0.4, 16, 16), wellMat);
        well.position.copy(center).setY(1);
        engine.scene.add(well);
        this.particles.aura({ target: well, color, radius: ab.radius, lifetime: ab.dur });
        let ticks = 0;
        const tk = setInterval(() => {
          ticks++;
          if (ab.pull) {
            for (const e of this.enemies) {
              if (!e.alive) continue;
              const d = new THREE.Vector3().subVectors(center, e.model.position);
              const dist = d.length();
              if (dist < ab.radius && dist > 0.5) { e.model.position.addScaledVector(d.normalize(), Math.min(2, dist*0.1)); }
            }
          }
          this.particles.burst({ position: center.clone().setY(1), count: 10, color, speed: 3, size: 0.2, lifetime: 0.5 });
          this.combat.aoeDamage(center, this.enemies, ab.radius, ab.dmg / (ab.dur/0.4), opts);
          if (ticks > ab.dur/0.4) { clearInterval(tk); engine.scene.remove(well); wellMat.dispose(); well.geometry.dispose(); }
        }, 400);
        break;
      }
      case 'rift': {
        const center = pp.clone().addScaledVector(fwd, 5).setY(1);
        const riftMat = UDAssets.energyMaterial(color, color, 0.7);
        const rift = new THREE.Mesh(new THREE.TorusGeometry(ab.radius, 0.3, 12, 32), riftMat);
        rift.position.copy(center);
        rift.rotation.y = Math.PI/2;
        engine.scene.add(rift);
        let ticks = 0;
        const tk = setInterval(() => {
          ticks++;
          rift.rotation.z += 0.3;
          this.particles.burst({ position: center.clone(), count: 12, color, speed: 6, size: 0.25, lifetime: 0.6 });
          this.particles.lightning({ from: center.clone().add(new THREE.Vector3((Math.random()-0.5)*ab.radius,0,0)), to: center.clone().add(new THREE.Vector3((Math.random()-0.5)*ab.radius,0,0)), color });
          this.combat.aoeDamage(center, this.enemies, ab.radius, ab.dmg / (ab.dur/0.4), opts);
          if (ticks > ab.dur/0.4) { clearInterval(tk); engine.scene.remove(rift); riftMat.dispose(); rift.geometry.dispose(); }
        }, 400);
        break;
      }
      case 'beam': {
        const start = pp.clone().setY(1.4);
        const end = start.clone().addScaledVector(fwd, ab.range);
        this.particles.lightning({ from: start, to: end, color, jitter: 0.4, segments: 12, lifetime: 0.3 });
        this.particles.explosion({ position: end, color, maxRadius: 3, lifetime: 0.5 });
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const ep = e.model.position.clone().setY(1.4);
          const to = new THREE.Vector3().subVectors(ep, start);
          const proj = to.dot(fwd);
          if (proj > 0 && proj < ab.range) {
            const perp = to.clone().addScaledVector(fwd, -proj).length();
            if (perp < 2.5) this.combat.dealDamage(e, ab.dmg, opts);
          }
        }
        break;
      }
      case 'shield': {
        this.shieldActive = true;
        this.shieldTimer = ab.dur;
        if (this.shieldMesh) engine.scene.remove(this.shieldMesh);
        const sMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
        this.shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(2, 24, 24), sMat);
        engine.scene.add(this.shieldMesh);
        this.player.invincibleTimer = ab.dur;
        break;
      }
      case 'starfall': {
        for (let i = 0; i < ab.count; i++) {
          setTimeout(() => {
            const target = pp.clone().add(new THREE.Vector3((Math.random()-0.5)*ab.radius*2, 0, (Math.random()-0.5)*ab.radius*2));
            this.particles.meteor({ target: target, color, radius: 0.7, lifetime: 1.5, height: 30,
              onImpact: () => {
                this.particles.explosion({ position: target.clone().setY(1), color, maxRadius: 3, lifetime: 0.6 });
                this.combat.aoeDamage(target, this.enemies, 3, ab.dmg, opts);
              }
            });
          }, i * 200);
        }
        break;
      }
      case 'launch': {
        const center = pp.clone().addScaledVector(fwd, 4).setY(0);
        this.particles.pillar({ position: center, color, height: 12, radius: ab.radius*0.6, lifetime: 0.8 });
        this.particles.shockwave({ position: center.clone().setY(0.1), color, maxRadius: ab.radius });
        for (const e of this.enemies) {
          if (!e.alive) continue;
          const d = center.distanceTo(e.model.position);
          if (d <= ab.radius) { this.combat.dealDamage(e, ab.dmg, opts); if (e.launch) e.launch(); }
        }
        if (engine.udCamera) engine.udCamera.shake(0.3, 0.3);
        break;
      }
      case 'meteor': {
        const target = pp.clone().addScaledVector(fwd, 8);
        this.particles.meteor({ target, color, radius: 1.5, lifetime: 1.6, height: 45,
          onImpact: () => {
            this.particles.explosion({ position: target.clone().setY(1), color, maxRadius: ab.radius, lifetime: 0.9 });
            this.particles.shockwave({ position: target.clone().setY(0.1), color, maxRadius: ab.radius+3 });
            this.combat.aoeDamage(target, this.enemies, ab.radius, ab.dmg, Object.assign({}, opts, {shake:0.4, shakeDur:0.4}));
            if (engine.udCamera) engine.udCamera.shake(0.5, 0.5);
          }
        });
        break;
      }
      case 'ultimate_aoe': {
        const center = pp.clone().addScaledVector(fwd, 3).setY(0);
        this.particles.aura({ target: this.player.model, color, radius: 3, lifetime: 0.5 });
        this.particles.pillar({ position: center, color, height: 20, radius: ab.radius*0.5, lifetime: 1 });
        setTimeout(() => {
          this.particles.explosion({ position: center.clone().setY(2), color, maxRadius: ab.radius, lifetime: 1.2 });
          this.particles.shockwave({ position: center.clone().setY(0.1), color, maxRadius: ab.radius+4, lifetime: 1 });
          this.particles.shockwave({ position: center.clone().setY(0.1), color, maxRadius: ab.radius+2, lifetime: 0.8 });
          this.particles.burst({ position: center.clone().setY(3), count: 80, color, speed: 25, size: 0.5, lifetime: 1.2, upward: 6 });
          this.combat.aoeDamage(center, this.enemies, ab.radius, ab.dmg, Object.assign({}, opts, {shake:0.8, shakeDur:0.6, shockwave:true}));
          if (ab.freeze) for (const e of this.enemies) { if (e.alive && e.freeze) e.freeze(2); }
          if (engine.udCamera) engine.udCamera.shake(0.8, 0.6);
        }, 400);
        break;
      }
      case 'ultimate_lightning': {
        const center = pp.clone().addScaledVector(fwd, 4).setY(0);
        for (let i = 0; i < 12; i++) {
          setTimeout(() => {
            const p = center.clone().add(new THREE.Vector3((Math.random()-0.5)*ab.radius*2, 0, (Math.random()-0.5)*ab.radius*2));
            this.particles.lightning({ from: p.clone().setY(25), to: p.clone().setY(0.5), color, jitter: 2 });
            this.particles.explosion({ position: p.clone().setY(1), color, maxRadius: 3, lifetime: 0.5 });
          }, i * 80);
        }
        setTimeout(() => {
          this.particles.explosion({ position: center.clone().setY(2), color, maxRadius: ab.radius, lifetime: 1 });
          this.particles.shockwave({ position: center.clone().setY(0.1), color, maxRadius: ab.radius+3 });
          this.combat.aoeDamage(center, this.enemies, ab.radius, ab.dmg, Object.assign({}, opts, {shake:0.6, shakeDur:0.5, shockwave:true}));
          if (engine.udCamera) engine.udCamera.shake(0.6, 0.5);
        }, 1000);
        break;
      }
      case 'ultimate_storm': {
        const center = pp.clone().addScaledVector(fwd, 4).setY(0);
        this.particles.tornado({ position: center, color, height: 14, radius: ab.radius*0.5, lifetime: 3, count: 120 });
        for (let i = 0; i < 10; i++) {
          setTimeout(() => {
            this.particles.lightning({ from: center.clone().add(new THREE.Vector3((Math.random()-0.5)*ab.radius,0,(Math.random()-0.5)*ab.radius)).setY(20), to: center.clone().setY(0.5), color });
            this.combat.aoeDamage(center, this.enemies, ab.radius, ab.dmg/10, opts);
          }, i * 150);
        }
        if (engine.udCamera) engine.udCamera.shake(0.5, 0.5);
        break;
      }
      default: {
        this.combat.aoeDamage(pp, this.enemies, 5, ab.dmg, opts);
      }
    }
  }

  _findNearestEnemy(from, maxDist) {
    let best = null, bd = maxDist;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = from.distanceTo(e.model.position);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  updateShield(dt) {
    if (this.shieldActive && this.shieldMesh) {
      this.shieldMesh.position.copy(this.player.model.position).setY(1.4);
      this.shieldMesh.rotation.y += dt * 1.5;
    }
  }
}
