<template>
  <view class="articles-list-shell">
    <ArticlesListNavigation
      v-bind="$attrs"
      :tag="tag"
      :username="username"
    />

    <view v-if="articlesDownloading" class="feed-state">
      <text class="feed-state-text">Articles are downloading...</text>
    </view>

    <view v-else-if="articlesError" class="feed-state feed-state--error">
      <text class="feed-state-text feed-state-text--error">{{ articlesError }}</text>
      <view class="retry-button" @tap="fetchArticles">
        <text class="retry-button-label">Try again</text>
      </view>
    </view>

    <view v-else-if="articles.length === 0" class="feed-state">
      <text class="feed-state-text">No articles are here... yet.</text>
    </view>

    <list
      v-else
      class="articles-list"
      list-type="single"
      scroll-orientation="vertical"
    >
      <list-item
        v-for="(article, index) in articles"
        :key="article.slug"
        :estimated-main-axis-size-px="252"
        :item-key="article.slug"
      >
        <ArticlesListArticlePreview
          :article="article"
          @update="newArticle => updateArticle(index, newArticle)"
        />
      </list-item>

      <list-item
        v-if="articlesCount > articles.length"
        key="feed-pagination"
        :estimated-main-axis-size-px="76"
        item-key="feed-pagination"
      >
        <AppPagination
          :count="articlesCount"
          :page="page"
          @page-change="changePage"
        />
      </list-item>
    </list>
  </view>
</template>

<script setup lang="ts">
import { onMounted } from 'vue-lynx'
import { useArticles } from 'src/composable/use-articles'
import AppPagination from './AppPagination.vue'
import ArticlesListArticlePreview from './ArticlesListArticlePreview.vue'
import ArticlesListNavigation from './ArticlesListNavigation.vue'

const {
  fetchArticles,
  articlesDownloading,
  articlesError,
  articlesCount,
  articles,
  updateArticle,
  page,
  changePage,
  tag,
  username,
} = useArticles()

onMounted(fetchArticles)
</script>

<style scoped>
.articles-list-shell {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  background-color: #ffffff;
  border-radius: 8px 8px 0 0;
}

.articles-list {
  width: 100%;
  height: 50vh;
}

.feed-state {
  display: flex;
  flex: 1;
  min-height: 160px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.feed-state-text {
  color: #687268;
  font-size: 15px;
  text-align: center;
}

.feed-state-text--error {
  color: #b54545;
}

.retry-button {
  background-color: #5cb85c;
  border-radius: 6px;
  margin-top: 14px;
  padding: 10px 18px;
}

.retry-button-label {
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
}
</style>
