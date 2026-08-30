/// <reference types="@lynx-js/rspeedy/client" />

declare const __API_HOST__: string
declare const __WEB__: boolean

declare module '*.vue' {
  import type { Component } from 'vue-lynx'

  const component: Component
  export default component
}

declare module '@lynx-js/types' {
  interface GlobalProps {}
}
