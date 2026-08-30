<script setup lang="ts">
import ArticleDetail from 'src/components/ArticleDetail.vue'
import ArticleDetailComments from 'src/components/ArticleDetailComments.vue'
</script>

<template>
  <scroll-view class="article-page" scroll-orientation="vertical">
    <view class="article-scroll-content">
      <ArticleDetail />
      <ArticleDetailComments />
    </view>
  </scroll-view>
</template>

<style scoped>
.article-page { flex: 1; min-height: 0; background-color: #f8fafc; }
.article-scroll-content { display: flex; flex-direction: column; padding-bottom: 48px; }
</style>
