import Phaser from 'phaser';
import { GAME_CONFIG, COLORS } from '../config/gameConfig';
import { matchProjectile } from '../game/RegexMatcher';
import { ScoreManager } from '../game/ScoreManager';
import { ButtonManager } from '../game/ButtonManager';
import { ProjectileManager } from '../game/ProjectileManager';
import { ItemEffectManager } from '../game/ItemEffectManager';
import { getStageConfig } from '../data/stages';
import type { GameSessionData, GameOverData, RegexButton, Projectile, StageConfig } from '../types';

// ─── ProjectileSprite: visual wrapper ────────────────────────────────────────

interface ProjectileSprite {
  id: string;
  container: Phaser.GameObjects.Container;
  data: Projectile;
}

// ─── ButtonView: visual wrapper ───────────────────────────────────────────────

interface ButtonView {
  id: string;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  label: Phaser.GameObjects.Text;
  keyHint: Phaser.GameObjects.Text;
  cooldown: boolean;
  data: RegexButton;
}

// ─── GameScene ───────────────────────────────────────────────────────────────

export class GameScene extends Phaser.Scene {
  // Logic
  private scoreManager!: ScoreManager;
  private buttonManager!: ButtonManager;
  private projectileManager!: ProjectileManager;
  private itemEffectManager!: ItemEffectManager;

  // State
  private stageConfig!: StageConfig;
  private sessionData!: GameSessionData;
  private hp = 3;
  private timeRemaining: number = GAME_CONFIG.STAGE_DURATION;
  private spawnTimer = 0;
  private isGameEnding = false;
  private isCountingDown = false;

  // Stats
  private enemiesDownedThisSession = 0;
  private itemsCollectedThisSession = 0;
  private itemsMisfiredThisSession = 0;
  private stagesClearedThisSession = 0;

  // HUD
  private hpText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private stageText!: Phaser.GameObjects.Text;

  // Projectiles / Buttons
  private projectileSprites = new Map<string, ProjectileSprite>();
  private buttonViews: ButtonView[] = [];

