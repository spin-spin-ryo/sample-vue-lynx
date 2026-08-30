<script setup lang="ts">
import { computed, onMounted, ref } from 'vue-lynx'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { api } from 'src/services'
import type { Comment } from 'src/services/api'
import { useUserStore } from 'src/store/user'
import ArticleDetailComment from './ArticleDetailComment.vue'
import ArticleDetailCommentsForm from './ArticleDetailCommentsForm.vue'

const route = useRoute()
const slug = computed(() => route.params.slug as string)
const { user } = storeToRefs(useUserStore())
const comments = ref<Comment[]>([])
const loading = ref(true)
const error = ref('')
const deletingId = ref<number | null>(null)

async function loadComments() {
  loading.value = true
  error.value = ''
  try {
    comments.value = await api.articles.getArticleComments(slug.value).then(res => res.data.comments)
  }
  catch {
    error.value = 'Comments could not be loaded.'
  }
  finally {
    loading.value = false
  }
}

function addComment(comment: Comment) {
  comments.value.unshift(comment)
}

async function removeComment(commentId: number) {
  if (deletingId.value !== null)
    return
  deletingId.value = commentId
  error.value = ''
  try {
    await api.articles.deleteArticleComment(slug.value, commentId)
    comments.value = comments.value.filter(comment => comment.id !== commentId)
  }
  catch {
    error.value = 'Comment could not be deleted.'
  }
  finally {
    deletingId.value = null
  }
}

onMounted(loadComments)
</script>

<template>
  <view class="comments">
    <text class="heading">Comments</text>
    <ArticleDetailCommentsForm :article-slug="slug" @add-comment="addComment" />
    <view v-if="loading" class="state"><text>Comments are downloading...</text></view>
    <view v-else-if="error && comments.length === 0" class="state error">
      <text>{{ error }}</text><view class="retry" @tap="loadComments"><text>Try again</text></view>
    </view>
    <template v-else>
      <text v-if="error" class="error">{{ error }}</text>
      <text v-if="comments.length === 0" class="state">No comments yet.</text>
      <ArticleDetailComment
        v-for="comment in comments"
        :key="comment.id"
        :comment="comment"
        :deleting="deletingId === comment.id"
        :username="user?.username"
        @remove-comment="removeComment(comment.id)"
      />
    </template>
  </view>
</template>

<style scoped>
.comments { display: flex; flex-direction: column; gap: 14px; margin: 20px; }
.heading { color: #1d2939; font-size: 24px; font-weight: 700; }
.state { padding: 18px; color: #667085; background-color: #ffffff; border-radius: 8px; }
.error { color: #b42318; }
.retry { align-self: flex-start; margin-top: 10px; padding: 9px 12px; color: #ffffff; background-color: #475467; border-radius: 6px; }
</style>
