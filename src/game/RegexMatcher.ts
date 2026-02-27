import type { Projectile } from '../types';

export interface MatchResult {
  matched: boolean;
  projectile?: Projectile;
}

/**
 * 正規表現で飛来物リストを検索し、マッチした中で最もY座標が大きい（画面下に近い）
 * 飛来物1体を返す純粋関数。
 */
export function matchProjectile(regex: RegExp, projectiles: Projectile[]): MatchResult {
  const matched = projectiles.filter((p) => regex.test(p.displayText));

  if (matched.length === 0) {
    return { matched: false };
  }

  // Y座標が最大のものを選択（最も画面下 = 脅威度が高い）
  const target = matched.reduce((prev, curr) => (curr.y > prev.y ? curr : prev));

  return { matched: true, projectile: target };
}
