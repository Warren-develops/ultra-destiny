// game.js — Level controller: ties engine, player, camera, combat, powers, boss, UI for a given level.
class UDGame {
  constructor(level) {
    this.level = level;
    this.progression = new UDProgression();
    this.audio = new UDAudio();
    this.ui = new UDUI(null, this.audio, this.progression);

    this.envConfig = UD_LEVEL_ENVS[level - 1];

    this.engine = null;
    this.player = null;
    this.camera = null;
    this.particles = null;
    this.combat = null;
    this.powers = null;
    this.boss = null;
    this.minions = [];
    this.props = [];
    this.state = 'loading';
    this.lockedTarget = null;
    this.xpGained = 0;
  }

  init() {
    this.ui.showLoadingScreen('Entering ' + this.envConfig.name);
    let progress = 0;
    const progInterval = setInterval(() => {
      progress += 8 + Math.random()*10;
      this.ui.updateLoading(Math.min(95, progress));
    }, 80);

    this.engine = new UDEngine(document.getElementById('game-container') || document.body);
    this.ui.engine = this.engine;
    this.engine.setFog(this.envConfig.fogColor, this.envConfig.fogNear, this.envConfig.fogFar);
    this.engine.setRimColor(this.envConfig.rimColor, this.envConfig.rimIntensity);
    this.engine.setBloom(this.envConfig.bloom || 0.9);

    this._buildSky();

    const ground = UDAssets.buildGround(this.envConfig.groundColor, this.envConfig.fogColor, 200);
    this.engine.scene.add(ground);

    if (this.envConfig.props) {
      this.props = UDAssets.scatterProps(this.engine.scene, this.envConfig.props.kind, this.envConfig.props.count, this.envConfig.props.palette, 60);
    }

    this.particles = new UDParticles(this.engine);

    const startLevel = this.progression.getPlayerLevel();
    this.player = new UDPlayer(this.engine, {
      level: startLevel,
      xp: this.progression.getXp(),
      xpToNext: this.progression.getXpToNext(),
      health: 100 + (startLevel-1)*15,
      glow: UDPOWERS.find(p => p.id === this.progression.getEquippedPower()).color
    });
    this.player.model.position.set(0, 0, 10);

    this.camera = new UDCamera(this.engine, this.player.model);
    this.engine.udCamera = this.camera;

    this.combat = new UDCombat(this.engine, this.particles, this.audio, this.ui);

    this.powers = new UDPowerSystem(this.player, this.combat, this.particles, this.audio, this.ui, this.progression);
    this.powers.setEnemies([]);

    this.boss = new UDBoss(this.engine, this.level, this.particles, this.audio, this.combat, this.player);
    this.powers.enemies = [this.boss];
    this.boss.onIntroStart = () => {
      this.ui.showBossBar(this.boss.config.name, this.boss.maxHealth);
      this.ui.setQuest('Defeat ' + this.boss.config.name);
      this.audio.startMusic('boss');
      this.audio.startAmbient(this.envConfig.ambient);
    };
    this.boss.onTelegraph = (attack) => {
      this.ui.showWarning(this.boss.config.name + ' uses ' + attack.name);
    };
    this.boss.onDefeat = () => { this._onBossDefeated(); };

    this._bindInput();

    this.ui.buildHUD();
    this.ui.setQuest('A colossal presence awaits...');

    this.player.onFootstep = () => this.audio.play('footstep');
    this.player.onJump = () => this.audio.play('jump');
    this.player.onDodge = () => this.audio.play('dodge');
    this.player.onPowerKey = (n) => { this.powers.activate(n - 1); };

    this.engine.registerUpdater((dt) => this.update(dt));
    this.engine.start();

    setTimeout(() => {
      clearInterval(progInterval);
      this.ui.updateLoading(100);
      setTimeout(() => {
        this.ui.hideLoadingScreen();
        this._startIntro();
      }, 300);
    }, 600);
  }

  _buildSky() {
    const skyGeo = new THREE.SphereGeometry(300, 32, 16);
    const stops = this.envConfig.skyStops;
    const skyMat = new THREE.ShaderMaterial({
      uniforms: { topColor: { value: new THREE.Color(stops[0][1]) }, bottomColor: { value: new THREE.Color(stops[stops.length-1][1]) } },
      vertexShader: `varying vec3 vWorldPos; void main(){ vWorldPos = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vWorldPos; uniform vec3 topColor; uniform vec3 bottomColor; void main(){ float h = normalize(vWorldPos).y * 0.5 + 0.5; gl_FragColor = vec4(mix(bottomColor, topColor, h), 1.0); }`,
      side: THREE.BackSide
    });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    this.engine.scene.add(sky);
  }

