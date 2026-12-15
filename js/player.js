// player.js — Player character: humanoid model, procedural animations, movement, stats.
class UDPlayer {
  constructor(engine, opts) {
    opts = opts || {};
    this.engine = engine;
    this.team = 'player';

    const glowColor = opts.glow || '#ffcc66';
    this.model = UDAssets.buildHumanoid({
      skin: opts.skin || '#d8a87a',
      armorBase: opts.armorBase || '#38507a',
      armorAccent: opts.armorAccent || '#c8a85a',
      glow: glowColor,
      scale: 1.0
    });
    this.bones = this.model.userData.bones;
    this.glowMat = this.model.userData.glowMat;
    engine.scene.add(this.model);

    this.maxHealth = opts.health || 100;
    this.health = this.maxHealth;
    this.maxEnergy = 100;
    this.energy = 50;
    this.energyRegen = 12;
    this.level = opts.level || 1;
    this.xp = opts.xp || 0;
    this.xpToNext = opts.xpToNext || 100;

    this.speed = 7;
    this.sprintSpeed = 12;
    this.jumpVel = 11;
    this.velocity = new THREE.Vector3();
    this.gravity = 28;
    this.onGround = true;
    this.dodging = false;
    this.dodgeTimer = 0;
    this.dodgeDir = new THREE.Vector3();
    this.invuln = false;
    this.invincibleTimer = 0;

    this.state = 'idle';
    this.facing = 0;
    this.targetFacing = 0;
    this.attackTimer = 0;
    this.castTimer = 0;
    this.castMove = null;
    this.attackMove = null;

    this.input = { f: 0, s: 0, l: 0, r: 0, jump: false, sprint: false, dodge: false, interact: false };
    this._animTime = 0;
    this.hurtTimer = 0;
    this.onFootstep = null;
    this._stepTimer = 0;

    this._bindInput();
    engine.registerUpdater((dt) => this.update(dt));
    engine.addCollider({ object: this.model, radius: 1.2, height: 2, team: 'player', ref: this });
  }

