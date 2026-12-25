## フォルダ階層

```
├── AGENTS.md                               # シンボルデータとアプリケーションの仕様
├── apps
│   └── symbol-editor                       # アプリケーション
└── .agents
    ├── contexts
    │   ├── archives                        # 過去分のセッションのコンテキストのアーカイブ(YYYY-MM-DD.md 形式で保存。AI側からの参照は不要)
    │   │   └── YYYY-MM-DD.md
    │   └── progress.md                     # 現在のセッションのコンテキスト
    ├── tasks
    │   └── current.md                      # 現在のタスク作業内容
    └── README.md                           # このファイル
```

各ディレクトリ直下にREADME.mdが存在する場合は、必ず読み取り、内容を理解すること。


## 注意点

### 日時を記入する場合のルール

日本標準時間（JST）の記入時の日付、時刻を使用すること。

### UUID のフォーマット

- ハイフン区切りの `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` の形式で記入すること
- アルファベット文字は小文字を使用すること
