// bosses.js — 7 boss definitions, AI behaviors, phases, attacks.
const UDBOSS_CONFIGS = [
  {
    level: 1, name: 'The Fallen Guardian', maxHealth: 600, scale: 1.0,
    speed: 3.5, attackRange: 4.5, detectRange: 60,
    phaseThresholds: [0.66, 0.33], attacks: [
      { name: 'Sword Slash', dmg: 14, cd: 2, range: 4.5, windup: 0.5, type: 'melee_arc' },
      { name: 'Ground Slam', dmg: 22, cd: 5, range: 6, windup: 0.8, type: 'slam' },
      { name: 'Charge', dmg: 18, cd: 6, range: 20, windup: 0.6, type: 'charge' }
    ],
    phase2Add: [{ name: 'Shockwave', dmg: 26, cd: 4, range: 10, windup: 0.7, type: 'shockwave' }],
    phase3Add: [{ name: 'Rapid Slash', dmg: 16, cd: 1.2, range: 4.5, windup: 0.3, type: 'melee_arc' }]
  },
  {
    level: 2, name: 'Ignaroth, the Flame Titan', maxHealth: 850, scale: 1.1,
    speed: 3, attackRange: 5, detectRange: 60,
    phaseThresholds: [0.66, 0.33], attacks: [
      { name: 'Fire Fist', dmg: 20, cd: 2.2, range: 5, windup: 0.6, type: 'melee_arc', element: 'fire' },
      { name: 'Lava Spit', dmg: 18, cd: 4, range: 25, windup: 0.7, type: 'projectile', element: 'fire' },
      { name: 'Fire Stomp', dmg: 24, cd: 5, range: 8, windup: 0.8, type: 'slam', element: 'fire' }
    ],
    phase2Add: [{ name: 'Flame Wave', dmg: 22, cd: 4.5, range: 15, windup: 0.8, type: 'shockwave', element: 'fire' }],
    phase3Add: [{ name: 'Meteor Call', dmg: 30, cd: 6, range: 20, windup: 1.0, type: 'meteor', element: 'fire' }]
  },
  {
    level: 3, name: 'Cryon, the Eternal Frost', maxHealth: 1000, scale: 1.1,
    speed: 2.6, attackRange: 5, detectRange: 60,
    phaseThresholds: [0.66, 0.33], attacks: [
      { name: 'Ice Smash', dmg: 22, cd: 2.5, range: 5, windup: 0.6, type: 'melee_arc', element: 'ice' },
      { name: 'Ice Shard', dmg: 18, cd: 3.5, range: 25, windup: 0.6, type: 'projectile', element: 'ice' },
      { name: 'Frozen Aura', dmg: 16, cd: 6, range: 8, windup: 0.8, type: 'slam', element: 'ice' }
    ],
    phase2Add: [{ name: 'Blizzard Wave', dmg: 24, cd: 5, range: 12, windup: 0.8, type: 'shockwave', element: 'ice' }],
    phase3Add: [{ name: 'Glacial Prison', dmg: 20, cd: 5, range: 18, windup: 1.0, type: 'aoe_trap', element: 'ice' }]
  },
  {
    level: 4, name: 'Vorthak, the Void Emperor', maxHealth: 1150, scale: 1.1,
    speed: 3.2, attackRange: 5, detectRange: 70,
    phaseThresholds: [0.66, 0.33], attacks: [
      { name: 'Void Claw', dmg: 24, cd: 2.2, range: 5, windup: 0.5, type: 'melee_arc', element: 'void' },
      { name: 'Shadow Bolt', dmg: 20, cd: 3, range: 25, windup: 0.5, type: 'projectile', element: 'void' },
      { name: 'Gravity Pull', dmg: 12, cd: 6, range: 14, windup: 0.8, type: 'pull', element: 'void' }
    ],
    phase2Add: [{ name: 'Dark Rift', dmg: 26, cd: 5, range: 12, windup: 0.8, type: 'shockwave', element: 'void' }],
    phase3Add: [{ name: 'Black Sun', dmg: 32, cd: 7, range: 16, windup: 1.2, type: 'meteor', element: 'void' }]
  },
  {
    level: 5, name: 'Raijin, the Storm Colossus', maxHealth: 1300, scale: 1.15,
    speed: 3.4, attackRange: 5.5, detectRange: 70,
    phaseThresholds: [0.66, 0.33], attacks: [
      { name: 'Hammer Smash', dmg: 26, cd: 2.5, range: 5.5, windup: 0.6, type: 'melee_arc', element: 'thunder' },
      { name: 'Lightning Bolt', dmg: 24, cd: 3, range: 25, windup: 0.4, type: 'lightning', element: 'thunder' },
      { name: 'Thunder Stomp', dmg: 28, cd: 5, range: 9, windup: 0.8, type: 'slam', element: 'thunder' }
    ],
    phase2Add: [{ name: 'Storm Cage', dmg: 22, cd: 5, range: 14, windup: 0.8, type: 'shockwave', element: 'thunder' }],
    phase3Add: [{ name: 'Divine Wrath', dmg: 36, cd: 6, range: 18, windup: 1.0, type: 'meteor', element: 'thunder' }]
  },
  {
    level: 6, name: 'Seraphiel, the Divine Destroyer', maxHealth: 1500, scale: 1.15,
    speed: 3.6, attackRange: 6, detectRange: 70,
    phaseThresholds: [0.66, 0.33], attacks: [
      { name: 'Holy Blade', dmg: 28, cd: 2.2, range: 6, windup: 0.5, type: 'melee_arc', element: 'light' },
      { name: 'Light Beam', dmg: 24, cd: 3, range: 30, windup: 0.6, type: 'beam', element: 'light' },
      { name: 'Wing Gust', dmg: 18, cd: 5, range: 12, windup: 0.7, type: 'shockwave', element: 'light' }
    ],
    phase2Add: [{ name: 'Starfall', dmg: 30, cd: 6, range: 16, windup: 1.0, type: 'meteor', element: 'light' }],
    phase3Add: [{ name: 'Judgment', dmg: 38, cd: 5, range: 8, windup: 0.8, type: 'slam', element: 'light' }]
  },
  {
    level: 7, name: 'ASTRAX, THE DESTINY DEVOURER', maxHealth: 2200, scale: 1.3,
    speed: 4, attackRange: 7, detectRange: 80,
    phaseThresholds: [0.75, 0.5, 0.25], attacks: [
      { name: 'Cosmic Strike', dmg: 32, cd: 2, range: 7, windup: 0.5, type: 'melee_arc', element: 'cosmic' },
      { name: 'Galaxy Bolt', dmg: 28, cd: 2.5, range: 30, windup: 0.5, type: 'projectile', element: 'cosmic' },
      { name: 'Meteor Storm', dmg: 34, cd: 5, range: 18, windup: 1.0, type: 'meteor', element: 'cosmic' },
      { name: 'Black Hole', dmg: 20, cd: 8, range: 16, windup: 1.2, type: 'pull', element: 'cosmic' }
    ],
    phase2Add: [{ name: 'Rift Blast', dmg: 36, cd: 4, range: 14, windup: 0.8, type: 'shockwave', element: 'cosmic' }],
    phase3Add: [{ name: 'Universe Collapse', dmg: 50, cd: 7, range: 20, windup: 1.5, type: 'meteor', element: 'cosmic' }],
    phase4Add: [{ name: 'Final Devour', dmg: 60, cd: 5, range: 10, windup: 1.0, type: 'slam', element: 'cosmic' }]
  }
];

