<project>

# KSP シンボル管理 - Webアプリケーション

<overview>

## KSPとは

KONTAKT Script Processor の略で、KSP は Kontakt のスクリプト言語である。

## このプロジェクトの目的

このプロジェクトは、KSP のビルトインシンボルを管理するための Web アプリケーションを提供することを目的とする。

## 関連プロジェクト

### KSPCompiler

[Github リポジトリ](https://github.com/r-koubou/KSPCompiler)

コンパイラのリポジトリで、ビルトインシンボルを読み込んで処理している。

### Native Instruments 公式ドキュメント

https://docs.native-instruments.com/online-guides/ksp-manual/en/welcome-to-ksp

## シンボル定義ファイルのフォーマット

YAML 形式でシンボルデータを管理する。

スキーマは KSPCompiler リポジトリの下記URLで確認できる。
https://github.com/r-koubou/KSPCompiler/tree/develop/Data/Symbols

シンボルの種類ごとにスキーマが定義されている。

- variable：変数のシンボル
- command：コマンドのシンボル
- callback：コールバックのシンボル
- ui-type：UIタイプのシンボル

KSPCompiler は、C# のライブラリ YamlDotNet でこれらのファイルを読み込む。

### ファイルの構造

ルートは `FormatVersion` と、シンボルの配列 `Data` で構成する。

| 種類     | ファイル名       | FormatVersion |
| -------- | ---------------- | ------------- |
| variable | `variables.yaml` | `1.0.0`       |
| command  | `commands.yaml`  | `1.0.0`       |
| callback | `callbacks.yaml` | `1.1.0`       |
| ui-type  | `uitypes.yaml`   | `1.1.0`       |

シンボルの項目は次の順に出力する。`?` はスキーマで省略できる項目を表し、保存時には必ず出力する。

- variable：`Id`、`Name`、`BuiltIn`、`Description?`、`BuiltIntoVersion`
- command：`Id`、`Name`、`BuiltIn`、`Description?`、`BuiltIntoVersion`、`ReturnType`、`Arguments`
- callback：`Id`、`Name`、`BuiltIn`、`AllowMultipleDeclaration`、`Description?`、`BuiltIntoVersion?`、`Arguments`
- ui-type：`Id`、`Name`、`BuiltIn`、`VariableType`、`Description?`、`BuiltIntoVersion?`、`RequireInitializer`、`InitializerArguments`

引数の項目は次の順に出力する。

- command の `Arguments`、ui-type の `InitializerArguments`：`Name`、`DataType`、`Description?`
- callback の `Arguments`：`Name`、`DataType`、`RequiredDeclare`、`Description?`

項目の意味は次のとおり。

- `Id`：UUID。小文字のハイフン区切り
- `BuiltIntoVersion`：シンボルが追加された KONTAKT のバージョン。不明な場合は `N/A`
- `AllowMultipleDeclaration`：同じコールバックを複数回宣言できるか
- `RequiredDeclare`：引数に渡す変数を `on init` コールバックで宣言しておく必要があるか
- `VariableType`：UI 型の変数が持つ値のデータ型
- `RequireInitializer`：変数の宣言時に初期化子が必須か

command には、引数だけが異なる同名のシンボル（`fade_in` など）や、同名の引数を持つシンボル（`array_equal`）がある。名前の重複はエラーにしない。

### YAML の出力形式

KSPCompiler の既存ファイルとの差分を最小限にするため、既存ファイルの書式に合わせる。

- 文字コードは UTF-8（BOM なし）、改行は LF とする
- 配列の要素は、親のキーからスペース 2 つでインデントする
- 長い行を折り返さない
- `Description` は、空なら `""`、それ以外は改行の有無に関わらず `|-` のブロック形式にする
- ほかの文字列は、必要な場合だけシングルクォートで囲む
    - YAML 1.1 で真偽値や数値などに見える文字列（`yes`、`on`、`y`、`n`、`8.12` など）は囲む
- `FormatVersion` はクォートしない

```yaml
FormatVersion: 1.0.0
Data:
  - Id: e49877b7-0604-4e15-a40f-49b9fdabe132
    Name: '!NI_DND_ITEMS_ARRAY'
    BuiltIn: true
    Description: |-
      Built-in Variable: !NI_DND_ITEMS_ARRAY
    BuiltIntoVersion: N/A
```

### YAML の読み込み

- すべてのスカラーを文字列として読む。`5.10` のような値が数値の `5.1` に変わるのを防ぐため
- 必須項目の欠落や未知の項目があるファイルは、読み込まずにエラーを表示する。読み落とした値が保存時に失われるのを防ぐため
- YAML 内のコメントは保持しない

### シンボルデータのデータ型の表記

引数や戻り値のデータ型表現は KSP の文法とは別に固有の表現を用いている。

- なし (void)： `V`
- 整数 (int)： `I`
- 浮動小数点数 (real)： `R`
- 文字列 (string)： `S`
- ブール値 (boolean)： `B`
    - KSPの文法ではブール型、という型はないが if 文などで真偽値として扱われるため、`B` として表現する。
- プリプロセッサ (preprocessor)： `P`
- PGS Key： `K`
- 任意の UI データ型： `ui_*`
- 任意のデータ型： `*`
- 配列 (array)： `[]`
    - `I[]`、`R[]`、`S[]`、`B[]`、`K[]` のように、要素のデータ型の後ろに付ける。

#### 複数のデータ型を指定する場合

区切り文字 `||` を使用して複数のデータ型を表現する。

- `I||S||V`：整数、文字列、void のいずれか
- `I[]||S[]`：整数の配列または文字列の配列

#### KSPCompiler が解釈できないデータ型

次の項目では、KSPCompiler は `B[]`、`K[]`、`ui_*`、`ui_label` などの具体的な UI 型を解釈できない。

- command の `ReturnType`
- ui-type の `VariableType`
- ui-type の `InitializerArguments` の `DataType`

解釈できない型だけを指定すると、ファイル全体の読み込みが例外で失敗する。`I||B[]` のように解釈できる型と組み合わせた場合は、解釈できない型だけが無視される。

</overview>

<web-application-overview>

## Web アプリケーションの概要

### ゴール

ブラウザ上で KSP のビルトインシンボルを管理、編集を行えるようにする。

### 構成

- RDBMSなどバックエンドは用いず、ローカルのYAMLファイルをデータソースとして利用し、ブラウザ上で完結
- Vite + React + Shadcn UI を用いてフロントエンドを構築する。

### アプリケーションの振る舞い

- シンボルの一覧表示
- シンボルの検索
- シンボルの編集
- シンボルの追加
- シンボルの削除
- ローカルのYAMLファイルを読み込む
- 編集内容をローカルのYAMLファイルとして保存する

1ページにまとめずに、シンボルの種類ごとにページを分けて表示する。

#### 読み込みと保存

- 保存はブラウザのダウンロードで行い、元のファイルは直接上書きしない
- ファイル名は読み込んだファイルと同じにする。新規の場合は「ファイルの構造」の表に従う
- 未保存の変更がある状態で、別のファイルを読み込むときやページを閉じるときは、確認を表示する
- ページを切り替えても編集内容を保持する

#### 検索

シンボルの名前の部分一致で絞り込む。大文字と小文字は区別しない。

#### 追加

- `Id` は UUID を自動生成する
- 初期値は次のとおり
    - 共通：`BuiltIn` は `true`、`BuiltIntoVersion` は `N/A`、`Description` は空
    - command：`ReturnType` は `V`
    - callback：`AllowMultipleDeclaration` は `false`。引数の `RequiredDeclare` は `true`
    - ui-type：`VariableType` は `I`、`RequireInitializer` は `false`
- 追加したシンボルは一覧の末尾に置き、背景色を変えて、その位置までスクロールする

#### Bulk Import

複数のシンボルをまとめて追加する。特に variable は追加する頻度が高い。

- 1 行に 1 つずつ名前を入力する。空行は無視する
- 一覧にある名前や、入力内で重複する名前は追加しない
- variable の `Description` は `Built-in Variable: ＜変数名＞` とする。ほかの種類は空とする

#### 編集

- `Name`、`BuiltIntoVersion`、`ReturnType`、引数の `Name` と `DataType` は必須とし、未入力ならエラーを表示する
- 引数は、追加、編集、削除、並べ替えができる
- データ型は、テキストの直接入力とチェックボックスによる複数選択のどちらでも指定できる
    - 表記にないデータ型や、KSPCompiler が解釈できないデータ型には警告を表示する。保存はできる
- `VariableType` は 1 つだけ選択する。UI 型の変数が持つ値の型なので、`ui_*` は選択肢に含めない

#### 通知

追加、更新、削除、Bulk Import、保存の完了時に通知を表示する。

#### 画面

- ウィンドウサイズに応じてレイアウトを変える
- ファビコンは `apps/symbol-editor/public/favicon.png` を使用する
- ヘッダーに、帰属表記のページと GitHub リポジトリへのリンクを置く。GitHub は新しいタブで開く
- 帰属表記のページには `NOTICE.md` の内容を表示する。配布物にも著作権表示を含めるため、ビルド時に取り込む

### ディレクトリ構成

- `apps/symbol-editor/`：アプリケーション。構成と開発コマンドは同じ場所の `README.md` を参照
- `.agents/contexts/progress.md`：現在の進捗と、実装上の判断
- `.agents/tasks/current.md`：今回のタスク

`.agents/` 以下を更新するときの規則は `.agents/README.md` と、各ディレクトリの `README.md` を参照。

## 開発環境

moonrepo proto を用いて開発環境を構築する。

Node.js と pnpm のバージョンは、ローカル環境と Cloudflare Pages で共有できるよう、`apps/symbol-editor/` の次のファイルで指定する。

- Node.js：`.nvmrc`
- pnpm：`package.json` の `packageManager`

proto は、同じ階層では `.prototools` の指定をこれらのファイルより優先する。バージョンの指定が重複しないよう、`.prototools` には proto 自体のバージョンだけを記述する。

### pnpm の使用

npm ではなく、pnpm を用いる。

### 開発環境のセットアップ

proto は `.nvmrc` と `package.json` を実行したディレクトリでだけ探すため、`apps/symbol-editor/` で実行する。

```sh
cd apps/symbol-editor
proto install
```

## デプロイ

Cloudflare Pages でデプロイする。Pages の設定は次のとおり。

- Root directory：`apps/symbol-editor`
- Build command：`pnpm build`
- Build output directory：`dist`

依存関係は Pages が自動でインストールする。Node.js は `.nvmrc`、pnpm は `packageManager` に書かれたバージョンが使われる。

## ライセンス

アプリケーションのライセンスは MIT とし、本文を `LICENSE` に置く。依存するソフトウェアの帰属表記は `NOTICE.md` に置く。

### 依存関係を追加、削除したとき

同じ変更の中で `NOTICE.md` も更新する。

1. `apps/symbol-editor/` で `pnpm licenses list` を実行し、間接的な依存関係も含めて、MIT ライセンスの適用と競合するものがないか確認する。競合する場合は、追加せずに人間に確認する
2. 「記載する対象」に従って `NOTICE.md` の項目を追加、削除する。間接的な依存関係の増減も反映する

### 記載する対象

- `package.json` の `dependencies` と `devDependencies` のすべて
- ビルド結果に含まれる間接的な依存関係。`pnpm exec vite build --sourcemap --outDir <一時ディレクトリ>` で出力したソースマップの `sources` で確認する
- コードをコピーして使っているもの（`src/components/ui/` の元になった shadcn/ui など）

### NOTICE.md の書式

````markdown
Dependency third party software / libraries
===========================================

This software depends following software, libraries to work.

### Software A

{リポジトリURL}

{ソフトウェアの概要説明文の冒頭の1文。見つからない場合は省略}

```
{ライセンス条項本文}
```

---

### Software B

{リポジトリURL}

{ソフトウェアの概要説明文の冒頭の1文。見つからない場合は省略}

```
{ライセンス条項本文}
```
````

- 項目は名前のアルファベット順に並べる。大文字と小文字は区別せず、空白と記号は無視する
- 同じリポジトリのパッケージは 1 項目にまとめ、見出しにパッケージ名を併記する。例：`React (react, react-dom, scheduler)`
- 概要説明文は、GitHub リポジトリの概要説明欄（About）から原文のまま転記する。ない場合は README.md から転記する
- ライセンス条項本文は、インストールしたパッケージに同梱されたファイルから、著作権表示も含めて原文のまま転記する。同梱されていない場合は、リポジトリのファイルを使う
- Vite や Vitest のように、同梱する他のライブラリの条項も同じファイルに書かれている場合は、本体の条項だけを載せる

</web-application-overview>

</project>
