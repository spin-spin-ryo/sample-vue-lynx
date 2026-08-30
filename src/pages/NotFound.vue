<template>
  <view class="not-found-page">
    <view class="not-found-card">
      <text class="not-found-code">404</text><text class="not-found-title">Page Not Found</text>
      <text class="not-found-message">The page you're looking for doesn't exist.</text>
      <AppLink name="global-feed"><view class="home-button"><text class="home-button-label">Go to Home</text></view></AppLink>
    </view>
  </view>
</template>

<script setup lang="ts">
import AppLink from 'src/components/AppLink.vue'
</script>

<style scoped>
.not-found-page { display: flex; flex: 1; min-height: 0; align-items: center; justify-content: center; padding: 24px; background-color: #f4f7f4; }
.not-found-card { display: flex; width: 100%; max-width: 520px; flex-direction: column; align-items: center; border-radius: 10px; padding: 34px 22px; background-color: #ffffff; }
.not-found-code { color: #5cb85c; font-size: 48px; font-weight: 700; }
.not-found-title { color: #263226; font-size: 24px; font-weight: 700; margin-top: 4px; text-align: center; }
.not-found-message { color: #687268; font-size: 15px; line-height: 21px; margin-top: 10px; text-align: center; }
.home-button { background-color: #5cb85c; border-radius: 6px; margin-top: 22px; padding: 11px 20px; }
.home-button-label { color: #ffffff; font-size: 14px; font-weight: 600; }
</style>
