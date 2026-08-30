<script setup lang="ts">
import { computed, onMounted, ref } from 'vue-lynx'
import { useRoute } from 'vue-router'
import { parseMarkdown } from 'src/plugins/marked'
import { api } from 'src/services'
import type { Article } from 'src/services/api'
import ArticleDetailMeta from './ArticleDetailMeta.vue'
import MarkdownRenderer from './MarkdownRenderer.vue'

const route = useRoute()
const article = ref<Article | null>(null)
const loading = ref(true)
const error = ref('')
const markdown = computed(() => parseMarkdown(article.value?.body))

async function loadArticle() {
  loading.value = true
  error.value = ''
  try {
    article.value = await api.articles.getArticle(route.params.slug as string).then(res => res.data.article)
  }
  catch {
    error.value = 'Article could not be loaded.'
  }
  finally {
    loading.value = false
  }
}

function updateArticle(newArticle: Article) {
  article.value = newArticle
}

onMounted(loadArticle)
</script>

<template>
  <view v-if="loading" class="state"><text>Article is downloading...</text></view>
  <view v-else-if="error" class="state state-error">
    <text>{{ error }}</text>
    <view class="retry" @tap="loadArticle"><text>Try again</text></view>
  </view>
  <view v-else-if="article" class="detail">
    <view class="banner">
      <text class="title">{{ article.title }}</text>
      <ArticleDetailMeta :article="article" @update="updateArticle" />
    </view>
    <view class="content">
      <MarkdownRenderer :nodes="markdown" />
      <view class="tags">
        <text v-for="tag in article.tagList" :key="tag" class="tag">{{ tag }}</text>
      </view>
      <view class="divider" />
      <ArticleDetailMeta :article="article" @update="updateArticle" />
    </view>
  </view>
</template>

<style scoped>
.detail { display: flex; flex-direction: column; }
.banner { display: flex; flex-direction: column; gap: 18px; padding: 28px 20px; background-color: #263238; }
.title { color: #ffffff; font-size: 31px; font-weight: 700; line-height: 39px; }
.content { display: flex; flex-direction: column; gap: 20px; padding: 24px 20px; background-color: #ffffff; }
.tags { display: flex; flex-direction: row; flex-wrap: wrap; gap: 8px; }
.tag { padding: 5px 10px; color: #667085; border-width: 1px; border-color: #98a2b3; border-radius: 14px; }
.divider { height: 1px; background-color: #d0d5dd; }
.state { margin: 24px 20px; padding: 20px; background-color: #ffffff; border-radius: 8px; }
.state-error { gap: 12px; color: #b42318; }
.retry { align-self: flex-start; padding: 10px 14px; background-color: #475467; border-radius: 6px; }
.retry text { color: #ffffff; }
</style>
