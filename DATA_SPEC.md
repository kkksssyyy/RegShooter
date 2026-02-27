# DATA_SPEC.md - RegShooter データ仕様書

## 共通型定義 (`src/types/index.ts`)

```typescript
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
```

---

## ステージ設定 (`src/data/stages.ts`)

| ステージ | 基本速度(px/s) | 速度分散 | スポーン間隔 | 最大同時数 | 攻撃比率 | ボタン構成 |
|---------|-------------|---------|-----------|---------|---------|---------|
| 1 | 80 | ±20 | 2000ms | 5 | 75% | A×3, B×1 |
| 2 | 120 | ±30 | 1500ms | 7 | 70% | A×2, B×1, C×1 |
| 3 | 160 | ±40 | 1000ms | 9 | 65% | A×2, B×1, C×1, D×1 |

```typescript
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
```

---

## 攻撃文字列リスト (`src/data/projectiles.ts`)

```typescript
export const ATTACK_STRINGS: string[] = [
  'GET /api/users',
  'ERROR_404',
  'POST /login',
  'DELETE /user/1',
  'DROP TABLE users',
  'rm -rf /',
  'FATAL: connection refused',
  '500 Internal Server Error',
  'CRITICAL: disk full',
  '403 Forbidden',
  'ECONNREFUSED',
  'SIGKILL received',
  '401 Unauthorized',
  '408 Request Timeout',
];
```

---

## アイテム文字列と効果 (`src/data/projectiles.ts`)

| 文字列 | 効果種別 | 値 | 説明 |
|--------|---------|-----|------|
| '200 OK' | add_button | 1 | ボタン+1個 |
| 'item_cache' | slow_projectiles | 0.7 | 速度70%に減速 |
| 'SPEED_boost' | time_reduction | 10 | 残り時間-10秒（RUSH CLEAR） |
| '304 Not Modified' | slow_projectiles | 0.8 | 速度80%に減速 |
| 'health_pack' | add_button | 1 | ボタン+1個 |
| 'cache_hit' | slow_projectiles | 0.5 | 速度50%に減速 |
| 'BONUS_time' | time_reduction | 15 | 残り時間-15秒（RUSH CLEAR） |
| '201 Created' | add_button | 1 | ボタン+1個 |

```typescript
export interface ItemDef {
  displayText: string;
  effect: ItemEffect;
}

export const ITEM_DEFS: ItemDef[] = [
  { displayText: '200 OK',           effect: { effectType: 'add_button',        value: 1   } },
  { displayText: 'item_cache',       effect: { effectType: 'slow_projectiles',   value: 0.7 } },
  { displayText: 'SPEED_boost',      effect: { effectType: 'time_reduction',     value: 10  } },
  { displayText: '304 Not Modified', effect: { effectType: 'slow_projectiles',   value: 0.8 } },
  { displayText: 'health_pack',      effect: { effectType: 'add_button',         value: 1   } },
  { displayText: 'cache_hit',        effect: { effectType: 'slow_projectiles',   value: 0.5 } },
  { displayText: 'BONUS_time',       effect: { effectType: 'time_reduction',     value: 15  } },
  { displayText: '201 Created',      effect: { effectType: 'add_button',         value: 1   } },
];
```

---

## 正規表現パターン (`src/data/patterns.ts`)

### Type A（攻撃のみ命中）

攻撃文字列にマッチし、アイテム文字列にはマッチしない。

| パターン | 説明 | マッチ例 |
|---------|------|---------|
| `/^(GET\|POST\|PUT\|DELETE\|PATCH)\s/` | HTTPメソッド始まり | 'GET /api/users', 'POST /login' |
| `/ERROR_\d+/` | エラーコード形式 | 'ERROR_404' |
| `/^(DROP\|rm\|SIGKILL\|ECONN)/` | 危険コマンド始まり | 'DROP TABLE users', 'rm -rf /', 'SIGKILL received', 'ECONNREFUSED' |
| `/^(4\d{2}\|5\d{2})\s/` | 4xx/5xxステータスコード | '403 Forbidden', '500 Internal Server Error', '401 Unauthorized', '408 Request Timeout' |
| `/FATAL\|CRITICAL/` | 致命的ログキーワード | 'FATAL: connection refused', 'CRITICAL: disk full' |

### Type B（攻撃＋アイテム両方命中）

攻撃にもアイテムにもマッチする汎用パターン。スコアリスクあり。

| パターン | 説明 | 攻撃マッチ例 | アイテムマッチ例 |
|---------|------|------------|--------------|
| `/[A-Z]{3,}/` | 3文字以上の大文字列 | 'ERROR_404', 'GET /api/users' | 'SPEED_boost', '200 OK' |
| `/\d+/` | 数字を含む | 'ERROR_404', '403 Forbidden' | '200 OK', '304 Not Modified' |
| `/\w+_\w+/` | アンダースコア区切り | 'ERROR_404', 'DELETE /user/1' (user_1ではない) | 'item_cache', 'SPEED_boost', 'health_pack', 'cache_hit', 'BONUS_time' |
| `/\S{5,}/` | 5文字以上の非空白 | 'ERROR_404', 'ECONNREFUSED' | 'item_cache', 'health_pack' |
| `/[a-z]+/` | 小文字を含む | 'rm -rf /', 'connection', 'disk' | 'item_cache', 'health_pack', 'cache_hit' |

### Type C（アイテムのみ命中）

アイテム文字列にマッチし、攻撃文字列にはマッチしない。