  // Key bindings
  private numberKeys: Phaser.Input.Keyboard.Key[] = [];

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: GameSessionData): void {
    this.sessionData = data;
    this.hp = data.hp;
    this.timeRemaining = GAME_CONFIG.STAGE_DURATION;
    this.spawnTimer = 0;
    this.isGameEnding = false;
    this.isCountingDown = false;
    this.projectileSprites.clear();
    this.buttonViews = [];
    this.stageConfig = getStageConfig(data.stage);
  }

  create(): void {
    const { width, height } = this.scale;

    // Logic managers (must come first – updateHUD() is called inside createStatusBar)
    this.scoreManager = new ScoreManager();
    // Initialize with cumulative score from previous stages
    if (this.sessionData.score > 0) {
      this.scoreManager.addScore(this.sessionData.score);
    }
    this.buttonManager = new ButtonManager();
    this.projectileManager = new ProjectileManager();
    this.itemEffectManager = new ItemEffectManager(
      this.buttonManager,
      this.projectileManager,
      {
        onTimeReduction: (secs) => this.handleRushClear(secs),
        onButtonAdded: () => this.refreshButtonViews(),
      }
    );

    // Scanline background
    this.add.rectangle(width / 2, height / 2, width, height, COLORS.BACKGROUND);
    this.createScanlines(width, height);

    // Status bar (calls updateHUD → needs scoreManager)
    this.createStatusBar(width);

    // Divider line
    this.add.rectangle(width / 2, GAME_CONFIG.STATUS_BAR_HEIGHT, width, 2, 0x004400);

    // Player turret
    this.createPlayerTurret(width);

    // Floor line above buttons
    this.add.rectangle(width / 2, GAME_CONFIG.BUTTON_AREA_Y - 8, width, 1, 0x003300);

    // Init buttons (needs buttonManager)
    this.buttonManager.initialize(this.stageConfig);
    this.createButtonViews();

    // Keyboard 1-6
    this.numberKeys = [];
    for (let i = 1; i <= 6; i++) {
      const key = this.input.keyboard!.addKey(
        Phaser.Input.Keyboard.KeyCodes[`ONE` as keyof typeof Phaser.Input.Keyboard.KeyCodes] + (i - 1)
      );
      this.numberKeys.push(key);
    }

    // Timer countdown (every 1 second)
    this.time.addEvent({
      delay: 1000,
      callback: this.tickTimer,
      callbackScope: this,
      loop: true,
    });

    // Stage start countdown
    this.startCountdown();
  }

  update(_time: number, delta: number): void {
    if (this.isGameEnding || this.isCountingDown) return;

    // Spawn projectiles
    this.spawnTimer += delta;
    if (this.spawnTimer >= this.stageConfig.spawnIntervalMs) {
      this.spawnTimer = 0;
      this.trySpawn();
    }

    // Update projectile positions
    this.projectileManager.update(delta);
    this.syncProjectileSprites();

    // Check boundary hits
    this.checkBoundaryHits();

    // Keyboard number keys
    for (let i = 0; i < this.numberKeys.length; i++) {
      if (Phaser.Input.Keyboard.JustDown(this.numberKeys[i]!)) {
        const view = this.buttonViews[i];
        if (view && !view.cooldown) this.fireButton(view);
      }
    }
  }

  // ─── Spawning ────────────────────────────────────────────────────────────

  private trySpawn(): void {
    const proj = this.projectileManager.spawn(this.stageConfig, this.scale.width);
    if (!proj) return;

    const container = this.createProjectileSprite(proj);
    this.projectileSprites.set(proj.id, { id: proj.id, container, data: proj });
  }

  private createProjectileSprite(proj: Projectile): Phaser.GameObjects.Container {
    const isAttack = proj.projectileType === 'attack';
    const bgColor = isAttack ? COLORS.ATTACK_BG : COLORS.ITEM_BG;
    const textColor = isAttack ? '#ff4444' : '#44ff44';

    const label = this.add.text(0, 0, proj.displayText, {
      fontSize: '13px',
      fontFamily: 'monospace',
      color: textColor,
      padding: { x: 6, y: 3 },
    });
    const w = label.width + 12;
    const h = label.height + 6;
    label.setPosition(-w / 2 + 6, -h / 2 + 3);

    const bg = this.add.rectangle(0, 0, w, h, bgColor).setStrokeStyle(1, isAttack ? 0xff2222 : 0x22ff22);
    const arrow = this.add.text(0, h / 2 + 4, '▼', {
      fontSize: '8px',
      fontFamily: 'monospace',
      color: textColor,
    }).setOrigin(0.5);

    const container = this.add.container(proj.x, proj.y, [bg, label, arrow]);
    return container;
  }

  private syncProjectileSprites(): void {
    const logicMap = new Map(this.projectileManager.getProjectiles().map((p) => [p.id, p]));

    for (const [id, sprite] of this.projectileSprites) {
      const logic = logicMap.get(id);
      if (logic) {
        sprite.container.setPosition(logic.x, logic.y);
        sprite.data = logic;
      } else {
        sprite.container.destroy();
        this.projectileSprites.delete(id);
      }
    }
  }

  // ─── Firing ──────────────────────────────────────────────────────────────

  private fireButton(view: ButtonView): void {
    if (view.cooldown || this.isGameEnding || this.isCountingDown) return;

    // Start cooldown immediately
    this.startCooldown(view);

    // Press scale animation
    this.tweens.add({
      targets: [view.bg, view.label],
      scaleX: 0.92,
      scaleY: 0.92,
      duration: 60,
      yoyo: true,
      ease: 'Power1',
    });

    const regex = view.data.patternDef.regex;
    const projectiles = this.projectileManager.getProjectiles();
    const result = matchProjectile(regex, projectiles);

    // Bullet visual
    this.launchBullet(view, result.projectile ?? null);

    if (result.matched && result.projectile) {
      const target = result.projectile;
      const isAttack = target.projectileType === 'attack';

      if (isAttack) {
        this.scoreManager.addScore(1);
        this.enemiesDownedThisSession++;
        this.showFloatingText(target.x, target.y, '+1', '#ffff00');
        this.hitEffect(target.x, target.y, false);
      } else {
        this.scoreManager.addScore(-1);
        this.itemsMisfiredThisSession++;
        this.showFloatingText(target.x, target.y, '-1 MISFIRED', '#ff6666');
        this.hitEffect(target.x, target.y, true);
      }

      this.projectileManager.remove(target.id);
      this.updateHUD();
    }

    // Swap button pattern immediately
    const updated = this.buttonManager.pressButton(view.id);
    view.data = updated;
    view.label.setText(updated.patternDef.pattern);
  }

  private launchBullet(_view: ButtonView, target: Projectile | null): void {
    const { width } = this.scale;
    const startX = width / 2;
    const startY = GAME_CONFIG.PLAYER_Y;

    const bullet = this.add.rectangle(startX, startY, 4, 12, 0x00ff88);

    const endX = target ? target.x : startX + Phaser.Math.Between(-20, 20);
    const endY = target ? target.y : -20;

    this.tweens.add({
      targets: bullet,
      x: endX,
      y: endY,
      duration: 250,
      ease: 'Linear',
      onComplete: () => bullet.destroy(),
    });
  }

  private hitEffect(x: number, y: number, isMisfire: boolean): void {
    const color = isMisfire ? 0xff4444 : 0x00ff88;
    const particles: Phaser.GameObjects.Rectangle[] = [];
    for (let i = 0; i < 6; i++) {
      const p = this.add.rectangle(x, y, 4, 4, color);
      particles.push(p);
      this.tweens.add({
        targets: p,
        x: x + Phaser.Math.Between(-40, 40),
        y: y + Phaser.Math.Between(-40, 20),
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: 300,
        ease: 'Power2',
        onComplete: () => p.destroy(),
      });
    }
    void particles; // suppress unused warning
  }

  private startCooldown(view: ButtonView): void {
    view.cooldown = true;
    view.bg.setFillStyle(COLORS.BUTTON_COOLDOWN_BG);
    view.label.setColor('#336633');

    this.time.delayedCall(GAME_CONFIG.BUTTON_COOLDOWN_MS, () => {
      view.cooldown = false;
      view.bg.setFillStyle(COLORS.BUTTON_NORMAL_BG);
      view.label.setColor('#00ff00');
    });
  }

  // ─── Boundary / HP ───────────────────────────────────────────────────────

  private checkBoundaryHits(): void {
    const reached = this.projectileManager.getProjectilesAtBoundary();
    for (const proj of reached) {
      this.projectileManager.remove(proj.id);

      if (proj.projectileType === 'attack') {
        this.hp--;
        this.flashScreen(0xff0000, 0.4);
        if (this.hp <= 0) {
          this.hp = 0;
          this.updateHUD();
          this.endGame(false);
          return;
        }
      } else {
        // Item reached bottom: apply effect
        if (proj.itemEffect) {
          this.itemEffectManager.apply(proj.itemEffect);
          this.itemsCollectedThisSession++;
          this.showItemEffectText(proj.itemEffect.effectType);
        }
      }

      this.updateHUD();
    }
  }

  // ─── Timer ───────────────────────────────────────────────────────────────

  private tickTimer(): void {
    if (this.isGameEnding || this.isCountingDown) return;
    this.timeRemaining = Math.max(0, this.timeRemaining - 1);
    this.updateHUD();

    if (this.timeRemaining <= 0) {
      this.handleStageEnd();
    }
  }

  private handleRushClear(seconds: number): void {
    this.timeRemaining = Math.max(0, this.timeRemaining - seconds);
    this.showRushClear();
    this.updateHUD();

    if (this.timeRemaining <= 0) {
      this.handleStageEnd();
    }
  }

  private handleStageEnd(): void {
    const stage = this.sessionData.stage;
    if (stage < 3) {
      this.stagesClearedThisSession++;
      const stageScore = this.scoreManager.getScore() - this.sessionData.score;
      const nextData: GameSessionData & { stageScore: number } = {
        stage: (stage + 1) as 1 | 2 | 3,
        score: this.scoreManager.getScore(),
        hp: this.hp,
        stageScore,
      };
      this.isGameEnding = true;
      this.scene.start('StageTransitionScene', nextData);
    } else {
      this.stagesClearedThisSession++;
      this.endGame(true);
    }
  }

  private endGame(cleared: boolean): void {
    if (this.isGameEnding) return;
    this.isGameEnding = true;

    const data: GameOverData = {
      cleared,
      score: this.scoreManager.getScore(),
      stage: this.sessionData.stage,
      stats: {
        enemiesDownedTotal: this.enemiesDownedThisSession,
        itemsCollectedTotal: this.itemsCollectedThisSession,
        itemsMisfiredTotal: this.itemsMisfiredThisSession,
        stagesCleared: this.stagesClearedThisSession,
      },
    };

    this.time.delayedCall(500, () => {
      this.scene.start('GameOverScene', data);
    });
  }

  // ─── HUD ─────────────────────────────────────────────────────────────────

  private createStatusBar(width: number): void {
    this.add.rectangle(width / 2, GAME_CONFIG.STATUS_BAR_HEIGHT / 2, width, GAME_CONFIG.STATUS_BAR_HEIGHT, COLORS.STATUS_BG);

    this.hpText = this.add.text(12, GAME_CONFIG.STATUS_BAR_HEIGHT / 2, '', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#ff4444',
    }).setOrigin(0, 0.5);

    this.stageText = this.add.text(width * 0.35, GAME_CONFIG.STATUS_BAR_HEIGHT / 2, '', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#00ff00',
    }).setOrigin(0.5);

    this.scoreText = this.add.text(width * 0.6, GAME_CONFIG.STATUS_BAR_HEIGHT / 2, '', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#00ff00',
    }).setOrigin(0.5);

    this.timeText = this.add.text(width - 12, GAME_CONFIG.STATUS_BAR_HEIGHT / 2, '', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#ffff00',
    }).setOrigin(1, 0.5);

    this.updateHUD();
  }

  private updateHUD(): void {
    const hearts = '♥'.repeat(this.hp) + '♡'.repeat(Math.max(0, GAME_CONFIG.MAX_HP - this.hp));
    this.hpText.setText(`HP: ${hearts}`);
    this.stageText.setText(`STAGE: ${this.sessionData.stage}`);
    this.scoreText.setText(`SCORE: ${String(this.scoreManager.getScore()).padStart(4, '0')}`);
    this.timeText.setText(`TIME: ${String(this.timeRemaining).padStart(2, '0')}`);
  }

  // ─── Button views ────────────────────────────────────────────────────────

  private createButtonViews(): void {
    const buttons = this.buttonManager.getButtons();
    const { width, height } = this.scale;
    const btnW = 140;
    const btnH = 36;
    const btnGap = 8;
    const totalW = buttons.length * (btnW + btnGap) - btnGap;
    const startX = (width - totalW) / 2 + btnW / 2;
    const btnY = height - 28;

    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i]!;
      const x = startX + i * (btnW + btnGap);
      const view = this.createButtonView(btn, x, btnY, btnW, btnH, i + 1);
      this.buttonViews.push(view);
    }
  }

  private createButtonView(
    btn: RegexButton,
    x: number,
    y: number,
    w: number,
    h: number,
    keyNum: number
  ): ButtonView {
    const bg = this.add.rectangle(x, y, w, h, COLORS.BUTTON_NORMAL_BG).setStrokeStyle(1, 0x00aa00);
    const label = this.add.text(x, y, btn.patternDef.pattern, {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: '#00ff00',
    }).setOrigin(0.5);

    const keyHint = this.add.text(x - w / 2 + 5, y - h / 2 + 3, `[${keyNum}]`, {
      fontSize: '9px',
      fontFamily: 'monospace',
      color: '#336633',
    }).setOrigin(0, 0);

    const view: ButtonView = {
      id: btn.id,
      container: this.add.container(0, 0),
      bg,
      label,
      keyHint,
      cooldown: false,
      data: btn,
    };

    // Hover effects
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerover', () => {
      if (!view.cooldown) {
        bg.setFillStyle(COLORS.BUTTON_HOVER_BG);
        label.setColor('#88ff88');
      }
    });
    bg.on('pointerout', () => {
      if (!view.cooldown) {
        bg.setFillStyle(COLORS.BUTTON_NORMAL_BG);
        label.setColor('#00ff00');
      }
    });
    bg.on('pointerdown', () => {
      if (!view.cooldown) this.fireButton(view);
    });

    return view;
  }

  private refreshButtonViews(): void {
    // Destroy existing
    for (const v of this.buttonViews) {
      v.bg.destroy();
      v.label.destroy();
      v.keyHint.destroy();
    }
    this.buttonViews = [];
    this.createButtonViews();
  }

  // ─── Player ──────────────────────────────────────────────────────────────

  private createPlayerTurret(width: number): void {
    const y = GAME_CONFIG.PLAYER_Y;
    // Base platform
    this.add.rectangle(width / 2, y + 10, width, 3, 0x004400);
    // Turret body
    this.add.rectangle(width / 2, y, 24, 16, 0x006600).setStrokeStyle(1, 0x00ff00);
    // Barrel
    this.add.rectangle(width / 2, y - 18, 6, 20, 0x00aa00);
  }

  // ─── Effects / Text ──────────────────────────────────────────────────────

  private flashScreen(color: number, alpha: number): void {
    const { width, height } = this.scale;
    const flash = this.add.rectangle(width / 2, height / 2, width, height, color, alpha).setDepth(100);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 400,
      onComplete: () => flash.destroy(),
    });
  }

  private showFloatingText(x: number, y: number, msg: string, color: string): void {
    const text = this.add.text(x, y, msg, {
      fontSize: '16px',
      fontFamily: 'monospace',
      color,
    }).setOrigin(0.5).setDepth(50);

    this.tweens.add({
      targets: text,
      y: y - 50,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => text.destroy(),
    });
  }

  private showItemEffectText(effectType: string): void {
    const { width, height } = this.scale;
    const messages: Record<string, string> = {
      add_button: '+BUTTON!',
      slow_projectiles: 'SLOW!',
      time_reduction: 'RUSH CLEAR!',
    };
    const msg = messages[effectType] ?? 'ITEM!';
    const text = this.add.text(width / 2, height * 0.4, msg, {
      fontSize: '28px',
      fontFamily: 'monospace',
      color: '#44ff44',
    }).setOrigin(0.5).setDepth(60);

    this.tweens.add({
      targets: text,
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => text.destroy(),
    });
  }

  private showRushClear(): void {
    const { width, height } = this.scale;
    const text = this.add.text(width / 2, height / 2, '⚡ RUSH CLEAR! ⚡', {
      fontSize: '40px',
      fontFamily: 'monospace',
      color: '#ffff00',
    }).setOrigin(0.5).setDepth(70);

    this.tweens.add({
      targets: text,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 1200,
      ease: 'Back.easeIn',
      onComplete: () => text.destroy(),
    });
  }

  private startCountdown(): void {
    this.isCountingDown = true;
    const { width, height } = this.scale;
    const counts = ['3', '2', '1', 'GO!'];
    const interval = 700;

    counts.forEach((label, i) => {
      this.time.delayedCall(i * interval, () => {
        const isGo = label === 'GO!';
        const text = this.add
          .text(width / 2, height / 2, label, {
            fontSize: isGo ? '60px' : '80px',
            fontFamily: 'monospace',
            color: isGo ? '#00ff88' : '#ffff00',
          })
          .setOrigin(0.5)
          .setDepth(200)
          .setAlpha(0)
          .setScale(0.5);

        this.tweens.add({
          targets: text,
          alpha: 1,
          scaleX: 1,
          scaleY: 1,
          duration: 180,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: text,
              alpha: 0,
              scaleX: isGo ? 1.4 : 1.1,
              scaleY: isGo ? 1.4 : 1.1,
              duration: 350,
              delay: 200,
              ease: 'Power2',
              onComplete: () => text.destroy(),
            });
          },
        });
      });
    });

    this.time.delayedCall(counts.length * interval, () => {
      this.isCountingDown = false;
    });
  }

  private createScanlines(width: number, height: number): void {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x000000, 0.12);
    for (let y = 0; y < height; y += 4) {
      graphics.lineBetween(0, y, width, y);
    }
  }
}
