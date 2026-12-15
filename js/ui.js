// ui.js — HUD, menus, notifications, ability bar, boss health, loading screens, damage numbers.
class UDUI {
  constructor(engine, audio, progression) {
    this.engine = engine;
    this.audio = audio;
    this.progression = progression;
    this.hudEl = null;
    this.bossBarEl = null;
    this.abilityBarEl = null;
    this.notificationsEl = null;
    this.cooldownEls = [];
    this.playerBarEls = {};
    this.questEl = null;
    this.targetIndicator = null;
    this.bossCurrentHealth = 0;
    this.bossMaxHealth = 1;
    this.bossName = '';
    this.bossPhase = 1;
    this._built = false;
  }

  buildHUD() {
    if (this._built) this.clearHUD();
    this.hudEl = document.createElement('div');
    this.hudEl.className = 'ud-hud';
    this.hudEl.innerHTML = `
      <div class="ud-boss-bar" id="udBossBar" style="display:none">
        <div class="ud-boss-name" id="udBossName"></div>
        <div class="ud-boss-track"><div class="ud-boss-fill" id="udBossFill"></div></div>
        <div class="ud-boss-meta"><span id="udBossPct">100%</span> · <span id="udBossPhase">Phase 1</span></div>
      </div>
      <div class="ud-player-panel">
        <div class="ud-stat-line"><span class="ud-stat-label">LV</span><span class="ud-stat-val" id="udLevel">1</span></div>
        <div class="ud-bar-wrap"><div class="ud-bar-label">HP</div><div class="ud-bar ud-hp"><div class="ud-bar-fill" id="udHpFill"></div></div></div>
        <div class="ud-bar-wrap"><div class="ud-bar-label">EN</div><div class="ud-bar ud-en"><div class="ud-bar-fill" id="udEnFill"></div></div></div>
        <div class="ud-bar-wrap"><div class="ud-bar-label">XP</div><div class="ud-bar ud-xp"><div class="ud-bar-fill" id="udXpFill"></div></div></div>
      </div>
      <div class="ud-ability-panel" id="udAbilityPanel">
        <div class="ud-equipped-power" id="udPowerName">INFERNO</div>
        <div class="ud-ability-icons" id="udAbilityIcons"></div>
      </div>
      <div class="ud-quest" id="udQuest">Defeat the Boss</div>
      <div class="ud-notifications" id="udNotifications"></div>
      <div class="ud-target-indicator" id="udTargetIndicator"></div>
      <div class="ud-controls-hint">WASD move · Space jump · Shift sprint · Q dodge · LMB attack · 1-5 abilities · RMB lock</div>
    `;
    document.body.appendChild(this.hudEl);
    this.bossBarEl = document.getElementById('udBossBar');
    this.bossNameEl = document.getElementById('udBossName');
    this.bossFillEl = document.getElementById('udBossFill');
    this.bossPctEl = document.getElementById('udBossPct');
    this.bossPhaseEl = document.getElementById('udBossPhase');
    this.abilityIconsEl = document.getElementById('udAbilityIcons');
    this.powerNameEl = document.getElementById('udPowerName');
    this.notificationsEl = document.getElementById('udNotifications');
    this.questEl = document.getElementById('udQuest');
    this.targetIndicator = document.getElementById('udTargetIndicator');
    this._built = true;
    this.refreshPowerBar();
  }

  clearHUD() {
    if (this.hudEl) { this.hudEl.remove(); this.hudEl = null; }
    this._built = false;
  }

  refreshPowerBar() {
    if (!this.abilityIconsEl) return;
    const powerId = this.progression.getEquippedPower();
    const power = UDPOWERS.find(p => p.id === powerId);
    if (!power) return;
    this.powerNameEl.textContent = power.name;
    this.powerNameEl.style.color = power.color;
    this.abilityIconsEl.innerHTML = '';
    this.cooldownEls = [];
    power.abilities.forEach((ab, i) => {
      const el = document.createElement('div');
      el.className = 'ud-ability-icon';
      el.style.setProperty('--ab-color', power.color);
      el.innerHTML = `
        <div class="ud-ability-key">${i+1}</div>
        <div class="ud-ability-name">${ab.name}</div>
        <div class="ud-ability-cost">${ab.cost} EN</div>
        <div class="ud-ability-cd" data-idx="${i}"></div>
        <div class="ud-ability-ult">${ab.ult ? 'ULT' : ''}</div>
      `;
      el.title = ab.desc;
      this.abilityIconsEl.appendChild(el);
      this.cooldownEls.push(el.querySelector('.ud-ability-cd'));
    });
  }

  updateCooldowns(cooldowns, power) {
    if (!this.cooldownEls.length) return;
    power.abilities.forEach((ab, i) => {
      const key = power.id + '_' + i;
      const cd = cooldowns[key] || 0;
      const el = this.cooldownEls[i];
      if (cd > 0) {
        el.style.height = Math.min(100, (cd / ab.cd) * 100) + '%';
        el.textContent = cd.toFixed(1);
      } else {
        el.style.height = '0%';
        el.textContent = '';
      }
    });
  }

  flashAbility(idx) {
    if (!this.cooldownEls[idx]) return;
    const icon = this.cooldownEls[idx].parentElement;
    icon.classList.add('flash');
    setTimeout(() => icon.classList.remove('flash'), 250);
  }

