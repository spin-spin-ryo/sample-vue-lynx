# Step 2: Vue Lynx / Rspeedy 基盤

作成日: 2026-08-17

## 実施内容

- `create-vue-lynx@0.1.3` の公開 tarball と Vue Lynx の公式 Quick Start を確認し、現行 TypeScript 雛形を基準にした。
- Vite の `dev` / `build` / `serve` と analyzer / size-limit 構成を削除し、`rspeedy dev` / `rspeedy build` / `rspeedy preview` へ移行した。
- `vue-lynx@0.4.0`、`@lynx-js/rspeedy@0.13.5`、`@lynx-js/qrcode-rsbuild-plugin@0.4.6` を導入し、lockfile を pnpm 10.33.0 で更新した。これらは `create-vue-lynx@0.1.3` が公開時に持つ雛形バージョンである。
- `lynx.config.ts` を追加し、`lynx` / `web` 両 environment、QR code、Vue Lynx plugin、CSS inline variables / inheritance を有効化した。既存コードは Composition API なので `optionsApi: false` とした。
- 既定 entry を `src/index.ts` に変更し、`createApp` を `vue-lynx` から import、`createApp(App).mount()` の引数なし mount にした。旧 DOM entry `src/main.ts` は削除した。
- create-vue-lynx 型構成に合わせ、root / Node / `src` の project references、`vue-lynx/types`、Volar plugin、Rspeedy client types を設定した。
- 既存画面をまだ bundle graph に入れず基盤単独で検証できるよう、`App.vue` は一時的な Lynx-native `view` / `text` shell にした。既存の pages/components/router/store は削除しておらず、後続 Step 3–8 で順に再接続する。
- 旧 `vite.config.ts` は削除した。旧 DOM/Vitest テスト構成の移行は Step 9 の担当範囲として残した。

## 変更ファイル

- `package.json`
- `pnpm-lock.yaml`
- `lynx.config.ts`（新規）
- `tsconfig.json`
- `tsconfig.node.json`
- `src/tsconfig.json`（新規）
- `src/index.ts`（新規）
- `src/env.d.ts`
- `src/App.vue`
- `src/main.ts`（削除）
- `vite.config.ts`（削除）

## 判断と注意点

- npm 上には Vue Lynx 0.5.1 / Rspeedy 0.16.4 も存在するが、依頼どおり「最新 create-vue-lynx 相当」を優先し、最新 generator 0.1.3 が固定している互換セットを採用した。generator の `^0.13.5` では 0.13.6 が選択され得るため、再現性と公式 Quick Start の出力に合わせ Rspeedy は 0.13.5 に固定した。
- `vue` は Vue Router / Pinia / Vue Lynx の peer として残した。アプリ entry の直接 import は `vue-lynx` に移行済み。残る既存 modules の `from 'vue'` 一括移行は Step 3 の明示担当範囲である。
- install 時、pnpm 10.33 の trust policy が推移依存 `@rsbuild/plugin-check-syntax@1.3.0` の provenance downgrade を検知した。policy 全体は無効化せず、この package/version だけ `--trust-policy-exclude` に指定して完了した。
- install は既存 `node_modules` が別 package manager 由来と判断した package を `node_modules/.ignored` へ移した。tracked source には影響していない。

## 実行コマンドと結果

- `pnpm install`
  - 初回: sandbox 外の pnpm tools directory 書込みにより EPERM。承認付きで再実行。
  - 2回目: `ERR_PNPM_TRUST_DOWNGRADE` で停止。
- `pnpm install --trust-policy-exclude=@rsbuild/plugin-check-syntax@1.3.0`
  - 成功。lockfile 更新済み。
  - 既存 ESLint と Rspeedy 内 postcss、Vue Lynx 内 template plugin に peer warning があるが install は完了。
- `pnpm type-check`
  - 成功（`vue-tsc --noEmit`、exit 0）。
- `pnpm build`
  - 成功（exit 0）。Rspeedy 0.13.5 で web / lynx の両方を生成。
  - `dist/main.web.bundle` 74.2 kB、`dist/main.lynx.bundle` 76.0 kB。
- `pnpm dev`
  - sandbox 内では `listen EPERM 0.0.0.0:3000`。
  - 承認付き再実行では Lynx / Web / Web Preview URL を出力し、両 target が約3.2秒で build 完了。確認後 `q` で意図的に終了したため process exit は 1。
- `pnpm test:unit`
  - 失敗（28 suites failed、1 passed / 3 skipped）。旧 Vite/Vitest config を外したため alias、include、happy-dom、setup file がなく、Vitest が Playwright spec まで収集したこと、および既存 storage の `window` 依存が原因。Vue Lynx Testing Library へのテスト基盤移行は予定どおり Step 9 で行う。
- `git diff --check`
  - 成功（出力なし）。
- package/config/entry に対する Vite tooling 検索
  - Vite tooling / Vite scripts / analyzer / size-limit の残存なし。`vitest` は Step 9 までテスト依存として保持。

## 後続ステップへの引き継ぎ

1. Step 3 は `src/index.ts` に Pinia、memory router、認証初期化、global components を Lynx-safe にした上で段階的に再接続する。
2. `src/config.ts` の `import.meta.env.VITE_API_HOST`、storage の `window`、router の web hash history、既存 modules の Vue API import は Step 3 で除去する。
3. Step 4 で一時 shell を AppNavigation / RouterView / AppFooter の Lynx-native shell に置き換える。
4. Step 9 で Rspeedy/Vue Lynx向け test config を新設するまで、`pnpm test:unit` は既知の失敗状態である。
5. Lynx Explorer 実機表示は未確認。dev server が native bundle と QR URL を生成するところまで確認済みで、実機確認の代替とは扱わない。

## 参照した一次資料

- https://vue.lynxjs.org/guide/quick-start
- https://registry.npmjs.org/create-vue-lynx/latest
- https://registry.npmjs.org/create-vue-lynx/-/create-vue-lynx-0.1.3.tgz
