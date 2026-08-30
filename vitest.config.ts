import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    {
      name: 'stub-vue-lynx-sfc',
      enforce: 'pre',
      transform(_code, id) {
        if (id.endsWith('.vue'))
          return 'export default {}'
      },
    },
  ],
  define: {
    __API_HOST__: JSON.stringify('https://api.realworld.show'),
    __WEB__: 'false',
    __DEV__: 'false',
    __VUE_LYNX_AUTO_PIXEL_UNIT__: 'false',
  },
  resolve: {
    alias: {
      src: fileURLToPath(new URL('src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: [
      'src/plugins/marked.spec.ts',
      'src/router.spec.ts',
      'src/utils/**/*.spec.ts',
    ],
  },
})
