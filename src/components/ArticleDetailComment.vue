<script setup lang="ts">
import { computed } from 'vue-lynx'
import type { Comment } from 'src/services/api'
import AppAvatar from './AppAvatar.vue'
import AppLink from './AppLink.vue'

const props = withDefaults(defineProps<{ comment: Comment, username?: string, deleting?: boolean }>(), { deleting: false })
const emit = defineEmits<{ (e: 'remove-comment'): void }>()
const showRemove = computed(() => props.username !== undefined && props.username === props.comment.author.username)

function remove() {
  if (!props.deleting)
    emit('remove-comment')
}
</script>

<template>
  <view class="comment-card">
    <text class="body">{{ comment.body }}</text>
    <view class="footer">
      <AppLink name="profile" :params="{ username: comment.author.username }"><AppAvatar :size="30" :src="comment.author.image" :username="comment.author.username" /></AppLink>
      <AppLink name="profile" :params="{ username: comment.author.username }"><text class="author">{{ comment.author.username }}</text></AppLink>
      <text class="date">{{ new Date(comment.createdAt).toLocaleDateString('en-US') }}</text>
      <view
        v-if="showRemove"
        class="remove"
        :class="{ disabled: deleting }"
        @tap="remove"
      >
        <text>{{ deleting ? 'Deleting...' : 'Delete' }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.comment-card { display: flex; flex-direction: column; background-color: #ffffff; border-width: 1px; border-color: #d0d5dd; border-radius: 8px; }
.body { padding: 16px; color: #344054; font-size: 16px; line-height: 23px; }
.footer { display: flex; flex-direction: row; align-items: center; flex-wrap: wrap; gap: 9px; padding: 10px 14px; background-color: #f2f4f7; }
.author { color: #3b8d75; font-weight: 600; }
.date { color: #98a2b3; font-size: 12px; }
.remove { margin-left: auto; padding: 8px 10px; color: #b42318; border-width: 1px; border-color: #fda29b; border-radius: 5px; }
.disabled { opacity: 0.5; }
</style>
