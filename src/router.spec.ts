import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'
import { routes } from 'src/router'
import { userStorage } from 'src/store/user'
import fixtures from 'src/utils/test/fixtures'

function createTestRouter() {
  return createRouter({
    routes: routes.map(route => ({ ...route, component: { render: () => null } })),
    history: createMemoryHistory(),
  })
}

describe('# Router guards', () => {
  it('starts at the global feed after explicit memory-history navigation', async () => {
    const router = createTestRouter()
    await router.push({ name: 'global-feed' })
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('global-feed')
  })

  it('should redirect to home when logged-in user navigates to /login', async () => {
    userStorage.set(fixtures.user)
    const router = createTestRouter()
    await router.push('/login')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('global-feed')

    userStorage.remove()
  })

  it('should redirect to home when logged-in user navigates to /register', async () => {
    userStorage.set(fixtures.user)
    const router = createTestRouter()
    await router.push('/register')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('global-feed')

    userStorage.remove()
  })

  it('should allow unauthenticated user to access /login', async () => {
    userStorage.remove()
    const router = createTestRouter()
    await router.push('/login')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('login')
  })

  it('should match not-found route for unknown paths', async () => {
    const router = createTestRouter()
    await router.push('/some-nonexistent-path')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('not-found')
  })
})
