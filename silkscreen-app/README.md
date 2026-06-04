# SILK•SCREEN 🎨

写真をシルクスクリーン風のアートに変換するWebアプリ。

## 機能

- **Style 1 - Warhol**: ウォーホル風4分割・鮮やか多色
- **Style 2 - Duotone**: 2色グラフィック・ポスター風
- **Style 3 - Mono+**: モノクロ＋アクセントカラー（5色選択可）

ブラウザ内のCanvas APIで処理するためサーバーへの画像送信なし。

## Vercelへのデプロイ手順

### 方法1: GitHub経由（推奨）

1. GitHubに新しいリポジトリを作成
2. このフォルダをpush:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/あなたのユーザー名/silkscreen-app.git
   git push -u origin main
   ```
3. [vercel.com](https://vercel.com) にログイン
4. "New Project" → GitHubリポジトリを選択
5. そのままDeployをクリック（設定変更不要）

### 方法2: Vercel CLI

```bash
npm i -g vercel
vercel
```

## ローカル起動

```bash
npm install
npm run dev
# http://localhost:3000 で開く
```
