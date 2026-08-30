<template>
  <view class="app-footer">
    <view class="app-footer__content">
      <AppLink class="app-footer__logo" name="global-feed">
        <text class="app-footer__logo-text">conduit</text>
      </AppLink>
      <view class="app-footer__attribution">
        <text class="app-footer__text">An interactive learning project from Thinkster. Code &amp; design licensed under MIT.</text>
        <text class="app-footer__text">Real world app implementation using Vue Lynx, TypeScript and Composition API.</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import AppLink from './AppLink.vue'
</script>

<style scoped>
.app-footer {
  display: flex;
  background-color: #eef2ee;
  border-top-color: #dfe5df;
  border-top-style: solid;
  border-top-width: 1px;
  padding: 18px 16px;
}

.app-footer__content {
  display: flex;
  flex: 1;
  flex-direction: row;
  align-items: flex-start;
}

.app-footer__logo {
  margin-right: 14px;
  padding: 2px 0;
}

.app-footer__logo-text {
  color: #5cb85c;
  font-size: 18px;
  font-weight: 700;
}

.app-footer__attribution {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.app-footer__text {
  color: #7b857b;
  font-size: 12px;
  line-height: 18px;
}
</style>
