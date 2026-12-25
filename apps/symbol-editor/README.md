# KSP Symbol Editor

KSP のビルトインシンボルを管理する Web アプリケーション。
現在は変数シンボル (variable) の一覧表示、検索、編集、追加、削除、Bulk Import と、YAML の読み込み・保存に対応している。

## 開発

リポジトリのルートで `proto install` を実行してから、このディレクトリで次を実行する。

```sh
pnpm install
pnpm dev
```

| コマンド      | 内容                   |
| ------------- | ---------------------- |
| `pnpm dev`    | 開発サーバーを起動する |
| `pnpm build`  | 型検査とビルドを行う   |
| `pnpm test`   | テストを実行する       |
| `pnpm lint`   | 静的解析を行う         |
| `pnpm format` | Prettier で整形する    |

## 構成

- `src/components/ui/`：Shadcn UI のコンポーネント
- `src/features/<シンボルの種類>/`：種類ごとの画面と YAML の読み込み処理
- `src/App.tsx`：ページの一覧とルーティング
