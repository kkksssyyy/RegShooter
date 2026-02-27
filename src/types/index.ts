export type ButtonType = 'A' | 'B' | 'C' | 'D';
export type ProjectileType = 'attack' | 'item';
export type ItemEffectType = 'add_button' | 'time_reduction' | 'slow_projectiles';

export interface PlayerState {
  hp: number;
  score: number;
  buttonsCount: number;
}

export interface RegexPatternDef {
  pattern: string;
  regex: RegExp;
  type: ButtonType;
  description: string;
}

export interface RegexButton {
  id: string;
  patternDef: RegexPatternDef;
  type: ButtonType;
  isActive: boolean;
}

export interface ItemEffect {
  effectType: ItemEffectType;
  value: number;
}

export interface Projectile {
  id: string;
  displayText: string;
  projectileType: ProjectileType;
  velocityY: number;
  x: number;
  y: number;
  itemEffect?: ItemEffect;
}

export interface StageConfig {
  stageNumber: 1 | 2 | 3;
  projectileSpeedBase: number;
  projectileSpeedVariance: number;
  spawnIntervalMs: number;
  maxProjectilesOnScreen: number;
  buttonComposition: ButtonComposition;
  attackRatio: number;
}

export interface ButtonComposition {
  A: number;
  B: number;
  C: number;
  D: number;
}

export interface GameSessionData {
  stage: 1 | 2 | 3;
  score: number;
  hp: number;
}

export interface GameOverData {
  cleared: boolean;
  score: number;
  stage: number;
  stats: GameStats;
}

export interface GameStats {
  enemiesDownedTotal: number;
  itemsCollectedTotal: number;
  itemsMisfiredTotal: number;
  stagesCleared: number;
}
