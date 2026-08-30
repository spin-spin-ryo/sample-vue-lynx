# Step 9: テスト移行

作成日: 2026-08-17

## 調査結果と採用方針

- `VUE_LYNX_MIGRATION.md` と Step 1–8 の記録を通読した。
- 公式 Vue Lynx testing guide は `vue-lynx-testing-library` の `render` / `fireEvent.tap` / `waitForUpdate` を例示する。一方、現在採用している `vue-lynx@0.4.0` は pre-alpha で、公開 package の exports に testing library はなく、workspace / pnpm lock にも該当 package は存在しない。npm/GitHubへの直接確認はsandbox DNS制約で失敗したが、公式サイト検索結果、インストール済みpackage metadata、公開exportsを突合した。
- `@lynx-js/testing-environment` は現在公開されているが、説明上は ReactLynx testing library向けかつ内部実装にjsdomを使う。Vue Lynx 0.4.0のSFC compiler/rendererと接続する公式構成は示されておらず、本移行でDOM依存を除去する目的にも合わないため採用しなかった。
- したがって、旧DOM specsを機械的に名前だけ置換しなかった。実行可能な境界を次の3層に整理した。
  1. Node/Vitest: domain/presentation純粋ロジック、Markdown AST、安全URL、storage、params、async、memory router guards。
  2. Rspeedy build: 全SFCをVue Lynx compilerでweb/lynx両targetへcompileするrender smoke。
  3. Playwright: Rspeedyが配信するWeb Preview shellと`main.web.bundle`の最小smoke。これはLynx Explorer実機検証の代替ではない。

## 変更

### unit test基盤

- `vitest.config.ts` を追加した。
  - environmentは`node`。
  - `src` aliasを明示。
  - Vitestが直接読むVue Lynx runtime用にbuild-time定数`__DEV__` / `__VUE_LYNX_AUTO_PIXEL_UNIT__`を定義。
  - 対象をpure specs、Markdown、routerへ限定し、Playwrightをunit suiteから分離。
- `src/setup-tests.ts`を削除。jest-dom、localStorage polyfill、`location.href`の全browser setupを撤去。
- `src/utils/test/test.utils.ts`を削除。DOM Testing Library render、Vue DOM `h`/Suspense wrapper、Pinia DOM harness、MSW browser-oriented integrationを撤去。fixturesはrouter/pure testで継続利用する。
- `@testing-library/vue`、`@testing-library/user-event`、`@testing-library/jest-dom`、`happy-dom`、`@pinia/testing`、`msw`をpackage direct dependenciesとpnpm importerから削除。
- `package.json`の`test`は安定して実行可能な`test:unit`を標準とした。Web Preview smokeは明示的な`test:e2e`とし、ネイティブ実機testを装わない。

### 価値あるロジックの再編

- `src/utils/ui-logic.ts`を追加し、実SFCから次を呼ぶようにした。
  - Lynx inputの`event.detail.value`読取（DOM `event.target`非依存）
  - Login/Register/Article publishのvalidationとpending guard
  - tagのtrim/空欄/重複防止/add/remove
  - pagination page count
  - avatarのhttp(s) URL制限とinitials fallback
- `src/utils/ui-logic.spec.ts`で上記を4フローとして検証した。
- `router.spec.ts`はDOM test utilsから独立させた。productionのroute records/guardsを使用し、componentだけをnull rendererへ置換して、memory history、認証済みlogin/register redirect、未認証login、NotFound matchを検証する。これにより`.vue`をVite DOM pluginで解釈しない。
- 既存のpure tests（date、query params、storage backend、useAsync、Markdown subset/safe URL）は維持した。

### 旧component/page specs

- DOM Testing Library、role、HTML snapshot、click/form/user-eventへ依存していたcomponent 13件、page 7件と巨大DOM snapshotを削除した。
- 現在の公開Vue Lynx 0.4.0でnative element treeをrender/tap/updateするrunnerが利用できないため、同等のcomponent testへ移せない。削除した主要仕様は次の境界で担保する。
  - navigation/pagination: memory router guard pure test、pagination pure test、Rspeedy compile。
  - feed states/keys/favorite: `ArticlesList`のweb/lynx compileと、`slug`をVue key/native item-keyに使うstatic audit。API state transitionのnative render testは保留。
  - forms/tag/logout: shared Lynx input/validation/tag pure testsとcompile。Settings API/logout tap統合は保留。
  - article/Markdown/comment: Markdown AST/safe URL pure testsとcompile。comment/favorite/follow tap統合は保留。
  - Profile/NotFound/avatar: router NotFound、avatar pure tests、compile。image error/tap integrationは保留。
- native tree testing APIが公開され、Vue Lynx 0.4.0以降のcompilerと互換性が確認できた時点で、`text`検索、`tap`、input detail、update wait、API/router mocksを使うintegration suiteを再導入する。

### Playwright Web Preview smoke

- 旧Vite/DOM RealWorld E2E、page objects、coverage decorators、global setup/teardown、DOM snapshotを削除した。
- `playwright.config.ts`をRspeedy dev server (`127.0.0.1:3000`)用に更新し、Chromium 1 project、1 worker、Web Preview smokeだけに限定した。
- `playwright/specs/web-preview.spec.ts`を追加し、`main.web.bundle`のHTTP成功とbundle content、`/__web_preview?casename=main.web.bundle`のHTTP成功、preview host attachmentを確認する。
- sandbox内ではport bindが`EPERM`となるため権限付きで実行した。exit 0。`playwright test --list`でも1 test / 1 fileを確認した。

## 検証

- `pnpm test:unit`: 成功。7 files / 22 tests passed。
- `pnpm type-check`: 成功。
- `pnpm build`: 成功。Rspeedyのweb/lynx両targetをcompile。
- `pnpm test:e2e`: sandbox通常権限では`listen EPERM 0.0.0.0:3000`。権限付き再実行はexit 0。
- `pnpm exec playwright test --list`: Chromium Web Preview smoke 1件を列挙。
- `pnpm install --lockfile-only --offline --frozen-lockfile`: 成功。package/pnpm importer整合を確認。
- static search: application/test config/PlaywrightからTesting Library、happy-dom、Web Storage、`location.href`、`window`/`document`参照なし。fixture内Markdown code exampleの`document.write`だけが文字列として検出され、実行コードではない。
- feed static audit: article `:key` / `:item-key`はともに`article.slug`。pagination itemは固定`feed-pagination`。
- `git diff --check`: 成功。

## 未解決・実機確認

1. Vue Lynx native testing libraryが現採用versionで公開されていないため、native element treeのtext/tap/input/update integration testは保留。
2. Lynx Explorerでnavigation/pagination、feed recycling/favorite、全formsとkeyboard、logout、Markdown/comment、Profile/NotFound/avatar errorを確認する必要がある。
3. Web Preview smokeはshell/bundle配信を確認するだけで、native renderer、API host通信、safe area、keyboard、recyclerを保証しない。
4. Playwrightのlocal server起動には実行環境でlocalhost bind権限が必要。