const UD_ELEMENT_COLORS = {
  fire: 0xff5522, ice: 0x88ccff, void: 0xaa44ff, thunder: 0x99eeff, light: 0xffeeaa, cosmic: 0xcc88ff, physical: 0xddaa66
};

class UDBoss {
  constructor(engine, level, particles, audio, combat, player) {
    this.engine = engine;
    this.level = level;
    this.config = UDBOSS_CONFIGS[level - 1];
    this.particles = particles;
    this.audio = audio;
    this.combat = combat;
    this.player = player;
    this.team = 'enemy';

    const builder = UDAssets.bossBuilders[level];
    this.model = builder();
    this.model.scale.setScalar(this.config.scale);
    this.bones = this.model.userData.bones;
    this.glowMat = this.model.userData.glowMat;
    this.model.position.set(0, 0, -30);
    this.model.rotation.y = Math.PI;
    engine.scene.add(this.model);

    this.maxHealth = this.config.maxHealth;
    this.health = this.maxHealth;
    this.alive = true;
    this.phase = 1;
    this.hitRadius = 3;
    this.speed = this.config.speed;
    this.frozen = 0;
    this.slowed = 0;
    this.launched = 0;

    this.state = 'idle';
    this.attackCooldowns = {};
    this.currentAttack = null;
    this.windupTimer = 0;
    this.recoverTimer = 0;
    this.introTimer = 0;
    this.introDone = false;
    this.idleAnimTime = 0;
    this.introStarted = false;

    engine.addCollider({ object: this.model, radius: 4, height: 8, team: 'enemy', ref: this });
    engine.registerUpdater((dt) => this.update(dt));
  }

