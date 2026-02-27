# TEST_SPEC.md - RegShooter テスト仕様書

## テスト戦略

| レベル | ツール | 対象 | 実施タイミング |
|--------|--------|------|-------------|
| 単体 | Vitest | RegexMatcher, ScoreManager, ButtonManager | Phase 1 |
| 統合 | Vitest + Phaserモック | GameScene内フロー | Phase 2 |
| E2E | 後回し | フルゲームフロー | Phase 5以降 |

---

## 単体テスト: RegexMatcher（TC-RM）

**対象ファイル**: `src/game/RegexMatcher.ts`
**テストファイル**: `tests/unit/RegexMatcher.test.ts`

### インターフェース仕様

```typescript
interface MatchResult {
  matched: boolean;
  projectile?: Projectile;  // matchedがtrueのとき存在
}

function matchProjectile(regex: RegExp, projectiles: Projectile[]): MatchResult
```

**選択ロジック**: 全飛来物に対して regex.test(displayText) を実行し、マッチした中で最もY座標が大きい（画面下に近い）飛来物1体を返す。

### テストデータ

```typescript
// 攻撃飛来物（y座標で優先度あり）
const p1: Projectile = { id:'p1', displayText:'GET /api/users',            projectileType:'attack', velocityY:100, x:100, y:200 }
const p2: Projectile = { id:'p2', displayText:'ERROR_404',                 projectileType:'attack', velocityY:100, x:200, y:150 }
const p3: Projectile = { id:'p3', displayText:'DROP TABLE users',          projectileType:'attack', velocityY:100, x:300, y:350 }
const p4: Projectile = { id:'p4', displayText:'500 Internal Server Error', projectileType:'attack', velocityY:100, x:400, y:100 }
const p5: Projectile = { id:'p5', displayText:'SIGKILL received',          projectileType:'attack', velocityY:100, x:500, y:280 }

// アイテム飛来物
const i1: Projectile = { id:'i1', displayText:'200 OK',              projectileType:'item', velocityY:100, x:100, y:180, itemEffect:{effectType:'add_button', value:1} }
const i2: Projectile = { id:'i2', displayText:'item_cache',          projectileType:'item', velocityY:100, x:200, y:320, itemEffect:{effectType:'slow_projectiles', value:0.7} }
const i3: Projectile = { id:'i3', displayText:'SPEED_boost',         projectileType:'item', velocityY:100, x:300, y:90,  itemEffect:{effectType:'time_reduction', value:10} }
const i4: Projectile = { id:'i4', displayText:'304 Not Modified',    projectileType:'item', velocityY:100, x:400, y:400, itemEffect:{effectType:'slow_projectiles', value:0.8} }
const i5: Projectile = { id:'i5', displayText:'health_pack',         projectileType:'item', velocityY:100, x:500, y:250, itemEffect:{effectType:'add_button', value:1} }
```

### テストケース一覧

| No | テストケース | パターン | 入力 | 期待結果 |
|----|------------|---------|------|---------|
| TC-RM-01 | HTTPメソッドが攻撃にマッチ | `/^(GET\|POST\|PUT\|DELETE\|PATCH)\s/` | [p1, i1] | matched:true, type:'attack', id:'p1' |
| TC-RM-02 | ERROR_\d+が攻撃にマッチ | `/ERROR_\d+/` | [p2, i1] | matched:true, type:'attack', id:'p2' |
| TC-RM-03 | DROPが攻撃にマッチ | `/^(DROP\|rm\|SIGKILL\|ECONN)/` | [p3, i2] | matched:true, type:'attack', id:'p3' |
| TC-RM-04 | 5xxが攻撃にマッチ | `/^(4\d{2}\|5\d{2})\s/` | [p4, i1] | matched:true, type:'attack', id:'p4' |
| TC-RM-05 | A型がアイテムにマッチしない | `/^(GET\|POST\|PUT\|DELETE\|PATCH)\s/` | [i1, i2, i3, i4, i5] | matched:false |
| TC-RM-06 | ERROR_\d+がアイテムにマッチしない | `/ERROR_\d+/` | [i1, i2, i3] | matched:false |
| TC-RM-07 | [A-Z]{3,}が攻撃にマッチ | `/[A-Z]{3,}/` | [p1] | matched:true, type:'attack' |
| TC-RM-08 | [A-Z]{3,}がアイテムにもマッチ | `/[A-Z]{3,}/` | [i3] | matched:true, type:'item', id:'i3' |
| TC-RM-09 | \d+が攻撃(ERROR_404)にマッチ | `/\d+/` | [p2] | matched:true, type:'attack', id:'p2' |
| TC-RM-10 | \d+がアイテム(200 OK)にもマッチ | `/\d+/` | [i1] | matched:true, type:'item', id:'i1' |
| TC-RM-11 | ^2\d{2}\sが200 OKにマッチ | `/^2\d{2}\s/` | [i1] | matched:true, type:'item', id:'i1' |
| TC-RM-12 | ^2\d{2}\sが攻撃にマッチしない | `/^2\d{2}\s/` | [p1, p2, p3, p4, p5] | matched:false |
| TC-RM-13 | cache/boostがアイテムにマッチ | `/(cache\|boost\|pack\|item)/i` | [i2] | matched:true, type:'item', id:'i2' |
| TC-RM-14 | cache/boostが攻撃にマッチしない | `/(cache\|boost\|pack\|item)/i` | [p1, p2, p3, p4, p5] | matched:false |
| TC-RM-15 | D型が全飛来物にマッチしない | `/^\d{10,}$/` | [p1,p2,p3,p4,p5,i1,i2,i3,i4,i5] | matched:false |
| TC-RM-16 | 複数マッチ時に最大Y座標を選択 | `/\d+/` | [p2(y=150), p4(y=100), i4(y=400)] | matched:true, id:'i4' (y=400が最大) |
| TC-RM-17 | 空リストの場合 | `/\d+/` | [] | matched:false |
| TC-RM-18 | 1体のみ・マッチあり | `/ERROR_\d+/` | [p2] | matched:true, id:'p2' |
| TC-RM-19 | 1体のみ・マッチなし | `/^xyz/` | [p2] | matched:false |

