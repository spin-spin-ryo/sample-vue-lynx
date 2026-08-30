# Step 16: 移行ガイドに明記されていなかった対応

作成日: 2026-08-30

## 調査範囲

`VUE_LYNX_MIGRATION.md`、`.out/01-inventory.md`〜`.out/15-web-preview-runtime-fix.md`、および現在の実装を照合した。

以下は、今回の移行で実際に必要になった一方、移行ガイドには具体的な注意点または手順として明記されていなかった対応である。ガイドに記載済みの事項（Lynx 要素への変換、`tap`、Memory History、`RouterLink custom`、`list` の安定 key、スクロール領域の明示的な高さなど）は含めていない。

## 1. Vue Lynx app instance ではグローバル component 登録を前提にできない

### 症状

Web Preview の初期化時に `TypeError: app.component is not a function` が発生し、アプリが起動しなかった。

### 原因

旧 Vue SPA の `registerGlobalComponents(app)` を残していたが、今回使用した `vue-lynx@0.4.0` の `createApp()` が返す app instance は、Web Vue と同じ `app.component()` API を提供していなかった。

### 対応

グローバル component 登録処理を削除し、`AppLink` を使用する各 SFC で local import する方式に変更した。不要になった登録 plugin とグローバル component 型宣言も削除した。

### ガイドへ追記するなら

エントリーポイント移行の節に、`app.use()` が利用できても Web Vue の app instance API がすべて同じとは限らないことを明記する。特に `app.component()` によるグローバル登録は採用バージョンで確認し、利用できなければ各 SFC の local import に変更するチェック項目を加える。

## 2. Memory History は初期 route への明示 navigation が必要だった

### 症状

navigation と footer は表示されたが、`RouterView` が空のままで Home 画面が表示されず、API request も発生しなかった。

### 原因

Memory History はブラウザー URL から初期 navigation を開始しない。`app.use(router)` の後にそのまま `app.mount()` しただけでは、このアプリで期待する global feed route が確定していなかった。

### 対応

mount 前に `router.push({ name: 'global-feed' })` を実行し、`router.isReady()` を待ってから `app.mount()` する非同期 bootstrap に変更した。

### ガイドへ追記するなら

Memory History のサンプルを、単に `app.use(router); app.mount()` とするのではなく、初期 route をアプリまたはホストから決定し、`router.push(initialRoute)` と `router.isReady()` の完了後に mount する例へ拡張する。deep link 連携がない場合の既定 route も明示する。

## 3. route component の lazy import が Web Preview runtime で動作しなかった

### 症状

初期 navigation を追加すると Home の lazy chunk は取得されたが、Vue Router 内で `Cannot read properties of undefined (reading 'length')` が発生し、route component を描画できなかった。

### 原因

今回の Vue Lynx / Web Preview runtime と Vue Router の組み合わせでは、route record の `component: () => import(...)` が正常に解決されなかった。ビルド成功だけでは検出できない runtime 問題だった。

### 対応

全 page component を router module で eager import し、route record の `component` に直接渡した。

### ガイドへ追記するなら

Vue Router の節に、route lazy loading は対応バージョンと Web Preview／実機の両方で runtime 確認が必要であることを追記する。未対応または例外が出る場合は eager import を既定の回避策とする。

## 4. Rspeedy と Web Core のリリース系列の不整合を解消する必要があった

### 症状

Home 画面まで描画できた後、データ取得が `TypeError: fetch is not a function` で失敗した。調査中に、Web bundle と Preview server の runtime が異なるリリース系列になっていることも判明した。

### 原因

解決済み依存が次の不整合状態だった。

- `@lynx-js/template-webpack-plugin@0.10.9` は `@lynx-js/web-core@0.20.2` を使用
- `@lynx-js/rspeedy@0.13.5` は `@lynx-js/web-rsbuild-server-middleware@0.19.8` を使用

bundle 側の Web Core と Preview server が配信する runtime API の世代が異なっていたため、runtime 問題の切り分けに先立ってこの不整合を除去する必要があった。ただし、両方を `0.20.2` に揃えた後も Web Preview の注入済み `fetch` は `undefined` のままだったため、この不整合だけを `fetch` エラーの直接原因とは断定できない。最終的な回避は次項の transport adapter で行った。

### 対応

`@lynx-js/rspeedy` を `0.14.2` に固定し、Preview middleware を Web Core と同じ `0.20.2` 系へ揃えた。runtime の入れ替えを確実にするため dev server を完全再起動し、そのうえで残る `fetch` 問題を別途切り分けた。

### ガイドへ追記するなら

「最新 generator の出力を基準にする」だけでなく、lockfile 上で template plugin の Web Core と Rspeedy の Web Preview middleware の対応リリースを確認する手順を加える。`fetch` など基本 runtime API が欠落した場合はこの組み合わせも調査対象にし、依存更新後は HMR ではなく dev server を再起動する。ただし、番号を揃えたことだけで解決とせず、MCP 等で runtime API と network request を再確認する。

## 5. Web Preview と Lynx native で利用する `fetch` の入口が異なった

