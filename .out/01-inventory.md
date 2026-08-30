# Step 1: Vue Lynx 移行前の棚卸し

作成日: 2026-08-17

この文書は `VUE_LYNX_MIGRATION.md` を基準に、現行アプリを変更せず調査した結果である。以降の各ステップは、**別の subagent が前段の成果を確認してから順番に実行する**前提で分割している。

## 1. 現状構造

### アプリとビルド

- Vue 3.5 + Vite 8 のクライアント SPA。エントリーは `src/main.ts`、ルートは `src/App.vue`。
- `createApp(App).mount('#app')` と `index.html` の DOM mount point を使用する。
- パッケージマネージャーは pnpm 10.33、Node.js は `>=20`。Vue Lynx の Node 要件は満たす。
- `vite.config.ts` に Vue plugin、`src` alias、Vitest/happy-dom、coverage、Rollup analyzer が同居する。Rspeedy へ機械変換せず、create-vue-lynx の生成物を基準に再構成する必要がある。
- `src/config.ts` は `import.meta.env.VITE_API_HOST` に依存する。
- `public/main.css` は約 1,500 行の Bootstrap/RealWorld向け Web CSS。HTML既定スタイル、疑似要素、`:hover`、`100vh`、float/table系 clearfix 等を含み、Lynxへ丸ごと持ち込めない。

### 画面・コンポーネント

- 8画面: Home、Article、EditArticle、Login、Register、Profile、Settings、NotFound。
- 13表示コンポーネント: navigation/footer/link/pagination、記事一覧・詳細・コメント・meta、タグ等。
- テンプレートには少なくとも `div` 65、`fieldset` 15、`input` 12、`button` 11、`span` 9、`p` 9、`ul`/`li` 各8、`h1` 7、`img`/`form` 各5、`textarea` 3、`a` 3、`hr` 2、`nav`/`footer` 各1がある。全て Lynx 要素・構造への再設計対象。
- naked text が複数ある（例: `ArticlesList.vue` の loading/empty、`Home.vue` の Suspense fallback）。`<text>` で包む必要がある。
- click/submit/keyboardイベントを持つファイルは pagination、コメント、article meta/preview、EditArticle、Login/Register/Profile/Settings。`@click`→`@tap`、form submitとEnterによるtag追加はLynx入力イベントとして再設計する。
- checkbox/radio/select は現時点でアプリのSFCには見当たらない。通常の input/textarea は Lynx同名要素へ移せるが、HTML form/button/fieldset/label semantics は使わない。
- 長い記事フィードは現在 `v-for` で通常描画し、ページネーションは `<ul><li><a>`。Lynxでは `<list>` + `<list-item>` を使用し、記事 `slug` を `:key` と `:item-key` の両方に使う候補。記事・フォーム主体の画面は `<scroll-view>` 候補。

### 状態、データ取得、純粋ロジック

- Pinia store は `src/store/user.ts` の setup store 1つ。reactivity/API処理自体は再利用可能。
- composable は articles/favorite/follow/profile/tags の5つ。Vue imports を `vue-lynx` へ変えれば大部分は再利用候補。ただし route と user storage を使う経路は基盤変更後に検証が必要。
- API client は生成済み `src/services/api.ts` と wrapper `src/services/index.ts`。fetch ベースなので概ね再利用可能。ただし生成clientに `FormData` のトップレベル参照が含まれ、Lynxランタイムでグローバルが存在するか、未使用コードでも評価時に問題にならないか確認が必要。
- `src/utils/filters.ts`、`params-to-query.ts` 等の純粋関数はそのまま維持候補。
- 認証tokenは `src/utils/storage.ts` が `window.localStorage`/`window.sessionStorage` を直接取得し、store・router guard・authorization plugin・401処理から利用する。platform storage interface と Lynx側実装に分離が必須。

### ルーティング

- Vue Router 5、12 route。`createWebHashHistory()` は Lynxで不可。`createMemoryHistory()` へ変更する。
- `useRoute`/`useRouter`/`router.push`/guard は維持候補。
- `AppLink.vue` は通常の `<RouterLink>` を使い `<a>` を生成するため、`custom` slot + `<view @tap="navigate">` にする。
- Memory history ではURL共有、reload、deep linkが消える。本タスクのフロントエンド移行ではプロセス内navigationまでを完成条件とし、ホストアプリscheme連携は別マイルストーンとして明記する。

### Markdown とHTML注入

- `ArticleDetail.vue` は `v-html` を使用し、`src/plugins/marked.ts` が `marked` でMarkdownをHTML化、`insane` で多数のHTMLタグをsanitizeする。
- LynxはDOM/HTMLを描画しないため、この方式は非互換。`marked` tokenをLynxの `view`/`text`/`image` 等へ描画する renderer、またはサポート範囲を限定したMarkdown ASTコンポーネントが必要。
- `marked` 自体はパーサーとして再利用可能性があるが、`insane` とHTML文字列出力は削除候補。リンク、画像、見出し、リスト、code/blockquoteをどこまで対応するかをテストfixtureに合わせて決める。