---

## 単体テスト: ScoreManager（TC-SM）

**対象ファイル**: `src/game/ScoreManager.ts`
**テストファイル**: `tests/unit/ScoreManager.test.ts`

### インターフェース仕様

```typescript
class ScoreManager {
  addScore(delta: number): void   // スコアを増減（0未満にはならない）
  getScore(): number              // 現在のスコアを返す
  reset(): void                   // スコアを0にリセット
}
```

### テストケース一覧

| No | テストケース | 操作 | 初期値 | 期待値 |
|----|------------|------|--------|--------|
| TC-SM-01 | 攻撃命中で+1 | addScore(+1) | 0 | getScore() === 1 |
| TC-SM-02 | アイテム誤爆で-1 | addScore(-1) | 5 | getScore() === 4 |
| TC-SM-03 | スコア0の時-1しても0のまま | addScore(-1) | 0 | getScore() === 0 |
| TC-SM-04 | 連続+1×5回 | addScore(+1)×5回 | 0 | getScore() === 5 |
| TC-SM-05 | +1,-1が混在 | +1,+1,-1,+1,-1 の順に実行 | 0 | getScore() === 1 |
| TC-SM-06 | reset()でスコアが0になる | addScore(+5), reset() | - | getScore() === 0 |
| TC-SM-07 | getScore()が正確な値を返す | addScore(+3) | 0 | getScore() === 3 |
| TC-SM-08 | 大きな負のデルタでも0フロア | addScore(-100) | 3 | getScore() === 0 |
| TC-SM-09 | reset後に再度addScoreが機能 | reset(), addScore(+2) | 10 | getScore() === 2 |

---

## 単体テスト: ButtonManager（TC-BM）

**対象ファイル**: `src/game/ButtonManager.ts`
**テストファイル**: `tests/unit/ButtonManager.test.ts`

### インターフェース仕様

```typescript
class ButtonManager {
  initialize(stageConfig: StageConfig): void
  getButtons(): RegexButton[]
  pressButton(id: string): RegexButton    // 押下後に新パターンを割り当てた更新済みボタンを返す
  addButton(): boolean                     // 追加成功:true, 上限到達:false
}
```

### テストケース一覧

| No | テストケース | 前提 | 操作 | 期待結果 |
|----|------------|------|------|---------|
| TC-BM-01 | ステージ1でA×3, B×1生成 | stage1設定でinitialize() | getButtons() | length===4, A種が3個, B種が1個 |
| TC-BM-02 | ステージ2でA×2, B×1, C×1生成 | stage2設定でinitialize() | getButtons() | length===4, 各型の数が一致 |
| TC-BM-03 | ステージ3でA×2, B×1, C×1, D×1生成 | stage3設定でinitialize() | getButtons() | length===5, 各型の数が一致 |
| TC-BM-04 | 初期ボタンに重複パターンなし | stage1設定でinitialize() | getButtons() | 全ボタンのpattern文字列がユニーク |
| TC-BM-05 | ボタン押下後にそのボタンのパターンが変わる | 4ボタン初期化済み | pressButton(id0) | 押下前後でid0のpatternDefが変化している |
| TC-BM-06 | 押下後に他ボタンは変わらない | 4ボタン初期化済み | pressButton(id0) | id1〜id3のpatternDefは変化なし |
| TC-BM-07 | 押下後も重複なし（10回繰り返し） | - | pressButton()を10回繰り返す | 毎回すべてのボタンpatternがユニーク |
| TC-BM-08 | 4→5ボタンへ増加 | 4ボタン初期化済み | addButton() | getButtons().length === 5 |
| TC-BM-09 | 6ボタン上限を超えない | 6ボタン（上限） | addButton() | 戻り値:false, length === 6のまま |
| TC-BM-10 | ボタン追加後も重複なし | 4ボタン初期化済み | addButton()後 | 全5ボタンのpatternがユニーク |