  _bindInput() {
    this._keys = {};
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this._keys[k] = true;
      if (k === ' ') e.preventDefault();
      if (k === 'shift') this.input.sprint = true;
      if (k === 'q' && !this.dodging && this.onGround) this.input.dodge = true;
      if (k === 'e') this.input.interact = true;
      if (['1','2','3','4','5'].includes(k)) {
        if (this.onPowerKey) this.onPowerKey(parseInt(k));
      }
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this._keys[k] = false;
      if (k === 'shift') this.input.sprint = false;
      if (k === 'e') this.input.interact = false;
    });
  }

  pressed(k) { return !!this._keys[k]; }

  setGlowColor(hex) {
    const c = new THREE.Color(hex);
    this.glowMat.color = c;
    this.glowMat.emissive = c;
  }

  startAttack(moveData, onImpact) {
    if (this.state === 'dodge' || this.state === 'defeat') return false;
    this.state = 'attack';
    this.attackTimer = moveData.castTime || 0.45;
    this.attackMove = moveData;
    this._attackImpactDone = false;
    this._onImpact = onImpact;
    return true;
  }

  startCast(moveData, onComplete) {
    if (this.state === 'dodge' || this.state === 'defeat') return false;
    this.state = 'casting';
    this.castTimer = moveData.castTime || 0.6;
    this.castMove = moveData;
    this._onCastComplete = onComplete;
    return true;
  }

  takeDamage(amount) {
    if (this.invuln || this.invincibleTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.hurtTimer = 0.35;
    if (this.health <= 0) {
      this.state = 'defeat';
      this._defeatTimer = 0;
      return true;
    }
    return true;
  }

  heal(amount) { this.health = Math.min(this.maxHealth, this.health + amount); }

  spendEnergy(amount) {
    if (this.energy < amount) return false;
    this.energy -= amount;
    return true;
  }

  addXp(amount) {
    this.xp += amount;
    let leveled = false;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.level += 1;
      this.xpToNext = Math.floor(this.xpToNext * 1.4);
      this.maxHealth += 15;
      this.maxEnergy += 10;
      this.health = this.maxHealth;
      this.energy = this.maxEnergy;
      leveled = true;
    }
    return leveled;
  }

  triggerVictory() { this.state = 'victory'; this._victoryTimer = 0; }

  update(dt) {
    this._animTime += dt;
    this.energy = Math.min(this.maxEnergy, this.energy + this.energyRegen * dt);
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
    if (this.hurtTimer > 0) this.hurtTimer -= dt;

    if (this.state === 'defeat') { this._updateDefeat(dt); this._animate(dt); return; }
    if (this.state === 'victory') { this._updateVictory(dt); this._animate(dt); return; }

    const k = this._keys;
    let ix = 0, iz = 0;
    if (k['w']) iz -= 1;
    if (k['s']) iz += 1;
    if (k['a']) ix -= 1;
    if (k['d']) ix += 1;
    const moving = (ix !== 0 || iz !== 0) && this.state !== 'attack' && this.state !== 'casting';

    const cam = this.engine.camera || (this.engine.udCamera && this.engine.udCamera.camera);
    let dir = new THREE.Vector3();
    if (moving && cam) {
      const fwd = new THREE.Vector3();
      cam.getWorldDirection(fwd);
      fwd.y = 0; fwd.normalize();
      const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0,1,0)).normalize();
      dir.addScaledVector(fwd, -iz).addScaledVector(right, ix);
      if (dir.lengthSq() > 0) {
        dir.normalize();
        this.targetFacing = Math.atan2(dir.x, dir.z);
      }
    }

    if (this.input.dodge && this.onGround && !this.dodging) {
      this.dodging = true;
      this.dodgeTimer = 0.45;
      this.invuln = true;
      this.dodgeDir.copy(dir.lengthSq() > 0 ? dir : new THREE.Vector3(Math.sin(this.facing), 0, Math.cos(this.facing)));
      this.state = 'dodge';
      this.input.dodge = false;
      if (this.onDodge) this.onDodge();
    }
    if (this.dodging) {
      this.dodgeTimer -= dt;
      const dashSpeed = 24;
      this.velocity.x = this.dodgeDir.x * dashSpeed;
      this.velocity.z = this.dodgeDir.z * dashSpeed;
      if (this.dodgeTimer <= 0) {
        this.dodging = false;
        this.invuln = false;
        this.state = 'idle';
        this.velocity.set(0,0,0);
      }
    } else if (this.state === 'attack' || this.state === 'casting') {
      this.velocity.x *= 0.6; this.velocity.z *= 0.6;
      if (this.state === 'attack') {
        this.attackTimer -= dt;
        if (!this._attackImpactDone && this.attackTimer <= (this.attackMove.castTime||0.45)*0.5) {
          this._attackImpactDone = true;
          if (this._onImpact) this._onImpact(this.attackMove);
        }
        if (this.attackTimer <= 0) { this.state = 'idle'; this.attackMove = null; }
      } else {
        this.castTimer -= dt;
        if (this.castTimer <= 0) {
          const cb = this._onCastComplete; this._onCastComplete = null;
          this.state = 'idle'; this.castMove = null;
          if (cb) cb();
        }
      }
    } else if (moving) {
      const sp = this.input.sprint ? this.sprintSpeed : this.speed;
      this.velocity.x = dir.x * sp;
      this.velocity.z = dir.z * sp;
      this.state = this.input.sprint ? 'run' : 'walk';
      this._stepTimer -= dt;
      if (this._stepTimer <= 0 && this.onGround) {
        this._stepTimer = this.input.sprint ? 0.28 : 0.42;
        if (this.onFootstep) this.onFootstep();
      }
    } else {
      this.velocity.x *= 0.78;
      this.velocity.z *= 0.78;
      if (this.state !== 'jump' && this.state !== 'fall') this.state = 'idle';
    }

    if (k[' '] && this.onGround && !this.dodging && this.state !== 'attack' && this.state !== 'casting') {
      this.velocity.y = this.jumpVel;
      this.onGround = false;
      this.state = 'jump';
      if (this.onJump) this.onJump();
    }

    this.velocity.y -= this.gravity * dt;
    this.model.position.x += this.velocity.x * dt;
    this.model.position.z += this.velocity.z * dt;
    this.model.position.y += this.velocity.y * dt;

    if (this.model.position.y <= 0) {
      this.model.position.y = 0;
      this.velocity.y = 0;
      if (!this.onGround) {
        this.onGround = true;
        if (this.state === 'jump' || this.state === 'fall') this.state = 'idle';
      }
    } else {
      this.onGround = false;
      if (this.velocity.y < 0 && this.state !== 'dodge' && this.state !== 'attack') this.state = 'fall';
    }

    const bound = 75;
    this.model.position.x = THREE.MathUtils.clamp(this.model.position.x, -bound, bound);
    this.model.position.z = THREE.MathUtils.clamp(this.model.position.z, -bound, bound);

    let df = this.targetFacing - this.facing;
    while (df > Math.PI) df -= Math.PI*2;
    while (df < -Math.PI) df += Math.PI*2;
    this.facing += df * Math.min(1, dt * 12);
    this.model.rotation.y = this.facing;

    this._animate(dt);
  }

  _animate(dt) {
    const b = this.bones;
    const t = this._animTime;
    const s = this.state;
    if (b.armR) b.armR.rotation.x *= 0.9;
    if (b.armL) b.armL.rotation.x *= 0.9;
    if (b.elbowR) b.elbowR.rotation.x *= 0.9;
    if (b.elbowL) b.elbowL.rotation.x *= 0.9;

    if (s === 'idle') {
      const breathe = Math.sin(t * 2) * 0.04;
      b.chest.position.y = 0.35 + breathe;
      b.armR.rotation.z = 0.12 + Math.sin(t * 2) * 0.03;
      b.armL.rotation.z = -0.12 - Math.sin(t * 2) * 0.03;
      b.head.rotation.y = Math.sin(t * 0.6) * 0.08;
      b.legR.rotation.x = 0; b.legL.rotation.x = 0;
      b.kneeR.rotation.x = 0; b.kneeL.rotation.x = 0;
      b.cape.rotation.x = 0.1 + Math.sin(t * 2) * 0.04;
    } else if (s === 'walk' || s === 'run') {
      const speed = s === 'run' ? 12 : 7;
      const phase = t * speed * 0.5;
      const swing = s === 'run' ? 0.8 : 0.45;
      b.legR.rotation.x = Math.sin(phase) * swing;
      b.legL.rotation.x = -Math.sin(phase) * swing;
      b.kneeR.rotation.x = Math.max(0, -Math.sin(phase)) * 0.6;
      b.kneeL.rotation.x = Math.max(0, Math.sin(phase)) * 0.6;
      b.armR.rotation.x = -Math.sin(phase) * swing * 0.8;
      b.armL.rotation.x = Math.sin(phase) * swing * 0.8;
      b.chest.position.y = 0.35 + Math.abs(Math.sin(phase * 2)) * 0.04;
      b.cape.rotation.x = 0.3 + Math.sin(phase) * 0.1;
    } else if (s === 'jump' || s === 'fall') {
      b.legR.rotation.x = -0.4; b.legL.rotation.x = -0.4;
      b.kneeR.rotation.x = 0.8; b.kneeL.rotation.x = 0.8;
      b.armR.rotation.x = -1.2; b.armL.rotation.x = -1.2;
      b.cape.rotation.x = 0.7;
    } else if (s === 'dodge') {
      const k = 1 - this.dodgeTimer / 0.45;
      b.chest.rotation.x = Math.sin(k * Math.PI) * 0.8;
      b.legR.rotation.x = -0.6 * Math.sin(k * Math.PI);
      b.legL.rotation.x = 0.6 * Math.sin(k * Math.PI);
      b.cape.rotation.x = 0.5 + Math.sin(k * Math.PI) * 0.4;
    } else if (s === 'attack') {
      const total = this.attackMove ? (this.attackMove.castTime || 0.45) : 0.45;
      const k = 1 - this.attackTimer / total;
      b.armR.rotation.x = -Math.sin(k * Math.PI) * 1.6;
      b.elbowR.rotation.x = Math.sin(k * Math.PI) * 0.8;
      b.chest.rotation.y = Math.sin(k * Math.PI) * 0.5;
      b.legR.rotation.x = -0.3; b.legL.rotation.x = 0.2;
      b.cape.rotation.x = 0.4 + Math.sin(k * Math.PI) * 0.3;
    } else if (s === 'casting') {
      const total = this.castMove ? (this.castMove.castTime || 0.6) : 0.6;
      const k = 1 - this.castTimer / total;
      b.armR.rotation.x = -2.2 + Math.sin(k * Math.PI * 4) * 0.1;
      b.armL.rotation.x = -2.2 + Math.sin(k * Math.PI * 4) * 0.1;
      b.chest.position.y = 0.35 + Math.sin(k * Math.PI) * 0.1;
      b.cape.rotation.x = 0.6;
      if (b.core) b.core.scale.setScalar(1 + Math.sin(k * Math.PI * 6) * 0.4);
    } else if (s === 'victory') {
      const k = Math.min(1, this._victoryTimer / 1.2);
      b.armR.rotation.x = -2.4 * k;
      b.armL.rotation.x = -2.4 * k;
      b.chest.position.y = 0.35 + Math.sin(this._victoryTimer * 6) * 0.08;
      b.head.rotation.y = Math.sin(this._victoryTimer * 2) * 0.3;
      b.cape.rotation.x = 0.4;
    } else if (s === 'defeat') {
      const k = Math.min(1, this._defeatTimer / 1.0);
      b.chest.rotation.x = k * 1.2;
      b.hips.position.y = 1.0 - k * 0.6;
      b.head.rotation.x = k * 0.6;
      b.cape.rotation.x = 0.2;
    }

    if (b.core && this.glowMat) {
      this.glowMat.emissiveIntensity = 1.4 + (this.hurtTimer > 0 ? this.hurtTimer * 2 : 0);
    }
    if (s !== 'casting' && b.core) b.core.scale.setScalar(1);
  }

  _updateVictory(dt) { this._victoryTimer = (this._victoryTimer||0) + dt; }
  _updateDefeat(dt) { this._defeatTimer = (this._defeatTimer||0) + dt; }

  dispose() {
    this.engine.unregisterUpdater((dt) => this.update(dt));
    this.engine.removeCollider({ object: this.model });
    this.engine.scene.remove(this.model);
  }
}
