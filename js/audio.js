// audio.js — Web Audio API synthesized SFX + music. No external audio files.
class UDAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.ambientGain = null;
    this.musicNodes = [];
    this.ambientNode = null;
    this.volumes = { music: 0.5, sfx: 0.8, ambient: 0.4 };
    this.enabled = true;
    this.currentTrack = null;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.volumes.music;
      this.musicGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.volumes.sfx;
      this.sfxGain.connect(this.master);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = this.volumes.ambient;
      this.ambientGain.connect(this.master);
    } catch (e) {
      console.warn('Web Audio unavailable', e);
      this.enabled = false;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setVolume(type, v) {
    this.volumes[type] = v;
    if (this[type + 'Gain']) this[type + 'Gain'].gain.value = v;
  }

  _tone(freq, dur, type = 'sine', vol = 0.3, attack = 0.005, decay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (decay) osc.frequency.exponentialRampToValueAtTime(Math.max(20, decay), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(this.sfxGain);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  _noise(dur, vol = 0.3, filterFreq = 1000, filterType = 'lowpass', q = 1) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = filterType; filt.frequency.value = filterFreq; filt.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filt); filt.connect(g); g.connect(this.sfxGain);
    src.start(t); src.stop(t + dur);
  }

  play(name) {
    if (!this.ctx || !this.enabled) return;
    switch (name) {
      case 'footstep': this._noise(0.08, 0.12, 600, 'lowpass'); break;
      case 'jump': this._tone(220, 0.25, 'square', 0.15, 0.005, 440); break;
      case 'dodge': this._noise(0.25, 0.2, 2000, 'bandpass', 2); this._tone(300, 0.2, 'sine', 0.1); break;
      case 'melee': this._noise(0.12, 0.3, 800, 'lowpass'); this._tone(180, 0.1, 'square', 0.2, 0.001, 80); break;
      case 'meleeHit': this._noise(0.15, 0.4, 400, 'lowpass'); this._tone(120, 0.15, 'sawtooth', 0.25, 0.001, 50); break;
      case 'hurt': this._tone(200, 0.2, 'sawtooth', 0.25, 0.001, 80); break;
      case 'fire': this._noise(0.4, 0.3, 700, 'lowpass'); this._tone(120, 0.4, 'sawtooth', 0.15, 0.01, 60); break;
      case 'thunder': this._noise(0.3, 0.4, 4000, 'highpass'); this._tone(2000, 0.15, 'square', 0.2, 0.001, 200); break;
      case 'ice': this._tone(1400, 0.4, 'triangle', 0.2, 0.01, 600); this._noise(0.3, 0.15, 5000, 'highpass'); break;
      case 'void': this._tone(80, 0.6, 'sine', 0.3, 0.05, 30); this._noise(0.5, 0.15, 200, 'lowpass'); break;
      case 'wind': this._noise(0.6, 0.2, 1500, 'bandpass', 0.7); break;
      case 'light': this._tone(880, 0.4, 'sine', 0.2, 0.005, 1760); this._tone(1320, 0.3, 'triangle', 0.12); break;
      case 'cosmic': this._tone(110, 0.8, 'sine', 0.25, 0.05, 220); this._tone(440, 0.6, 'triangle', 0.12, 0.05, 880); break;
      case 'explosion': this._noise(0.6, 0.5, 300, 'lowpass'); this._tone(60, 0.6, 'sawtooth', 0.3, 0.001, 20); break;
      case 'charge': this._tone(100, 0.8, 'sawtooth', 0.2, 0.4, 600); break;
      case 'teleport': this._tone(1500, 0.2, 'sine', 0.2, 0.001, 300); this._noise(0.2, 0.15, 3000, 'highpass'); break;
      case 'ultimate': this._tone(80, 1.2, 'sawtooth', 0.3, 0.2, 40); this._tone(200, 1, 'sine', 0.2, 0.2, 100); this._noise(1.2, 0.25, 500, 'lowpass'); break;
      case 'bossRoar': this._tone(70, 1.2, 'sawtooth', 0.4, 0.05, 40); this._tone(110, 0.9, 'square', 0.25, 0.05, 55); this._noise(1.2, 0.2, 200, 'lowpass'); break;
      case 'bossDefeat': this._tone(200, 1.5, 'sawtooth', 0.35, 0.05, 50); this._noise(1.5, 0.3, 300, 'lowpass'); break;
      case 'victory': this._tone(523, 0.2, 'triangle', 0.2); setTimeout(()=>this._tone(659, 0.2, 'triangle', 0.2), 180); setTimeout(()=>this._tone(784, 0.4, 'triangle', 0.25), 360); break;
      case 'levelup': this._tone(659, 0.12, 'triangle', 0.2); setTimeout(()=>this._tone(880, 0.18, 'triangle', 0.22), 120); setTimeout(()=>this._tone(1175, 0.3, 'triangle', 0.25), 280); break;
      case 'uiClick': this._tone(880, 0.05, 'square', 0.15); break;
      case 'uiHover': this._tone(660, 0.03, 'sine', 0.08); break;
      case 'warn': this._tone(440, 0.3, 'square', 0.2, 0.005, 220); break;
      default: break;
    }
  }

  startMusic(trackName) {
    if (!this.ctx || !this.enabled) return;
    if (this.currentTrack === trackName) return;
    this.stopMusic();
    this.currentTrack = trackName;

    const presets = {
      menu:    { root: 110, scale: [0,3,7,10], tempo: 0.5, color: 'sine' },
      kingdom: { root: 98,  scale: [0,2,5,7,9], tempo: 0.6, color: 'triangle' },
      inferno: { root: 82,  scale: [0,1,4,6,8], tempo: 0.4, color: 'sawtooth' },
      frozen:  { root: 130, scale: [0,2,3,7,10], tempo: 0.7, color: 'sine' },
      shadow:  { root: 73,  scale: [0,1,3,6,8], tempo: 0.45, color: 'sawtooth' },
      storm:   { root: 110, scale: [0,2,4,7,9], tempo: 0.35, color: 'square' },
      celestial:{ root: 146, scale: [0,2,4,7,9,11], tempo: 0.55, color: 'triangle' },
      cosmic:  { root: 65,  scale: [0,2,5,7,10], tempo: 0.5, color: 'sine' },
      boss:    { root: 92,  scale: [0,1,3,6,7], tempo: 0.3, color: 'sawtooth' },
      victory: { root: 130, scale: [0,4,7,11], tempo: 0.4, color: 'triangle' }
    };
    const p = presets[trackName] || presets.menu;

    const bass = this.ctx.createOscillator();
    bass.type = 'sine';
    bass.frequency.value = p.root / 2;
    const bassGain = this.ctx.createGain();
    bassGain.gain.value = 0.12;
    bass.connect(bassGain); bassGain.connect(this.musicGain);
    bass.start();
    this.musicNodes.push(bass, bassGain);

    const pad = this.ctx.createOscillator();
    pad.type = p.color;
    pad.frequency.value = p.root;
    const padGain = this.ctx.createGain();
    padGain.gain.value = 0.06;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.3;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 3;
    lfo.connect(lfoGain); lfoGain.connect(pad.frequency);
    pad.connect(padGain); padGain.connect(this.musicGain);
    pad.start(); lfo.start();
    this.musicNodes.push(pad, padGain, lfo, lfoGain);

    let step = 0;
    const tick = () => {
      if (!this.currentTrack) return;
      const note = p.scale[step % p.scale.length];
      const freq = p.root * Math.pow(2, (note + 12) / 12);
      const osc = this.ctx.createOscillator();
      osc.type = p.color;
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + p.tempo * 1.5);
      osc.connect(g); g.connect(this.musicGain);
      osc.start(); osc.stop(this.ctx.currentTime + p.tempo * 1.6);
      step++;
      this._musicTimer = setTimeout(tick, p.tempo * 1000);
    };
    tick();
  }

  stopMusic() {
    this.currentTrack = null;
    if (this._musicTimer) { clearTimeout(this._musicTimer); this._musicTimer = null; }
    for (const n of this.musicNodes) {
      try { if (n.stop) n.stop(); if (n.disconnect) n.disconnect(); } catch(e){}
    }
    this.musicNodes = [];
  }

  startAmbient(type) {
    if (!this.ctx || !this.enabled) return;
    this.stopAmbient();
    if (type === 'fire') {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * 0.5;
      const src = this.ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      const f = this.ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=400;
      const g = this.ctx.createGain(); g.gain.value = 0.15;
      src.connect(f); f.connect(g); g.connect(this.ambientGain);
      src.start();
      this.ambientNode = { src, f, g };
    } else if (type === 'wind') {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      const f = this.ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=600; f.Q.value=0.5;
      const g = this.ctx.createGain(); g.gain.value = 0.12;
      src.connect(f); f.connect(g); g.connect(this.ambientGain);
      src.start();
      this.ambientNode = { src, f, g };
    } else if (type === 'cosmic') {
      const osc = this.ctx.createOscillator();
      osc.type='sine'; osc.frequency.value=55;
      const g = this.ctx.createGain(); g.gain.value=0.1;
      osc.connect(g); g.connect(this.ambientGain);
      osc.start();
      this.ambientNode = { src: osc, g };
    }
  }
  stopAmbient() {
    if (this.ambientNode) {
      try { this.ambientNode.src.stop(); } catch(e){}
      this.ambientNode = null;
    }
  }
}
