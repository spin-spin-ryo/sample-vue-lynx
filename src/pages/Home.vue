<template>
  <view class="home-page">
    <view class="home-banner">
      <text class="home-logo">conduit</text>
      <text class="home-tagline">A place to share your knowledge.</text>
    </view>

    <view class="home-content">
      <PopularTags />
      <ArticlesList
        use-global-feed
        use-my-feed
        use-tag-feed
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import ArticlesList from 'src/components/ArticlesList.vue'
import PopularTags from 'src/components/PopularTags.vue'
</script>

<style scoped>
.home-page {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  background-color: #f7f9f7;
}

.home-banner {
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #5cb85c;
  padding: 18px 20px;
}

.home-logo {
  color: #ffffff;
  font-size: 32px;
  font-weight: 700;
}

.home-tagline {
  color: #eef8ee;
  font-size: 15px;
  margin-top: 4px;
}

.home-content {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  padding: 12px 14px 0;
}
</style>
