import Phaser from 'phaser';
import { COLORS, STORAGE_KEYS } from '../config/gameConfig';
import type { GameSessionData } from '../types';

export class TitleScene extends Phaser.Scene {
  private promptText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'TitleScene' });
  }

  preload(): void {
    // No assets needed for text-based game
  }

  create(): void {
    const { width, height } = this.scale;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, COLORS.BACKGROUND);

    // Scanline overlay
    this.createScanlines(width, height);

    // Title
    this.add
      .text(width / 2, height * 0.18, 'R E G S H O O T E R', {
        fontSize: '48px',
        fontFamily: 'monospace',
        color: '#00ff00',
      })
      .setOrigin(0.5);

    // Subtitle
    this.add
      .text(width / 2, height * 0.3, 'Regex でサーバーログを撃ち落とせ！', {
        fontSize: '18px',
        fontFamily: 'monospace',
        color: '#88ff88',
      })
      .setOrigin(0.5);

    // Rules box
    const rulesY = height * 0.43;
    const boxW = 460;
    const boxH = 80;
    this.add.rectangle(width / 2, rulesY, boxW, boxH, 0x001100).setStrokeStyle(1, 0x004400);
    this.add
      .text(
        width / 2,
        rulesY,
        '攻撃を落とす → +1点\nアイテムに当てる → -1点\n攻撃を受ける → HP -1',
        {
          fontSize: '14px',
          fontFamily: 'monospace',
          color: '#00ff00',
          align: 'left',
          lineSpacing: 4,
        }
      )
      .setOrigin(0.5);

    // Blink prompt
    this.promptText = this.add
      .text(width / 2, height * 0.63, '[ PUSH SPACE TO START ]', {
        fontSize: '22px',
        fontFamily: 'monospace',
        color: '#ffff00',
      })
      .setOrigin(0.5);

    // Hi-Score
    const hiScore = parseInt(localStorage.getItem(STORAGE_KEYS.HISCORE) ?? '0', 10);
    this.add
      .text(width / 2, height * 0.76, `Hi-Score: ${String(hiScore).padStart(6, '0')}`, {
        fontSize: '20px',
        fontFamily: 'monospace',
        color: '#ffaa00',
      })
      .setOrigin(0.5);

    // Input
    this.input.keyboard!.once('keydown-SPACE', () => this.startGame());
    this.input.once('pointerdown', () => this.startGame());
  }

  update(time: number): void {
    // Blink every 0.8s
    this.promptText.setVisible(Math.floor(time / 800) % 2 === 0);
  }

  private createScanlines(width: number, height: number): void {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x000000, 0.15);
    for (let y = 0; y < height; y += 4) {
      graphics.lineBetween(0, y, width, y);
    }
  }

  private startGame(): void {
    const data: GameSessionData = { stage: 1, score: 0, hp: 3 };
    this.scene.start('GameScene', data);
  }
}
