# Step 6: 認証・設定・記事編集フォーム

作成日: 2026-08-17

## 実施内容

- `Login.vue` / `Register.vue` / `Settings.vue` / `EditArticle.vue` を HTML form / fieldset / button / div 等から Lynx の `scroll-view` / `view` / `text` / `input` / `textarea` に変換した。
- 全画面を縦 `scroll-view` にし、カード状の単一カラム、48–50px の入力・tap target、十分な画面下余白を設けてソフトウェアキーボード表示時も操作しやすい構造にした。
- DOM form submit と `checkValidity()` を廃止し、各 primary action を明示的な `@tap` にした。空欄、Register の password 8文字、記事の必須3項目を reactive state から検証し、画面内 message を表示する。
- native input の event payload `event.detail.value` を各 setter で受け取る controlled input に統一した。DOM renderer の `v-model` update 契約に依存せず、表示値は `:value`、更新は `@input` とした。
- Login / Register は API field errors、unknown failure、送信中状態、連打防止を追加し、成功後の user store 更新と global feed 遷移を維持した。
- Settings は初期 user 値、差分なし disabled、API error、更新後 profile 遷移、logout 時の store/token/storage 失効と global feed 遷移を維持した。未認証時は login へ送る。
- EditArticle は create/update 分岐、既存記事 load、成功後 detail 遷移、API field errors、validation / load / unknown failure を表示する。未認証時は login へ送る。
- tag は keyboard の confirm event（従来 Enter 相当）と可視 `Add tag` tap の両方で追加できる。trim、空 tag 抑止、重複抑止、個別 tap 削除を実装した。

## 変更ファイル

- `src/pages/Login.vue`
- `src/pages/Register.vue`
- `src/pages/Settings.vue`
- `src/pages/EditArticle.vue`
- `.out/06-forms.md`

## 判断と制約

- Lynx input に HTML の email validity UI はないため、Login/Register は必須値と password 長をアプリ側で検証する。email format の最終 validation は API errors を表示する既存契約に委ねた。
- disabled は HTML属性ではなく、computed guard と視覚 opacity の両方で実装した。disabled 外観でも tap handler は呼ばれるため、handler 冒頭で必ず return または validation message を行う。
- tag の `@confirm` は native keyboard action 向け、`Add tag` は keyboard 実装差やタッチ操作向け fallback である。Lynx Explorer で各OS keyboardの confirm delivery は未確認。
- Settings の空文字は従来どおり API に送信し、profile field を消去できる。`null` のみ request から除外する。
- EditArticle の編集権限は API が最終的に検証する。ロード成功後に author username と current user を比較する追加UI guardは設けていない。
- 既存 DOM Testing Library specs は Step 9 の担当範囲なので、このステップでは変更していない。

## 検証

- `pnpm type-check`: 成功。
- `pnpm build`: 成功。Rspeedy の web / lynx 両 target が生成された。
- `pnpm dev`: web / lynx 両 target が build 成功し、Web Preview URL を生成した。
- `curl http://127.0.0.1:3000/__web_preview?casename=main.web.bundle`: HTTP success、preview shell HTML を取得した。フォーム入力・API通信のブラウザー自動操作までは未実施。
- 担当4 SFCで HTML専用 tag、`@click` / `@submit` / `@keypress`、DOM validity/ref、`v-model`、CSS overflow scrollを検索: 残存なし。
- `git diff --check`: 成功。

## 残課題・引き継ぎ

1. Step 9 で input event、validation、API errors、loading guard、route navigation、tag confirm/add/remove、logoutを VueLynx Testing Library で検証する。
2. Lynx Explorer で iOS/Android keyboard表示中の scroll、password input、textarea、confirm event、tap targetを確認する。Web Preview成功はこの実機確認の代替ではない。
3. native API通信で401になった場合のフォーム個別 UX は API error表示または既存認証境界に従う。mutation全体で401 behaviorを統一するなら後続の共通mutation方針へ接続する。
