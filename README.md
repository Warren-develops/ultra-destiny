# ULTRA DESTINY

A browser-based 3D action RPG built with **Three.js**, **Web Audio API**, and **LocalStorage**. Seven levels, seven bosses, seven supernatural powers with 35 abilities, real-time combat, particle effects, and cinematic boss introductions.

## How to Run

The game uses ES5-compatible modules loaded via `<script>` tags and Three.js from a CDN, so it must be served over HTTP (opening the HTML files directly via `file://` will be blocked by browser CORS for some features).

### Option A — Python (simplest)
```bash
cd ultra-destiny
python3 -m http.server 8080
```
Then open: `http://localhost:8080/index.html`

### Option B — Node
```bash
cd ultra-destiny
npx serve .   # or: npx http-server -p 8080
```

Start at **`index.html`** (the cinematic main menu) and click **PLAY**. Progress is saved to LocalStorage; the **Continue** button resumes from your highest reached level.

## Project Structure

```
ultra-destiny/
├── index.html              Main menu (cinematic 3D background)
├── level1.html … level7.html   Seven playable levels
├── css/
│   ├── main.css            Global styles, fonts, overlays
│   ├── menu.css            Menu & submenu panels
│   ├── game-ui.css         In-game HUD (boss bar, abilities, etc.)
│   └── effects.css         Screen flashes, glows, transitions
├── js/
│   ├── progression.js      LocalStorage save/load, XP, unlocks
│   ├── assets.js           Procedural models & textures factory
│   ├── audio.js            Web Audio API synthesized SFX + music
│   ├── particles.js        Particle VFX pool (all 7 elements)
│   ├── engine.js           Three.js scene, renderer, bloom, loop
│   ├── camera.js           Third-person orbit camera + shake + cinematic
│   ├── player.js           Humanoid rig, procedural animation, stats
│   ├── combat.js           Melee, damage calc, hit reactions, numbers
│   ├── powers.js           7 powers × 5 abilities (35 total)
│   ├── bosses.js           7 bosses, AI, phases, attack patterns
│   ├── ui.js               HUD, boss bar, notifications, loading
│   └── game.js             Level controller (orchestrates all systems)
└── assets/                 (runtime-generated; no external downloads)
```

## Controls

| Key | Action |
|-----|--------|
| **W A S D** | Move |
| **Mouse** | Orbit camera / aim |
| **Space** | Jump |
| **Shift** | Sprint |
| **Q** | Dodge (i-frames) |
| **E** | Interact |
| **Left Mouse** | Basic melee attack |
| **Right Mouse** | Lock onto target |
| **1 – 5** | Activate equipped power's five abilities |
| **Mouse Wheel** | Zoom camera |

Click the game canvas to request pointer-lock for mouse-look (browsers require a user gesture).

## The Seven Powers (35 Abilities)

| Power | Element | Abilities |
|-------|---------|-----------|
| **INFERNO** | Fire | Flame Burst · Inferno Dash · Firestorm · Dragon Fang · Solar Cataclysm (Ult) |
| **THUNDER** | Lightning | Thunder Strike · Volt Dash · Storm Cage · Thunder Dragon · Divine Thunder (Ult) |
| **FROST** | Ice | Ice Spear · Frozen Ground · Blizzard · Crystal Prison · Absolute Zero (Ult) |
| **VOID** | Dark | Shadow Orb · Void Step · Gravity Well · Dark Rift · Black Sun (Ult) |
| **WIND** | Air | Wind Slash · Cyclone Dash · Tornado · Sky Breaker · Tempest (Ult) |
| **LIGHT** | Holy | Light Beam · Radiant Dash · Divine Shield · Starfall · Celestial Judgment (Ult) |
| **COSMIC** | Cosmic | Cosmic Shot · Gravity Shift · Meteor Crash · Galaxy Rift · Universe Collapse (Ult) |

Each ability has unique damage, cooldown, energy cost, cast time, and visual effect. Ultimate abilities trigger a cinematic camera. New powers unlock as you defeat bosses.

## The Seven Levels & Bosses

| Lvl | Environment | Boss | Element |
|-----|-------------|------|---------|
| 1 | The Forgotten Kingdom | The Fallen Guardian | Physical |
| 2 | The Inferno Realm | Ignaroth, the Flame Titan | Fire |
| 3 | The Frozen Abyss | Cryon, the Eternal Frost | Ice |
| 4 | The Shadow Dimension | Vorthak, the Void Emperor | Void |
| 5 | The Storm Kingdom | Raijin, the Storm Colossus | Lightning |
| 6 | The Celestial Domain | Seraphiel, the Divine Destroyer | Holy |
| 7 | The End of Destiny | ASTRAX, THE DESTINY DEVOURER | Cosmic (multi-phase) |

Each boss has 2–4 combat phases, scales speed and gains new attacks as health drops, telegraphs its moves, and can defeat the player. A massive health bar appears at the top during the fight.

## Systems Implemented

- **Real combat**: melee arcs, projectile hit-detection, AoE falloff, damage numbers, crits.
- **Procedural humanoid character** with segmented rig (head, torso, arms w/ elbows, legs w/ knees, pauldrons, cape, glowing core) and state-machine animations: idle, walk, run, jump, fall, dodge, attack, casting, victory, defeat.
- **Seven bosses** built as composed 3D creatures with custom silhouettes, glowing energy cores, and phase-based AI.
- **Particle VFX**: bursts, projectiles, shockwaves, explosions, pillars, lightning bolts, auras, tornadoes, meteors — all pooled and recycled.
- **Bloom post-processing** (UnrealBloomPass) for cinematic glow.
- **Web Audio API** synthesizes all music and SFX at runtime — no audio files, no licensing concerns. Separate volume controls for music / SFX / ambient.
- **LocalStorage** saves unlocked levels, player level, XP, unlocked powers, equipped power, ability upgrades, and settings.
- **Loading screens** with progress bars; levels load only their own assets.
- **HUD**: boss health bar with phase + percentage, player HP/EN/XP bars, ability icons with cooldown overlays and keybind labels, quest objective, notifications, target indicator, damage numbers.
- **Cinematic boss intros** with orbital camera and roar SFX.

## Asset Note

All 3D models (player character and the seven bosses) are **procedurally generated at runtime** from Three.js geometry, composed into detailed humanoid/creature forms with custom canvas textures, glowing energy materials, and articulated bones for animation. This guarantees the game runs offline with zero external asset dependencies and no broken links — a deliberate engineering trade-off for reliability. The `assets/` directories are placeholders for a future GLTF pipeline.

## Browser Support

Tested on modern Chromium-based browsers and Firefox. Requires WebGL 2 and Web Audio API. Desktop recommended (keyboard + mouse).

## Tech Stack

- Three.js r128 (CDN)
- UnrealBloomPass post-processing (Three.js examples, CDN)
- Web Audio API (synthesized audio)
- LocalStorage (save system)
- Vanilla ES6+ JavaScript, modular architecture
- Cinzel + Rajdhani web fonts
