# RegShooter - CLAUDE.md

## プロジェクト概要

正規表現を使ってサーバーログ風の文字列を撃ち落とすレトロ風ブラウザシューティングゲーム。
プレイヤーは画面下部に固定された砲台として、画面上部から飛来する「攻撃文字列」と「アイテム文字列」を
正規表現ボタンで迎撃する。

- 攻撃を撃ち落とす → +1点
- アイテムを誤爆する → -1点
- 攻撃を受ける → HP-1
- アイテムに触れる → 効果発動
- 60秒 × 3ステージ、HP=3 でスタート

## 技術スタック

| 技術 | バージョン | 採用理由 |
|------|-----------|---------|
| Phaser.js | 3.x | ゲーム向けフレームワーク。衝突判定・アニメーション・ゲームループが標準搭載 |
| TypeScript | 5.x | 型安全性によりゲームオブジェクトの複雑な状態管理を安全に行える |
| Vite | 5.x | 高速HMR。TypeScript + Phaser.jsとの相性が良い |
| Vitest | - | Viteネイティブのテストランナー |
| GitHub Pages / Netlify | - | 静的ホスティング。フロントエンドのみなのでCI/CDが簡単 |

バックエンドなし。スコアはlocalStorageで保存。

## 仕様書

- **画面定義書**: @SCREENS.md
- **データ仕様書**: @DATA_SPEC.md
- **テスト仕様書**: @TEST_SPEC.md
- **実装計画**: @TODO.md

## ディレクトリ構成

```
RegShooter/
├── src/
│   ├── scenes/
│   │   ├── TitleScene.ts
│   │   ├── GameScene.ts
│   │   ├── StageTransitionScene.ts
│   │   └── GameOverScene.ts
│   ├── game/
│   │   ├── RegexMatcher.ts        # 正規表現マッチングユーティリティ（純粋関数）
│   │   ├── ScoreManager.ts        # スコア管理
│   │   ├── ButtonManager.ts       # ボタン生成・管理・交換キュー
│   │   ├── ProjectileManager.ts   # 飛来物の生成・管理
│   │   └── ItemEffectManager.ts   # アイテム効果の適用
│   ├── data/
│   │   ├── stages.ts              # ステージ設定データ
│   │   ├── projectiles.ts         # 飛来物文字列データ
│   │   └── patterns.ts            # 正規表現パターンデータ（A/B/C/D型）
│   ├── types/
│   │   └── index.ts               # 共通型定義（全モジュールが依存）
│   ├── config/
│   │   └── gameConfig.ts          # Phaser.js設定
│   └── main.ts                    # エントリーポイント
├── public/
│   └── assets/
├── tests/
│   ├── unit/
│   │   ├── RegexMatcher.test.ts
│   │   ├── ScoreManager.test.ts
│   │   └── ButtonManager.test.ts
│   └── integration/
│       └── GameScene.test.ts
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
├── Makefile
├── CLAUDE.md
├── SCREENS.md
├── DATA_SPEC.md
├── TEST_SPEC.md
└── TODO.md
```

## 主要な設計判断

### シーン構成とデータ受け渡し
Phaser.jsのScene機能を使い、4シーンを独立管理。
`TitleScene → GameScene → StageTransitionScene → GameScene(次) → GameOverScene`
シーン間データは `this.scene.start('GameScene', { stage, score, hp })` で受け渡す。

### ボタン交換キューシステム
ボタン押下の瞬間にパターンが交換される。ButtonManagerがステージ設定のA/B/C/D比率で
シャッフルキューを構築。同一パターンが複数ボタンに出ないよう重複排除を行う。
キューが残り3個以下になったら自動補充。

### 当たり判定（RegexMatcher）
弾発射時に `matchProjectile(regex, projectiles[])` を呼び出す。
全飛来物に対してRegExp.test()を実行し、マッチした中で最もY座標が大きい（画面下に近い）
飛来物1体を選択して返す。純粋関数なので単体テストが容易。

### スコアのフロア
スコアは0未満にならない（アイテム誤爆連発でマイナスにならない設計）。

### アイテム効果
| 効果 | 実装 |
|------|------|
| ボタン増加 | `ButtonManager.addButton()`（最大6個） |
| 時間短縮(RUSH CLEAR) | タイマーを即終了してStageTransition/GameOver遷移 |
| 攻撃減速 | `ProjectileManager.applySlowEffect(multiplier)` |

## ER図（ゲームデータモデル）

```mermaid
erDiagram
    GameSession {
        number currentStage
        number score
        number hp
        number timeRemaining
        string status
    }
    StageConfig {
        number stageNumber
        number projectileSpeedBase
        number spawnIntervalMs
        number maxProjectilesOnScreen
        number attackRatio
    }
    ButtonComposition {
        number typeA_count
        number typeB_count
        number typeC_count
        number typeD_count
    }
    RegexButton {
        string id
        string pattern
        ButtonType type
        boolean isActive
    }
    RegexPatternDef {
        string pattern
        RegExp regex
        ButtonType type
        string description
    }
    Projectile {
        string id
        string displayText
        ProjectileType projectileType
        number velocityY
        number x
        number y
    }
    ItemEffect {
        ItemEffectType effectType
        number value
    }
    PlayerState {
        number hp
        number score
        number buttonsCount
    }

    GameSession ||--|| PlayerState : "has"
    GameSession ||--|| StageConfig : "uses"
    StageConfig ||--|| ButtonComposition : "defines"
    GameSession ||--o{ RegexButton : "displays"
    GameSession ||--o{ Projectile : "contains"
    RegexButton }o--|| RegexPatternDef : "uses"
    Projectile ||--o| ItemEffect : "carries"
```

## 環境構築

```bash
npm install       # 依存関係インストール
npm run dev       # 開発サーバー (http://localhost:5173)
npm run build     # 本番ビルド
npm run preview   # ビルドプレビュー
npm run test      # テスト実行
```

## ローカルストレージ

| キー | 型 | 説明 |
|------|----|------|
| `regshooter_hiscore` | number | 歴代ハイスコア |
| `regshooter_last_score` | number | 直近スコア |
