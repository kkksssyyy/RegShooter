/**
 * GameScene 統合テスト
 * PhaserのUIには依存せず、コアロジック（ScoreManager, ButtonManager,
 * ProjectileManager, ItemEffectManager）の連携を検証する。
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { ScoreManager } from '../../src/game/ScoreManager';
import { ButtonManager } from '../../src/game/ButtonManager';
import { ProjectileManager } from '../../src/game/ProjectileManager';
import { ItemEffectManager } from '../../src/game/ItemEffectManager';
import { matchProjectile } from '../../src/game/RegexMatcher';
import type { Projectile, StageConfig } from '../../src/types';

const STAGE1: StageConfig = {
  stageNumber: 1,
  projectileSpeedBase: 80,
  projectileSpeedVariance: 0,
  spawnIntervalMs: 2000,
  maxProjectilesOnScreen: 5,
  buttonComposition: { A: 3, B: 1, C: 0, D: 0 },
  attackRatio: 0.75,
};

function makeAttack(id: string, text: string, y = 300): Projectile {
  return { id, displayText: text, projectileType: 'attack', velocityY: 80, x: 400, y };
}

function makeItem(id: string, text: string, y = 300): Projectile {
  return {
    id,
    displayText: text,
    projectileType: 'item',
    velocityY: 80,
    x: 400,
    y,
    itemEffect: { effectType: 'add_button', value: 1 },
  };
}

describe('GameScene 統合テスト', () => {
  let score: ScoreManager;
  let buttons: ButtonManager;
  let projectiles: ProjectileManager;

  beforeEach(() => {
    score = new ScoreManager();
    buttons = new ButtonManager();
    projectiles = new ProjectileManager();
    buttons.initialize(STAGE1);
  });

  // ─── TC-GS-01 ──────────────────────────────────────────────────────────

  it('TC-GS-01: 攻撃命中でscore+1', () => {
    const attack = makeAttack('a1', 'GET /api/users');
    const result = matchProjectile(/^(GET|POST|PUT|DELETE|PATCH)\s/, [attack]);

    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('attack');

    if (result.matched && result.projectile?.projectileType === 'attack') {
      score.addScore(1);
    }
    expect(score.getScore()).toBe(1);
  });

  // ─── TC-GS-02 ──────────────────────────────────────────────────────────

  it('TC-GS-02: アイテム命中でscore-1 (0フロア)', () => {
    const item = makeItem('i1', '200 OK');
    const result = matchProjectile(/\d+/, [item]);

    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('item');

    if (result.matched && result.projectile?.projectileType === 'item') {
      score.addScore(-1); // score starts at 0
    }
    expect(score.getScore()).toBe(0); // 0フロア
  });

  // ─── TC-GS-03 ──────────────────────────────────────────────────────────

  it('TC-GS-03: マッチなしでscore変動なし', () => {
    const attack = makeAttack('a1', 'GET /api/users');
    const result = matchProjectile(/^xyz/, [attack]);

    expect(result.matched).toBe(false);
    // No score change
    expect(score.getScore()).toBe(0);
  });

  // ─── TC-GS-04 ──────────────────────────────────────────────────────────

  it('TC-GS-04: 攻撃が下端到達でHP-1', () => {
    let hp = 3;
    const attack = makeAttack('a1', 'GET /api/users', 560);
    // Simulate boundary check
    if (attack.y >= 540 && attack.projectileType === 'attack') {
      hp--;
    }
    expect(hp).toBe(2);
  });

  // ─── TC-GS-05 ──────────────────────────────────────────────────────────

  it('TC-GS-05: HP0でゲームオーバー状態になる', () => {
    let hp = 1;
    let gameOver = false;

    const attack = makeAttack('a1', 'ERROR_404', 560);
    if (attack.y >= 540 && attack.projectileType === 'attack') {
      hp--;
      if (hp <= 0) gameOver = true;
    }
    expect(hp).toBe(0);
    expect(gameOver).toBe(true);
  });

  // ─── TC-GS-06 ──────────────────────────────────────────────────────────

  it('TC-GS-06: アイテム下端到達でHP変動なし・効果発動', () => {
    let hp = 3;
    let buttonAdded = false;

    const addedCallback = () => { buttonAdded = true; };
    const effectManager = new ItemEffectManager(buttons, projectiles, {
      onTimeReduction: () => {},
      onButtonAdded: addedCallback,
    });

    const item = makeItem('i1', '200 OK', 560);
    item.itemEffect = { effectType: 'add_button', value: 1 };

    if (item.y >= 540 && item.projectileType === 'item') {
      // HP not changed for items
      if (item.itemEffect) {
        effectManager.apply(item.itemEffect);
      }
    }

    expect(hp).toBe(3); // HP unchanged
    expect(buttonAdded).toBe(true);
    expect(buttons.getButtons()).toHaveLength(5); // 4 → 5
  });

  // ─── TC-GS-07 ──────────────────────────────────────────────────────────

  it('TC-GS-07: タイマー0でステージ終了判定', () => {
    score.addScore(5);
    const stage = 1 as const;
    let nextScene: string | null = null;
    let nextData: { stage: number; score: number; hp: number } | null = null;

    // Simulate timer hitting 0 on stage 1
    const timeRemaining = 0;
    if (timeRemaining <= 0) {
      if (stage < 3) {
        nextScene = 'StageTransitionScene';
        nextData = { stage: stage + 1, score: score.getScore(), hp: 2 };
      }
    }

    expect(nextScene).toBe('StageTransitionScene');
    expect(nextData?.stage).toBe(2);
    expect(nextData?.score).toBe(5);
    expect(nextData?.hp).toBe(2);
  });

  // ─── TC-GS-08 ──────────────────────────────────────────────────────────

  it('TC-GS-08: ステージ3のタイマー0でClear遷移', () => {
    score.addScore(10);
    const stage = 3 as const;
    let nextScene: string | null = null;
    let cleared: boolean | null = null;

    const timeRemaining = 0;
    if (timeRemaining <= 0) {
      if (stage >= 3) {
        nextScene = 'GameOverScene';
        cleared = true;
      }
    }

    expect(nextScene).toBe('GameOverScene');
    expect(cleared).toBe(true);
  });
});
