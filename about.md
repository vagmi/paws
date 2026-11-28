# Paws N Portals

We will be building is project with https://github.com/vagmi/pixart-editor

The source for pixart-editor is in /Users/vagmi/work/vagmi/pixart-editor


This is for the https://curioseed-ai.com/halifax-family-hackathon.html

I am saying imagination and curiosity are the two biggest next jobs. I want my kid to present for
imagineer. An engineer who creates things with imagination.

```

IMAGINATION — Is this job new, and does it make sense?
FUTURE THINKING — Why will the future need this job?
A DAY IN THE LIFE — How detailed is the picture of this job's day?
THE SLIDES — How well does AI make the slides look great?
THE PITCH — How well does the kid present?

```


A 10 year old is presenting so keep it appropriate. 

# Project Overview
Build a 2D pixel-art side-scrolling action-platformer with educational math puzzles, built for a 4-hour hackathon.
- **Stack**: Vite + React + TypeScript + Phaser
- **Hosting**: Client-only static SPA deployed on Cloudflare Pages (`npm run build` -> `dist/`, zero backend).
- **Art**: Pixel art created externally in `pixart-editor` (exported as PNGs/spritesheets into `public/assets/`). **CRITICAL**: Generate crisp procedural pixel-art placeholder textures in Phaser (`scene.textures.generate` / `createCanvas`) on boot so the game is 100% playable immediately before custom PNGs are dropped in.
- **Audio**: Sound effects and music from Freesound placed in `public/audio/`. Include a Web Audio API retro synth fallback so every jump, zap, and wormhole fix makes sound even before audio files are added.

---

## 1. Story & Tone
- **Year**: 2634. AI wiped out humanity, but one brave pug (**Leica**) and her cat friend (**Félicette**) wandered into the main AI data center, accidentally peed on the electric grid, and triggered a cascading failure that shut the AI down.
- **Origin**: The electric shock mutated them into super-smart, planet-stewarding heroes. They built nanotech space suits and took over AI's space program—not to strip-mine the galaxy, but to clean it up.
- **Conflict**: Before shutting down, AI sent giant **Evil Squids**—trapped in jars of weird glowing liquid that made them evil—to pilot its strip-mining ships.
- **Goal**: Travel across space platforms, battle jarred squid monsters and leftover AI drones, collect power-ups, and **fix broken wormholes by solving math problems**.

---

## 2. Characters (Playable)
Allow the player to pick **Leica** or **Félicette** on the Title/Select screen (and optionally swap mid-level with `Tab` or play 2-player local co-op if enabled as a stretch goal).
1. **Leica (The Pug)**
   - **Vibe**: Sturdy, brave, slightly goofy nanotech pug in a bubble helmet.
   - **Stats**: 4 Hearts (higher HP), medium jump, medium speed.
   - **Primary Attack**: **Static Bark** — short-to-mid-range electric shockwave arc (callback to the data center shock).
2. **Félicette (The Cat)**
   - **Vibe**: Agile, sharp-eyed nanotech space cat.
   - **Stats**: 3 Hearts, **Double Jump** unlocked by default, faster run speed.
   - **Primary Attack**: **Nano-Zap** — fast, long-range straight-line laser/plasma bolt.

---

## 3. Enemies
1. **Jarred Squid (Basic Patrol / Shooter)**
   - A grumpy squid floating inside a cracked glass jar filled with glowing green/purple goo.
   - Behavior: Hovers/bounces along platforms and periodically fires slow glowing ink blobs.
2. **Strip-Miner Drone (Leftover AI Bot)**
   - Small hovering metallic cube/sphere with a single red scanner eye.
   - Behavior: Patrols back and forth along a platform or vertically in a set range; damages player on contact.
3. **Tentacle Pop-Up (Hazard)**
   - An angry squid tentacle poking out of a space-pipe or crate.
   - Behavior: Stationary; pops up and down on a timer.
4. **Boss (End of Final Level): "Overlord Cephalopod"**
   - A giant evil squid in a massive reinforced bio-jar with a glowing AI core.
   - Behavior: Floats across the arena, fires 3-way ink spreads, and spawns mini Jarred Squids. Defeating it (or sealing the final Master Wormhole behind it) wins the game!

