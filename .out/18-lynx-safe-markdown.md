# Lynx-safe Markdown parser への置換

## 目的

Lynx Explorer が `marked@18.0.0` 内の Unicode property escape（`\p{...}`）を構文解析できず、`loadCard failed SyntaxError: invalid escape sequence in regular expression` で停止する問題を解消した。

## 実施内容

- `src/plugins/marked.ts` から `marked` の import と Lexer 依存を完全に削除した。
- 既存の公開 API（`MarkdownNode`、`parseMarkdown`、`safeMarkdownUrl`）を維持した小型 parser を自前実装した。
- parser は次の既存 renderer 要件を扱う。
  - heading
  - paragraph
  - strong / emphasis
  - link / image
  - blockquote
  - ordered / unordered list
  - fenced code / inline code
  - horizontal rule
- inline image は従来どおり paragraph から独立した image node に昇格する。
- raw HTML は解釈せず、表示可能な inert text のまま保持する。
- URL は `https://`、`http://`、`mailto:` の allowlist を維持し、`javascript:` や `data:` を node の `href` に残さない。
- Lynx runtime が解釈できない Unicode property escape、lookbehind、named capture、named backreference は使用していない。
- `package.json` から `marked` を削除し、`pnpm-lock.yaml` から `marked@18.0.0` の importer・snapshotを削除した。
- unit test に順序付きlist、horizontal rule、emphasis、inline code、非対応RegExp構文を使わないことの回帰検査を追加した。

## 検証結果

- `pnpm type-check`: PASS
- `pnpm lint`: PASS
- `pnpm test:unit`: PASS（7 files / 25 tests）
- `pnpm build`: PASS（Lynx / Web）
- dev buildで生成された `dist/.rspeedy/main/background.js` を検査: PASS
  - `marked@` なし
  - `\p{` なし
  - `(?<` なし（lookbehind / named captureなし）
  - `\k<` なし（named backreferenceなし）
- `dist/main.lynx.bundle` も `marked@` と `\p{` がないことを確認した。

## 補足

production build は `.rspeedy` 中間生成物を最後に削除するため、`pnpm dev` で中間 `background.js` を生成して直接検査した。検査後、確認用dev serverは正常停止した。
