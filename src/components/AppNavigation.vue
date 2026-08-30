<template>
  <view class="app-navigation">
    <view class="app-navigation__content">
      <AppLink class="app-navigation__brand" name="global-feed">
        <text class="app-navigation__brand-text">conduit</text>
      </AppLink>

      <view class="app-navigation__links">
        <view
          v-for="link in navLinks"
          :key="link.name"
          class="app-navigation__item"
        >
          <AppLink
            class="app-navigation__link"
            :name="link.name"
            active-class="app-navigation__link--active"
            :params="link.params"
          >
            <text class="app-navigation__link-text">{{ link.title }}</text>
          </AppLink>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue-lynx'
import type { RouteParams } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { AppRouteNames } from 'src/router'
import { useUserStore } from 'src/store/user'
import AppLink from './AppLink.vue'

interface NavLink {
  name: AppRouteNames
  params?: Partial<RouteParams>
  title: string
  display: 'all' | 'anonym' | 'authorized'
}

const { user } = storeToRefs(useUserStore())

const username = computed(() => user.value?.username)
const displayStatus = computed(() => username.value ? 'authorized' : 'anonym')

const allNavLinks = computed<NavLink[]>(() => [
  { name: 'global-feed', title: 'Home', display: 'all' },
  { name: 'login', title: 'Sign in', display: 'anonym' },
  { name: 'register', title: 'Sign up', display: 'anonym' },
  { name: 'create-article', title: 'New Post', display: 'authorized' },
  { name: 'settings', title: 'Settings', display: 'authorized' },
  {
    name: 'profile',
    params: { username: username.value },
    title: username.value || '',
    display: 'authorized',
  },
])

const navLinks = computed(() => allNavLinks.value.filter(
  link => link.display === displayStatus.value || link.display === 'all',
))
</script>

<style scoped>
.app-navigation {
  display: flex;
  background-color: #ffffff;
  border-bottom-color: #dfe5df;
  border-bottom-style: solid;
  border-bottom-width: 1px;
  padding: 12px 16px;
}

.app-navigation__content {
  display: flex;
  flex: 1;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.app-navigation__brand {
  padding: 8px 4px;
}

.app-navigation__brand-text {
  color: #5cb85c;
  font-size: 24px;
  font-weight: 700;
}

.app-navigation__links {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.app-navigation__item {
  margin-left: 4px;
}

.app-navigation__link {
  border-radius: 6px;
  padding: 9px 10px;
}

.app-navigation__link-text {
  color: #687268;
  font-size: 14px;
}

.app-navigation__link--active {
  background-color: #edf7ed;
}

.app-navigation__link--active .app-navigation__link-text {
  color: #287c3b;
  font-weight: 600;
}
</style>
