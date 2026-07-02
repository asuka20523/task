# EC タスク管理アプリ

楽天・Amazon・Yahoo・TikTok・その他の媒体別タスク管理アプリです。

## ローカル起動

```bash
npm install
npm start
```

## Vercelにデプロイ

### 方法1：GitHub経由（推奨）
1. このフォルダをGitHubリポジトリにプッシュ
2. [vercel.com](https://vercel.com) にログイン
3. 「New Project」→ リポジトリを選択
4. そのまま「Deploy」をクリック（設定不要）

### 方法2：Vercel CLIを使う
```bash
npm install -g vercel
vercel
```

## 機能
- 媒体別タスク管理（楽天・Amazon・Yahoo・TikTok・その他）
- 着手予定日・〆切日の設定
- 今日 / 今週 / すべて / 媒体別 のビュー切り替え
- 〆切日・着手日・新着順でのソート
- 期限切れタスクの視覚的な警告（濃いピンク）
- チェックボックスで完了管理