  _startIntro() {
    this.state = 'intro';
    this.ui.notify(this.envConfig.name, 3);
    setTimeout(() => {
      this.boss.startIntro();
      this.state = 'playing';
    }, 2500);
  }

  _bindInput() {
    const dom = this.engine.renderer.domElement;

    dom.addEventListener('click', () => {
      this.audio.init();
      this.audio.resume();
      if (!this._audioStarted) {
        this._audioStarted = true;
        this.audio.startMusic(this.envConfig.music);
        if (this.envConfig.ambient) this.audio.startAmbient(this.envConfig.ambient);
      }
      if (!this.camera.locked && this.state === 'playing') {
        try { this.camera.requestPointerLock(); } catch(e){}
      }
    });

    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.camera.setPointer(nx, ny);
    });

    dom.addEventListener('mousedown', (e) => {
      if (this.state !== 'playing') return;
      if (e.button === 0) {
        if (this.player.startAttack({ castTime: 0.4 }, (move) => {
          this.combat.meleeSwing(this.player, this.powers.enemies, 14 + this.player.level * 2, 4, Math.PI*0.5);
        })) {
          this.audio.play('melee');
        }
      } else if (e.button === 2) {
        const hit = this.engine.raycastColliders();
        if (hit && hit.team === 'enemy') {
          this.lockedTarget = hit.ref;
          this.ui.notify('Locked on ' + (hit.ref.config ? hit.ref.config.name : 'enemy'), 1.5);
        } else {
          this.lockedTarget = null;
        }
      }
    });
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  update(dt) {
    if (this.state === 'loading') return;
    this.ui.setPlayerStats(this.player);
    if (this.boss.alive) {
      this.ui.setBossHealth(this.boss.health);
      this.ui.setBossPhase(this.boss.phase);
    }
    if (this.boss.alive && this.state === 'playing') {
      const v = this.boss.model.position.clone().setY(this.boss.model.position.y + 5);
      this.ui.showTargetIndicator(v);
    } else {
      this.ui.hideTargetIndicator();
    }
    this.powers.updateShield(dt);
    this.combat.update(dt);
    if (this.player.health <= 0 && this.state === 'playing') {
      this.state = 'defeat';
      setTimeout(() => this._showGameOver(), 2000);
    }
    if (this.state === 'victory' && this.boss.state === 'defeated' && this.boss.defeatTimer > 2.5) {
      this.state = 'victory-shown';
      this._showVictory();
    }
  }

  _onBossDefeated() {
    if (this.state !== 'playing') return;
    this.state = 'victory';
    this.ui.hideTargetIndicator();
    this.ui.hideBossBar();
    this.player.triggerVictory();
    this.progression.recordBossDefeat();
    const xpReward = 80 + this.level * 40;
    this.xpGained = xpReward;
    const leveled = this.progression.addXp(xpReward);
    if (leveled) { this.audio.play('levelup'); this.ui.notify('Level Up! Now Level ' + this.progression.getPlayerLevel(), 3); }
    if (this.level < 7) this.progression.unlockLevel(this.level + 1);
    const unlockOrder = ['inferno','thunder','frost','void','wind','light','cosmic'];
    if (this.level < 7) {
      const nextPower = unlockOrder[this.level];
      if (!this.progression.isPowerUnlocked(nextPower)) {
        this.progression.unlockPower(nextPower);
        this.ui.notify('New Power Unlocked: ' + UDPOWERS.find(p=>p.id===nextPower).name, 4);
      }
    }
  }

  _showVictory() {
    this.ui.showVictoryScreen(this.level, this.xpGained, (action) => {
      if (action === 'next') {
        if (this.level < 7) {
          window.location.href = 'level' + (this.level + 1) + '.html';
        } else {
          window.location.href = 'index.html';
        }
      } else {
        window.location.href = 'index.html';
      }
    });
  }

  _showGameOver() {
    this.ui.showGameOverScreen(() => {
      window.location.reload();
    }, () => {
      window.location.href = 'index.html';
    });
  }

  dispose() {
    if (this.minions) this.minions.forEach(m => m.dispose && m.dispose());
    if (this.boss) this.boss.dispose();
    if (this.player) this.player.dispose();
    if (this.camera) this.camera.dispose();
    if (this.particles) this.particles.clear();
    this.audio.stopMusic();
    this.audio.stopAmbient();
    this.ui.clearHUD();
    if (this.engine) this.engine.dispose();
  }
}

