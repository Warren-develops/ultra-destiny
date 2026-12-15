// progression.js — LocalStorage save/load, XP, level unlocks, power unlocks, upgrades.
class UDProgression {
  constructor() {
    this.KEY = 'ultra_destiny_save_v1';
    this.data = this._load();
  }

  _defaults() {
    return {
      unlockedLevels: [1],
      maxLevelReached: 1,
      xp: 0,
      playerLevel: 1,
      xpToNext: 100,
      unlockedPowers: ['inferno'],
      equippedPower: 'inferno',
      upgrades: {}, // powerId_abilityIdx -> level 1..3
      settings: { music: 0.5, sfx: 0.8, ambient: 0.4, bloom: true },
      stats: { bossesDefeated: 0, playtime: 0 }
    };
  }

  _load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return this._defaults();
      const d = JSON.parse(raw);
      return Object.assign(this._defaults(), d);
    } catch (e) {
      return this._defaults();
    }
  }

  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); }
    catch (e) { console.warn('save failed', e); }
  }

  reset() {
    this.data = this._defaults();
    this.save();
  }

  isLevelUnlocked(n) { return this.data.unlockedLevels.includes(n); }
  unlockLevel(n) {
    if (!this.data.unlockedLevels.includes(n)) {
      this.data.unlockedLevels.push(n);
      this.data.maxLevelReached = Math.max(this.data.maxLevelReached, n);
      this.save();
    }
  }

  isPowerUnlocked(id) { return this.data.unlockedPowers.includes(id); }
  unlockPower(id) {
    if (!this.data.unlockedPowers.includes(id)) {
      this.data.unlockedPowers.push(id);
      this.save();
    }
  }
  getEquippedPower() { return this.data.equippedPower; }
  setEquippedPower(id) { this.data.equippedPower = id; this.save(); }

  getUpgrade(powerId, abilityIdx) {
    return this.data.upgrades[powerId + '_' + abilityIdx] || 1;
  }
  setUpgrade(powerId, abilityIdx, lvl) {
    this.data.upgrades[powerId + '_' + abilityIdx] = lvl;
    this.save();
  }

  addXp(amount) {
    this.data.xp += amount;
    let leveled = false;
    while (this.data.xp >= this.data.xpToNext) {
      this.data.xp -= this.data.xpToNext;
      this.data.playerLevel += 1;
      this.data.xpToNext = Math.floor(this.data.xpToNext * 1.4);
      leveled = true;
    }
    this.save();
    return leveled;
  }

  getPlayerLevel() { return this.data.playerLevel; }
  getXp() { return this.data.xp; }
  getXpToNext() { return this.data.xpToNext; }

  recordBossDefeat() {
    this.data.stats.bossesDefeated++;
    this.save();
  }

  getSetting(k) { return this.data.settings[k]; }
  setSetting(k, v) { this.data.settings[k] = v; this.save(); }
}
