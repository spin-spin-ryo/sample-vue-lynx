<script setup lang="ts">
import { computed, ref, toRefs } from 'vue-lynx'
import { storeToRefs } from 'pinia'
import { useFavoriteArticle } from 'src/composable/use-favorite-article'
import { useFollow } from 'src/composable/use-follow-profile'
import { routerPush } from 'src/router'
import { api } from 'src/services'
import type { Article, Profile } from 'src/services/api'
import { useUserStore } from 'src/store/user'
import AppAvatar from './AppAvatar.vue'
import AppLink from './AppLink.vue'

const props = defineProps<{ article: Article }>()
const emit = defineEmits<{ (e: 'update', article: Article): void }>()
const { article } = toRefs(props)
const { user, isAuthorized } = storeToRefs(useUserStore())
const deleting = ref(false)
const actionError = ref('')
const displayEditButton = computed(() => isAuthorized.value && user.value?.username === article.value.author.username)
const displayFollowButton = computed(() => isAuthorized.value && user.value?.username !== article.value.author.username)

const { favoriteProcessGoing, favoriteArticle } = useFavoriteArticle({
  isFavorited: computed(() => article.value.favorited),
  articleSlug: computed(() => article.value.slug),
  onUpdate: newArticle => emit('update', newArticle),
})
const { followProcessGoing, toggleFollow } = useFollow({
  following: computed(() => article.value.author.following),
  username: computed(() => article.value.author.username),
  onUpdate: (author: Profile) => emit('update', { ...article.value, author }),
})

async function onDelete() {
  if (deleting.value)
    return
  deleting.value = true
  actionError.value = ''
  try {
    await api.articles.deleteArticle(article.value.slug)
    await routerPush('global-feed')
  }
  catch {
    actionError.value = 'Article could not be deleted.'
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <view class="meta">
    <AppLink name="profile" :params="{ username: article.author.username }">
      <AppAvatar :size="38" :src="article.author.image" :username="article.author.username" />
    </AppLink>
    <view class="identity">
      <AppLink name="profile" :params="{ username: article.author.username }"><text class="author">{{ article.author.username }}</text></AppLink>
      <text class="date">{{ new Date(article.createdAt).toLocaleDateString() }}</text>
    </view>
    <view
      v-if="displayFollowButton"
      class="action secondary"
      :class="{ disabled: followProcessGoing }"
      @tap="toggleFollow"
    >
      <text>{{ followProcessGoing ? 'Updating...' : `${article.author.following ? 'Unfollow' : 'Follow'} ${article.author.username}` }}</text>
    </view>
    <view class="action favorite" :class="{ disabled: favoriteProcessGoing }" @tap="favoriteArticle">
      <text>{{ favoriteProcessGoing ? 'Updating...' : `${article.favorited ? 'Unfavorite' : 'Favorite'} Article (${article.favoritesCount})` }}</text>
    </view>
    <AppLink v-if="displayEditButton" name="edit-article" :params="{ slug: article.slug }">
      <text class="action secondary">Edit Article</text>
    </AppLink>
    <view
      v-if="displayEditButton"
      class="action danger"
      :class="{ disabled: deleting }"
      @tap="onDelete"
    >
      <text>{{ deleting ? 'Deleting...' : 'Delete Article' }}</text>
    </view>
    <text v-if="actionError" class="error">{{ actionError }}</text>
  </view>
</template>

<style scoped>
.meta { display: flex; flex-direction: row; align-items: center; flex-wrap: wrap; gap: 10px; }
.identity { display: flex; flex-direction: column; margin-right: 6px; }
.author { color: #5cb85c; font-weight: 600; }
.date { color: #98a2b3; font-size: 12px; }
.action { padding: 9px 12px; border-width: 1px; border-radius: 6px; color: #ffffff; }
.secondary { border-color: #98a2b3; color: #e4e7ec; }
.favorite { border-color: #5cb85c; color: #5cb85c; }
.danger { border-color: #f04438; color: #f97066; }
.disabled { opacity: 0.55; }
.error { width: 100%; color: #f97066; }
</style>
