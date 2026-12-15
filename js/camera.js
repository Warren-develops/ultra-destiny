// camera.js — Third-person orbit camera with smooth follow, zoom, collision, shake, cinematic.
class UDCamera {
  constructor(engine, target) {
    this.engine = engine;
    this.target = target;
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    engine.setCamera(this.camera);
    this.yaw = Math.PI; this.pitch = 0.35;
    this.targetYaw = this.yaw; this.targetPitch = this.pitch;
    this.distance = 8; this.targetDistance = 8;
    this.minDistance = 3.5; this.maxDistance = 14;
    this.minPitch = -0.2; this.maxPitch = 1.2;
    this.shakeAmp = 0; this.shakeTimer = 0;
    this.cinematic = null; this.locked = false;
    this.sensitivity = 0.0024;
    this._desired = new THREE.Vector3();
    this._bindInput();
    engine.registerUpdater((dt) => this.update(dt));
  }

  _bindInput() {
    const dom = this.engine.renderer.domElement;
    this.onMove = (e) => {
      if (this.locked || this.cinematic) return;
      const movementX = e.movementX !== undefined ? e.movementX : 0;
      const movementY = e.movementY !== undefined ? e.movementY : 0;
      if (movementX === 0 && movementY === 0 && e.clientX !== undefined) {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        this.targetYaw = Math.PI + nx * 1.6;
        this.targetPitch = 0.35 + ny * 0.5;
        return;
      }
      this.targetYaw -= movementX * this.sensitivity;
      this.targetPitch += movementY * this.sensitivity;
    };
    dom.addEventListener('mousemove', this.onMove);
    this.onWheel = (e) => { this.targetDistance = THREE.MathUtils.clamp(this.targetDistance + e.deltaY * 0.01, this.minDistance, this.maxDistance); };
    dom.addEventListener('wheel', this.onWheel, { passive: true });
    this.onPointerLockChange = () => { this.locked = (document.pointerLockElement === dom); };
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
  }

  requestPointerLock() { const dom = this.engine.renderer.domElement; if (dom.requestPointerLock) dom.requestPointerLock(); }
  exitPointerLock() { if (document.exitPointerLock) document.exitPointerLock(); }
  setPointer(nx, ny) { this.engine.pointer.set(nx, ny); }
  orbit(yawDelta, pitchDelta) { this.targetYaw += yawDelta; this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + pitchDelta, this.minPitch, this.maxPitch); }
  shake(amp, duration = 0.3) { this.shakeAmp = Math.max(this.shakeAmp, amp); this.shakeTimer = Math.max(this.shakeTimer, duration); }
  playCinematic(duration, updateFn) { this.cinematic = { duration, t: 0, update: updateFn }; }

  update(dt) {
    if (this.cinematic) {
      this.cinematic.t += dt;
      const k = Math.min(1, this.cinematic.t / this.cinematic.duration);
      this.cinematic.update(k, this.camera, this.target);
      if (k >= 1) this.cinematic = null;
      return;
    }
    const lerpF = 1 - Math.pow(0.001, dt);
    this.yaw = THREE.MathUtils.lerp(this.yaw, this.targetYaw, lerpF);
    this.pitch = THREE.MathUtils.lerp(this.pitch, THREE.MathUtils.clamp(this.targetPitch, this.minPitch, this.maxPitch), lerpF);
    this.distance = THREE.MathUtils.lerp(this.distance, this.targetDistance, lerpF);
    const tp = this.target.position;
    const cx = tp.x + Math.cos(this.yaw) * Math.cos(this.pitch) * this.distance;
    const cz = tp.z + Math.sin(this.yaw) * Math.cos(this.pitch) * this.distance;
    const cy = tp.y + 1.6 + Math.sin(this.pitch) * this.distance;
    this._desired.set(cx, cy, cz);
    if (this._desired.y < 1.0) this._desired.y = 1.0;
    this.camera.position.lerp(this._desired, lerpF);
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      const s = this.shakeAmp * (this.shakeTimer > 0 ? 1 : 0);
      this.camera.position.x += (Math.random() - 0.5) * s;
      this.camera.position.y += (Math.random() - 0.5) * s;
      this.camera.position.z += (Math.random() - 0.5) * s;
      if (this.shakeTimer <= 0) this.shakeAmp = 0;
    }
    this.camera.lookAt(tp.x, tp.y + 1.4, tp.z);
  }

  dispose() {
    const dom = this.engine.renderer.domElement;
    dom.removeEventListener('mousemove', this.onMove);
    dom.removeEventListener('wheel', this.onWheel);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    this.engine.unregisterUpdater((dt) => this.update(dt));
  }
}