| パターン | 説明 | マッチ例 |
|---------|------|---------|
| `/^2\d{2}\s/` | 2xxステータスコード始まり | '200 OK', '201 Created' |
| `/^3\d{2}\s/` | 3xxステータスコード始まり | '304 Not Modified' |
| `/(cache\|boost\|pack\|item)/i` | アイテムキーワード | 'item_cache', 'SPEED_boost', 'health_pack', 'cache_hit' |
| `/^(health\|SPEED\|BONUS\|cache)/` | アイテム先頭パターン | 'health_pack', 'SPEED_boost', 'BONUS_time', 'cache_hit' |

### Type D（何も命中しない）

ゲーム内の文字列にマッチしないダミーパターン。押しても何も起きない。

| パターン | 説明 |
|---------|------|
| `/^\d{10,}$/` | 10桁以上の数字のみ |
| `/^xyz/` | xyz始まり |
| `/^[!@#$%]+/` | 記号のみ始まり |
| `/qqqq/` | ゲーム内に存在しないパターン |

---

## パターン検証マトリクス

### 攻撃文字列 × パターン型

| 攻撃文字列 | A型マッチ | B型マッチ | C型マッチ | D型マッチ |
|-----------|---------|---------|---------|---------|
| GET /api/users | ○ (HTTPメソッド) | ○ ([A-Z]{3,}, \S{5,}) | ✗ | ✗ |
| ERROR_404 | ○ (ERROR_\d+) | ○ ([A-Z]{3,}, \d+, \S{5,}) | ✗ | ✗ |
| POST /login | ○ (HTTPメソッド) | ○ ([A-Z]{3,}, [a-z]+) | ✗ | ✗ |
| DELETE /user/1 | ○ (HTTPメソッド) | ○ ([A-Z]{3,}, \d+) | ✗ | ✗ |
| DROP TABLE users | ○ (DROP) | ○ ([A-Z]{3,}, [a-z]+) | ✗ | ✗ |
| rm -rf / | ○ (rm) | ○ ([a-z]+) | ✗ | ✗ |
| FATAL: connection refused | ○ (FATAL) | ○ ([A-Z]{3,}, [a-z]+) | ✗ | ✗ |
| 500 Internal Server Error | ○ (5xx) | ○ (\d+, [A-Z]{3,}) | ✗ | ✗ |
| CRITICAL: disk full | ○ (CRITICAL) | ○ ([A-Z]{3,}, [a-z]+) | ✗ | ✗ |
| 403 Forbidden | ○ (4xx) | ○ (\d+, [A-Z]{3,}) | ✗ | ✗ |
| ECONNREFUSED | ○ (ECONN) | ○ ([A-Z]{3,}, \S{5,}) | ✗ | ✗ |
| SIGKILL received | ○ (SIGKILL) | ○ ([A-Z]{3,}, [a-z]+) | ✗ | ✗ |
| 401 Unauthorized | ○ (4xx) | ○ (\d+, [A-Z]{3,}) | ✗ | ✗ |
| 408 Request Timeout | ○ (4xx) | ○ (\d+, [A-Z]{3,}) | ✗ | ✗ |

### アイテム文字列 × パターン型

| アイテム文字列 | A型マッチ | B型マッチ | C型マッチ | D型マッチ |
|-------------|---------|---------|---------|---------|
| 200 OK | ✗ | ○ (\d+, [A-Z]{3,}) | ○ (^2\d{2}\s) | ✗ |
| item_cache | ✗ | ○ (\w+_\w+, [a-z]+) | ○ (cache/boost/pack/item) | ✗ |
| SPEED_boost | ✗ | ○ ([A-Z]{3,}, \w+_\w+) | ○ (^SPEED, boost) | ✗ |
| 304 Not Modified | ✗ | ○ (\d+, [A-Z]{3,}) | ○ (^3\d{2}\s) | ✗ |
| health_pack | ✗ | ○ (\w+_\w+, [a-z]+) | ○ (pack, ^health) | ✗ |
| cache_hit | ✗ | ○ (\w+_\w+, [a-z]+) | ○ (cache, ^cache) | ✗ |
| BONUS_time | ✗ | ○ ([A-Z]{3,}, \w+_\w+) | ○ (^BONUS) | ✗ |
| 201 Created | ✗ | ○ (\d+, [A-Z]{3,}) | ○ (^2\d{2}\s) | ✗ |

---

## スコアルール

| アクション | スコア変動 | HP変動 | 備考 |
|-----------|---------|--------|------|
| 弾が攻撃に命中 | +1 | なし | |
| 弾がアイテムに命中 | -1 | なし | スコア最小値は0 |
| 攻撃を受ける | なし | -1 | 画面赤フラッシュ |
| アイテムに触れる | なし | なし | 効果発動のみ |
| マッチなし | なし | なし | 弾が消えるだけ |

**スコアの最小値 = 0**（負にはならない）

---

## ゲームパラメータ定数

| 定数名 | 値 | 説明 |
|--------|-----|------|
| GAME_WIDTH | 800 | ゲーム画面横幅(px) |
| GAME_HEIGHT | 600 | ゲーム画面縦幅(px) |
| STAGE_DURATION | 60 | 1ステージの制限時間(秒) |
| MAX_HP | 3 | 最大HP |
| MAX_BUTTONS | 6 | 最大ボタン数 |
| INITIAL_BUTTONS | 4 | 初期ボタン数（ステージ1） |
| BUTTON_COOLDOWN_MS | 300 | ボタン押下後のクールダウン(ms) |
| QUEUE_REFILL_THRESHOLD | 3 | キュー残り個数がこれ以下で自動補充 |
| PLAYER_Y | 520 | プレイヤー砲台のY座標(px) |
| PROJECTILE_BOUNDARY_Y | 560 | 飛来物が到達判定するY座標(px) |