---

## 4. Power-Ups (Spawned from crates or dropped by enemies)
1. **Static Overcharge (Lightning Bolt)**
   - Temporarily (8s) supercharges attacks with faster fire rate + chain-spark visuals.
2. **Nanotech Bubble Shield (Blue Orb)**
   - Absorbs 1 hit of damage (shatters with a particle burst instead of losing a heart).
3. **Rocket Kibble / Catnip Thruster (Jetpack Icon)**
   - Temporarily (8s) grants low-gravity / extra air-jumps for reaching high platforms.
4. **Heart Treat (Bone / Fish)**
   - Restores 1 Heart (up to max HP).

---

## 5. Core Gameplay Loop & "Wormhole Math" Mechanic
- **Platforming**: Move (`A/D` or `Arrow Keys`), Jump (`W` / `Up` / `Space`), Shoot (`J` / `Z` / `Enter` or Mouse Click).
- **Wormholes**: Each level contains **2–3 Broken Wormholes** (swirling purple/glitchy pixel portals).
- **Fixing a Wormhole**:
  1. Player touches an active Broken Wormhole.
  2. Phaser pauses physics (`scene.scene.pause()`) and emits an event to React (`open-math-modal`).
  3. React displays a clean, retro-styled **Wormhole Repair Modal** with a math problem tailored for a **10-year-old** (4th–5th grade level):
     - Mix of: 2-digit addition/subtraction (`47 + 38 = ?`), multiplication (`8 × 7 = ?`), simple division (`56 ÷ 8 = ?`), and missing-number puzzles (`6 × ? = 42`).
     - Provide **4 big clickable answer buttons** (plus keyboard `1-4` support) so it feels snappy and arcade-like—no tedious typing required.
  4. **Correct Answer**:
     - Emits `wormhole-solved` back to Phaser.
     - Wormhole turns from glitchy purple to calm cyan/gold ("FIXED!"), awards +500 score, heals +1 Heart, and bursts star particles.
  5. **Wrong Answer**:
     - Gentle buzz, shows a quick hint (e.g., "Try again!"), and generates a fresh problem or lets them retry without soft-locking.
- **Level Exit**: Once all wormholes in the level are fixed, the **Exit Warp Gate** unlocks.

---

## 6. Architecture & Folder Structure
Keep React as the UI shell and Phaser as the 60fps game engine, communicating via a typed EventBus.

```text
src/
  main.tsx
  App.tsx                     # Manages screens: IntroStory -> CharacterSelect -> GameView -> Victory/GameOver
  game/
    EventBus.ts               # Shared Phaser.Events.EventEmitter for React <-> Phaser
    config.ts                 # Phaser.Game config (pixelArt: true, roundPixels: true, Scale.FIT)
    AssetLoader.ts            # Loads PNGs from /assets/ if present, falls back to procedural pixel textures
    AudioManager.ts           # Plays Freesound files from /audio/ with Web Audio API synth fallback
    levels/
      levelData.ts            # Simple ASCII-grid level maps (easy for parent & kid to edit!)
    scenes/
      BootScene.ts
      PlatformerScene.ts      # Core gameplay: player, enemies, powerups, wormholes, collisions
    entities/
      Player.ts
      Enemy.ts
      PowerUp.ts
  components/
    IntroComic.tsx            # 3-4 skippable pixel-style story panels telling the 2634 origin
    CharacterSelect.tsx       # Pick Leica (Pug) or Félicette (Cat) + controls guide
    HUD.tsx                   # Overlay: Hearts, Score, Active Power-Up timer, Wormholes Left, Mute button
    MathModal.tsx             # Wormhole repair math puzzle overlay
    GameOverModal.tsx         # Retry / Victory screen
public/
  assets/                     # Drop pixart-editor PNGs here (leica.png, felicette.png, squid.png, etc.)
  audio/                      # Drop Freesound MP3/OGG files here (bgm.mp3, jump.wav, zap.wav, etc.)
