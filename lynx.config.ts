import { pluginVueLynx } from 'vue-lynx/plugin'
import { pluginQRCode } from '@lynx-js/qrcode-rsbuild-plugin'
import { defineConfig } from '@lynx-js/rspeedy'

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'https://api.realworld.show',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      src: './src',
    },
  },
  environments: {
    lynx: {
      source: {
        define: {
          __API_HOST__: JSON.stringify('https://api.realworld.show'),
          __WEB__: 'false',
        },
      },
    },
    web: {
      source: {
        define: {
          __API_HOST__: 'globalThis.location.origin',
          __WEB__: 'true',
        },
      },
    },
  },
  plugins: [
    pluginQRCode({
      schema(url) {
        return `${url}?fullscreen=true`
      },
    }),
    pluginVueLynx({
      optionsApi: false,
      enableCSSInlineVariables: true,
      enableCSSInheritance: true,
    }),
  ],
})
