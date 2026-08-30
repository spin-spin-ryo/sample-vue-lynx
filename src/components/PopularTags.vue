<template>
  <view class="popular-tags">
    <text class="popular-tags-title">Popular Tags</text>
    <text v-if="tagsDownloading" class="popular-tags-state">Popular tags are downloading...</text>
    <text v-else-if="tagsError" class="popular-tags-error">{{ tagsError }}</text>
    <text v-else-if="tags.length === 0" class="popular-tags-state">No popular tags yet.</text>
    <view v-else class="popular-tags-list">
      <AppLink
        v-for="tag in tags"
        :key="tag"
        name="tag"
        :params="{ tag }"
      >
        <text class="popular-tag">{{ tag }}</text>
      </AppLink>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onMounted } from 'vue-lynx'
import { useTags } from 'src/composable/use-tags'
import AppLink from './AppLink.vue'

const { tags, tagsDownloading, tagsError, fetchTags } = useTags()

onMounted(fetchTags)
</script>

<style scoped>
.popular-tags {
  display: flex;
  flex-direction: column;
  background-color: #edf1ed;
  border-radius: 8px;
  margin-bottom: 12px;
  padding: 12px;
}

.popular-tags-title {
  color: #263226;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
}

.popular-tags-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
}

.popular-tag {
  color: #ffffff;
  font-size: 12px;
  background-color: #687268;
  border-radius: 14px;
  margin: 3px;
  padding: 5px 9px;
}

.popular-tags-state,
.popular-tags-error {
  color: #687268;
  font-size: 13px;
}

.popular-tags-error {
  color: #b54545;
}
</style>
