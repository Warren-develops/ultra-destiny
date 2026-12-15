// engine.js — Core ULTRA DESTINY engine: scene, renderer, post-processing, loop.
class UDEngine {
  constructor(container) {
    this.container = container || document.body;
    this.scene = new THREE.Scene();
    this.clock = new THREE.Clock();
    this.updaters = [];
    this.colliders = [];
    this.disposables = [];
    this.paused = false;
    this.deltaTime = 0;
    this.elapsed = 0;
    this._raf = null;

    this._initRenderer();
    this._initLights();
    this._initPostFX();
    this._initRaycaster();
    this._bindResize();
    this._loop = this._loop.bind(this);
  }

  _initRenderer() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(renderer.domElement);
    this.renderer = renderer;
    this.disposables.push(renderer);
  }

  _initLights() {
    const hemi = new THREE.HemisphereLight(0x9fb8ff, 0x303030, 0.55);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(30, 60, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -80; sun.shadow.camera.right = 80;
    sun.shadow.camera.top = 80; sun.shadow.camera.bottom = -80;
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 200;
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);
    this.sun = sun;
    this.rimLight = new THREE.PointLight(0x6688ff, 0, 120);
    this.rimLight.position.set(0, 30, -20);
    this.scene.add(this.rimLight);
  }

  _initPostFX() {
    if (typeof THREE.EffectComposer === 'undefined') { this.composer = null; return; }
    const composer = new THREE.EffectComposer(this.renderer);
    const renderPass = new THREE.RenderPass(this.scene, null);
    composer.addPass(renderPass);
    const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.9, 0.7, 0.2);
    composer.addPass(bloom);
    this.composer = composer;
    this.bloom = bloom;
    this.renderPass = renderPass;
  }

  _initRaycaster() {
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 200;
    this.pointer = new THREE.Vector2(0, 0);
  }

  _bindResize() { window.addEventListener('resize', () => this._onResize()); }
  _onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    if (this.camera) { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
    this.renderer.setSize(w, h);
    if (this.composer) this.composer.setSize(w, h);
  }

  setCamera(cam) { this.camera = cam; if (this.renderPass) this.renderPass.camera = cam; }
  setFog(color, near = 30, far = 160) { this.scene.fog = new THREE.Fog(color, near, far); this.scene.background = new THREE.Color(color); }
  setRimColor(hex, intensity = 0.6) { this.rimLight.color = new THREE.Color(hex); this.rimLight.intensity = intensity; }
  setBloom(strength = 0.9) { if (this.bloom) this.bloom.strength = strength; }

  registerUpdater(fn) { this.updaters.push(fn); }
  unregisterUpdater(fn) { const i = this.updaters.indexOf(fn); if (i >= 0) this.updaters.splice(i, 1); }
  addCollider(c) { this.colliders.push(c); }
  removeCollider(c) { const i = this.colliders.indexOf(c); if (i >= 0) this.colliders.splice(i, 1); }

  raycastColliders() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    let best = null, bestDist = Infinity;
    for (const c of this.colliders) {
      if (!c.object || !c.object.position) continue;
      const dist = this.raycaster.ray.distanceToPoint(c.object.position);
      const r = c.radius || 2;
      if (dist < r) { const d = this.camera.position.distanceTo(c.object.position); if (d < bestDist) { bestDist = d; best = c; } }
    }
    return best;
  }

  start() { if (this._raf) return; this._loop(); }
  stop() { if (this._raf) cancelAnimationFrame(this._raf); this._raf = null; }

  _loop() {
    this._raf = requestAnimationFrame(this._loop);
    this.deltaTime = Math.min(this.clock.getDelta(), 0.05);
    if (this.paused) return;
    this.elapsed += this.deltaTime;
    for (const u of this.updaters.slice()) { try { u(this.deltaTime, this.elapsed); } catch (e) { console.error('updater err', e); } }
    if (this.composer && this.camera) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stop();
    this.scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) { if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose()); else obj.material.dispose(); }
    });
    UDAssets.cache = { textures: {}, geometries: {}, materials: {} };
    if (this.composer) this.composer.renderTarget1.dispose(), this.composer.renderTarget2.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
  }
}