  takeDamage(amount) {
    if (!this.alive) return false;
    this.health = Math.max(0, this.health - amount);
    if (this.glowMat) this.glowMat.emissiveIntensity = 4;
    if (this.health <= 0) { this.die(); return true; }
    this._checkPhase();
    return false;
  }

  _checkPhase() {
    const ratio = this.health / this.maxHealth;
    const thresholds = this.config.phaseThresholds;
    let newPhase = 1;
    for (let i = 0; i < thresholds.length; i++) {
      if (ratio <= thresholds[i]) newPhase = i + 2;
    }
    if (newPhase > this.phase) { this.phase = newPhase; this._onPhaseChange(); }
  }

  _onPhaseChange() {
    this.audio.play('bossRoar');
    this.particles.shockwave({ position: this.model.position.clone().setY(1), color: 0xff0000, maxRadius: 12, lifetime: 1 });
    this.particles.burst({ position: this.model.position.clone().setY(4), count: 40, color: 0xff4400, speed: 14, size: 0.5, lifetime: 1 });
    if (this.engine.udCamera) this.engine.udCamera.shake(0.6, 0.6);
    this.speed = this.config.speed * (1 + (this.phase - 1) * 0.18);
  }

  freeze(dur) { this.frozen = Math.max(this.frozen, dur); }
  slow(dur) { this.slowed = Math.max(this.slowed, dur); }
  launch() { this.launched = 0.6; }

  _availableAttacks() {
    let list = this.config.attacks.slice();
    if (this.phase >= 2 && this.config.phase2Add) list = list.concat(this.config.phase2Add);
    if (this.phase >= 3 && this.config.phase3Add) list = list.concat(this.config.phase3Add);
    if (this.phase >= 4 && this.config.phase4Add) list = list.concat(this.config.phase4Add);
    return list;
  }

  startIntro() {
    if (this.introStarted) return;
    this.introStarted = true;
    this.state = 'intro';
    this.introTimer = 3;
    this.audio.play('bossRoar');
    if (this.engine.udCamera) {
      this.engine.udCamera.playCinematic(3, (k, cam) => {
        const bp = this.model.position;
        const a = -Math.PI * 0.5 + k * Math.PI;
        const r = 14 - k * 4;
        cam.position.set(bp.x + Math.cos(a) * r, bp.y + 6 + k * 2, bp.z + Math.sin(a) * r);
        cam.lookAt(bp.x, bp.y + 3, bp.z);
      });
    }
    if (this.onIntroStart) this.onIntroStart();
  }

