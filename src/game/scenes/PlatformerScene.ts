import Phaser from "phaser";
import { EventBus, type HeroId, type HudState, type PowerKind } from "../EventBus";
import { ENEMY_ART, HERO_ART, POWER_ART, exitGate, preloadAll, wormhole, wormholeFixed } from "../assets";
import { HEROES, type HeroStats } from "../heroes";
import { LEVELS, TILE } from "../levels/levelData";
import { sfx } from "../AudioManager";
import { isTouchDevice } from "../../useIsTouch";
import { resetTouchInput, touchInput as touch } from "../touchInput";

export type LevelInit = { level: number; hero: HeroId; score: number };

type Body = Phaser.Physics.Arcade.Body;
type Spr = Phaser.GameObjects.Sprite;

type EnemyKind = "squid" | "mini" | "drone" | "droneV" | "tentacle" | "boss";
type Enemy = {
  kind: EnemyKind;
  sprite: Spr;
  hp: number;
  maxHp: number;
  homeX: number;
  homeY: number;
  t: number;
  nextShot: number;
  nextSpawn: number;
  dangerous: boolean;
  dead: boolean;
};

type Pickup = { kind: PowerKind; sprite: Spr; taken: boolean };
type Wormhole = { sprite: Spr; fixed: boolean; armed: boolean };
type Shot = Phaser.Physics.Arcade.Image & { dmg?: number; pierce?: boolean; hitSet?: Set<Enemy> };

const VIEW_W = 480;
const VIEW_H = 272;
const POWER_MS = 8000;

export class PlatformerScene extends Phaser.Scene {
  private init_!: LevelInit;
  private hero!: HeroStats;
  private player!: Spr;
  private pBody!: Body;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private shots!: Phaser.Physics.Arcade.Group;
  private inks!: Phaser.Physics.Arcade.Group;
  private enemies: Enemy[] = [];
  private pickups: Pickup[] = [];
  private holes: Wormhole[] = [];
  private exit!: Spr;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private stars!: Phaser.GameObjects.Particles.ParticleEmitter;
  private bgStars: Phaser.GameObjects.TileSprite[] = [];
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

  private worldW = 0;
  private worldH = 0;
  private hearts = 0;
  private score = 0;
  private fixed = 0;
  private shield = false;
  private shieldBubble!: Phaser.GameObjects.Arc;
  private power: { kind: "overcharge" | "jetpack"; until: number } | null = null;
  private airJumpsLeft = 0;
  private lastGrounded = 0;
  private jumpBufferedAt = -1000;
  private nextShotAt = 0;
  private invulnUntil = 0;
  private facing = 1;
  private checkpoint = { x: 0, y: 0 };
  private frozen = false; // math modal / level end / game over
  private boss: Enemy | null = null;
  private bossAwake = false;
  private arenaX = 0;
  private exitOpen = false;
  private lastHudPower = 0;
  private playerReady = false;

  constructor() {
    super("level");
  }

  init(data: LevelInit) {
    this.init_ = data;
    this.hero = HEROES[data.hero];
    this.score = data.score;
    this.hearts = this.hero.hearts;
    this.enemies = [];
    this.pickups = [];
    this.holes = [];
    this.fixed = 0;
    this.shield = false;
    this.power = null;
    this.frozen = false;
    this.boss = null;
    this.bossAwake = false;
    this.exitOpen = false;
    this.playerReady = false;
  }

  preload() {
    preloadAll(this);
  }