### 症状

依存関係を揃えた後も、生成 API client が暗黙の global `fetch` だけに依存すると、Web Preview と Lynx native のどちらか一方の runtime 契約に寄りやすく、両 target を同じコードで安定して呼び出せなかった。

### 原因

Web Preview は Web Worker の `globalThis.fetch` を利用する一方、Lynx native は runtime から注入される `fetch` を利用する。どちらもガイド上は単に「`fetch()` を利用できる」とされているが、今回の二環境 build では参照元を明示的に分ける必要があった。

### 対応

API client の transport 境界で、web target は `globalThis.fetch`、lynx target は Lynx injected `fetch` を選択する adapter を設けた。target 判定は build-time 定数で行い、native 側へ `window` や `location` の参照を持ち込まないようにした。

### ガイドへ追記するなら

データ取得の節に、API client へ fetch/transport を注入できる境界を設ける例を追加する。Web Preview の Worker global と Lynx native の injected API を build target ごとに選択し、UI や生成 client 内で platform 判定を散在させない方針を示す。

## 6. Web Preview の CORS 回避には開発 proxy と absolute same-origin URL が必要だった

### 症状

RealWorld API をブラウザーから直接呼ぶと記事とタグが表示されなかった。

### 原因

`https://api.realworld.show/api` は今回の Web Preview からの直接 request に必要な CORS response header を返さなかった。さらに Web Preview の処理は Worker 内で動くため、単純な相対 API URLに依存せず、解決済みの absolute URL を渡す必要があった。

### 対応

Rspeedy development server に `/api` から RealWorld API への proxy を追加した。web target には Web Worker の `globalThis.location.origin` を基にした same-origin absolute API base を build-time で埋め込み、lynx target には従来の absolute API URL を埋め込んだ。

### ガイドへ追記するなら

Rspeedy 設定とデータ取得の節に、Web Preview はブラウザーの CORS 制約を受けるため development proxy が必要になる場合があることを明記する。また Worker 上での URL 解決を考慮し、web target には same-origin の absolute URL、native target には実 API の absolute URLを build-time define で切り替える例を追加する。

## 7. Rsbuild の設定例をそのまま Rspeedy 設定へ入れられなかった

### 症状

overlay 警告を抑制するため `dev.client.overlay: false` を追加すると、Rspeedy が `Unknown property: $input.dev.client.overlay` として設定ファイル自体を拒否し、dev server が起動しなくなった。

### 原因

使用した `@lynx-js/rspeedy` の公開 configuration schema は、同系列の Rsbuild に存在する設定項目をすべて公開しているわけではなかった。Web Core の `profileStart` / `profileEnd` NYI や overlay unavailable は非致命的な警告であり、アプリ例外とは別問題だった。

### 対応

未対応の `dev.client.overlay` 設定を撤回した。警告を無理に抑制せず、実際に起動を止めていた user code/runtime exception を分離して修正した。

### ガイドへ追記するなら

Rspeedy 設定は Rsbuild の設定を推測で転記せず、使用中の Rspeedy version の schema で確認する注意書きを加える。Web Preview console の Lynx Core NYI と overlay 警告は、別の例外や network failure と切り分ける troubleshooting 項目も有用である。

## 8. eager route import に合わせた Vitest の SFC 読み込み境界が必要だった

### 症状

route component を eager import にすると、route table を import するだけの router unit test でも全 `.vue` page が読み込まれ、純粋な route matching／guard test が SFC compiler/runtime に引きずられた。

### 原因

runtime 回避策としての eager import により、router module と全 page SFC の module graph が unit test 上でも不可分になった。一方、今回の採用バージョンではガイドにある VueLynx Testing Library を利用できず、router test は component rendering を対象としていなかった。

### 対応

Vitest の pre-transform で `.vue` module を空 component export に置換した。router test 自体は route component を専用 stub に差し替え、Memory History の matching と guard のみを検証した。

### ガイドへ追記するなら

テストの節に、route を eager import した場合は router の純粋テストでも SFC graph が読み込まれることを追記する。native tree testing APIを利用できないバージョンでは、SFC compile は Rspeedy build、route matching／guard は component stub を使う Node test、と責務を分離する代替構成を示す。

## ガイドに記載済みのため除外した主な事項

- `<list>`／`<scroll-view>` の使い分け、scroll container の構造設計、一覧領域に明示的な高さが必要なこと
- `createMemoryHistory()` への変更そのもの
- `<RouterLink custom>` または `router.push()` の利用
- HTML 要素から Lynx 要素、`click` から `tap` への変更
- `window`／`document`／Web Storage の platform 境界化
- `<list-item>` の `key` と `item-key`
- DOM 前提テストから Vue Lynx 向けテストへの移行方針
- Web Preview と Lynx Explorer の両方で確認する必要性

## 参照した作業記録

- `.out/12-web-preview-runtime.md`
- `.out/13-web-preview-api.md`
- `.out/14-web-fetch-dependency-analysis.md`
- `.out/15-web-preview-runtime-fix.md`
- `.out/09-tests.md`