const UD_LEVEL_ENVS = [
  {
    name: 'THE FORGOTTEN KINGDOM',
    groundColor: '#4a5638', fogColor: '#8aa0b8', fogNear: 35, fogFar: 150,
    rimColor: 0xffcc88, rimIntensity: 0.4, bloom: 0.7,
    skyStops: [[0,'#9fc8e8'],[0.5,'#c8b890'],[1,'#3a4030']],
    music: 'kingdom', ambient: 'wind',
    props: { kind: 'pillar', count: 14, palette: { base: '#6a6050', glow: '#ffcc66' } }
  },
  {
    name: 'THE INFERNO REALM',
    groundColor: '#3a1206', fogColor: '#5a1206', fogNear: 25, fogFar: 110,
    rimColor: 0xff4400, rimIntensity: 0.9, bloom: 1.1,
    skyStops: [[0,'#220600'],[0.5,'#882200'],[1,'#ff5500']],
    music: 'inferno', ambient: 'fire',
    props: { kind: 'rock', count: 18, palette: { base: '#1a0a04', glow: '#ff6600' } }
  },
  {
    name: 'THE FROZEN ABYSS',
    groundColor: '#b8d8e8', fogColor: '#d0e8f0', fogNear: 30, fogFar: 130,
    rimColor: 0x88ccff, rimIntensity: 0.6, bloom: 0.8,
    skyStops: [[0,'#88aacc'],[0.5,'#cce0ee'],[1,'#dde8f0']],
    music: 'frozen', ambient: 'wind',
    props: { kind: 'crystal', count: 16, palette: { base: '#aaddff', glow: '#66ccff' } }
  },
  {
    name: 'THE SHADOW DIMENSION',
    groundColor: '#1a0a2a', fogColor: '#220a3a', fogNear: 22, fogFar: 100,
    rimColor: 0xaa44ff, rimIntensity: 0.8, bloom: 1.2,
    skyStops: [[0,'#0a0014'],[0.5,'#2a0a44'],[1,'#440088']],
    music: 'shadow', ambient: null,
    props: { kind: 'floating', count: 16, palette: { base: '#220a44', glow: '#aa44ff' } }
  },
  {
    name: 'THE STORM KINGDOM',
    groundColor: '#2a3a4a', fogColor: '#3a4a6a', fogNear: 28, fogFar: 120,
    rimColor: 0x99eeff, rimIntensity: 0.9, bloom: 1.0,
    skyStops: [[0,'#1a2a3a'],[0.5,'#3a5a7a'],[1,'#6688aa']],
    music: 'storm', ambient: 'wind',
    props: { kind: 'totem', count: 14, palette: { base: '#2a3a5a', glow: '#66ddff' } }
  },
  {
    name: 'THE CELESTIAL DOMAIN',
    groundColor: '#e8dcaa', fogColor: '#f0e8c8', fogNear: 30, fogFar: 140,
    rimColor: 0xffeeaa, rimIntensity: 0.7, bloom: 1.0,
    skyStops: [[0,'#ffeecc'],[0.5,'#fff8dd'],[1,'#e8d8a8']],
    music: 'celestial', ambient: null,
    props: { kind: 'pillar', count: 16, palette: { base: '#fff0cc', glow: '#ffeeaa' } }
  },
  {
    name: 'THE END OF DESTINY',
    groundColor: '#0a0a2a', fogColor: '#150a3a', fogNear: 25, fogFar: 130,
    rimColor: 0xcc88ff, rimIntensity: 0.9, bloom: 1.3,
    skyStops: [[0,'#000010'],[0.5,'#1a0a3a'],[1,'#440088']],
    music: 'cosmic', ambient: 'cosmic',
    props: { kind: 'floating', count: 24, palette: { base: '#150a3a', glow: '#cc88ff' } }
  }
];
