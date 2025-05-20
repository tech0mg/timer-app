# Next.js Timer App

シンプルなタイマーアプリケーションで、カウントアップとカウントダウン機能を備えています。Next.jsで実装し、Firebaseにデプロイされています。

## 機能

- カウントアップタイマー
- カウントダウンタイマー
- ヘッダーメニューでの機能切り替え
- カウントダウン秒数の設定

## デプロイURL

https://mukagen-lab.web.app

## 開発環境のセットアップ

```bash
# プロジェクトのクローン後
npm install
npm run dev
```

## Firebaseデプロイのための修正と実装手順

### 1. App RouterからPages Routerへの変更

Next.jsのApp RouterからPages Routerへの移行が必要でした。

- `src/page` → `src/pages` へディレクトリ名を変更
  ```bash
  mv src/page src/pages
  ```

- `use client` ディレクティブの削除
  - App Router特有の`use client`ディレクティブを削除

- `_app.tsx`と`_document.tsx`の追加
  - Pages Router用のレイアウト構成を実装
  - フォントや全体スタイルの設定を移行

- `layout.tsx`を削除（Pages Routerでは不要）

### 2. 静的エクスポートの設定

Next.jsの静的エクスポート設定を`next.config.js`に追加しました。

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  distDir: 'build',
}

module.exports = nextConfig
```

### 3. Firebaseの設定

1. Firebaseプロジェクトの初期化

```bash
firebase init
```

2. ホスティング設定
   - `firebase.json`ファイルを作成し、ビルドディレクトリを指定

```json
{
  "hosting": {
    "public": "build",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

3. プロジェクトの選択

```bash
firebase use <project-id>
```

4. ビルドとデプロイ

```bash
npm run build
firebase deploy --only hosting
```

## トラブルシューティング

### `next export`コマンドの廃止

- エラー: ``next export` has been removed in favor of 'output: export' in next.config.js`
- 解決: `next.config.js`に`output: 'export'`を設定

### App Routerの`metadata`エラー

- エラー: `You are attempting to export "metadata" from a component marked with "use client", which is disallowed`
- 解決: Pages Router用の`_app.tsx`と`_document.tsx`を実装

### ビルドディレクトリの指定

- 問題: Firebaseでホスティングするビルドファイルのパスを指定
- 解決: `next.config.js`で`distDir: 'build'`を設定し、`firebase.json`で`"public": "build"`を指定

## 技術スタック

- Next.js 15.3.2
- React
- TypeScript
- Firebase Hosting

## 作成者

- mukagen-mac

## 最終更新日

2025年05月20日