### テスト

- Vitest + happy-dom + `@testing-library/vue` + `@testing-library/user-event` のDOMコンポーネントテストが多数（components 12 spec、pages 7 spec、router/util spec）。role、container HTML、click、form submit、DOM snapshotに依存する。
- `src/setup-tests.ts` は localStorage polyfill と `location.href` を設定するためブラウザー専用。
- `src/utils/test/test.utils.ts` は Testing Library Vue、Vueの `h`/Suspense、Memory Router、MSWを統合する。MSW/API mockingの再利用可否はVueLynx test runtimeで確認する。
- Playwright E2EはブラウザーDOMのrole/locator、Vite build/preview、HTML snapshotを前提とする。Lynx Explorerの実機検証を直接代替しない。Web Preview smokeとして再構成するか、移行中は参考仕様として保持する。
- 純粋関数、storage interface、API params変換のunit testはDOMから切り離して維持できる。

### 依存関係の分類

| パッケージ | 判定 |
| --- | --- |
| `vue` | アプリの直接importを `vue-lynx` に変更。vue-router/Piniaのpeerとして残る可能性は生成雛形に合わせる |
| `vue-router` | 維持、memory historyへ変更 |
| `pinia` | 維持候補 |
| `marked` | HTML出力せずtoken parserとして使えるか検証して判断 |
| `insane` | DOM/HTML sanitizer用途のため削除候補 |
| Vite/plugin/analyzer/size-limit | Rspeedy構成へ置換または対象bundleに合わせ再設定 |
| Testing Library Vue/user-event/happy-dom | component testからVueLynx Testing Libraryへ置換 |
| Playwright | Web Preview smoke用途に限定するか別検証系として保持 |
| MSW | fetch mockingとして再利用可否を新test runtimeで確認 |

## 2. 移行対象一覧

| 領域 | 主なファイル | 必要な変更 |
| --- | --- | --- |
| 基盤 | `package.json`, lockfile, `vite.config.ts`, `index.html`, tsconfig群 | Rspeedy/Vue Lynx生成構成、scripts、Lynx types/Volar、環境変数 |
| entry | `src/main.ts`, `src/env.d.ts`, global component plugin | `vue-lynx` import、引数なし `mount()`、型調整 |
| navigation | `src/router.ts`, `AppLink.vue`, route利用箇所 | memory history、custom RouterLink、tap |
| storage/auth | `storage.ts`, user store、auth plugins、401処理 | window非依存interface、Lynx永続化または明示的in-memory fallback |
| API | config、services、composables | Rspeedy env、fetch/FormData、thread/runtime確認 |
| shell | `App.vue`, navigation/footer | view/text/image、tap、Lynx CSS |
| feed | Home、ArticlesList系、PopularTags、pagination | list/list-item、stable slug keys、loading/error/empty、pagination UX |
| auth/forms | Login、Register、Settings、EditArticle、comment form | form semantics撤去、input events、custom buttons、scroll/keyboard |
| detail/profile | Article、ArticleDetail系、Profile | scroll-view、Markdown renderer、画像/操作/navigation |
| styling | `public/main.css`、各SFC style | Lynx対応CSSを画面単位で再構築 |
| unit/component test | `src/**/*.spec.ts`, setup/test utils | VueLynx Testing Library、tap、Lynx element query、storage mock |
| E2E/validation | Playwright、scripts/config | Web Preview smoke、build/type/lint、Explorer手動項目 |

## 3. リスク

1. **Markdownが最大の機能リスク**: `v-html` の直接代替はない。巨大fixtureの全HTML機能を再現しようとすると移行が膨張するため、RealWorldで必要なtoken subsetを明示し、未知tokenはplain textへ安全にfallbackする。
2. **永続化のホスト依存**: Lynx単体にはlocalStorage相当が確定していない。NativeModuleが提供されない状態ではin-memory実装しか保証できず、再起動後login維持はホスト統合まで未完となる。
3. **Web CSSの互換性**: 既存デザインはBootstrap semanticsとHTML既定スタイルに強く依存。見た目の完全一致ではなく、情報階層・操作・状態を保ったLynx-native layoutを完成条件とする。
4. **Router v5互換性**: memory historyは方針上正しいが、Vue Lynxとの実バージョン組み合わせとlazy route importをbuild/testで確認する。
5. **非同期setup/Suspense**: feed/detail componentsがtop-level awaitとSuspenseを使用。互換表で利用可否をbuild/runtime確認し、問題時はmounted fetch + explicit stateへ変更する。
6. **生成APIのWeb globals**: `FormData`、AbortController等が生成client内にある。実機bundle評価とrequest cancellationを確認する。
7. **テストの観測点変更**: DOM role/snapshotを機械置換できない。ユーザー可視テキスト・tap後の状態・router/API呼出しへassertionを再設計する。
8. **実機検証環境**: Web Preview成功だけではwindow/DOM依存を発見できない。Lynx Explorerが利用できない場合は、その旨と未検証項目を最終成果物に残す。
9. **同時編集衝突**: 後続agentは順次実行し、開始時に直前の `.out` と現在のworktreeを読む。並列編集はしない。