  setPlayerStats(player) {
    const hp = document.getElementById('udHpFill');
    const en = document.getElementById('udEnFill');
    const xp = document.getElementById('udXpFill');
    const lv = document.getElementById('udLevel');
    if (hp) hp.style.width = (player.health / player.maxHealth * 100) + '%';
    if (en) en.style.width = (player.energy / player.maxEnergy * 100) + '%';
    if (xp) xp.style.width = (player.xp / player.xpToNext * 100) + '%';
    if (lv) lv.textContent = player.level;
  }

  showBossBar(name, maxHealth) {
    this.bossName = name;
    this.bossMaxHealth = maxHealth;
    this.bossCurrentHealth = maxHealth;
    this.bossBarEl.style.display = 'block';
    this.bossNameEl.textContent = name;
    this._updateBossBar();
  }

  setBossHealth(hp) { this.bossCurrentHealth = hp; this._updateBossBar(); }
  setBossPhase(p) { this.bossPhase = p; if (this.bossPhaseEl) this.bossPhaseEl.textContent = 'Phase ' + p; }

  _updateBossBar() {
    const ratio = Math.max(0, this.bossCurrentHealth / this.bossMaxHealth);
    if (this.bossFillEl) this.bossFillEl.style.width = (ratio * 100) + '%';
    if (this.bossPctEl) this.bossPctEl.textContent = Math.ceil(ratio * 100) + '%';
  }

  hideBossBar() { if (this.bossBarEl) this.bossBarEl.style.display = 'none'; }
  setQuest(text) { if (this.questEl) this.questEl.textContent = text; }

  notify(text, duration = 2.5) {
    const el = document.createElement('div');
    el.className = 'ud-notification';
    el.textContent = text;
    this.notificationsEl.appendChild(el);
    setTimeout(() => { el.classList.add('fade'); setTimeout(() => el.remove(), 500); }, duration * 1000);
  }

  showTargetIndicator(worldPos) {
    if (!this.targetIndicator) return;
    const v = worldPos.clone().project(this.engine.camera);
    const x = (v.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-v.y * 0.5 + 0.5) * window.innerHeight;
    if (v.z < 1) {
      this.targetIndicator.style.display = 'block';
      this.targetIndicator.style.left = x + 'px';
      this.targetIndicator.style.top = y + 'px';
    } else {
      this.targetIndicator.style.display = 'none';
    }
  }
  hideTargetIndicator() { if (this.targetIndicator) this.targetIndicator.style.display = 'none'; }

  showVictoryScreen(level, xpGained, onComplete) {
    const overlay = document.createElement('div');
    overlay.className = 'ud-overlay ud-victory';
    overlay.innerHTML = `
      <div class="ud-overlay-content">
        <h1 class="ud-victory-title">LEVEL ${level} COMPLETED</h1>
        <div class="ud-victory-subtitle">Boss Defeated</div>
        <div class="ud-rewards"><div class="ud-reward">+${xpGained} XP</div></div>
        ${level < 7 ? `<button class="ud-btn ud-btn-next" id="udNextBtn">NEXT LEVEL</button>` : `<div class="ud-game-complete">GAME COMPLETED</div><button class="ud-btn ud-btn-next" id="udNextBtn">RETURN TO MENU</button>`}
        <button class="ud-btn ud-btn-menu" id="udMenuBtn">MAIN MENU</button>
      </div>
    `;
    document.body.appendChild(overlay);
    this.audio.startMusic('victory');
    setTimeout(() => this.audio.play('victory'), 300);
    document.getElementById('udNextBtn').onclick = () => { overlay.remove(); onComplete('next'); };
    document.getElementById('udMenuBtn').onclick = () => { overlay.remove(); onComplete('menu'); };
  }

  showGameOverScreen(onRetry, onMenu) {
    const overlay = document.createElement('div');
    overlay.className = 'ud-overlay ud-gameover';
    overlay.innerHTML = `
      <div class="ud-overlay-content">
        <h1 class="ud-defeat-title">DEFEATED</h1>
        <div class="ud-defeat-subtitle">The boss has bested you</div>
        <button class="ud-btn ud-btn-retry" id="udRetryBtn">RETRY</button>
        <button class="ud-btn ud-btn-menu" id="udMenuBtn">MAIN MENU</button>
      </div>
    `;
    document.body.appendChild(overlay);
    this.audio.play('hurt');
    document.getElementById('udRetryBtn').onclick = () => { overlay.remove(); onRetry(); };
    document.getElementById('udMenuBtn').onclick = () => { overlay.remove(); onMenu(); };
  }

  showLoadingScreen(text) {
    const overlay = document.createElement('div');
    overlay.className = 'ud-loading';
    overlay.id = 'udLoading';
    overlay.innerHTML = `
      <div class="ud-loading-logo">ULTRA DESTINY</div>
      <div class="ud-loading-text">${text || 'Loading...'}</div>
      <div class="ud-loading-bar"><div class="ud-loading-fill" id="udLoadingFill"></div></div>
    `;
    document.body.appendChild(overlay);
  }
  updateLoading(pct) { const f = document.getElementById('udLoadingFill'); if (f) f.style.width = pct + '%'; }
  hideLoadingScreen() { const o = document.getElementById('udLoading'); if (o) { o.classList.add('fade'); setTimeout(() => o.remove(), 400); } }

  showWarning(text) {
    const el = document.createElement('div');
    el.className = 'ud-boss-warning';
    el.textContent = text;
    document.body.appendChild(el);
    this.audio.play('warn');
    setTimeout(() => el.classList.add('show'), 50);
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 1500);
  }
}
