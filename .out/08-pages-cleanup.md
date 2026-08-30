# Step 8: Profile / NotFound・全体 UI cleanup

作成日: 2026-08-17

## 実施内容

- `Profile.vue` を HTML / Bootstrap / Ionicons / Suspense から Lynx の `view` / `text` / `tap` に全面変換した。プロフィール header は固定領域、再利用する `ArticlesList` は `flex: 1; min-height: 0` の領域として、記事 `<list>` だけが画面の scroll owner になる構造にした。
- Profile のプロフィール取得に loading / error / retry を追加した。route username 変更時の再取得と既存 profile update 契約は維持した。
- edit は認証済み本人だけ、follow は認証済み他ユーザーだけに表示するよう修正した。以前は `isAuthorized` ref 自体を真偽判定していたため未認証でもfollowが表示され得たが、`.value` を使うよう是正した。follow の連打防止、進行表示、failure messageも追加した。
- `NotFound.vue` を Lynx-nativeな中央カードに変換し、404 messageとcustom `AppLink` によるHome導線を維持した。
- `AppAvatar.vue` を追加し、`http(s)` URLだけを image sourceとして許可し、不正/空URLとimage load errorをusername initialsへfallbackするようにした。Profile、feed preview、記事meta、comment、comment formの全user avatarで共通利用する。
- `ArticlesListNavigation.vue` に残っていた `ion-pound` という旧Ionicons class名相当の状態をbooleanへ置換した。表示上の `#` はLynx textのまま維持した。
- 全SFCを横断検索し、HTML専用tag、click/submit/keyboard browser event、href、v-html、CSS overflow scroll、Bootstrap/Ionicons class、裸textの残存を監査した。アプリSFCに実残存はない。
- Rspeedyが使用せず、削除済みDOM entry `src/main.ts` と旧Web mountだけを参照していたtracked `index.html`、および1,526行の旧Bootstrap/RealWorld Web CSS `public/main.css` を削除した。`public/favicon.ico` はbundleから未参照だが、バイナリを安全に変更できない編集制約のため残した。

## 変更ファイル

- `src/pages/Profile.vue`
- `src/pages/NotFound.vue`
- `src/composable/use-profile.ts`
- `src/components/AppAvatar.vue`（新規）
- `src/components/ArticlesListArticlePreview.vue`
- `src/components/ArticleDetailMeta.vue`
- `src/components/ArticleDetailComment.vue`
- `src/components/ArticleDetailCommentsForm.vue`
- `src/components/ArticlesListNavigation.vue`
- `index.html`（削除）
- `public/main.css`（削除）
- `.out/08-pages-cleanup.md`

## 判断と制約

- Profile 全体を `scroll-view` にすると内部の `ArticlesList` listとnested scrollになるため採用しなかった。profile headerを非scroll領域にし、長い記事feedだけをnative recyclerでscrollさせる。
- 未認証followは、API call後にloginへ飛ばす旧挙動ではなく非表示に統一した。Article metaも同じ認証済み他ユーザー条件であり、画面間の操作可視性が一致する。
- avatar fallbackは外部URLを任意に開かず、画像に限って既存 `http(s)` sourceを使う。host navigation境界は不要で、失敗時にもblank avatarにならない。
- Markdown本文画像はStep 7のsafe URL parserとalt fallbackを継続利用するため、user avatar componentには統合していない。
- `src/setup-tests.ts`、DOM Testing Library specs/snapshots、`src/utils/test` のbrowser依存はStep 9の明示担当範囲として変更していない。
- Lynx Explorer実機でのsafe area、画像error event、list recycling、tapは未確認。Web Preview/build成功を実機確認の代替とは扱わない。

## 検証

- `pnpm type-check`: 成功。
- `pnpm build`: 成功。Rspeedy web / lynx両targetを生成。
- `pnpm dev`: web / lynx両targetがbuild成功し、bundle / Web Preview URLを生成。
- Web Preview shellへHTTP request: `200`。ブラウザー自動操作と実APIによる視覚確認は未実施。
- 全 `src/**/*.vue` のHTML専用tag、`@click` / `@submit` / browser keyboard event、`href`、`v-html`、`overflow: auto|scroll`、`javascript:`、Ioniconsを静的検索: 実残存なし（広いclass検索では `error-row` / `flex-direction: row` 等の文字列上のfalse positiveのみ）。
- application source（test harness/spec除外）の `window` / `document` / Web Storage / DOM API / `import.meta.env` / direct `vue` importを検索: 残存なし。
- `git diff --check`: 成功。

## 残課題・引き継ぎ

1. Step 9でProfile load/retry、本人edit、認証済み他ユーザーfollow、NotFound Home tap、avatar fallbackをVueLynx Testing Libraryで検証する。
2. Lynx ExplorerでProfile listの高さ/scroll ownership、avatar error、follow/edit tap、NotFound layoutを確認する。
3. host側に永続storage/deep link/native networkを接続する作業は既存のplatform境界の残課題である。
