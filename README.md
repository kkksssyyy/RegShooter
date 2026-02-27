# RegShooter

正規表現を使ってサーバーログ風の文字列を撃ち落とすレトロ風ブラウザシューティングゲーム。

🎮 **[Play Now](https://kkksssyyy.github.io/RegShooter/)**

## ゲームルール

- 画面上部から「攻撃文字列」と「アイテム文字列」が降ってくる
- 画面下部のボタン（正規表現パターン）を押して弾を発射
- **攻撃を撃ち落とす → +1点**
- **アイテムを誤爆 → -1点**（スコア最小値は 0）
- **攻撃を受ける → HP-1**（HP=3 でスタート）
- アイテムが下端到達 → 効果発動（ボタン増加 / 速度低下 / タイム短縮）
- 60秒 × 3ステージ クリアを目指せ！

## 操作方法

| 操作 | 説明 |
|------|------|
| マウスクリック | ボタン押下 |
| キーボード `1`〜`6` | 対応ボタンを押下 |
| `Space` / クリック | タイトル・ゲームオーバー画面での決定 |

## ステージ構成

| ステージ | 速度 | スポーン間隔 | ボタン構成 |
|---------|------|------------|---------|
| Stage 1 | 遅 | 2.0秒 | A×3, B×1 |
| Stage 2 | 中 | 1.5秒 | A×2, B×1, C×1 |
| Stage 3 | 速 | 1.0秒 | A×2, B×1, C×1, D×1 |

### ボタン型の特徴

- **A型**: 攻撃のみにマッチ（安全）
- **B型**: 攻撃にもアイテムにもマッチ（リスクあり）
- **C型**: アイテムのみにマッチ（誤爆注意）
- **D型**: 何にもマッチしない（ダミー）

## 開発

### 技術スタック

- [Phaser.js 3.x](https://phaser.io/) — ゲームフレームワーク
- [TypeScript 5.x](https://www.typescriptlang.org/) — 型安全な開発
- [Vite 5.x](https://vitejs.dev/) — ビルドツール
- [Vitest](https://vitest.dev/) — テストランナー

### セットアップ

```bash
# 依存関係インストール
npm install

# 開発サーバー起動 (http://localhost:5173)
npm run dev

# テスト実行
npm run test

# 本番ビルド
npm run build
```

または `Makefile` を使用:

```bash
make init     # npm install
make dev      # 開発サーバー起動
make test     # テスト実行
make build    # 本番ビルド
```

### テスト

```
tests/
├── unit/
│   ├── RegexMatcher.test.ts   (19件)
│   ├── ScoreManager.test.ts   (9件)
│   └── ButtonManager.test.ts  (10件)
└── integration/
    └── GameScene.test.ts      (8件)
```

計 **46テスト** 全パス

### ディレクトリ構成

```
src/
├── scenes/          # Phaser シーン (Title / Game / Transition / GameOver)
├── game/            # コアロジック (RegexMatcher / ScoreManager / ButtonManager ...)
├── data/            # ゲームデータ (stages / projectiles / patterns)
├── types/           # 共通型定義
├── config/          # 定数・設定
└── main.ts          # エントリーポイント
```

## ライセンス

MIT
