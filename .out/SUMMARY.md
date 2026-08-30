# Vue Lynx 移行 summary

作成日: 2026-08-17

## ステップ別成果

1. [01-inventory.md](./01-inventory.md): 既存 SPA の HTML/DOM/storage/router/Markdown/test/CSS 依存を棚卸しし、順次移行計画を確定。
2. [02-foundation.md](./02-foundation.md): Vite から Vue Lynx 0.4.0 + Rspeedy 0.13.5 の web/lynx 二環境へ移行し、引数なし `mount()` と Lynx TS/Volar 設定を導入。
3. [03-platform-data.md](./03-platform-data.md): Memory History、Pinia/API/auth、in-memory `StorageBackend`、固定 API config、全アプリ Vue import の移行。
4. [04-shared-ui.md](./04-shared-ui.md): shell/navigation/footer/custom RouterLink/pagination を Lynx-native UI と tap に変換。
5. [05-feed.md](./05-feed.md): Home/feed/tagsを移行し、記事を安定 slug key の `list` / `list-item` に変換。
6. [06-forms.md](./06-forms.md): 認証・設定・記事編集を `scroll-view` と Lynx input events、明示 tap/validation へ変換。
7. [07-article.md](./07-article.md): `v-html`/`insane` を廃止し、安全な Markdown token subset、記事操作、comments を移行。
8. [08-pages-cleanup.md](./08-pages-cleanup.md): Profile/NotFound/avatar fallback、全 SFC の禁止要素・旧 Web CSS cleanup。
9. [09-tests.md](./09-tests.md): Node unit 22件、両 target compile、Rspeedy Web Preview smoke の実行可能な3層へテストを再編。
10. [10-validation.md](./10-validation.md): 全体監査、旧 coverage/package-lock/type 残骸の削除、最終コマンド検証と制約整理。
11. [11-lint.md](./11-lint.md): TypeScript project referencesとVue Lynx固有templateにlint設定を適合させ、実format/type問題を修正。
12. [12-web-preview-runtime.md](./12-web-preview-runtime.md): Vue Lynx非対応のグローバルcomponent登録をlocal importへ変更し、Web Previewの初期化例外を修正。

## 最終状態

- `pnpm exec eslint . --max-warnings 0`（0 errors / 0 warnings）、`pnpm type-check`、`pnpm test:unit`（7 files / 22 tests）、`pnpm build`、権限付き `pnpm test:e2e`、`git diff --check` は成功。
- HTML専用タグ、browser event、DOM/Web Storage、`import.meta.env`、direct `vue` import、`v-html`、CSS overflow scroll は application source に残存なし。
- web/lynx bundle を生成し、Web Preview shell/bundle 配信を確認済み。
- lint専用TS project、Lynx native inputとMarked adapterへの対象限定override、確認済みformat修正によりlint gateは達成済み。

## 制約と実機チェックリスト

- Lynx Explorer は利用できず未確認。iOS/Android で全 route、tap、戻る、input/textarea/keyboard/confirm、loading/error/empty、画像 fallback、長文 scroll、feed recycling を確認する。
- safe area、回転、文字サイズ、keyboard表示時レイアウト、長い一覧の誤再利用/メモリを対象端末で確認する。
- native API通信、認証401、生成 client の FormData、画像/Markdown URLを実環境で確認する。
- storage はプロセス内 memory のため、再起動後認証にはホスト NativeModule 等の永続化を接続する。
- Memory History の deep link/初期 route、外部 URL、bundle配信/更新/監視はホストアプリ境界として実装する。
- 製品配布には iOS/Android 等の Lynx 対応ホストアプリまたは Web container が別途必要。
