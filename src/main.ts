import Phaser from 'phaser';
import { GAME_CONFIG, COLORS } from './config/gameConfig';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { StageTransitionScene } from './scenes/StageTransitionScene';
import { GameOverScene } from './scenes/GameOverScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_CONFIG.WIDTH,
  height: GAME_CONFIG.HEIGHT,
  backgroundColor: COLORS.BACKGROUND,
  scene: [TitleScene, GameScene, StageTransitionScene, GameOverScene],
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    pixelArt: false,
    antialias: true,
  },
};

// Expose game instance for testing
(window as typeof window & { game: Phaser.Game }).game = new Phaser.Game(config);