  die() {
    this.alive = false;
    this.state = 'defeated';
    this.defeatTimer = 0;
    this.audio.play('bossDefeat');
    this.particles.explosion({ position: this.model.position.clone().setY(3), color: 0xffaa00, maxRadius: 8, lifetime: 1.5 });
    this.particles.burst({ position: this.model.position.clone().setY(4), count: 60, color: 0xffcc44, speed: 16, size: 0.6, lifetime: 1.5, upward: 6 });
    if (this.engine.udCamera) this.engine.udCamera.shake(0.8, 0.8);
    if (this.onDefeat) this.onDefeat();
  }

  update(dt) {
    this.idleAnimTime += dt;
    if (this.glowMat) { this.glowMat.emissiveIntensity = Math.max(1.4, this.glowMat.emissiveIntensity - dt * 8); }
    this._animate(dt);

    if (this.state === 'defeated') {
      this.defeatTimer += dt;
      const k = Math.min(1, this.defeatTimer / 2);
      this.model.position.y = -k * 2;
      this.model.rotation.y += dt * 0.5;
      return;
    }

    if (this.state === 'intro') {
      this.introTimer -= dt;
      if (this.introTimer <= 0) { this.state = 'chase'; this.introDone = true; if (this.onIntroEnd) this.onIntroEnd(); }
      return;
    }

    if (!this.alive) return;

    if (this.frozen > 0) { this.frozen -= dt; return; }
    let speedMul = 1;
    if (this.slowed > 0) { this.slowed -= dt; speedMul = 0.5; }
    if (this.launched > 0) { this.launched -= dt; return; }

    if (this.state === 'windup') {
      this.windupTimer -= dt;
      this._facePlayer(dt);
      if (this.windupTimer <= 0) {
        this._executeAttack(this.currentAttack);
        this.state = 'recovering';
        this.recoverTimer = this.currentAttack.windup * 0.6 + 0.4;
      }
      return;
    }
    if (this.state === 'recovering') {
      this.recoverTimer -= dt;
      if (this.recoverTimer <= 0) { this.state = 'chase'; this.currentAttack = null; }
      return;
    }

    const pp = this.player.model.position;
    const bp = this.model.position;
    const d = bp.distanceTo(pp);
    this._facePlayer(dt);

    if (d > this.config.attackRange) {
      const dir = new THREE.Vector3().subVectors(pp, bp).setY(0).normalize();
      const sp = this.speed * speedMul;
      this.model.position.addScaledVector(dir, sp * dt);
      this.state = 'chase';
    } else {
      const attacks = this._availableAttacks();
      let chosen = null;
      for (const a of attacks) {
        const cd = this.attackCooldowns[a.name] || 0;
        if (cd <= 0 && d <= a.range + 1) { chosen = a; break; }
      }
      if (chosen) {
        this.currentAttack = chosen;
        this.state = 'windup';
        this.windupTimer = chosen.windup;
        this.attackCooldowns[chosen.name] = chosen.cd;
        if (this.onTelegraph) this.onTelegraph(chosen);
      } else {
        this.state = 'idle';
      }
    }

    for (const k in this.attackCooldowns) {
      if (this.attackCooldowns[k] > 0) this.attackCooldowns[k] -= dt;
    }

    const bound = 75;
    this.model.position.x = THREE.MathUtils.clamp(this.model.position.x, -bound, bound);
    this.model.position.z = THREE.MathUtils.clamp(this.model.position.z, -bound, bound);
  }

  _facePlayer(dt) {
    const pp = this.player.model.position;
    const bp = this.model.position;
    const targetYaw = Math.atan2(pp.x - bp.x, pp.z - bp.z);
    let dy = targetYaw - this.model.rotation.y;
    while (dy > Math.PI) dy -= Math.PI*2;
    while (dy < -Math.PI) dy += Math.PI*2;
    this.model.rotation.y += dy * Math.min(1, dt * 3);
  }

