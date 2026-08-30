# Step 7: 記事詳細・コメント・Markdown

作成日: 2026-08-17

## 実施内容

- `Article.vue` をページ全体の縦 `scroll-view` にし、記事本文・操作・コメントを同じ scroll owner に収めた。旧 `Suspense` / top-level await / HTML fallback は廃止した。
- `ArticleDetail.vue` を `view` / `text` ベースへ変更し、`onMounted` fetch、loading、取得失敗、retry、本文、tag、上下のmeta操作を実装した。
- `marked` はHTML generatorとしてではなく lexerとしてのみ利用するよう変更した。`v-html` と `insane` sanitizerを完全に廃止し、`MarkdownNode` の限定中間表現を `MarkdownRenderer.vue` / `MarkdownInline.vue` が Lynx要素へ描画する。
- Markdown subsetは heading、paragraph、strong、emphasis、safe link表示、ordered/unordered list、blockquote、inline/block code、horizontal rule、line break、imageを扱う。raw HTMLは実行せず文字列として表示し、未知tokenもraw textへ安全にfallbackする。
- Markdown URLは `http(s)` と `mailto` のみ許可する。画像は安全な `http(s)` URLだけを `image` として描画し、不許可URLはalt textへfallbackする。外部リンクはホストnavigation境界が未実装なので、リンク文字列とURLを可視textとして表示し、tapで外部遷移は行わない。
- `ArticleDetailMeta.vue` を image/view/text/tapへ移行し、author/profile遷移、follow/unfollow、favorite/unfavorite、edit、delete、処理中guard、delete errorを維持した。編集・削除・follow表示は認証ユーザーと所有者状態に従う。
- commentsは `onMounted` fetch、loading/error/empty/retryを持ち、create時の先頭追加とownerによるdeleteを維持した。作成・削除の連打防止と画面内errorを追加した。
- comment formはHTML form submitと`v-model`を廃止し、Lynx `textarea` の `event.detail.value` と明示的なPost Comment tapに変更した。未認証時のsign in/sign up導線、送信中状態、trim/空欄guardを維持した。
- `insane` を `package.json` と `pnpm-lock.yaml` から削除した。
- Markdownの純粋unit testを追加し、subset構造、raw HTMLの非実行モデル、javascript/data URL拒否、安全な画像nodeへの変換を検証した。

## 変更ファイル

- `src/pages/Article.vue`
- `src/components/ArticleDetail.vue`
- `src/components/ArticleDetailMeta.vue`
- `src/components/ArticleDetailComments.vue`
- `src/components/ArticleDetailCommentsForm.vue`
- `src/components/ArticleDetailComment.vue`
- `src/components/MarkdownRenderer.vue`（新規）
- `src/components/MarkdownInline.vue`（新規）
- `src/plugins/marked.ts`
- `src/plugins/marked.spec.ts`（新規）
- `package.json`
- `pnpm-lock.yaml`
- `.out/07-article.md`

## 判断と制約

- arbitrary HTML / table / interactive checklist等をHTML互換に再現せず、安全なRealWorld向けsubsetとplain text fallbackを採用した。raw HTMLが注入・実行される経路はない。
- Lynx host側の外部URL navigation serviceがないため、Markdown linkは安全なURLを表示するだけで外部ブラウザーを開かない。アプリ内Markdown linkのRouter解決も未実装である。
- favorite/follow composableは既存の401認証境界を引き続き使用する。専用mutation error textはdelete/commentには追加したが、favorite/followは既存`useAsync`方針のままである。
- コメントは記事ページの単一scroll-view内で通常描画する。極端に大量のコメントを仮想化する`list`化は行っていない。
- 既存DOM Testing LibraryのArticle specs全面移行はStep 9担当とし、このstepではDOM非依存Markdown unit testだけを追加した。

## 検証

- `pnpm exec vitest run src/plugins/marked.spec.ts --environment node`: 成功、3 tests passed。
- `pnpm type-check`: 成功。
- `pnpm build`: 成功。Rspeedyのweb / lynx両targetを生成。
- 担当SFC/plugin/package/lockを対象にHTML専用tag、`@click` / `@submit` / `@keypress`、`v-html`、`v-model`、`insane`を検索: 残存なし。
- `git diff --check`: 成功。

## 残課題・引き継ぎ

1. Step 9で記事load/retry、follow/favorite/delete/edit、comment create/delete、未認証導線、textarea inputをVueLynx Testing Libraryへ移行して検証する。
2. Lynx Explorerで長文scroll、Markdown画像サイズ、nested textのstrong/em/link/code表示、tap target、native API通信を確認する。build成功は実機確認の代替ではない。
3. host navigation serviceが導入された場合、安全URL判定後のMarkdown外部link tapをその境界へ接続する。
4. 大量コメントが実運用要件になる場合は、記事本文との単一scroll ownershipを再設計し、安定comment idをkey/item-keyにしたlist化を検討する。
