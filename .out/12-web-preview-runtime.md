# Step 12: Web Preview runtime 修正

作成日: 2026-08-17

## 原因

Web Preview の停止原因は `app.component is not a function` だった。Vue Lynx 0.4.0 の `createApp()` が返す app instance に、Web Vue と同じグローバル `component()` 登録 API がないにもかかわらず、旧 Vue SPA の登録方式を残していた。

`profileStart` / `profileEnd` の `NYI` は lynx-core Web runtime の警告であり、この例外の原因ではない。Rsbuild overlay も worker 内をブラウザー環境と判定できないことによる別の警告だった。

## 修正

- `src/index.ts` から `registerGlobalComponents(app)` を除去した。
- `AppLink` を使用する全 SFC で明示的に local import した。
- 不要になった `src/plugins/global-components.ts` と `src/types/global-component.d.ts` を削除した。
- Rsbuild overlay のログは非致命的なため、Rspeedy 0.13.5 の公開設定スキーマ外のオプションでは抑制しない。

## 検証

- `pnpm type-check`: 成功。
- `pnpm exec eslint . --max-warnings 0`: 成功。
- `pnpm test:unit`: 成功。
- `pnpm build`: web / lynx 両 target 成功。
- `pnpm dev`: web / lynx 両 target の development build 成功。
- `git diff --check`: 成功。

`profileStart` / `profileEnd` の NYI warning は upstream lynx-core の未実装通知なので残る可能性があるが、アプリ初期化を停止させる例外ではない。

追記: 当初追加した `dev.client.overlay: false` は Rspeedy 0.13.5 では無効な設定だったため撤回した。overlay unavailable は警告として残るが、起動を妨げない。
