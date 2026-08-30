# Step 5: Home / feed 縦切り

作成日: 2026-08-17

## 実施内容

- `Home.vue` を HTML / Bootstrap grid から Lynx の `view` / `text` と flex layout に変換した。Home は banner、popular tags、feed navigation を固定領域に置き、残り高さを記事 `<list>` が受け持つ構造にした。
- `ArticlesList.vue` の top-level await / Suspense 依存を `onMounted` fetch と明示的な loading / error / empty state に置換した。error state には tap で再取得する操作を追加した。
- 記事一覧を `<list list-type="single" scroll-orientation="vertical">` と `<list-item>` に変換した。各記事の Vue `:key` と Lynx `:item-key` は同じ安定 ID である `article.slug` を使い、推定セル高も指定した。
- pagination は一覧外に別 scroll owner を作らず、記事 list の末尾に固定 item key `feed-pagination` を持つ list item として配置した。ページ変更時の API 再取得は既存 watch を維持した。
- `ArticlesListNavigation.vue` を `view` / `text` に変換した。Global Feed / Your Feed / tag / profile feed / favorites の route と、認証状態に応じた Your Feed の表示条件を維持した。
- `ArticlesListArticlePreview.vue` を `view` / `text` / `image` / tap に変換した。author/profile、article detail navigation、favorite/unfavorite、日付、description、tag list を維持した。favorite 処理中の表示と連打防止を追加した。
- `PopularTags.vue` を `view` / `text` と Lynx-safe style に変換し、onMounted fetch、loading / error / empty state、tag feed navigation を実装した。
- `useArticles` に画面表示用 error state と再取得時の error reset を追加した。route meta / page watch からも同じ安全な loader を使うよう統一した。
- `useTags` に loading / error state と `finally` による状態復元を追加した。

## 変更ファイル

- `src/pages/Home.vue`
- `src/components/ArticlesList.vue`
- `src/components/ArticlesListNavigation.vue`
- `src/components/ArticlesListArticlePreview.vue`
- `src/components/PopularTags.vue`
- `src/composable/use-articles.ts`
- `src/composable/use-tags.ts`
- `.out/05-feed.md`

## 判断と制約

- 共通 shell は scroll を持たないため、Home の長いコンテンツは記事 list だけを scroll owner とした。banner / tags / feed tabs は画面内に残り、pagination は list の末尾をスクロールして到達する。
- pagination item は記事ではないので slug を持たない。recycler の安定性のため、記事 slug と衝突しない固定 business key `feed-pagination` を Vue / Lynx の両 key に用いた。
- 初期 API failure を Suspense rejection にせず画面内 error として表示する。401 の場合は既存 `useAsync` が logout / login route 遷移を行った後に message が設定される。
- Popular tags は長い仮想一覧ではなく小さな補助コンテンツなので通常の flex-wrap view とした。
- favorite API の failure は既存 `useAsync` の挙動を維持しており、処理中表示は消えるが preview 内の専用 error message はまだない。全体的な mutation error UX は後続 UI 仕上げで統一可能。
- scoped style の子 component root への重なりに依存せず、各 component が自身の Lynx layout / color / spacing を所有する。
- Lynx Explorer 実機での list recycling、画像表示、tap、safe area は未確認。build / Web Preview server 到達を実機確認の代替とは扱わない。

## 検証

- `pnpm type-check`: 成功。
- `pnpm build`: 成功。Rspeedy が web / lynx の両 target を生成した。
- `pnpm dev`: Web / Lynx 両 target が build 成功し、Web Preview / bundle URL を生成した。確認後 `q` で終了したため CLI は exit 1 を返す既知挙動。
- `curl http://127.0.0.1:3000/__web_preview?casename=main.web.bundle`: HTTP success、Web Preview shell HTML を取得した。ブラウザー自動操作や実 API response の視覚確認は未実施。
- 担当5 SFCを対象に HTML専用 tag、`@click` / `@submit`、`href`、CSS overflow scroll を検索: 残存なし。
- `ArticlesList.vue` の記事 item で `:key="article.slug"` / `:item-key="article.slug"` の一致を静的確認。
- `git diff --check`: 成功。

## 後続ステップへの引き継ぎ

1. Step 8/9 では Lynx Explorer または VueLynx Testing Library で global / personal / tag feed の tap route、pagination、favorite update、loading / error / empty を検証する。
2. 実機で Home の利用可能高さと `<list>` recycling を確認し、必要なら host safe-area を含む明示高を調整する。
3. profile 画面も `ArticlesList` を再利用するため、Step 8 は親を flex / `min-height: 0` の scroll ownership 契約に合わせる。
4. mutation error のユーザー向け表示をアプリ共通方針として決める場合、favorite もその仕組みに接続する。
