# 現在の状態（2026-12-28 16:57 更新）

## 現状

- `apps/symbol-editor/` に Vite + React + Shadcn UI のアプリを作成済み
- variable / command / callback / ui-type の全ページで一覧表示、名前での検索、編集、追加、削除、Bulk Import、YAML の読み込みと保存ができる
- 引数（追加、編集、削除、並べ替え）など、種類に固有の項目も編集できる
- 種類に共通する処理は `src/features/symbols/`、種類に固有の定義は `src/features/<種類>/` にある
- KSPCompiler（develop, 9937a0b）の `Data/Symbols` を読み込んで保存し、KSPCompiler のインポーターで元と同じデータとして読めることを確認済み
- シンボルデータとアプリケーションの仕様は AGENTS.md にまとめてある
- Node.js と pnpm のバージョンは `apps/symbol-editor/` の `.nvmrc` と `package.json` で指定し、ローカル環境と Cloudflare Pages で共有する
- Cloudflare Pages の設定を変更し、プレビューデプロイで Node.js 26.15.1 と pnpm 12.30.1 が使われること、アプリが表示されることを確認済み
- `refactor/refine` は `main` にマージ済み
- ライセンスは MIT（`LICENSE`）。依存ライブラリの帰属表記は `NOTICE.md` にある

## 未完了

- 本番のデプロイの確認

## 重要な判断・制約（なぜそうなっているか）

- YAML は failsafe スキーマで全スカラーを文字列として読む。理由：YamlDotNet は数値に見える文字列をクォートせずに出力するため、標準スキーマでは `5.10` が `5.1` になる
- スキーマに反する YAML（必須項目の欠落、未知のプロパティ）は読み込みを拒否する。理由：保存時に、読み落とした値が失われるのを防ぐため
- YAML の出力形式は、KSPCompiler の既存ファイルとの差分を最小限にするため、既存ファイルの書式に合わせている（詳細は AGENTS.md）
- YAML 内のコメントは保存時に失われる
- データ型は、AGENTS.md の表記にない値でも警告だけ表示して入力を認める
- ReturnType、VariableType、ui-type の初期化引数では、KSPCompiler が解釈できない型（`B[]`、`K[]`、`ui_*` など）も警告する。理由：その型だけを指定すると、KSPCompiler のインポーターが例外で失敗するため（実行して確認済み）
- 開いているファイルの状態は `App.tsx` で持つ。理由：ページを切り替えても編集内容を失わないようにするため
- command には同じ名前のシンボル（`fade_in` など引数違い）や、同じ名前の引数（`array_equal`）が実在するため、名前の重複はエラーにしない
- 保存はブラウザのダウンロードで行い、元のファイルは直接上書きしない
- Bulk Import は、一覧にある名前と重複する行を除いて追加する
- ルーティングは HashRouter。理由：静的ファイルの配置だけで動作させるため
- `NOTICE.md` には、`package.json` に書いた依存関係、ビルド結果に含まれる間接的な依存関係、`src/components/ui/` の元になった shadcn/ui を載せる。依存関係を追加・削除したときは更新する

## 次回やること

1. 本番のデプロイを確認する