---

## 統合テスト: GameScene（TC-GS）

**対象ファイル**: `src/scenes/GameScene.ts`
**テストファイル**: `tests/integration/GameScene.test.ts`

**注意**: Phaserのゲームエンジンをモック化して、ロジック部分（スコア更新・HP変動・シーン遷移）を検証する。Phaserの描画・物理演算はモックで代替。

### テストケース一覧

| No | テストケース | 前提 | 操作 | 期待結果 |
|----|------------|------|------|---------|
| TC-GS-01 | 攻撃命中でscore+1 | 画面に'GET /api/users'(attack), ボタンパターン:`/^(GET\|POST\|...)\s/` | fireButton()呼び出し | score:1, 飛来物消滅 |
| TC-GS-02 | アイテム命中でscore-1（0フロア） | 画面に'200 OK'(item), score:0, ボタンパターン:`/\d+/` | fireButton()呼び出し | score:0（0フロア適用）, 消滅 |
| TC-GS-03 | マッチなしでscore変動なし | 画面に攻撃p1, ボタンパターン:`/^xyz/` | fireButton()呼び出し | score:0, p1残存 |
| TC-GS-04 | 攻撃が下端到達でHP-1 | hp:3, 攻撃飛来物が下端到達 | (自動処理) | hp:2 |
| TC-GS-05 | HP0でGameOverScene遷移 | hp:1, 攻撃飛来物が下端到達 | (自動処理) | GameOverScene(cleared:false)へ遷移 |
| TC-GS-06 | アイテム下端到達でHP変動なし | hp:3, アイテム飛来物が下端到達 | (自動処理) | hp:3（変化なし）, 効果発動 |
| TC-GS-07 | 60秒でStageTransition遷移 | stage:1, hp:2, score:5, タイマー0に設定 | タイマー終了 | StageTransitionScene({stage:2, score:5, hp:2})へ遷移 |
| TC-GS-08 | ステージ3の60秒でClear遷移 | stage:3, hp:2, score:10, タイマー0に設定 | タイマー終了 | GameOverScene(cleared:true)へ遷移 |

---

## テストデータ定義（共通）

```typescript
// tests/fixtures/testData.ts として定義することを推奨

export const TEST_STAGE_1_CONFIG: StageConfig = {
  stageNumber: 1,
  projectileSpeedBase: 80,
  projectileSpeedVariance: 20,
  spawnIntervalMs: 2000,
  maxProjectilesOnScreen: 5,
  buttonComposition: { A: 3, B: 1, C: 0, D: 0 },
  attackRatio: 0.75,
};

export const TEST_STAGE_2_CONFIG: StageConfig = {
  stageNumber: 2,
  projectileSpeedBase: 120,
  projectileSpeedVariance: 30,
  spawnIntervalMs: 1500,
  maxProjectilesOnScreen: 7,
  buttonComposition: { A: 2, B: 1, C: 1, D: 0 },
  attackRatio: 0.70,
};

export const TEST_STAGE_3_CONFIG: StageConfig = {
  stageNumber: 3,
  projectileSpeedBase: 160,
  projectileSpeedVariance: 40,
  spawnIntervalMs: 1000,
  maxProjectilesOnScreen: 9,
  buttonComposition: { A: 2, B: 1, C: 1, D: 1 },
  attackRatio: 0.65,
};
```

---

## テスト実装ガイドライン

### RegexMatcher テスト実装例

```typescript
// tests/unit/RegexMatcher.test.ts
import { describe, it, expect } from 'vitest';
import { matchProjectile } from '../../src/game/RegexMatcher';

describe('RegexMatcher', () => {
  describe('TC-RM-01: HTTPメソッドが攻撃にマッチ', () => {
    it('GET /api/users が HTTPメソッドパターンにマッチし、攻撃として返される', () => {
      const result = matchProjectile(
        /^(GET|POST|PUT|DELETE|PATCH)\s/,
        [p1, i1]
      );
      expect(result.matched).toBe(true);
      expect(result.projectile?.projectileType).toBe('attack');
      expect(result.projectile?.id).toBe('p1');
    });
  });
  // ... 以下省略
});
```

### ScoreManager テスト実装例

```typescript
// tests/unit/ScoreManager.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { ScoreManager } from '../../src/game/ScoreManager';

describe('ScoreManager', () => {
  let scoreManager: ScoreManager;

  beforeEach(() => {
    scoreManager = new ScoreManager();
  });

  it('TC-SM-01: 攻撃命中で+1', () => {
    scoreManager.addScore(1);
    expect(scoreManager.getScore()).toBe(1);
  });

  it('TC-SM-03: スコア0の時-1しても0のまま', () => {
    scoreManager.addScore(-1);
    expect(scoreManager.getScore()).toBe(0);
  });
});
```

### 禁止事項

- `expect(true).toBe(true)` のような意味のないアサーション禁止
- 本番コードに `if (testMode)` のような条件分岐を入れない
- テストを通すためだけのハードコード禁止