## 4. 後続ステップ（1ステップ = 1 subagent）

### Step 2 — Vue Lynx/Rspeedy基盤

担当範囲: package/lockfile、`lynx.config.ts`、entry、tsconfig、env、最低限のApp shell。create-vue-lynx最新生成物を基準に依存を導入し、`createApp(...).mount()` まで移行する。既存画面の機能移植はしない。`pnpm install`、type-check、buildを可能な範囲で実行。成果物: `.out/02-foundation.md`。

### Step 3 — platform境界・router・store・API

担当範囲: memory router、custom `AppLink`の基盤、storage interface + Lynxで安全な実装、auth/store/API config、全Vue API import。UIの全面変換はしない。純粋ロジックtestを維持/追加し、window/history/import.meta.env依存を除く。成果物: `.out/03-platform-data.md`。

### Step 4 — 共通UI shell

担当範囲: `App.vue`、AppNavigation、AppFooter、AppLink、AppPagination。HTMLタグ、click、naked textをLynxへ変換し、共通theme/layoutを作る。navigation smoke testを追加。成果物: `.out/04-shared-ui.md`。

### Step 5 — Home/feed縦切り

担当範囲: Home、ArticlesList、ArticlesListNavigation、ArticlePreview、PopularTags。記事一覧を `<list>/<list-item>` 化しslugを両keyへ設定、loading/error/empty、favorite/tag/feed navigationを移す。Web Previewで最初のend-to-end vertical sliceを作る。成果物: `.out/05-feed.md`。

### Step 6 — 認証・設定・編集フォーム

担当範囲: Login、Register、Settings、EditArticle。HTML form/button/fieldsetをLynx構造へ変換し、入力・submit・tag追加削除・logoutを実装。各画面をscroll-view化し、validation/API errorを維持する。成果物: `.out/06-forms.md`。

### Step 7 — 記事詳細・コメント・Markdown

担当範囲: Article、ArticleDetail/Meta/Comments/Form/Comment、Markdown renderer。`v-html`/insaneを廃止し、対応token subsetをLynx要素へ描画。detail scroll、follow/favorite/delete/comment操作を移す。成果物: `.out/07-article.md`。

### Step 8 — Profile・NotFoundとUI仕上げ

担当範囲: Profile、NotFound、残存HTML/naked text/browser events、残存Web CSS。全画面のLynx対応CSS、画像fallback、safe layout、scroll責務を整える。静的検索で禁止要素/依存がゼロであることを確認。成果物: `.out/08-pages-cleanup.md`。

### Step 9 — テスト移行

担当範囲: VueLynx Testing Libraryの構成、component/page tests、test utilities、storage/API mocks。DOM role/container snapshot/user-eventをLynx element/text/tap/updateへ置換。PlaywrightはWeb Preview smokeとして成立する最小範囲に更新し、実機では代替できないことを記録。成果物: `.out/09-tests.md`。

### Step 10 — 総合検証と残課題

担当範囲: install/type-check/lint/test/build/dev smoke、禁止API・HTML tag・click・overflow検索、主要フローのWeb Preview確認。可能ならLynx Explorer確認。ホストアプリが必要な永続化/deep link/NativeModule/配布は別マイルストーンとして整理する。成果物: `.out/10-validation.md` と、各 `.out` を参照する最終summary。

## 完了条件と引き継ぎ規約

- 各agentは開始前に `VUE_LYNX_MIGRATION.md`、本ファイル、直前stepの `.out/*.md` を読む。
- 各agentは担当外のユーザー変更を保持し、変更ファイル、判断、実行コマンド、検証結果、未解決事項を自分の `.out` に記録する。
- 各step終了時に `git diff --check` と担当範囲の静的検索を行う。可能ならtype-check/build/testも行う。
- native Explorer未確認をWeb Preview成功で代替したとは扱わない。

## このステップで実行した調査コマンド

- `rg --files -g 'AGENTS.md' -g 'VUE_LYNX_MIGRATION.md' -g '!node_modules'`
- `sed -n '1,620p' VUE_LYNX_MIGRATION.md`
- `rg --files -g '!node_modules' | sort`
- `sed` による `package.json`、entry、router、Vite/TS設定、主要SFC/service/storage/Markdown実装の確認
- `rg` による browser/DOM API、Web Storage、HTML tag、browser event、Vue import、Router、Markdown、CSS非互換候補の検索
- SFCごとのHTMLタグ数、および全SFCのタグ頻度の集計

## このステップの変更ファイル

- `.out/01-inventory.md`（新規。本体ソース・設定・テストは変更していない）
