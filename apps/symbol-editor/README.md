# KSP Symbol Editor

KSP のビルトインシンボルを管理する Web アプリケーション。
variable / command / callback / ui-type の 4 種類について、一覧表示、検索、編集、追加、削除、Bulk Import と、YAML の読み込み・保存ができる。

## 開発

このディレクトリで次を実行する。

```sh
proto install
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
- `src/features/symbols/`：すべての種類に共通する画面と、YAML の読み込み・保存処理
- `src/features/<シンボルの種類>/`：種類に固有の項目の定義 (`SymbolKind`) と入力欄
- `src/features/licenses/`：リポジトリ直下の `NOTICE.md` を表示するページ
- `src/App.tsx`：ページの一覧とルーティング
