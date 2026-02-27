import type { StageConfig } from '../types';

export const STAGE_CONFIGS: StageConfig[] = [
  {
    stageNumber: 1,
    projectileSpeedBase: 80,
    projectileSpeedVariance: 20,
    spawnIntervalMs: 2000,
    maxProjectilesOnScreen: 5,
    buttonComposition: { A: 3, B: 1, C: 0, D: 0 },
    attackRatio: 0.75,
  },
  {
    stageNumber: 2,
    projectileSpeedBase: 120,
    projectileSpeedVariance: 30,
    spawnIntervalMs: 1500,
    maxProjectilesOnScreen: 7,
    buttonComposition: { A: 2, B: 1, C: 1, D: 0 },
    attackRatio: 0.70,
  },
  {
    stageNumber: 3,
    projectileSpeedBase: 160,
    projectileSpeedVariance: 40,
    spawnIntervalMs: 1000,
    maxProjectilesOnScreen: 9,
    buttonComposition: { A: 2, B: 1, C: 1, D: 1 },
    attackRatio: 0.65,
  },
];

export function getStageConfig(stage: 1 | 2 | 3): StageConfig {
  const config = STAGE_CONFIGS[stage - 1];
  if (!config) throw new Error(`Invalid stage: ${stage}`);
  return config;
}
