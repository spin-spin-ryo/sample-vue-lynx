import defineConfig from '@mutoe/eslint-config'

export default defineConfig({
  typescript: {
    tsconfigPath: 'tsconfig.eslint.json',
  },
  vue: {
    sfcBlocks: {
      defaultLanguage: {
        script: 'ts',
      },
    },
  },
  rules: {
    'vue/custom-event-name-casing': ['error', 'kebab-case'],
    'vue/block-order': 'off',
  },
  ignores: [
    '.codex/**',
    'src/services/api.ts',
    '**/*.md',
  ],
}, {
  files: ['src/plugins/marked.ts'],
  rules: {
    // Marked's public Token union exposes token-specific fields as `any` even after
    // discriminating on `type`; this adapter validates URLs and has parser tests.
    'ts/no-unsafe-argument': 'off',
    'ts/no-unsafe-assignment': 'off',
    'ts/no-unsafe-call': 'off',
    'ts/no-unsafe-member-access': 'off',
  },
}, {
  files: [
    'src/**/*.vue',
  ],
  rules: {
    // Vue Lynx inputs are native elements; HTML label association is not available.
    'vue-a11y/form-control-has-label': 'off',
  },
}, {
  files: [
    '*.config.ts',
    'playwright/**/*',
  ],
  rules: {
    'node/prefer-global/process': 'off',
  },
})
