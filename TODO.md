# TODO.md - RegShooter 実装計画

## Phase 0: プロジェクトセットアップ

- [x] `npm create vite@latest . -- --template vanilla-ts` でVite+TS初期化（手動でpackage.json等を作成）
- [x] `npm install phaser` でPhaser.jsインストール
- [x] `npm install -D vitest jsdom @vitest/coverage-v8` でVitest設定
- [x] `tsconfig.json` strict modeオン
- [x] `vite.config.ts` にtest設定追加
- [x] `Makefile` 作成 (init/dev/build/preview/test/deploy)
- [x] `src/main.ts` にPhaser.Game基本設定(800×600, ArcadePhysics)
- [x] `src/types/index.ts` に全共通型定義を記述
- [x] `index.html` に canvas 配置
- [x] `npm run dev` で空のPhaser画面が表示されることを確認（Playwright で確認済み）
- [x] GitHubリポジトリ作成・初回コミット

**完了条件**: `npm run dev` でブラウザに Phaser.js 画面が表示される ✅ 確認済み

---

## Phase 1: コアロジック実装＆単体テスト

- [x] `src/data/projectiles.ts` - 攻撃・アイテム文字列データ定義
- [x] `src/data/patterns.ts` - A/B/C/D型正規表現パターンデータ定義
- [x] `src/data/stages.ts` - 3ステージの StageConfig 定義
- [x] `src/game/RegexMatcher.ts` 実装
- [x] `tests/unit/RegexMatcher.test.ts` 作成（TC-RM-01〜19全パス）
- [x] `src/game/ScoreManager.ts` 実装
- [x] `tests/unit/ScoreManager.test.ts` 作成（TC-SM全パス）
- [x] `src/game/ButtonManager.ts` 実装
- [x] `tests/unit/ButtonManager.test.ts` 作成（TC-BM全パス）
- [x] `src/game/ProjectileManager.ts` 骨格実装
- [x] `npm run test` で全テストグリーン確認（38テスト全パス）

**完了条件**: `npm run test` が全パス ✅ 確認済み（38テスト）

---

## Phase 2: ゲームメカニクス実装

- [x] `src/scenes/GameScene.ts` 実装
  - [x] ステータスバー（HP/STAGE/SCORE/TIME）
  - [x] プレイヤー砲台（固定位置）
  - [x] 飛来物スポーン（色分け：攻撃=赤、アイテム=緑）
  - [x] ボタンUI描画（4〜6個）
  - [x] ボタン押下 → 弾発射アニメーション
  - [x] `matchProjectile()` による命中判定
  - [x] 攻撃命中: スコア+1 + 飛来物消滅
  - [x] アイテム命中: スコア-1（0フロア）+ 飛来物消滅
  - [x] マッチなし: 弾が上端で消える
  - [x] ボタン押下後のパターン交換
  - [x] 飛来物下端処理（攻撃→HP-1 / アイテム→効果発動）
  - [x] タイマーカウントダウン（60秒）
  - [x] キーボード(1〜6)入力対応
  - [x] HP0 → 赤フラッシュ → GameOverScene遷移
  - [x] タイマー0 → ステージ判定 → 遷移
- [x] `src/game/ItemEffectManager.ts` 実装
  - [x] add_button: ButtonManager.addButton()呼び出し
  - [x] slow_projectiles: 全飛来物速度に multiplier 適用
  - [x] time_reduction: タイマー即0でステージ終了
- [x] `tests/integration/GameScene.test.ts` 作成（TC-GS全パス）
- [x] `npm run dev` でゲームが60秒間プレイできることを確認（Playwright で確認済み：飛来物スポーン・ボタン動作・タイマー動作を確認）

**完了条件**: ブラウザで一通りゲームをプレイできる ✅ 確認済み

---

## Phase 3: 全ステージフロー実装

- [x] `src/scenes/TitleScene.ts` 実装
  - [x] タイトルテキスト表示（レトロフォント）
  - [x] ルール説明ボックス
  - [x] スタートプロンプト（点滅）
  - [x] localStorageからハイスコア読み込み・表示
  - [x] スペースキー/クリックでGameScene遷移
