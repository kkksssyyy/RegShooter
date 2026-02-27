import { describe, it, expect, beforeEach } from 'vitest';
import { ButtonManager } from '../../src/game/ButtonManager';
import type { StageConfig } from '../../src/types';

const STAGE1: StageConfig = {
  stageNumber: 1,
  projectileSpeedBase: 80,
  projectileSpeedVariance: 20,
  spawnIntervalMs: 2000,
  maxProjectilesOnScreen: 5,
  buttonComposition: { A: 3, B: 1, C: 0, D: 0 },
  attackRatio: 0.75,
};

const STAGE2: StageConfig = {
  stageNumber: 2,
  projectileSpeedBase: 120,
  projectileSpeedVariance: 30,
  spawnIntervalMs: 1500,
  maxProjectilesOnScreen: 7,
  buttonComposition: { A: 2, B: 1, C: 1, D: 0 },
  attackRatio: 0.70,
};

const STAGE3: StageConfig = {
  stageNumber: 3,
  projectileSpeedBase: 160,
  projectileSpeedVariance: 40,
  spawnIntervalMs: 1000,
  maxProjectilesOnScreen: 9,
  buttonComposition: { A: 2, B: 1, C: 1, D: 1 },
  attackRatio: 0.65,
};

describe('ButtonManager', () => {
  let bm: ButtonManager;

  beforeEach(() => {
    bm = new ButtonManager();
  });

  it('TC-BM-01: ステージ1でA×3, B×1が生成される', () => {
    bm.initialize(STAGE1);
    const buttons = bm.getButtons();
    expect(buttons).toHaveLength(4);
    expect(buttons.filter((b) => b.type === 'A')).toHaveLength(3);
    expect(buttons.filter((b) => b.type === 'B')).toHaveLength(1);
  });

  it('TC-BM-02: ステージ2でA×2, B×1, C×1が生成される', () => {
    bm.initialize(STAGE2);
    const buttons = bm.getButtons();
    expect(buttons).toHaveLength(4);
    expect(buttons.filter((b) => b.type === 'A')).toHaveLength(2);
    expect(buttons.filter((b) => b.type === 'B')).toHaveLength(1);
    expect(buttons.filter((b) => b.type === 'C')).toHaveLength(1);
  });

  it('TC-BM-03: ステージ3でA×2, B×1, C×1, D×1が生成される', () => {
    bm.initialize(STAGE3);
    const buttons = bm.getButtons();
    expect(buttons).toHaveLength(5);
    expect(buttons.filter((b) => b.type === 'A')).toHaveLength(2);
    expect(buttons.filter((b) => b.type === 'B')).toHaveLength(1);
    expect(buttons.filter((b) => b.type === 'C')).toHaveLength(1);
    expect(buttons.filter((b) => b.type === 'D')).toHaveLength(1);
  });

  it('TC-BM-04: 初期ボタンに重複パターンがない', () => {
    bm.initialize(STAGE1);
    const patterns = bm.getButtons().map((b) => b.patternDef.pattern);
    const unique = new Set(patterns);
    expect(unique.size).toBe(patterns.length);
  });

  it('TC-BM-05: ボタン押下後にそのボタンのパターンが変わる', () => {
    bm.initialize(STAGE1);
    const before = bm.getButtons();
    const targetId = before[0]!.id;
    const oldPattern = before[0]!.patternDef.pattern;

    bm.pressButton(targetId);

    const after = bm.getButtons();
    const updated = after.find((b) => b.id === targetId)!;
    expect(updated.patternDef.pattern).not.toBe(oldPattern);
  });

  it('TC-BM-06: 押下後に他のボタンは変わらない', () => {
    bm.initialize(STAGE1);
    const before = bm.getButtons();
    const targetId = before[0]!.id;

    bm.pressButton(targetId);

    const after = bm.getButtons();
    for (let i = 1; i < before.length; i++) {
      expect(after[i]!.patternDef.pattern).toBe(before[i]!.patternDef.pattern);
    }
  });

  it('TC-BM-07: 押下後も重複なし (10回繰り返し)', () => {
    bm.initialize(STAGE1);
    for (let i = 0; i < 10; i++) {
      const buttons = bm.getButtons();
      const targetId = buttons[i % buttons.length]!.id;
      bm.pressButton(targetId);

      const patterns = bm.getButtons().map((b) => b.patternDef.pattern);
      const unique = new Set(patterns);
      expect(unique.size).toBe(patterns.length);
    }
  });

  it('TC-BM-08: addButton() で4→5ボタンへ増加する', () => {
    bm.initialize(STAGE1);
    expect(bm.getButtons()).toHaveLength(4);
    const result = bm.addButton();
    expect(result).toBe(true);
    expect(bm.getButtons()).toHaveLength(5);
  });

  it('TC-BM-09: 6ボタン上限を超えない', () => {
    bm.initialize(STAGE1);
    // Add up to 6
    bm.addButton();
    bm.addButton();
    expect(bm.getButtons()).toHaveLength(6);

    const result = bm.addButton();
    expect(result).toBe(false);
    expect(bm.getButtons()).toHaveLength(6);
  });

  it('TC-BM-10: addButton後も重複なし', () => {
    bm.initialize(STAGE1);
    bm.addButton();
    const patterns = bm.getButtons().map((b) => b.patternDef.pattern);
    const unique = new Set(patterns);
    expect(unique.size).toBe(patterns.length);
  });
});
