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

## 開発環境

moonrepo proto を用いて開発環境を構築する。
`.prototools` には使用する開発ツール・バージョン指定の情報を記述している。

### pnpm の使用

npm ではなく、pnpm を用いるよう .prototools に設定している。

### 開発環境のセットアップ

`proto install`

</web-application-overview>

</project>
