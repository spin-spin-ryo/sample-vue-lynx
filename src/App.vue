<template>
  <view class="app-shell">
    <AppNavigation />
    <view class="app-content">
      <RouterView />
    </view>
    <AppFooter />
  </view>
</template>

<script setup lang="ts">
import AppFooter from './components/AppFooter.vue'
import AppNavigation from './components/AppNavigation.vue'
</script>

<style>
.app-shell {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  background-color: #f7f9f7;
}

.app-content {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.interactive-link {
  opacity: 0.72;
}

.interactive-link--active {
  opacity: 1;
}
</style>
