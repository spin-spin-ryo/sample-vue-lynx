import type { RouteParams, RouteRecordRaw } from 'vue-router'
import { createMemoryHistory, createRouter } from 'vue-router'
import Article from './pages/Article.vue'
import EditArticle from './pages/EditArticle.vue'
import Home from './pages/Home.vue'
import Login from './pages/Login.vue'
import NotFound from './pages/NotFound.vue'
import Profile from './pages/Profile.vue'
import Register from './pages/Register.vue'
import Settings from './pages/Settings.vue'
import { isAuthorized } from './store/user'

export type AppRouteNames
  = | 'global-feed'
    | 'my-feed'
    | 'tag'
    | 'article'
    | 'create-article'
    | 'edit-article'
    | 'login'
    | 'register'
    | 'profile'
    | 'profile-favorites'
    | 'settings'
    | 'not-found'

export const routes: RouteRecordRaw[] = [
  {
    name: 'global-feed',
    path: '/',
    component: Home,
  },
  {
    name: 'my-feed',
    path: '/my-feeds',
    component: Home,
  },
  {
    name: 'tag',
    path: '/tag/:tag',
    component: Home,
  },
  {
    name: 'article',
    path: '/article/:slug',
    component: Article,
  },
  {
    name: 'edit-article',
    path: '/article/:slug/edit',
    component: EditArticle,
  },
  {
    name: 'create-article',
    path: '/article/create',
    component: EditArticle,
  },
  {
    name: 'login',
    path: '/login',
    component: Login,
    beforeEnter: () => isAuthorized() ? { name: 'global-feed' as const } : true,
  },
  {
    name: 'register',
    path: '/register',
    component: Register,
    beforeEnter: () => isAuthorized() ? { name: 'global-feed' as const } : true,
  },
  {
    name: 'profile',
    path: '/profile/:username',
    component: Profile,
  },
  {
    name: 'profile-favorites',
    path: '/profile/:username/favorites',
    component: Profile,
  },
  {
    name: 'settings',
    path: '/settings',
    component: Settings,
  },
  {
    name: 'not-found',
    path: '/:pathMatch(.*)*',
    component: NotFound,
  },
]
export const router = createRouter({
  history: createMemoryHistory(),
  routes,
})

export async function routerPush(name: AppRouteNames, params?: RouteParams): ReturnType<typeof router.push> {
  return params === undefined
    ? await router.push({ name })
    : await router.push({ name, params })
}
