# Step 10: 総合検証

作成日: 2026-08-17

## 結論

Step 1–9 の成果と現 worktree を `VUE_LYNX_MIGRATION.md` の完了条件に照らして再監査した。Vue Lynx / Rspeedy へのアプリ移行、Lynx 要素化、Memory Router、platform storage 境界、限定 Markdown renderer、web/lynx 両 bundle、純粋 unit test、Web Preview 配信 smoke は成立している。Lynx Explorer 実機確認とホスト統合は未完であり、Web Preview 成功で代替していない。

## このステップの最小修正

- `src/utils/use-async.spec.ts` の最後の直接 `vue` import を `vue-lynx` に変更した。
- 旧 Vite/DOM coverage 専用で実行経路のなくなった `config/mcr.*`、`scripts/merge-coverage.ts` と direct dependencies（`@vitest/coverage-v8`、`monocart-coverage-reports`、`tsx`、`vitest-monocart-coverage`）を削除した。
- 削除済み `insane` と `import.meta.env` を宣言していた `src/types/global.d.ts` を削除した。
- pnpm を package manager とする現在の manifest と不整合な tracked `package-lock.json` を削除し、`pnpm-lock.yaml` を更新した。

## 検証結果

- `pnpm install --lockfile-only --offline --frozen-lockfile`: 成功。通常の `pnpm install --offline --frozen-lockfile` は既存 `node_modules` 再生成について非TTY確認が必要となり停止したため、破壊的な purge は行わなかった。
- `pnpm type-check`: 成功。
- `pnpm test:unit`: 成功、7 files / 22 tests。
- `pnpm build`: 成功。`dist/main.lynx.bundle` と `dist/main.web.bundle` を生成。
- `pnpm test:e2e`: sandbox 内は localhost bind が `EPERM`。権限付き再実行は成功し、Web Preview shell と web bundle 配信 smoke が通った。
- `pnpm exec eslint . --max-warnings 0`: Step 11でproject references/Lynx固有規則を調整し、対象限定のformat/type修正後に成功（0 errors / 0 warnings）。詳細は `11-lint.md`。
- `git diff --check`: 成功。

## 静的監査

全 `src`（fixture 内の意図的な XSS/Markdown文字列を除く）を検索した。

- HTML 専用タグ、`@click` / `@submit` / browser keyboard event、`v-html`、`v-model`、`href`、`javascript:`: 実装コードに残存なし。
- `window`、`document`、Web Storage、navigator、DOM query/measurement/event API、`import.meta.env`: 実装コードに残存なし。
- direct `from 'vue'`: spec を含め残存なし。
- `overflow: auto|scroll`: SFC に残存なし。短い画面は `scroll-view`、長い記事 feed は `list`。
- 記事 list: `:key="article.slug"` と `:item-key="article.slug"` が一致。pagination list item も固定 business key を両方に使用。
- テンプレートを目視し、表示文字列は `text` 内にある。Markdown raw HTML は実行されず plain text fallback。

## 完了範囲と未確認事項

実装済み: app shell、匿名/認証 navigation、Home/global/my/tag feed、pagination、favorite、Login/Register/Settings/logout、記事作成/編集、記事詳細、follow/delete、Markdown subset、comments、Profile/favorites、NotFound、avatar fallback、loading/error/empty/retry。

未確認/別マイルストーン: iOS/Android Lynx Explorer、native network/FormData、safe area/回転/文字サイズ、keyboard/confirm、画像 error、list recycling/大量データ、ホスト永続 storage、deep link/初期 route、外部 URL navigation、NativeModule、bundle 配信・更新・監視。本番配布には Lynx 対応ホストアプリが必要。
