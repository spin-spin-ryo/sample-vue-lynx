# Step 3: platform 境界・Router・Store・API

作成日: 2026-08-17

## 実施内容

- Router を `createWebHashHistory()` から `createMemoryHistory()` へ変更し、ブラウザーの URL / History API 依存を除去した。
- `src/index.ts` に Pinia、Router、global component 登録、保存済み認証 token の API client 反映を接続した。
- `AppLink` を `RouterLink custom` slot + Lynx の `<view @tap>` 基盤へ変更した。全面的な共通 UI / style の整備は Step 4 に残した。
- Web Storage と同じ最小契約を表す `StorageBackend` interface と Lynx-safe な `MemoryStorageBackend` を追加した。JSON storage は backend 注入を受け、既定ではプロセス内 memory を共有するため、`window`、`localStorage`、`sessionStorage` を評価しない。
- user store の login/update/logout と API security data を同期させた。401 処理は storage だけを直接削除せず、Pinia store の `updateUser(null)` を通して user state、token、storage を一括失効する。
- API host は旧 `.env` の値 `https://api.realworld.show` を明示的な build-time 定数にし、`import.meta.env` 依存を除去した。
- アプリ本体の Composition API / App type の直接 import を `vue` から `vue-lynx` へ移行した。テスト harness の Vue import は Step 9 の担当として維持した。
- TypeScript の `src/*` alias を Rspeedy の `resolve.alias` にも追加した。Router を entry に接続して lazy page graph を bundle した際に判明した基盤不足への対応である。
- storage unit test に backend 分離と壊れた JSON の安全な fallback を追加した。

## 変更ファイル

- `lynx.config.ts`
- `src/index.ts`
- `src/router.ts`
- `src/config.ts`
- `src/utils/storage.ts`
- `src/utils/storage.spec.ts`
- `src/utils/use-async.ts`
- `src/store/user.ts`
- `src/plugins/global-components.ts`
- `src/components/AppLink.vue`
- `src/components/*.vue`、`src/pages/*.vue`、`src/composable/*.ts` の Vue API import

## 判断と制約

- 既定 storage は同期 in-memory fallback であり、Lynx プロセス再起動後の login 維持は保証しない。ホストアプリの NativeModule 等が同期的な `StorageBackend` を提供する場合は注入できる。非同期 NativeModule の場合は store 初期化を非同期化する別 integration が必要である。
- Memory History の deep link、URL 共有、process restart 復元は対象外。ホスト scheme と初期 route の連携は別マイルストーンである。
- API endpoint は従来の `.env` と同値を source config に固定した。target ごとの endpoint 切替が必要なら Rspeedy build config 側の define / generated config として設計する。
- 既存 pages はまだ HTML template を持つが、Vue Lynx compiler で型検査および web / lynx bundle が生成可能なことを確認した。要素・event・scroll 構造の全面変換は Step 4–8 の担当である。
- `FormData` 等の生成 API client 内 global と native 実通信は Lynx Explorer 未確認であり、最終実機検証事項として残る。

## 実行コマンドと結果

- `pnpm exec vitest run src/utils/storage.spec.ts --environment node`: 成功、5 tests passed。
- `pnpm type-check`: 成功。
- `pnpm build`: 成功。web / lynx 両 target を生成。Router 接続後の全 lazy route graph を含む。
- `rg` による application source の `from 'vue'`、web/hash history、`window` / `document` / Web Storage、`import.meta.env` 検索: 本体コードは残存なし。Step 9 対象の `setup-tests.ts` / `src/utils/test` には browser test harness 依存が残る。
- `git diff --check`: 成功。
- Lynx Explorer: 未確認。build 成功は実機検証の代替とは扱わない。

## 後続ステップへの引き継ぎ

1. Step 4 は現在の一時 `App.vue` shell を RouterView / navigation / footer に置き換え、`AppLink` の class API と text wrapping を共通 UI として仕上げる。
2. Step 4–8 は既存 lazy pages/components の HTML element、click/submit、naked text、scroll structure を Lynx-native に変換する。
3. Step 9 は test harness の `vue` import、`import.meta.env`、localStorage polyfill、DOM testing dependencies を移行する。
4. ホスト永続化、deep link、native network/FormData、Lynx Explorer の実機挙動は未検証事項である。
