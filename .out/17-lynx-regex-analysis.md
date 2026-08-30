# Lynx Explorer の正規表現構文エラー調査

## 結論

`loadCard failed SyntaxError: invalid escape sequence in regular expression` の直接原因は、アプリコードから取り込まれた `marked@18.0.0` が、Lynx Explorer の JavaScript runtime では構文解析できない正規表現を含んでいることです。

最も明確な該当箇所は、生成物 `dist/.rspeedy/main/background.js` の `marked` module 内です。

```js
unicodeAlphaNumeric: /[\p{L}\p{N}]/u
```

同じ module には、さらに Unicode property escape を使う次の正規表現群があります。

```js
/[\p{P}\p{S}]/u
/[\s\p{P}\p{S}]/u
/[^\s\p{P}\p{S}]/u
```

Lynx Explorer 側の runtime は `\p{...}` を有効な RegExp escape として認識せず、module の実行より前の構文解析で停止します。そのため `try/catch` や、Markdown を実際に表示するまで処理を遅らせる方法では回避できません。

## 発生元

- 直接の依存: `package.json` の `marked: ^18.0.0`
- 解決されたバージョン: `pnpm-lock.yaml` の `marked@18.0.0`
- import 元: `src/plugins/marked.ts`
  - `import { Lexer } from 'marked'`
- アプリからの利用元: `src/components/ArticleDetail.vue`
  - `parseMarkdown(article.value?.body)`
- bundle 内の module 境界: `dist/.rspeedy/main/background.js:27989`
  - `(vue:background)/./node_modules/.pnpm/marked@18.0.0/node_modules/marked/lib/marked.esm.js`
- 最初の明確な非互換正規表現: `dist/.rspeedy/main/background.js:28095`
- Unicode property escape と named capture/backreference を多用する正規表現群: `dist/.rspeedy/main/background.js:28144`

`marked@18.0.0` 自体も `package.json` で Node.js `>= 20` を要求しており、Lynx の組み込み runtime をサポート対象として宣言しているライブラリではありません。

## スタックの `background.js:3519:6` について

ローカルの非圧縮中間生成物の 3519 行目は SWC helper の通常の `else` 文であり、正規表現ではありません。この行番号だけを修正対象にしてはいけません。

Lynx Explorer がロードしている URL は `main.lynx.bundle` で、ログ上の `file://view3/.rspeedy/main/background.js` は bundle から復元・評価された script です。端末側の行番号は、ローカルに残る開発用中間ファイル／source map の行番号と一致しないことがあります。エラーは module の構文解析時に発生しているため、呼び出し元として module wrapper の位置が示される場合もあります。

## Web Preview だけ成功した理由

Web Preview はブラウザの JavaScript engine を使います。現在のブラウザは Unicode property escapes、named capture group、lookbehind を解釈できるため、同じ bundle に `marked` が含まれていても起動できます。Lynx Explorer は別の組み込み JavaScript runtime を使うため、Web Preview の成功はネイティブ bundle の構文互換性を保証しません。

## 推奨修正

第一候補は `marked` をネイティブ bundle から外し、`src/plugins/marked.ts` を Lynx runtime が解釈できる小さな Markdown tokenizer に置き換えることです。

このアプリの renderer が必要としているのは heading、paragraph、strong、em、link、image、blockquote、list、code、hr と限定されています。既存の `MarkdownNode` interface と `safeMarkdownUrl` を維持した自前 parser にすれば、component 側の変更を抑えながら、外部 parser の高度な正規表現が bundle に入るのを確実に防げます。URL の allowlist と raw HTML を inert text にする現在の安全要件も維持する必要があります。

第二候補は、Lynx runtime で実機検証できた古い `marked` へ固定することです。ただし、単純な downgrade では別の非対応正規表現が残る可能性があり、将来の更新でも再発します。採用する場合は次を build 後に機械的に確認する必要があります。

- `dist/.rspeedy/main/background.js` に `\\p{` / `\\P{` がない
- named capture `(?<name>...)` と named backreference `\\k<name>` がない
- lookbehind `(?<=...)` / `(?<!...)` がない、または runtime で実機確認済み
- Lynx Explorer で `main.lynx.bundle` が loadCard を完了する

SWC/Rspeedy の target 設定だけでの解決は推奨しません。通常の構文変換と違い、Unicode property escape を互換な文字範囲へ変換するには専用の RegExp transform が必要で、現在の build は `marked` 内の正規表現をそのまま出力しています。

## 修正後の確認項目

1. `pnpm build`
2. 上記の非対応パターンが native `background.js` から消えたことを確認
3. Lynx Explorer で `main.lynx.bundle?fullscreen=true` を再読込
4. Home の記事一覧表示を確認
5. 記事詳細を開き、Markdown本文、リンク、画像、list、code block を確認
6. `pnpm type-check`、`pnpm lint`、`pnpm test:unit`

## この調査での変更範囲

アプリコード、依存関係、lockfile は変更していません。この文書のみを追加しました。
