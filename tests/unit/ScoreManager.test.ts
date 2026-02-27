import { describe, it, expect, beforeEach } from 'vitest';
import { ScoreManager } from '../../src/game/ScoreManager';

describe('ScoreManager', () => {
  let sm: ScoreManager;

  beforeEach(() => {
    sm = new ScoreManager();
  });

  it('TC-SM-01: 攻撃命中で+1', () => {
    sm.addScore(1);
    expect(sm.getScore()).toBe(1);
  });

  it('TC-SM-02: アイテム誤爆で-1 (初期値5)', () => {
    sm.addScore(5);
    sm.addScore(-1);
    expect(sm.getScore()).toBe(4);
  });

  it('TC-SM-03: スコア0の時-1しても0のまま (0フロア)', () => {
    sm.addScore(-1);
    expect(sm.getScore()).toBe(0);
  });

  it('TC-SM-04: 連続+1 × 5回', () => {
    for (let i = 0; i < 5; i++) sm.addScore(1);
    expect(sm.getScore()).toBe(5);
  });

  it('TC-SM-05: +1,-1が混在 (+1,+1,-1,+1,-1 = 1)', () => {
    sm.addScore(1);
    sm.addScore(1);
    sm.addScore(-1);
    sm.addScore(1);
    sm.addScore(-1);
    expect(sm.getScore()).toBe(1);
  });

  it('TC-SM-06: reset() でスコアが0になる', () => {
    sm.addScore(5);
    sm.reset();
    expect(sm.getScore()).toBe(0);
  });

  it('TC-SM-07: getScore() が正確な値を返す', () => {
    sm.addScore(3);
    expect(sm.getScore()).toBe(3);
  });

  it('TC-SM-08: 大きな負のデルタでも0フロア', () => {
    sm.addScore(3);
    sm.addScore(-100);
    expect(sm.getScore()).toBe(0);
  });

  it('TC-SM-09: reset後に再度addScoreが機能する', () => {
    sm.addScore(10);
    sm.reset();
    sm.addScore(2);
    expect(sm.getScore()).toBe(2);
  });
});
