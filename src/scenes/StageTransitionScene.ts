import Phaser from 'phaser';
import type { GameSessionData } from '../types';

export class StageTransitionScene extends Phaser.Scene {
  constructor() {
    super({ key: 'StageTransitionScene' });
  }

  create(data: GameSessionData & { stageScore: number }): void {
    const { width, height } = this.scale;
    const clearedStage = data.stage - 1;

    // Clear text with scale animation
    const clearText = this.add
      .text(width / 2, height * 0.3, `STAGE ${clearedStage}  CLEAR !!`, {
        fontSize: '48px',
        fontFamily: 'monospace',
        color: '#ffff00',
      })
      .setOrigin(0.5)
      .setScale(0.1);

    this.tweens.add({
      targets: clearText,
      scaleX: 1,
      scaleY: 1,
      duration: 400,
      ease: 'Back.easeOut',
    });

    // Stage score
    this.add
      .text(width / 2, height * 0.45, `Score this stage: ${data.stageScore}`, {
        fontSize: '20px',
        fontFamily: 'monospace',
        color: '#00ff00',
      })
      .setOrigin(0.5);

    // Next stage info
    this.add
      .text(width / 2, height * 0.58, `STAGE ${data.stage} START`, {
        fontSize: '28px',
        fontFamily: 'monospace',
        color: '#00ff00',
      })
      .setOrigin(0.5);

    // Warning text
    const warnings: Record<number, string> = {
      2: 'SPEED INCREASED. C-TYPE TRAPS ADDED.',
      3: 'MAX SPEED. DUMMY BUTTONS ADDED. GOOD LUCK.',
    };
    const warning = warnings[data.stage];
    if (warning) {
      this.add
        .text(width / 2, height * 0.68, warning, {
          fontSize: '14px',
          fontFamily: 'monospace',
          color: '#ff4444',
        })
        .setOrigin(0.5);
    }

    // Auto transition after 2s
    this.time.delayedCall(2000, () => {
      this.scene.start('GameScene', data);
    });
  }
}