  _animate(dt) {
    const t = this.idleAnimTime;
    const b = this.bones;
    if (!b) return;
    if (b.head) b.head.rotation.y = Math.sin(t * 1.5) * 0.1;
    if (b.armR) b.armR.rotation.x = Math.sin(t * 1.5) * 0.15;
    if (b.armL) b.armL.rotation.x = -Math.sin(t * 1.5) * 0.15;
    if (b.core) b.core.scale.setScalar(1 + Math.sin(t * 3) * 0.1);
    if (b.halo) b.halo.rotation.z += dt * 1.5;
    if (b.orbit) b.orbit.rotation.y += dt * 1.2;
    if (b.ring) b.ring.rotation.z += dt * 2;
    if (b.wingR) b.wingR.rotation.z = Math.sin(t * 2) * 0.2;
    if (b.wingL) b.wingL.rotation.z = -Math.sin(t * 2) * 0.2;
    if (this.state === 'windup') { if (b.armR) b.armR.rotation.x = -1.5; if (b.armL) b.armL.rotation.x = -1.5; }
    if (this.state === 'recovering') { if (b.armR) b.armR.rotation.x = 0.6; if (b.armL) b.armL.rotation.x = 0.6; }
  }

  _executeAttack(attack) {
    const color = UD_ELEMENT_COLORS[attack.element] || 0xff4400;
    const pp = this.player.model.position.clone();
    const bp = this.model.position.clone();
    const audioName = attack.element === 'fire' ? 'fire' : attack.element === 'ice' ? 'ice' : attack.element === 'void' ? 'void' : attack.element === 'thunder' ? 'thunder' : attack.element === 'light' ? 'light' : attack.element === 'cosmic' ? 'cosmic' : 'explosion';
    this.audio.play(audioName);

    switch (attack.type) {
      case 'melee_arc': {
        const d = bp.distanceTo(pp);
        if (d <= attack.range) { this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.3, shakeDur: 0.2, sound: 'hurt' }); }
        this.particles.shockwave({ position: bp.clone().setY(1).add(new THREE.Vector3(Math.sin(this.model.rotation.y),0,Math.cos(this.model.rotation.y)).multiplyScalar(2)), color, maxRadius: attack.range, lifetime: 0.4 });
        break;
      }
      case 'slam': {
        const d = bp.distanceTo(pp);
        this.particles.pillar({ position: bp.clone().setY(0).add(new THREE.Vector3(0,0,0)), color, height: 6, radius: attack.range*0.5, lifetime: 0.6 });
        this.particles.shockwave({ position: bp.clone().setY(0.1), color, maxRadius: attack.range, lifetime: 0.6 });
        if (d <= attack.range) { this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.5, shakeDur: 0.3, sound: 'hurt' }); }
        if (this.engine.udCamera) this.engine.udCamera.shake(0.4, 0.3);
        break;
      }
      case 'shockwave': {
        const dir = new THREE.Vector3().subVectors(pp, bp).setY(0).normalize();
        for (let i = 0; i < 4; i++) {
          setTimeout(() => {
            const p = bp.clone().addScaledVector(dir, i * 3).setY(0.1);
            this.particles.shockwave({ position: p, color, maxRadius: 5, lifetime: 0.5 });
            if (pp.distanceTo(p) < 4) { this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.3, sound: 'hurt' }); }
          }, i * 200);
        }
        break;
      }
      case 'projectile': {
        const start = bp.clone().setY(4).add(new THREE.Vector3(0,0,0));
        const dir = new THREE.Vector3().subVectors(pp, start).setY(0).normalize();
        const proj = this.particles.projectile({ position: start, direction: dir, color, speed: 25, radius: 0.9, lifetime: 4 });
        const check = setInterval(() => {
          if (!proj || proj.age >= proj.lifetime || proj.mesh.parent === null) { clearInterval(check); return; }
          if (proj.mesh.position.distanceTo(this.player.model.position) < 2) {
            this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.3, sound: 'hurt' });
            this.particles.explosion({ position: proj.mesh.position.clone(), color, maxRadius: 3, lifetime: 0.5 });
            this.engine.scene.remove(proj.mesh);
            proj.age = proj.lifetime;
            clearInterval(check);
          }
        }, 30);
        break;
      }
      case 'lightning': {
        this.particles.lightning({ from: pp.clone().setY(20), to: pp.clone().setY(0.5), color });
        this.particles.explosion({ position: pp.clone().setY(1), color, maxRadius: 3, lifetime: 0.5 });
        this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.3, sound: 'hurt' });
        break;
      }
      case 'beam': {
        const start = bp.clone().setY(4);
        const end = pp.clone().setY(1.4);
        this.particles.lightning({ from: start, to: end, color, jitter: 0.5, segments: 12, lifetime: 0.4 });
        this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.3, sound: 'hurt' });
        break;
      }
      case 'charge': {
        const dir = new THREE.Vector3().subVectors(pp, bp).setY(0).normalize();
        const dest = bp.clone().addScaledVector(dir, 15);
        const start = bp.clone();
        let ck = 0;
        const chargeStep = setInterval(() => {
          ck += 0.1;
          if (ck >= 1) { clearInterval(chargeStep); return; }
          this.model.position.lerpVectors(start, dest, ck);
          this.particles.burst({ position: this.model.position.clone().setY(1), count: 8, color, speed: 4, size: 0.3, lifetime: 0.4 });
          if (this.model.position.distanceTo(this.player.model.position) < 3) {
            this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.4, sound: 'hurt' });
            clearInterval(chargeStep);
          }
        }, 30);
        break;
      }
      case 'meteor': {
        for (let i = 0; i < 4; i++) {
          setTimeout(() => {
            const target = pp.clone().add(new THREE.Vector3((Math.random()-0.5)*10, 0, (Math.random()-0.5)*10));
            this.particles.meteor({ target, color, radius: 1.2, lifetime: 1.4, height: 35,
              onImpact: () => {
                this.particles.explosion({ position: target.clone().setY(1), color, maxRadius: 4, lifetime: 0.7 });
                if (pp.distanceTo(target) < 4) this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.4, sound: 'hurt' });
              }
            });
          }, i * 250);
        }
        break;
      }
      case 'pull': {
        const center = bp.clone();
        this.particles.aura({ target: this.model, color, radius: attack.range, lifetime: 1 });
        const dir = new THREE.Vector3().subVectors(center, this.player.model.position).setY(0);
        const dist = dir.length();
        if (dist < attack.range && dist > 1) {
          this.player.model.position.addScaledVector(dir.normalize(), Math.min(8, dist * 0.5));
          this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, sound: 'hurt' });
        }
        break;
      }
      case 'aoe_trap': {
        const center = pp.clone();
        this.particles.shockwave({ position: center.clone().setY(0.1), color, maxRadius: attack.range, lifetime: 2 });
        this.particles.aura({ target: { position: center }, color, radius: attack.range*0.6, lifetime: 2 });
        setTimeout(() => {
          if (pp.distanceTo(this.player.model.position) < attack.range * 0.7) {
            this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, shake: 0.4, sound: 'hurt' });
            this.player.invincibleTimer = 0;
          }
        }, 1500);
        break;
      }
      default: {
        const d = bp.distanceTo(pp);
        if (d <= attack.range) this.combat.dealDamage(this.player, attack.dmg, { impactColor: color, sound: 'hurt' });
      }
    }
  }

  dispose() {
    this.engine.unregisterUpdater((dt) => this.update(dt));
    this.engine.removeCollider({ object: this.model });
    this.engine.scene.remove(this.model);
  }
}
