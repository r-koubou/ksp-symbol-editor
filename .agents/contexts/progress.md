# 現在の状態（2026-12-25 16:52 更新）

## 現状

- `apps/symbol-editor/` に Vite + React + Shadcn UI のアプリを作成済み
- variable と command のページで一覧表示、名前での検索、編集、追加、削除、Bulk Import、YAML の読み込みと保存ができる
- command ページでは ReturnType と Arguments（追加、編集、削除、並べ替え）も編集できる
- 種類に共通する処理は `src/features/symbols/`、種類に固有の定義は `src/features/variables/` と `src/features/commands/` にある
- AGENTS.md のデータ型表記を旧仕様から復元済み

## 未完了

- callback / ui-type のページ

## 重要な判断・制約（なぜそうなっているか）

- YAML は failsafe スキーマで全スカラーを文字列として読む。理由：YamlDotNet は数値に見える文字列をクォートせずに出力するため、標準スキーマでは `5.10` が `5.1` になる
- スキーマに反する YAML（必須項目の欠落、未知のプロパティ）は読み込みを拒否する。理由：保存時に、読み落とした値が失われるのを防ぐため
- YAML の出力形式は旧エディタに合わせている（Description は `""` または `|-`、数値や真偽値に見える文字列はシングルクォート）
- YAML 内のコメントは保存時に失われる
- データ型は、AGENTS.md の表記にない値でも警告だけ表示して入力を認める
- 開いているファイルの状態は `App.tsx` で持つ。理由：ページを切り替えても編集内容を失わないようにするため
- 保存はブラウザのダウンロードで行い、元のファイルは直接上書きしない
- Bulk Import は、一覧にある名前と重複する行を除いて追加する
- ルーティングは HashRouter。理由：静的ファイルの配置だけで動作させるため

## 次回やること

1. callback のページ（スキーマは `main` の `docs/specs/yaml-data-schema/callback-schema.yaml`）
