# Step 15: Web Preview runtime fix verification

## Scope

- Verified the current Web Preview runtime changes with type checking, linting,
  unit tests, and production builds.
- Kept the runtime behavior intact while resolving validation-only failures.

## Adjustments

### Lynx fetch adapter lint boundary

- Kept the Web Preview adapter that selects `globalThis.fetch` on web and the
  Lynx-injected `fetch` on native.
- Added an explicit web-global type and narrowly scoped ESLint suppressions.
  `vue-tsc` resolves the Lynx ambient fetch declaration, while
  typescript-eslint's isolated program reports it as an unresolved error type.

### Vue Lynx SFC unit-test stub

- Eager route imports are required by the Vue Lynx runtime, but make Vitest load
  every routed `.vue` file while importing the route table.
- Added a small pre-transform in `vitest.config.ts` that replaces `.vue` files
  with empty component exports. The router tests replace route components with
  their own stubs and only exercise route matching and guards, so compiling page
  templates is outside their scope.

## Verification

| Command | Result |
| --- | --- |
| `pnpm type-check` | PASS |
| `pnpm lint` | PASS |
| `pnpm test:unit` | PASS — 7 files, 23 tests |
| `pnpm build` | PASS — Lynx and Web bundles generated |

Build output:

- `dist/main.lynx.bundle` — 280.0 kB
- `dist/main.web.bundle` — 296.4 kB

## Files changed in this verification step

- `src/services/index.ts`
- `vitest.config.ts`
- `.out/15-web-preview-runtime-fix.md`