  create() {
    const level = LEVELS[this.init_.level];
    const rows = level.map;
    const cols = Math.max(...rows.map((r) => r.length));
    this.worldW = cols * TILE;
    this.worldH = rows.length * TILE;

    this.makeTextures();

    // ── Backdrop: pixart nebula (fixed) + two parallax star layers
    this.add.image(0, 0, level.nebula).setOrigin(0).setScrollFactor(0).setDisplaySize(VIEW_W, VIEW_H).setDepth(-30);
    this.bgStars = [
      this.add.tileSprite(0, 0, VIEW_W, VIEW_H, "stars-far").setOrigin(0).setScrollFactor(0).setDepth(-20),
      this.add.tileSprite(0, 0, VIEW_W, VIEW_H, "stars-near").setOrigin(0).setScrollFactor(0).setDepth(-19),
    ];

    // ── Physics world: open bottom so pits are deadly
    this.physics.world.setBounds(0, 0, this.worldW, this.worldH + 200, true, true, true, false);
    this.platforms = this.physics.add.staticGroup();
    this.shots = this.physics.add.group({ allowGravity: false });
    this.inks = this.physics.add.group({ allowGravity: false });

    let start = { x: 48, y: 200 };
    rows.forEach((row, r) => {
      [...row].forEach((ch, c) => {
        const x = c * TILE + TILE / 2;
        const cy = r * TILE + TILE / 2;
        const floorY = (r + 1) * TILE; // bottom of this cell
        switch (ch) {
          case "#": {
            const t = this.platforms.create(x, cy, level.tile) as Phaser.Physics.Arcade.Image;
            if (rows[r - 1]?.[c] === "#") t.setTint(0x8a86a8); // darker inside, bright top edge
            t.setDepth(5);
            break;
          }
          case "P":
            start = { x, y: floorY - 24 };
            break;
          case "S":
            this.spawnEnemy("squid", x, cy);
            break;
          case "D":
            this.spawnEnemy("drone", x, cy);
            break;
          case "V":
            this.spawnEnemy("droneV", x, cy);
            break;
          case "T":
            this.spawnEnemy("tentacle", x, floorY - ENEMY_ART.tentacle.size.height / 2);
            break;
          case "B":
            this.spawnEnemy("boss", x, cy);
            break;
          case "W":
            this.addWormhole(x, cy);
            break;
          case "E":
            this.exit = this.add.sprite(x, floorY - exitGate.size.height / 2, exitGate.key).setDepth(2);
            break;
          case "1":
            this.addPickup("overcharge", x, cy);
            break;
          case "2":
            this.addPickup("shield", x, cy);
            break;
          case "3":
            this.addPickup("jetpack", x, cy);
            break;
          case "4":
            this.addPickup("heart", x, cy);
            break;
        }
      });
    });
    if (this.boss) this.arenaX = Math.floor(this.boss.homeX / TILE - 20) * TILE;
    this.setExitLocked(true);

    // ── Player (pixart rigged sprite with idle/walk/gallop)
    const art = HERO_ART[this.hero.id];
    this.player = art.add(this, start.x, start.y).setDepth(10);
    this.physics.add.existing(this.player);
    this.pBody = this.player.body as Body;
    this.pBody
      .setSize(art.body.width - 8, art.body.height - 4)
      .setOffset(art.body.offsetX + 4, art.body.offsetY + 4)
      .setCollideWorldBounds(true)
      .setMaxVelocityY(520);
    this.checkpoint = { ...start };
    this.playerReady = true;
    this.enemies.forEach((e) => this.bindContact(e));
    this.shieldBubble = this.add.circle(0, 0, 22, 0x7df9ff, 0.18).setStrokeStyle(1, 0xbdf3ff, 0.9).setDepth(11).setVisible(false);

    // ── Particles
    this.sparks = this.add.particles(0, 0, "spark", {
      speed: { min: 40, max: 160 }, lifespan: 450, scale: { start: 1.4, end: 0 }, emitting: false,
      tint: [0xffffff, 0x5ad1ff, 0xb36bff, 0x6dff8a],
    }).setDepth(20);
    this.stars = this.add.particles(0, 0, "star", {
      speed: { min: 50, max: 200 }, lifespan: 900, scale: { start: 1.5, end: 0 }, gravityY: 120, emitting: false,
      tint: [0xffd23f, 0x5ad1ff, 0xffffff],
    }).setDepth(20);

    // ── Collisions
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.shots, this.platforms, (s) => (s as Shot).destroy());
    this.physics.add.overlap(this.inks, this.platforms, (i) => this.popInk(i as Phaser.Physics.Arcade.Image));
    this.physics.add.overlap(this.inks, this.player, (_p, i) => {
      this.popInk(i as Phaser.Physics.Arcade.Image);
      this.hurt();
    });

