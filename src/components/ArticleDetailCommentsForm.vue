<script setup lang="ts">
import { computed, ref } from 'vue-lynx'
import { storeToRefs } from 'pinia'
import { api } from 'src/services'
import type { Comment } from 'src/services/api'
import { useUserStore } from 'src/store/user'
import AppAvatar from './AppAvatar.vue'
import AppLink from './AppLink.vue'

const props = defineProps<{ articleSlug: string }>()
const emit = defineEmits<{ (e: 'add-comment', comment: Comment): void }>()
const { user } = storeToRefs(useUserStore())
const comment = ref('')
const submitting = ref(false)
const error = ref('')
const canSubmit = computed(() => comment.value.trim().length > 0 && !submitting.value)

function onInput(event: { detail?: { value?: string } }) {
  comment.value = event.detail?.value ?? ''
}

async function submitComment() {
  if (!canSubmit.value)
    return
  submitting.value = true
  error.value = ''
  try {
    const newComment = await api.articles.createArticleComment(props.articleSlug, { comment: { body: comment.value.trim() } }).then(res => res.data.comment)
    emit('add-comment', newComment)
    comment.value = ''
  }
  catch {
    error.value = 'Comment could not be posted.'
  }
  finally {
    submitting.value = false
  }
}
</script>

<template>
  <view v-if="!user" class="signin-message">
    <AppLink name="login"><text class="link">Sign in</text></AppLink>
    <text> or </text>
    <AppLink name="register"><text class="link">sign up</text></AppLink>
    <text> to add comments on this article.</text>
  </view>
  <view v-else class="comment-form">
    <textarea
      class="comment-input"
      :value="comment"
      placeholder="Write a comment..."
      @input="onInput"
    />
    <view class="form-footer">
      <AppAvatar :size="34" :src="user.image" :username="user.username" />
      <view class="submit" :class="{ disabled: !canSubmit }" @tap="submitComment"><text>{{ submitting ? 'Posting...' : 'Post Comment' }}</text></view>
    </view>
    <text v-if="error" class="error">{{ error }}</text>
  </view>
</template>

<style scoped>
.signin-message { display: flex; flex-direction: row; flex-wrap: wrap; padding: 16px; background-color: #ffffff; border-radius: 8px; color: #475467; }
.link { color: #3b8d75; text-decoration: underline; }
.comment-form { display: flex; flex-direction: column; background-color: #ffffff; border-width: 1px; border-color: #d0d5dd; border-radius: 8px; }
.comment-input { height: 110px; padding: 14px; color: #101828; background-color: #ffffff; }
.form-footer { display: flex; flex-direction: row; align-items: center; justify-content: space-between; padding: 10px 14px; background-color: #f2f4f7; }
.submit { padding: 10px 14px; color: #ffffff; background-color: #5cb85c; border-radius: 6px; }
.disabled { opacity: 0.5; }
.error { padding: 10px 14px; color: #b42318; }
</style>
