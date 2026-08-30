<template>
  <view class="article-preview" data-testid="article-preview">
    <view class="article-meta">
      <AppLink
        name="profile"
        :params="{ username: props.article.author.username }"
      >
        <AppAvatar :size="38" :src="article.author.image" :username="article.author.username" />
      </AppLink>

      <view class="author-info">
        <AppLink
          name="profile"
          :params="{ username: props.article.author.username }"
        >
          <text class="author-name">{{ article.author.username }}</text>
        </AppLink>
        <text class="article-date">{{ new Date(article.createdAt).toDateString() }}</text>
      </view>

      <view
        class="favorite-button"
        :class="{ 'favorite-button--active': article.favorited }"
        @tap.stop="handleFavorite"
      >
        <text class="favorite-label">{{ article.favorited ? '♥' : '♡' }} {{ article.favoritesCount }}</text>
        <text v-if="favoriteProcessGoing" class="favorite-progress">Saving...</text>
      </view>
    </view>

    <AppLink
      name="article"
      :params="{ slug: props.article.slug }"
    >
      <view class="article-content">
        <text class="article-title">{{ article.title }}</text>
        <text class="article-description" data-testid="article-description">{{ article.description }}</text>
        <view class="article-footer">
          <text class="read-more">Read more...</text>
          <view class="tag-list">
            <text
              v-for="tag in article.tagList"
              :key="tag"
              class="article-tag"
            >
              {{ tag }}
            </text>
          </view>
        </view>
      </view>
    </AppLink>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue-lynx'
import { useFavoriteArticle } from 'src/composable/use-favorite-article'
import type { Article } from 'src/services/api'
import AppAvatar from './AppAvatar.vue'
import AppLink from './AppLink.vue'

interface Props {
  article: Article
}
interface Emits {
  (e: 'update', article: Article): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const {
  favoriteProcessGoing,
  favoriteArticle,
} = useFavoriteArticle({
  isFavorited: computed(() => props.article.favorited),
  articleSlug: computed(() => props.article.slug),
  onUpdate: (newArticle: Article): void => emit('update', newArticle),
})

function handleFavorite(): void {
  if (!favoriteProcessGoing.value)
    void favoriteArticle()
}
</script>

<style scoped>
.article-preview {
  display: flex;
  flex-direction: column;
  border-bottom-color: #e2e7e2;
  border-bottom-style: solid;
  border-bottom-width: 1px;
  padding: 18px 16px;
}

.article-meta {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.author-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-left: 10px;
}

.author-name {
  color: #397d45;
  font-size: 14px;
  font-weight: 600;
}

.article-date {
  color: #9aa39a;
  font-size: 11px;
  margin-top: 2px;
}

.favorite-button {
  display: flex;
  min-width: 58px;
  min-height: 38px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-color: #5cb85c;
  border-radius: 5px;
  border-style: solid;
  border-width: 1px;
  padding: 4px 9px;
}

.favorite-button--active {
  background-color: #5cb85c;
}

.favorite-label {
  color: #397d45;
  font-size: 13px;
  font-weight: 600;
}

.favorite-button--active .favorite-label {
  color: #ffffff;
}

.favorite-progress {
  color: #687268;
  font-size: 8px;
}

.article-content {
  display: flex;
  flex-direction: column;
  padding-top: 14px;
}

.article-title {
  color: #263226;
  font-size: 20px;
  font-weight: 700;
}

.article-description {
  color: #687268;
  font-size: 14px;
  line-height: 20px;
  margin-top: 5px;
}

.article-footer {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  justify-content: space-between;
  margin-top: 12px;
}

.read-more {
  color: #9aa39a;
  font-size: 12px;
}

.tag-list {
  display: flex;
  flex: 1;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: flex-end;
  margin-left: 12px;
}

.article-tag {
  color: #7c867c;
  font-size: 10px;
  border-color: #cfd8cf;
  border-radius: 12px;
  border-style: solid;
  border-width: 1px;
  margin: 2px;
  padding: 3px 7px;
}
</style>