    // ── Camera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.worldW, this.worldH);
    cam.startFollow(this.player, true, 0.12, 0.12);
    cam.setDeadzone(60, 40);
    cam.fadeIn(400);

    // ── Input
    const kb = this.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.keys = kb.addKeys("W,A,S,D,J,Z,K,ENTER,SPACE") as Record<string, Phaser.Input.Keyboard.Key>;
    if (!isTouchDevice()) this.input.on("pointerdown", () => this.tryShoot()); // phones use the ATTACK button
    // fire on keydown too, so even a super-quick tap always shoots (holding auto-fires in update)
    for (const k of ["J", "Z", "ENTER"]) kb.on(`keydown-${k}`, () => this.tryShoot());

    // ── React bridge
    const onSolved = () => this.onWormholeSolved();
    const onCancel = () => this.onMathCancel();
    EventBus.on("wormhole-solved", onSolved);
    EventBus.on("math-cancel", onCancel);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      EventBus.off("wormhole-solved", onSolved);
      EventBus.off("math-cancel", onCancel);
    });

    this.emitHud();
    EventBus.emit("boss", null);
    EventBus.emit("toast", level.name);
  }

  // ───────────────────────────────────────────── setup helpers

  private makeTextures() {
    if (this.textures.exists("spark")) return;
    const g = this.make.graphics({}, false);
    // tiny particles
    g.fillStyle(0xffffff).fillRect(0, 0, 2, 2);
    g.generateTexture("spark", 2, 2).clear();
    g.fillStyle(0xffffff).fillRect(1, 0, 1, 3).fillRect(0, 1, 3, 1);
    g.generateTexture("star", 3, 3).clear();
    // Static Bark: electric crescent
    g.lineStyle(2, 0x5ad1ff).beginPath().arc(2, 10, 9, -1.1, 1.1).strokePath();
    g.lineStyle(1, 0xffffff).beginPath().arc(4, 10, 7, -0.9, 0.9).strokePath();
    g.generateTexture("bark", 14, 20).clear();
    // Nano-Zap: laser bolt
    g.fillStyle(0xb36bff).fillRect(0, 0, 14, 4).fillStyle(0xffffff).fillRect(3, 1, 10, 2);
    g.generateTexture("zap", 14, 4).clear();
    // Ink blob
    g.fillStyle(0x1f8a3d).fillCircle(4, 4, 4).fillStyle(0x6dff8a).fillCircle(3, 3, 2);
    g.generateTexture("ink", 8, 8).clear();
    g.destroy();
    // star fields for parallax
    for (const [key, n, col] of [["stars-far", 50, 0x9aa4ff], ["stars-near", 22, 0xffffff]] as const) {
      const sg = this.make.graphics({}, false);
      for (let i = 0; i < n; i++) {
        sg.fillStyle(col, Phaser.Math.FloatBetween(0.4, 1));
        const s = key === "stars-near" && i % 4 === 0 ? 2 : 1;
        sg.fillRect(Phaser.Math.Between(0, 255), Phaser.Math.Between(0, 255), s, s);
      }
      sg.generateTexture(key, 256, 256);
      sg.destroy();
    }
  }

  private spawnEnemy(kind: EnemyKind, x: number, y: number) {
    const key =
      kind === "squid" || kind === "mini" ? ENEMY_ART.jarSquid.key
      : kind === "boss" ? ENEMY_ART.boss.key
      : kind === "tentacle" ? ENEMY_ART.tentacle.key
      : ENEMY_ART.drone.key;
    const sprite = this.add.sprite(x, y, key).setDepth(kind === "tentacle" ? 1 : 8);
    if (kind === "mini") sprite.setScale(0.7);
    this.physics.add.existing(sprite);
    const body = sprite.body as Body;
    body.setAllowGravity(false);
    body.moves = false; // scripted movement; overlaps still work
    if (kind === "boss") body.setSize(sprite.width * 0.7, sprite.height * 0.8);
    const hp = { squid: 3, mini: 1, drone: 2, droneV: 2, tentacle: 999, boss: 30 }[kind];
    const e: Enemy = {
      kind, sprite, hp, maxHp: hp, homeX: x, homeY: y,
      t: Math.random() * 6, nextShot: this.time.now + 1500 + Math.random() * 1500,
      nextSpawn: 0, dangerous: true, dead: false,
    };
    this.enemies.push(e);
    if (kind === "boss") this.boss = e;

    this.physics.add.overlap(this.shots, sprite, (_s, shotObj) => this.hitEnemy(e, shotObj as Shot));
    if (this.playerReady) this.bindContact(e);
    return e;
  }

  private bindContact(e: Enemy) {
    this.physics.add.overlap(this.player, e.sprite, () => {
      if (e.dangerous && !e.dead) this.hurt(e.sprite.x);
    });
  }

  private addPickup(kind: PowerKind, x: number, y: number) {
    const sprite = POWER_ART[kind].add(this, x, y).setDepth(6);
    this.pickups.push({ kind, sprite, taken: false });
  }

  private addWormhole(x: number, y: number) {
    const sprite = this.add.sprite(x, y, wormhole.key).setDepth(2);
    this.tweens.add({ targets: sprite, angle: -360, duration: 2400, repeat: -1 });
    this.tweens.add({ targets: sprite, scale: 1.06, duration: 180, yoyo: true, repeat: -1, ease: "Stepped" });
    this.holes.push({ sprite, fixed: false, armed: true });
  }

  // ───────────────────────────────────────────── main loop

  update(time: number, delta: number) {
    const cam = this.cameras.main;
    this.bgStars[0].tilePositionX = cam.scrollX * 0.15;
    this.bgStars[1].tilePositionX = cam.scrollX * 0.35;
    this.bgStars[1].tilePositionY = cam.scrollY * 0.2;
    if (this.frozen) return;

    const dt = delta / 1000;
    this.updatePlayer(time);
    this.updateEnemies(time, dt);
    this.checkTouches();
    this.updatePower(time);

    // fell into a pit
    if (this.player.y > this.worldH + 60) this.fellInPit();

    this.shieldBubble.setPosition(this.player.x, this.player.y + 2);
  }

  private updatePlayer(time: number) {
    const k = this.keys;
    const left = this.cursors.left.isDown || k.A.isDown || touch.left;
    const right = this.cursors.right.isDown || k.D.isDown || touch.right;
    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(k.W) ||
      Phaser.Input.Keyboard.JustDown(k.SPACE) ||
      Phaser.Input.Keyboard.JustDown(k.K) ||
      touch.jumpPressed;
    touch.jumpPressed = false;
    const jumpHeld = this.cursors.up.isDown || k.W.isDown || k.SPACE.isDown || k.K.isDown || touch.jumpHeld;
    const shoot = k.J.isDown || k.Z.isDown || k.ENTER.isDown || touch.shootHeld || touch.shootPressed;
    touch.shootPressed = false;

    const b = this.pBody;
    const onGround = b.blocked.down || b.touching.down;
    if (onGround) {
      this.lastGrounded = time;
      this.airJumpsLeft = this.hero.airJumps + (this.power?.kind === "jetpack" ? 2 : 0);
    }

    // horizontal
    const speed = this.hero.speed * (this.power?.kind === "jetpack" ? 1.1 : 1);
    if (left && !right) {
      b.setVelocityX(-speed);
      this.facing = -1;
    } else if (right && !left) {
      b.setVelocityX(speed);
      this.facing = 1;
    } else {
      b.setVelocityX(b.velocity.x * 0.7);
      if (Math.abs(b.velocity.x) < 5) b.setVelocityX(0);
    }
    this.player.setFlipX(this.facing < 0);

    // jumping: coyote time + jump buffer make it kid-friendly
    if (jumpPressed) this.jumpBufferedAt = time;
    const buffered = time - this.jumpBufferedAt < 120;
    if (buffered) {
      if (time - this.lastGrounded < 90) {
        b.setVelocityY(-this.hero.jump);
        this.lastGrounded = -1000;
        this.jumpBufferedAt = -1000;
        sfx.jump();
      } else if (jumpPressed && this.airJumpsLeft > 0) {
        b.setVelocityY(-this.hero.jump * 0.92);
        this.airJumpsLeft--;
        this.jumpBufferedAt = -1000;
        this.sparks.explode(8, this.player.x, this.player.y + 16);
        sfx.doubleJump();
      }
    }
    // short hop when releasing jump early
    if (!jumpHeld && b.velocity.y < -120) b.setVelocityY(b.velocity.y * 0.85);

    // jetpack = low gravity
    b.setGravityY(this.power?.kind === "jetpack" ? -380 : 0);

    if (shoot) this.tryShoot();

    // animation
    const art = HERO_ART[this.hero.id];
    const moving = Math.abs(b.velocity.x) > 10;
    if (!onGround) {
      this.player.anims.pause();
    } else {
      const anim = moving ? `${art.key}-${this.hero.id === "felicette" ? "gallop" : "walk"}` : `${art.key}-idle`;
      if (this.player.anims.currentAnim?.key !== anim || this.player.anims.isPaused) this.player.play(anim, true);
    }

    // blink while invulnerable
    this.player.setAlpha(time < this.invulnUntil ? (Math.floor(time / 80) % 2 ? 0.35 : 1) : 1);
  }

  private tryShoot() {
    if (this.frozen) return;
    const now = this.time.now;
    if (now < this.nextShotAt) return;
    const over = this.power?.kind === "overcharge";
    const isLeica = this.hero.id === "leica";
    this.nextShotAt = now + 280 * (over ? 0.45 : 1); // same fire rate for both heroes
    const x = this.player.x + this.facing * 18;
    const y = this.player.y + 2;
    const shot = this.shots.create(x, y, isLeica ? "bark" : "zap") as Shot;
    shot.setDepth(12).setFlipX(this.facing < 0);
    (shot.body as Body).setAllowGravity(false);
    shot.setVelocityX(this.facing * (isLeica ? 400 : 430));
    shot.dmg = 1 + (over ? 1 : 0);
    shot.pierce = isLeica;
    shot.hitSet = new Set();
    if (over) shot.setTint(0xffd23f);
    if (isLeica) {
      shot.setScale(0.8);
      this.tweens.add({ targets: shot, scale: 1.4, duration: 800 });
      this.tweens.add({ targets: shot, alpha: 0.55, duration: 800, ease: "Quad.easeIn" });
      sfx.bark();
    } else {
      sfx.zap();
    }
    this.time.delayedCall(isLeica ? 800 : 750, () => shot.destroy()); // both reach ~320px
  }

  private updateEnemies(time: number, dt: number) {
    const px = this.player.x;
    const py = this.player.y;
    if (this.boss && !this.bossAwake && px > this.arenaX) {
      this.bossAwake = true;
      sfx.boss();
      this.cameras.main.shake(400, 0.006);
      EventBus.emit("toast", "⚠ OVERLORD CEPHALOPOD ⚠");
      EventBus.emit("boss", { hp: this.boss.hp, max: this.boss.maxHp });
    }

    for (const e of this.enemies) {
      if (e.dead) continue;
      e.t += dt;
      const s = e.sprite;
      switch (e.kind) {
        case "squid":
        case "mini": {
          const range = e.kind === "mini" ? 50 : 32;
          s.x = e.homeX + Math.sin(e.t * 0.8) * range;
          s.y = e.homeY + Math.sin(e.t * 2.6) * 5;
          s.setFlipX(px > s.x); // monsters face left by default
          const near = Math.abs(px - s.x) < 230 && Math.abs(py - s.y) < 150;
          if (near && time > e.nextShot) {
            e.nextShot = time + (e.kind === "mini" ? 3200 : 2400);
            this.fireInk(s.x, s.y, Math.atan2(py - s.y, px - s.x), 105);
          }
          break;
        }
        case "drone":
          s.x = e.homeX + Math.sin(e.t * 1.4) * 42;
          s.y = e.homeY + Math.sin(e.t * 5) * 2;
          s.setFlipX(Math.cos(e.t * 1.4) > 0);
          break;
        case "droneV":
          s.y = e.homeY + Math.sin(e.t * 1.3) * 40;
          s.setFlipX(px > s.x);
          break;
        case "tentacle": {
          // pops up and down: 1.4s up, 1.6s hidden in the pipe below the floor
          const phase = e.t % 3;
          const up = phase < 1.4;
          const target = up ? 0 : 26;
          const cur = s.y - e.homeY;
          s.y = e.homeY + Phaser.Math.Linear(cur, target, 0.2);
          e.dangerous = s.y - e.homeY < 12;
          break;
        }
        case "boss": {
          if (!this.bossAwake) break;
          const half = (this.worldW - this.arenaX) / 2 - 70;
          const cx = this.arenaX + (this.worldW - this.arenaX) / 2 + 20;
          s.x = cx + Math.sin(e.t * 0.45) * half;
          s.y = e.homeY + Math.sin(e.t * 1.3) * 22;
          s.setFlipX(px > s.x);
          if (time > e.nextShot) {
            e.nextShot = time + (e.hp < e.maxHp / 2 ? 1900 : 2600);
            const a = Math.atan2(py - s.y, px - s.x);
            for (const off of [-0.32, 0, 0.32]) this.fireInk(s.x, s.y + 10, a + off, 120);
          }
          if (time > e.nextSpawn) {
            e.nextSpawn = time + 7000;
            const minis = this.enemies.filter((m) => m.kind === "mini" && !m.dead).length;
            if (minis < 3) {
              const m = this.spawnEnemy("mini", s.x, s.y + 30);
              m.homeY = Phaser.Math.Clamp(s.y + 40, 100, this.worldH - 80);
              this.sparks.explode(12, s.x, s.y + 30);
            }
          }
          break;
        }
      }
    }
  }

  private fireInk(x: number, y: number, angle: number, speed: number) {
    const ink = this.inks.create(x, y, "ink") as Phaser.Physics.Arcade.Image;
    ink.setDepth(9);
    (ink.body as Body).setAllowGravity(false).setCircle(3, 1, 1);
    ink.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
    this.time.delayedCall(4000, () => ink.destroy());
    sfx.ink();
  }

  private popInk(ink: Phaser.Physics.Arcade.Image) {
    if (!ink.active) return;
    this.sparks.explode(5, ink.x, ink.y);
    ink.destroy();
  }

  private hitEnemy(e: Enemy, shot: Shot) {
    if (e.dead || !shot.active || shot.hitSet?.has(e)) return;
    shot.hitSet?.add(e);
    if (!shot.pierce) shot.destroy();
    this.sparks.explode(6, e.sprite.x, e.sprite.y);
    if (e.kind === "tentacle") {
      sfx.enemyHit();
      return;
    }
    if (e.kind === "boss" && !this.bossAwake) return;
    e.hp -= shot.dmg ?? 1;
    e.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(70, () => e.sprite.active && e.sprite.clearTint());
    sfx.enemyHit();
    if (e.kind === "boss") EventBus.emit("boss", { hp: Math.max(0, e.hp), max: e.maxHp });
    if (e.hp <= 0) this.killEnemy(e);
  }

  private killEnemy(e: Enemy) {
    e.dead = true;
    const { x, y } = e.sprite;
    const points = { squid: 100, mini: 50, drone: 75, droneV: 75, tentacle: 0, boss: 2000 }[e.kind];
    this.addScore(points, x, y);
    sfx.enemyDie();
    if (e.kind === "boss") {
      this.cameras.main.shake(800, 0.012);
      for (let i = 0; i < 6; i++) {
        this.time.delayedCall(i * 140, () => {
          this.sparks.explode(30, x + Phaser.Math.Between(-30, 30), y + Phaser.Math.Between(-40, 40));
          sfx.enemyDie();
        });
      }
      this.tweens.add({ targets: e.sprite, alpha: 0, scale: 1.4, angle: 20, duration: 900, onComplete: () => e.sprite.destroy() });
      for (const m of this.enemies) if (m.kind === "mini" && !m.dead) this.killEnemy(m);
      EventBus.emit("boss", null);
      EventBus.emit("toast", "OVERLORD DEFEATED!");
      this.inks.clear(true, true);
      this.checkExit();
      return;
    }
    this.sparks.explode(20, x, y);
    e.sprite.destroy();
    // sometimes enemies drop a treat
    if (e.kind !== "mini" && Math.random() < 0.2) {
      const kinds: PowerKind[] = ["heart", "shield", "overcharge"];
      this.addPickup(kinds[Phaser.Math.Between(0, 2)], x, y);
    }
  }

  private checkTouches() {
    const p = this.player;
    // pickups
    for (const pu of this.pickups) {
      if (pu.taken) continue;
      if (Phaser.Math.Distance.Between(p.x, p.y, pu.sprite.x, pu.sprite.y) < 22) {
        pu.taken = true;
        this.stars.explode(14, pu.sprite.x, pu.sprite.y);
        pu.sprite.destroy();
        this.collect(pu.kind);
      }
    }
    // wormholes
    for (const h of this.holes) {
      const d = Phaser.Math.Distance.Between(p.x, p.y, h.sprite.x, h.sprite.y);
      if (!h.armed && d > 44) h.armed = true;
      if (!h.fixed && h.armed && d < 24) {
        this.openMath(h);
        return;
      }
    }
    // exit
    if (this.exitOpen && Math.abs(p.x - this.exit.x) < 14 && Math.abs(p.y - this.exit.y) < 30) this.finishLevel();
  }

  private collect(kind: PowerKind) {
    sfx.power();
    switch (kind) {
      case "heart":
        this.hearts = Math.min(this.hero.hearts, this.hearts + 1);
        EventBus.emit("toast", "+1 Heart!");
        break;
      case "shield":
        this.shield = true;
        this.shieldBubble.setVisible(true);
        EventBus.emit("toast", "Bubble Shield!");
        break;
      case "overcharge":
        this.power = { kind: "overcharge", until: this.time.now + POWER_MS };
        EventBus.emit("toast", "STATIC OVERCHARGE!");
        break;
      case "jetpack":
        this.power = { kind: "jetpack", until: this.time.now + POWER_MS };
        EventBus.emit("toast", this.hero.id === "leica" ? "ROCKET KIBBLE!" : "CATNIP THRUSTER!");
        break;
    }
    this.addScore(25);
  }

  private updatePower(time: number) {
    if (this.power) {
      if (this.power.kind === "overcharge" && Math.random() < 0.3) {
        this.sparks.emitParticleAt(this.player.x + Phaser.Math.Between(-12, 12), this.player.y + Phaser.Math.Between(-14, 14), 1);
      }
      if (this.power.kind === "jetpack" && !this.pBody.blocked.down && Math.random() < 0.6) {
        this.stars.emitParticleAt(this.player.x - this.facing * 10, this.player.y + 14, 1);
      }
      if (time > this.power.until) {
        this.power = null;
        this.emitHud();
      } else if (time - this.lastHudPower > 100) {
        this.lastHudPower = time;
        this.emitHud();
      }
    }
  }

  // ───────────────────────────────────────────── damage

  private hurt(fromX?: number) {
    const now = this.time.now;
    if (this.frozen || now < this.invulnUntil) return;
    this.invulnUntil = now + 1200;
    const dir = fromX === undefined ? -this.facing : Math.sign(this.player.x - fromX) || 1;
    this.pBody.setVelocity(dir * 160, -200);
    if (this.shield) {
      this.shield = false;
      this.shieldBubble.setVisible(false);
      this.sparks.explode(24, this.player.x, this.player.y);
      sfx.shieldPop();
      this.emitHud();
      return;
    }
    this.hearts--;
    sfx.hurt();
    this.cameras.main.shake(150, 0.005);
    this.emitHud();
    if (this.hearts <= 0) this.gameOver();
  }

  private fellInPit() {
    this.hearts--;
    sfx.hurt();
    this.emitHud();
    if (this.hearts <= 0) {
      this.gameOver();
      return;
    }
    this.player.setPosition(this.checkpoint.x, this.checkpoint.y);
    this.pBody.setVelocity(0, 0);
    this.invulnUntil = this.time.now + 1500;
    this.cameras.main.flash(200, 90, 40, 140);
  }

  private gameOver() {
    this.frozen = true;
    this.physics.pause();
    this.player.anims.pause();
    this.tweens.add({ targets: this.player, angle: 180, alpha: 0, y: this.player.y - 30, duration: 800 });
    this.time.delayedCall(900, () => EventBus.emit("game-over", { score: this.score }));
  }

  // ───────────────────────────────────────────── wormholes & exit

  private activeHole: Wormhole | null = null;

  private openMath(h: Wormhole) {
    this.activeHole = h;
    this.frozen = true;
    this.physics.pause();
    this.player.anims.pause();
    sfx.open();
    EventBus.emit("open-math", { level: this.init_.level });
  }

  private resume() {
    this.frozen = false;
    this.physics.resume();
    this.input.keyboard?.resetKeys();
    resetTouchInput();
  }

  private onWormholeSolved() {
    const h = this.activeHole;
    if (!h) return;
    this.activeHole = null;
    h.fixed = true;
    this.fixed++;
    h.sprite.setTexture(wormholeFixed.key);
    this.tweens.killTweensOf(h.sprite);
    h.sprite.setScale(1);
    this.tweens.add({ targets: h.sprite, angle: 360, duration: 4000, repeat: -1 });
    this.tweens.add({ targets: h.sprite, scale: { from: 1.5, to: 1 }, duration: 500, ease: "Back.easeOut" });
    this.stars.explode(40, h.sprite.x, h.sprite.y);
    this.hearts = Math.min(this.hero.hearts, this.hearts + 1);
    this.checkpoint = { x: h.sprite.x, y: h.sprite.y };
    this.addScore(500, h.sprite.x, h.sprite.y - 20);
    sfx.fix();
    EventBus.emit("toast", "WORMHOLE FIXED!");
    this.resume();
    this.checkExit();
  }

  private onMathCancel() {
    if (this.activeHole) this.activeHole.armed = false; // must step away before it reopens
    this.activeHole = null;
    this.resume();
  }

  private checkExit() {
    const holesDone = this.fixed === this.holes.length;
    const bossDone = !this.boss || this.boss.dead;
    if (holesDone && bossDone && !this.exitOpen) {
      this.setExitLocked(false);
      EventBus.emit("toast", "EXIT GATE OPEN! →");
    } else if (holesDone && !bossDone) {
      EventBus.emit("toast", "Defeat the Overlord to open the gate!");
    }
  }

  private setExitLocked(locked: boolean) {
    if (!this.exit) return;
    this.exitOpen = !locked;
    if (locked) {
      this.exit.setAlpha(0.45).setTint(0x555577);
    } else {
      this.exit.setAlpha(1).clearTint();
      this.stars.explode(30, this.exit.x, this.exit.y);
      this.tweens.add({ targets: this.exit, scaleX: 1.08, duration: 300, yoyo: true, repeat: -1 });
    }
    this.emitHud();
  }

  private finishLevel() {
    this.frozen = true;
    this.physics.pause();
    sfx.win();
    this.addScore(1000);
    this.tweens.add({
      targets: this.player, x: this.exit.x, y: this.exit.y, scale: 0, alpha: 0, angle: 360, duration: 700,
      onComplete: () => {
        this.cameras.main.fadeOut(500, 11, 8, 32);
        this.time.delayedCall(550, () => EventBus.emit("level-complete", { score: this.score }));
      },
    });
  }

  // ───────────────────────────────────────────── HUD

  private addScore(n: number, x?: number, y?: number) {
    this.score += n;
    if (x !== undefined && y !== undefined && n > 0) {
      const t = this.add.text(x, y, `+${n}`, { fontFamily: '"Press Start 2P"', fontSize: "8px", color: "#ffd23f" })
        .setOrigin(0.5).setDepth(30).setResolution(4);
      this.tweens.add({ targets: t, y: y - 24, alpha: 0, duration: 900, onComplete: () => t.destroy() });
    }
    this.emitHud();
  }

  private emitHud() {
    const hud: HudState = {
      hearts: this.hearts,
      maxHearts: this.hero.hearts,
      score: this.score,
      fixed: this.fixed,
      wormholes: this.holes.length,
      shield: this.shield,
      power: this.power
        ? { kind: this.power.kind, left: Math.max(0, this.power.until - this.time.now), total: POWER_MS }
        : null,
      exitOpen: this.exitOpen,
    };
    EventBus.emit("hud", hud);
  }
}
