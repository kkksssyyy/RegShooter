import { describe, it, expect } from 'vitest';
import { matchProjectile } from '../../src/game/RegexMatcher';
import type { Projectile } from '../../src/types';

// ─── Test data ───────────────────────────────────────────────────────────────

const p1: Projectile = { id: 'p1', displayText: 'GET /api/users',            projectileType: 'attack', velocityY: 100, x: 100, y: 200 };
const p2: Projectile = { id: 'p2', displayText: 'ERROR_404',                 projectileType: 'attack', velocityY: 100, x: 200, y: 150 };
const p3: Projectile = { id: 'p3', displayText: 'DROP TABLE users',          projectileType: 'attack', velocityY: 100, x: 300, y: 350 };
const p4: Projectile = { id: 'p4', displayText: '500 Internal Server Error', projectileType: 'attack', velocityY: 100, x: 400, y: 100 };
const p5: Projectile = { id: 'p5', displayText: 'SIGKILL received',          projectileType: 'attack', velocityY: 100, x: 500, y: 280 };

const i1: Projectile = { id: 'i1', displayText: '200 OK',              projectileType: 'item', velocityY: 100, x: 100, y: 180, itemEffect: { effectType: 'add_button',       value: 1   } };
const i2: Projectile = { id: 'i2', displayText: 'item_cache',          projectileType: 'item', velocityY: 100, x: 200, y: 320, itemEffect: { effectType: 'slow_projectiles', value: 0.7 } };
const i3: Projectile = { id: 'i3', displayText: 'SPEED_boost',         projectileType: 'item', velocityY: 100, x: 300, y: 90,  itemEffect: { effectType: 'time_reduction',  value: 10  } };
const i4: Projectile = { id: 'i4', displayText: '304 Not Modified',    projectileType: 'item', velocityY: 100, x: 400, y: 400, itemEffect: { effectType: 'slow_projectiles', value: 0.8 } };
const i5: Projectile = { id: 'i5', displayText: 'health_pack',         projectileType: 'item', velocityY: 100, x: 500, y: 250, itemEffect: { effectType: 'add_button',       value: 1   } };

// ─── Type A patterns ─────────────────────────────────────────────────────────

describe('RegexMatcher - Type A (attacks only)', () => {
  it('TC-RM-01: HTTPメソッドが攻撃にマッチする', () => {
    const result = matchProjectile(/^(GET|POST|PUT|DELETE|PATCH)\s/, [p1, i1]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('attack');
    expect(result.projectile?.id).toBe('p1');
  });

  it('TC-RM-02: ERROR_\\d+ が攻撃にマッチする', () => {
    const result = matchProjectile(/ERROR_\d+/, [p2, i1]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('attack');
    expect(result.projectile?.id).toBe('p2');
  });

  it('TC-RM-03: DROP始まりが攻撃にマッチする', () => {
    const result = matchProjectile(/^(DROP|rm|SIGKILL|ECONN)/, [p3, i2]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('attack');
    expect(result.projectile?.id).toBe('p3');
  });

  it('TC-RM-04: 5xxステータスコードが攻撃にマッチする', () => {
    const result = matchProjectile(/^(4\d{2}|5\d{2})\s/, [p4, i1]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('attack');
    expect(result.projectile?.id).toBe('p4');
  });

  it('TC-RM-05: HTTPメソッドパターンがアイテムにマッチしない', () => {
    const result = matchProjectile(/^(GET|POST|PUT|DELETE|PATCH)\s/, [i1, i2, i3, i4, i5]);
    expect(result.matched).toBe(false);
    expect(result.projectile).toBeUndefined();
  });

  it('TC-RM-06: ERROR_\\d+ がアイテムにマッチしない', () => {
    const result = matchProjectile(/ERROR_\d+/, [i1, i2, i3]);
    expect(result.matched).toBe(false);
  });
});

// ─── Type B patterns ─────────────────────────────────────────────────────────

describe('RegexMatcher - Type B (attacks + items)', () => {
  it('TC-RM-07: [A-Z]{3,} が攻撃にマッチする', () => {
    const result = matchProjectile(/[A-Z]{3,}/, [p1]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('attack');
  });

  it('TC-RM-08: [A-Z]{3,} がアイテムにもマッチする', () => {
    const result = matchProjectile(/[A-Z]{3,}/, [i3]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('item');
    expect(result.projectile?.id).toBe('i3');
  });

  it('TC-RM-09: \\d+ が攻撃(ERROR_404)にマッチする', () => {
    const result = matchProjectile(/\d+/, [p2]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('attack');
    expect(result.projectile?.id).toBe('p2');
  });

  it('TC-RM-10: \\d+ がアイテム(200 OK)にもマッチする', () => {
    const result = matchProjectile(/\d+/, [i1]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('item');
    expect(result.projectile?.id).toBe('i1');
  });
});

// ─── Type C patterns ─────────────────────────────────────────────────────────

describe('RegexMatcher - Type C (items only)', () => {
  it('TC-RM-11: ^2\\d{2}\\s が200 OKにマッチする', () => {
    const result = matchProjectile(/^2\d{2}\s/, [i1]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('item');
    expect(result.projectile?.id).toBe('i1');
  });

  it('TC-RM-12: ^2\\d{2}\\s が攻撃文字列にマッチしない', () => {
    const result = matchProjectile(/^2\d{2}\s/, [p1, p2, p3, p4, p5]);
    expect(result.matched).toBe(false);
  });

  it('TC-RM-13: cache|boost|pack|item がアイテムにマッチする', () => {
    const result = matchProjectile(/(cache|boost|pack|item)/i, [i2]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.projectileType).toBe('item');
    expect(result.projectile?.id).toBe('i2');
  });

  it('TC-RM-14: cache|boost|pack|item が攻撃文字列にマッチしない', () => {
    const result = matchProjectile(/(cache|boost|pack|item)/i, [p1, p2, p3, p4, p5]);
    expect(result.matched).toBe(false);
  });
});

// ─── Type D patterns ─────────────────────────────────────────────────────────

describe('RegexMatcher - Type D (nothing matches)', () => {
  it('TC-RM-15: D型パターンが全飛来物にマッチしない', () => {
    const all = [p1, p2, p3, p4, p5, i1, i2, i3, i4, i5];
    const result = matchProjectile(/^\d{10,}$/, all);
    expect(result.matched).toBe(false);
  });
});

// ─── Selection logic ─────────────────────────────────────────────────────────

describe('RegexMatcher - 選択ロジック', () => {
  it('TC-RM-16: 複数マッチ時に最大Y座標(最も画面下)を選択する', () => {
    const result = matchProjectile(/\d+/, [p2, p4, i4]);
    // p2.y=150, p4.y=100, i4.y=400 → i4が最大
    expect(result.matched).toBe(true);
    expect(result.projectile?.id).toBe('i4');
  });

  it('TC-RM-17: 空リストの場合はマッチなし', () => {
    const result = matchProjectile(/\d+/, []);
    expect(result.matched).toBe(false);
    expect(result.projectile).toBeUndefined();
  });

  it('TC-RM-18: 1体のみでマッチあり', () => {
    const result = matchProjectile(/ERROR_\d+/, [p2]);
    expect(result.matched).toBe(true);
    expect(result.projectile?.id).toBe('p2');
  });

  it('TC-RM-19: 1体のみでマッチなし', () => {
    const result = matchProjectile(/^xyz/, [p2]);
    expect(result.matched).toBe(false);
  });
});