- [x] `src/scenes/StageTransitionScene.ts` 実装
  - [x] クリアテキストのスケールアップアニメーション
  - [x] ステージスコア表示
  - [x] 次ステージ予告と難易度警告テキスト
  - [x] 2秒後に自動遷移
- [x] `src/scenes/GameOverScene.ts` 実装
  - [x] cleared状態によるテキスト切り替え
  - [x] 最終スコアのカウントアップアニメーション
  - [x] ハイスコア比較・更新（NEW RECORD表示）
  - [x] 統計情報表示（enemiesDownedTotal等）
  - [x] スペースキー/クリックでTitleScene遷移
- [x] `src/config/gameConfig.ts` にPhaser設定まとめ
- [x] RUSH CLEARエフェクト（BONUS_time/SPEED_boost取得時）
- [x] Title → 3ステージ → GameOver のフルフロー動作確認（Playwright で確認済み）

**完了条件**: タイトルから3ステージクリアまでの完全フローが動作 ✅ 確認済み

---

## Phase 4: UI/UXポリッシュ

- [x] CRTスキャンライン風背景エフェクト（createScanlines()実装済み）
- [x] ヒットエフェクト（命中時の飛来物消滅アニメーション）（hitEffect()実装済み）
- [x] ダメージエフェクト（HP-1時の画面赤フラッシュ）（flashScreen()実装済み）
- [x] アイテムゲット演出テキスト（BONUS! / SLOW! / +BUTTON!）（showItemEffectText()実装済み）
- [x] ボタン押下フィードバック（視覚アニメーション）（スケールアニメーション追加）
- [x] スコア増減フローティングテキスト（+1/-1が画面に浮かぶ）（showFloatingText()実装済み）
- [x] GAME OVER / CLEAR テキストアニメーション（スケールアップ入場アニメーション追加）
- [x] ステージ開始カウントダウン（3, 2, 1, GO!）（startCountdown()実装・Playwright確認済み）
- [x] 画面スケーリング対応（800×600固定、CSSでウィンドウ合わせ）（Phaser.Scale.FIT + CSS実装済み）
- [x] ボタンのホバー・クールダウン視覚フィードバック改善（ホバー・クールダウン色変更実装済み）

**完了条件**: 視覚的に分かりやすく爽快感がある ✅ 確認済み

---

## Phase 5: デプロイ

- [x] `vite.config.ts` の `base` パス設定（GitHub Pages対応）
- [x] `npm run build` エラーなし確認
- [x] GitHub Actions CI/CD設定
  - [x] プッシュ時に `npm run test` 自動実行
  - [x] mainブランチへのマージ時にデプロイ自動化
- [x] GitHub Pages へデプロイ（https://kkksssyyy.github.io/RegShooter/）
- [x] 公開URLで動作確認（Playwright確認済み）
- [x] `README.md` 作成（ゲーム説明・操作方法・開発方法）

**完了条件**: 公開URLでゲームがプレイできる

---

## 後回しスコープ（将来対応）

- [ ] BGM・効果音（Web Audio API）
- [ ] チュートリアルモード
- [ ] オンラインランキング（Supabase等）
- [ ] モバイル対応（タッチ操作）
- [ ] テーマ複数化（サイバーパンク等）
- [ ] レベル選択機能
- [ ] 実績システム
- [ ] E2Eテスト（Playwright）

---

## 進捗サマリー

| Phase | 状態 | 完了条件 |
|-------|------|---------|
| Phase 0: セットアップ | ✅ 完了 | `npm run dev` でPhaser画面表示 |
| Phase 1: コアロジック | ✅ 完了 | `npm run test` 全パス (46テスト) |
| Phase 2: ゲームメカニクス | ✅ 完了 | ブラウザで60秒プレイ可能（Playwright確認済み） |
| Phase 3: フルフロー | ✅ 完了 | Title→3ステージ→GameOver動作 |
| Phase 4: ポリッシュ | ✅ 完了 | 爽快感ある演出 |
| Phase 5: デプロイ | ✅ 完了 | 公開URLで動作 |
