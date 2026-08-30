# Step 13: Web Preview API 接続

作成日: 2026-08-17

## 原因

MSW は Step 9 でブラウザーDOMテスト基盤とともに削除済みで、アプリは `https://api.realworld.show/api` を直接利用していた。同APIは正常なJSONを返すがCORS response headerを返さない。Lynx clientはWebのCORS制約を持たない一方、Web Previewはブラウザーfetchを使うためrequestが遮断されていた。

Chrome DevTools MCPで確認すると、初期画面ではAPI request自体が発生しておらず、navigation/footerだけでRouterViewが空だった。Memory HistoryにはブラウザーURL由来の初期navigationがないため、mount前にglobal feedへ明示navigationする必要があった。

## 修正

- Rspeedy serverに `/api` → `https://api.realworld.show` のdevelopment proxyを追加。
- web environmentではWeb Workerの `globalThis.location.origin` をbuild-time式として埋め込み、API baseをsame-originの絶対URLにした。Worker内で相対URLを解決できないケースを避ける。
- lynx environmentでは従来どおり絶対URL `https://api.realworld.show/api` を使用する。
- environmentごとの差はbuild-time定数 `__API_HOST__` で解決し、runtimeのwindow/location判定は追加していない。
- entryでMemory Routerを`global-feed`へpushし、`router.isReady()`後にmountする。

## Mock方針

Vue Lynx固有のMSW相当ライブラリは現時点で確認できない。Service WorkerはWeb Previewにしか適用できず、Lynx clientと共通化できない。deterministicな開発mockが必要な場合は、生成API clientへfetch/transportを注入するin-process mock adapterを追加する方針が両targetで一貫する。
