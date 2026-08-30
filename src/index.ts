import { createApp } from 'vue-lynx'
import { createPinia } from 'pinia'
import App from './App.vue'
import setAuthorizationToken from './plugins/set-authorization-token'
import { router } from './router'

const app = createApp(App)
app.use(createPinia())
app.use(router)
setAuthorizationToken()

async function bootstrap(): Promise<void> {
  await router.push({ name: 'global-feed' })
  await router.isReady()
  app.mount()
}

void bootstrap()
