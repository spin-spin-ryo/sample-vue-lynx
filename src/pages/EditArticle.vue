<template>
  <scroll-view class="form-page" scroll-orientation="vertical">
    <view class="form-card">
      <text class="form-title">{{ slug ? 'Edit Article' : 'New Article' }}</text>
      <view v-if="statusMessage" class="error-panel"><text>{{ statusMessage }}</text></view>
      <view v-for="(error, field) in errors" :key="field" class="error-row"><text>{{ field }} {{ error?.[0] ?? '' }}</text></view>
      <view class="field">
        <text class="field-label">Title</text><input
          type="text"
          :value="form.title"
          placeholder="Article title"
          @input="setTitle"
        >
      </view>
      <view class="field">
        <text class="field-label">Description</text><input
          type="text"
          :value="form.description"
          placeholder="What's this article about?"
          @input="setDescription"
        >
      </view>
      <view class="field"><text class="field-label">Article body</text><textarea :value="form.body" placeholder="Write your article (in markdown)" @input="setBody" /></view>
      <view class="field">
        <text class="field-label">Tags</text>
        <input
          type="text"
          :value="newTag"
          placeholder="Enter a tag"
          @confirm="addTag"
          @input="setNewTag"
        >
        <view class="add-tag-button" :class="{ 'button-disabled': !newTag.trim() }" @tap="addTag"><text>Add tag</text></view>
      </view>
      <view class="tag-list">
        <view v-for="tag in form.tagList" :key="tag" class="tag-pill">
          <text>{{ tag }}</text><view class="tag-remove" @tap="removeTag(tag)"><text>×</text></view>
        </view>
      </view>
      <view class="primary-button" :class="{ 'button-disabled': !canSubmit }" @tap="onSubmit"><text>{{ saving ? 'Publishing…' : 'Publish Article' }}</text></view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue-lynx'
import { useRoute, useRouter } from 'vue-router'
import { api, isFetchError } from 'src/services'
import type { Article } from 'src/services/api'
import { useUserStore } from 'src/store/user'
import { addUniqueTag, canPublishArticle, lynxInputValue, removeTag as withoutTag } from 'src/utils/ui-logic'

interface FormState { title: string, description: string, body: string, tagList: string[] }
type FieldErrors = Record<string, string[] | undefined>
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const slug = computed(() => typeof route.params.slug === 'string' ? route.params.slug : '')
const form: FormState = reactive({ title: '', description: '', body: '', tagList: [] })
const newTag = ref('')
const errors = ref<FieldErrors>({})
const statusMessage = ref('')
const saving = ref(false)
const canSubmit = computed(() => canPublishArticle(form.title, form.description, form.body, saving.value))
function setTitle(event: Parameters<typeof lynxInputValue>[0]) {
  form.title = lynxInputValue(event)
}
function setDescription(event: Parameters<typeof lynxInputValue>[0]) {
  form.description = lynxInputValue(event)
}
function setBody(event: Parameters<typeof lynxInputValue>[0]) {
  form.body = lynxInputValue(event)
}
function setNewTag(event: Parameters<typeof lynxInputValue>[0]) {
  newTag.value = lynxInputValue(event)
}
function addTag() {
  form.tagList = addUniqueTag(form.tagList, newTag.value)
  newTag.value = ''
}
function removeTag(tag: string) {
  form.tagList = withoutTag(form.tagList, tag)
}

async function fetchArticle(articleSlug: string) {
  try {
    const article = await api.articles.getArticle(articleSlug).then(res => res.data.article)
    form.title = article.title
    form.description = article.description
    form.body = article.body
    form.tagList = [...article.tagList]
  }
  catch { statusMessage.value = 'Unable to load this article.' }
}

onMounted(async () => {
  if (!userStore.isAuthorized) {
    await router.push({ name: 'login' })
    return
  }
  if (slug.value) await fetchArticle(slug.value)
})

async function onSubmit() {
  if (!canSubmit.value) {
    statusMessage.value = 'Title, description, and body are required.'
    return
  }
  errors.value = {}
  statusMessage.value = ''
  saving.value = true
  try {
    let article: Article
    if (slug.value) article = await api.articles.updateArticle(slug.value, { article: form }).then(res => res.data.article)
    else article = await api.articles.createArticle({ article: form }).then(res => res.data.article)
    await router.push({ name: 'article', params: { slug: article.slug } })
  }
  catch (error) {
    if (isFetchError(error)) errors.value = error.error?.errors ?? {}
    else statusMessage.value = 'Unable to publish the article. Please try again.'
  }
  finally { saving.value = false }
}
</script>

<style scoped>
.form-page { display: flex; flex: 1; background-color: #f4f7f5; }
.form-card { display: flex; margin: 18px 14px 54px; padding: 20px; flex-direction: column; border-radius: 14px; background-color: #fff; }
.form-title { margin-bottom: 10px; font-size: 28px; font-weight: 700; color: #26352c; text-align: center; }
.field { display: flex; margin-top: 15px; flex-direction: column; }.field-label { margin-bottom: 7px; font-size: 14px; color: #526158; }
input, textarea { padding: 0 14px; border: 1px solid #cbd6ce; border-radius: 9px; background-color: #fff; font-size: 16px; color: #253129; }
input { height: 48px; } textarea { height: 190px; padding-top: 12px; }
.add-tag-button { display: flex; height: 40px; margin-top: 8px; align-items: center; justify-content: center; border: 1px solid #4f9b64; border-radius: 8px; color: #39794b; }
.tag-list { display: flex; margin-top: 12px; flex-direction: row; flex-wrap: wrap; }.tag-pill { display: flex; margin: 0 8px 8px 0; padding: 6px 8px 6px 11px; flex-direction: row; align-items: center; border-radius: 15px; background-color: #e4eee7; color: #365943; }.tag-remove { display: flex; width: 24px; height: 24px; margin-left: 5px; align-items: center; justify-content: center; color: #8b3838; }
.primary-button { display: flex; height: 50px; margin-top: 16px; align-items: center; justify-content: center; border-radius: 9px; background-color: #4f9b64; color: #fff; font-size: 16px; font-weight: 600; }.button-disabled { opacity: .45; }
.error-panel, .error-row { margin-top: 8px; padding: 10px; border-radius: 7px; background-color: #fff0f0; color: #a73737; }
</style>
