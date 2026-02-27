import Phaser from 'phaser';
import { STORAGE_KEYS } from '../config/gameConfig';
import type { GameOverData } from '../types';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  create(data: GameOverData): void {
    const { width, height } = this.scale;

    // Update hi-score
    const prevHi = parseInt(localStorage.getItem(STORAGE_KEYS.HISCORE) ?? '0', 10);
    const isNewRecord = data.score > prevHi;
    if (isNewRecord) {
      localStorage.setItem(STORAGE_KEYS.HISCORE, String(data.score));
    }
    localStorage.setItem(STORAGE_KEYS.LAST_SCORE, String(data.score));

    // Main result text with entrance animation
    const resultText = data.cleared ? 'ALL STAGES CLEARED!!' : 'GAME OVER';
    const resultColor = data.cleared ? '#ffff00' : '#ff4444';
    const resultObj = this.add
      .text(width / 2, height * 0.15, resultText, {
        fontSize: '40px',
        fontFamily: 'monospace',
        color: resultColor,
      })
      .setOrigin(0.5)
      .setScale(0.1);
    this.tweens.add({
      targets: resultObj,
      scaleX: 1,
      scaleY: 1,
      duration: 500,
      ease: 'Back.easeOut',
    });

    // Score label
    this.add
      .text(width / 2, height * 0.28, 'FINAL SCORE', {
        fontSize: '18px',
        fontFamily: 'monospace',
        color: '#00ff00',
      })
      .setOrigin(0.5);

    // Score count-up animation
    const scoreText = this.add
      .text(width / 2, height * 0.37, '000000', {
        fontSize: '48px',
        fontFamily: 'monospace',
        color: '#ffff00',
      })
      .setOrigin(0.5);

    this.tweens.addCounter({
      from: 0,
      to: data.score,
      duration: 1000,
      onUpdate: (tween) => {
        scoreText.setText(String(Math.floor(tween.getValue() ?? 0)).padStart(6, '0'));
      },
    });

    // New record
    if (isNewRecord) {
      this.add
        .text(width / 2, height * 0.47, '★ NEW RECORD! ★', {
          fontSize: '20px',
          fontFamily: 'monospace',
          color: '#ffaa00',
        })
        .setOrigin(0.5);
    } else {
      this.add
        .text(width / 2, height * 0.47, `Hi-Score: ${String(Math.max(prevHi, data.score)).padStart(6, '0')}`, {
          fontSize: '18px',
          fontFamily: 'monospace',
          color: '#ffaa00',
        })
        .setOrigin(0.5);
    }

    // Stats
    const statsY = height * 0.57;
    const statsLineH = 22;
    const stats = [
      `Enemies Downed:   ${data.stats.enemiesDownedTotal}`,
      `Items Collected:  ${data.stats.itemsCollectedTotal}`,
      `Items Misfired:   ${data.stats.itemsMisfiredTotal}`,
      `Stages Cleared:   ${data.stats.stagesCleared}`,
    ];
    stats.forEach((line, i) => {
      this.add
        .text(width / 2, statsY + i * statsLineH, line, {
          fontSize: '16px',
          fontFamily: 'monospace',
          color: '#88ff88',
        })
        .setOrigin(0.5);
    });

    // Retry prompt (blink)
    const retryText = this.add
      .text(width / 2, height * 0.88, '[ PUSH SPACE TO RETRY ]', {
        fontSize: '20px',
        fontFamily: 'monospace',
        color: '#ffff00',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: retryText,
      alpha: 0,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    // Input (wait 1s before enabling)
    this.time.delayedCall(1000, () => {
      this.input.keyboard!.once('keydown-SPACE', () => this.scene.start('TitleScene'));
      this.input.once('pointerdown', () => this.scene.start('TitleScene'));
    });
  }
}
