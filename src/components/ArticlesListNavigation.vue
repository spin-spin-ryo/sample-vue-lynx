<template>
  <view class="articles-toggle">
    <view
      v-for="link in links"
      :key="link.name"
      class="feed-tab"
    >
      <AppLink
        :name="link.routeName"
        active-class="feed-tab-link--active"
        :params="link.routeParams"
      >
        <text class="feed-tab-label">{{ link.isTag ? '# ' : '' }}{{ link.title }}</text>
      </AppLink>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue-lynx'
import type { RouteParams } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { ArticlesType } from 'src/composable/use-articles'
import type { AppRouteNames } from 'src/router'
import { useUserStore } from '../store/user'
import AppLink from './AppLink.vue'

interface ArticlesListNavLink {
  name: ArticlesType
  routeName: AppRouteNames
  routeParams?: Partial<RouteParams>
  title: string
  isTag?: boolean
}

interface Props {
  useGlobalFeed?: boolean
  useMyFeed?: boolean
  useTagFeed?: boolean
  useUserFeed?: boolean
  useUserFavorited?: boolean
  tag: string
  username: string
}

const props = withDefaults(defineProps<Props>(), {
  useGlobalFeed: false,
  useMyFeed: false,
  useTagFeed: false,
  useUserFavorited: false,
  useUserFeed: false,
})

const allLinks = computed<ArticlesListNavLink[]>(() => [
  {
    name: 'global-feed',
    routeName: 'global-feed',
    title: 'Global Feed',
  },
  {
    name: 'my-feed',
    routeName: 'my-feed',
    title: 'Your Feed',
  },
  {
    name: 'tag-feed',
    routeName: 'tag',
    routeParams: { tag: props.tag },
    title: props.tag,
    isTag: true,
  },
  {
    name: 'user-feed',
    routeName: 'profile',
    routeParams: { username: props.username },
    title: 'My articles',
  },
  {
    name: 'user-favorites-feed',
    routeName: 'profile-favorites',
    routeParams: { username: props.username },
    title: 'Favorited Articles',
  },
])

const { isAuthorized } = storeToRefs(useUserStore())

const show = computed<Record<ArticlesType, boolean>>(() => ({
  'global-feed': props.useGlobalFeed,
  'my-feed': props.useMyFeed && isAuthorized.value,
  'tag-feed': props.useTagFeed && props.tag !== '',
  'user-feed': props.useUserFeed && props.username !== '',
  'user-favorites-feed': props.useUserFavorited && props.username !== '',
}))

const links = computed<ArticlesListNavLink[]>(() => allLinks.value.filter(link => show.value[link.name]))
</script>

<style scoped>
.articles-toggle {
  display: flex;
  flex-direction: row;
  border-bottom-color: #d9e1d9;
  border-bottom-style: solid;
  border-bottom-width: 1px;
  padding: 0 4px;
}

.feed-tab {
  margin-right: 4px;
}

.feed-tab-label {
  color: #687268;
  font-size: 14px;
  padding: 11px 9px;
}

.feed-tab-link--active {
  border-bottom-color: #5cb85c;
  border-bottom-style: solid;
  border-bottom-width: 2px;
}

.feed-tab-link--active .feed-tab-label {
  color: #397d45;
  font-weight: 600;
}
</style>
