# Step 11: lint remediation

作成日: 2026-08-17

## 原因調査

- 開始時の `pnpm exec eslint .` は 254 errors / 21 warnings。主な内訳は `ts/no-unsafe-*` 127件、template/import/format規則、Lynx native inputへのHTML a11y label規則15件だった。
- 型付きESLintがproject referencesだけを持つroot `tsconfig.json`を基準にし、さらに`src/tsconfig.json`にtarget/libがなかったため、`Promise`、`Map`、`flatMap`、Vue ref型等を解決できず大量のunsafe誤検知が連鎖していた。
- Vue Lynx SFCの`input`はHTML form controlではなく、HTMLの`label for` associationを提供しない。`vue-a11y/form-control-has-label`はnative templateへ適用できない。
- `marked`の公開`Token` unionはtypeで判別後も一部token固有fieldを`any`として公開するため、安全URL変換とparser unit testsを持つadapter 1ファイルだけにunsafe規則の限定overrideが必要だった。

## 変更

- `tsconfig.eslint.json`を追加し、src/Vue SFC、Rspeedy/Vitest/Playwright configを1つのlint projectとして列挙。ESLintのtyped projectをこれへ変更した。
- `src/tsconfig.json`へES2022 target / ES2023 libを明示し、`tsconfig.node.json`へ`vitest.config.ts`を追加。project serviceでも標準型と全configが解決されるようにした。
- Vue Lynxのruntime API importは`vue-lynx`を維持し、`ComputedRef` / `Ref`というpeer Vueの型だけを`vue`からtype-only importした。
- `src/**/*.vue`だけHTML label規則を無効化し、`src/plugins/marked.ts`だけMark​​ed token typing由来のunsafe 4規則を無効化した。全面disableや広域ignoreはしていない。
- unsafe扱いされていたunsupported feed分岐の`console.error`を既存UI error stateへの代入に変更した。
- error一覧を確認後、import/attribute order、template indentation/newline、switch case braces、JSON key order等だけを対象ファイル限定で機械修正。複数statement行は手で分割した。
- unsafe URL regexの未使用capturing groupをnon-capturing groupへ変更した。

## warnings方針

warningを残して成功扱いにはしない。`pnpm exec eslint . --max-warnings 0`を最終gateとして実行し、0 errors / 0 warningsを確認した。

## 検証

- `pnpm exec eslint . --max-warnings 0`: 成功、0 errors / 0 warnings。
- `pnpm type-check`: 成功。
- `pnpm test:unit`: 成功、7 files / 22 tests。
- `pnpm build`: 成功。web / lynx両targetを生成。
- `git diff --check`: 成功。

Lynx Explorer実機検証、host storage/deep link/native network等のStep 10記載の制約は変わらない。
