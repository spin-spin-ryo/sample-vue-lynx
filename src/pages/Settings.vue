<template>
  <scroll-view class="form-page" scroll-orientation="vertical">
    <view class="form-card">
      <text class="form-title">Your Settings</text>
      <view v-if="statusError" class="error-panel"><text>{{ statusError }}</text></view>
      <view v-for="(error, field) in errors" :key="field" class="error-row"><text>{{ field }} {{ error?.[0] ?? '' }}</text></view>
      <view class="field">
        <text class="field-label">Profile picture URL</text><input
          type="text"
          :value="form.image ?? ''"
          placeholder="URL of profile picture"
          @input="setImage"
        >
      </view>
      <view class="field">
        <text class="field-label">Username</text><input
          type="text"
          :value="form.username ?? ''"
          placeholder="Your name"
          @input="setUsername"
        >
      </view>
      <view class="field"><text class="field-label">Bio</text><textarea :value="form.bio ?? ''" placeholder="Short bio about you" @input="setBio" /></view>
      <view class="field">
        <text class="field-label">Email</text><input
          type="text"
          :value="form.email ?? ''"
          placeholder="Email"
          @input="setEmail"
        >
      </view>
      <view class="field">
        <text class="field-label">New password</text><input
          type="password"
          :value="form.password ?? ''"
          placeholder="New password"
          @input="setPassword"
        >
      </view>
      <view class="primary-button" :class="{ 'button-disabled': isButtonDisabled }" @tap="onSubmit"><text>{{ saving ? 'Updating…' : 'Update Settings' }}</text></view>
      <view class="separator" />
      <view class="logout-button" @tap="onLogout"><text>Log out</text></view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue-lynx'
import { routerPush } from 'src/router'
import { api, isFetchError } from 'src/services'
import type { UpdateUser } from 'src/services/api'
import { useUserStore } from 'src/store/user'

type FieldErrors = Record<string, string[] | undefined>
interface LynxInputEvent { detail?: { value?: string } }
const form: UpdateUser = reactive({})
const userStore = useUserStore()
const errors = ref<FieldErrors>({})
const statusError = ref('')
const saving = ref(false)
const valueOf = (event: LynxInputEvent) => event.detail?.value ?? ''
function setImage(event: LynxInputEvent) {
  form.image = valueOf(event)
}
function setUsername(event: LynxInputEvent) {
  form.username = valueOf(event)
}
function setBio(event: LynxInputEvent) {
  form.bio = valueOf(event)
}
function setEmail(event: LynxInputEvent) {
  form.email = valueOf(event)
}
function setPassword(event: LynxInputEvent) {
  form.password = valueOf(event)
}

const isButtonDisabled = computed(() => saving.value || (
  form.image === userStore.user?.image && form.username === userStore.user?.username
  && form.bio === userStore.user?.bio && form.email === userStore.user?.email && !form.password
))

async function onSubmit() {
  if (isButtonDisabled.value) return
  errors.value = {}
  statusError.value = ''
  saving.value = true
  try {
    const filteredForm = Object.fromEntries(Object.entries(form).filter(([, value]) => value !== null))
    const userData = await api.user.updateCurrentUser({ user: filteredForm }).then(res => res.data.user)
    userStore.updateUser(userData)
    await routerPush('profile', { username: userData.username })
  }
  catch (error) {
    if (isFetchError(error)) errors.value = error.error?.errors ?? {}
    else statusError.value = 'Unable to update settings. Please try again.'
  }
  finally { saving.value = false }
}

async function onLogout() {
  userStore.updateUser(null)
  await routerPush('global-feed')
}

onMounted(async () => {
  if (!userStore.isAuthorized) {
    await routerPush('login')
    return
  }
  form.image = userStore.user?.image
  form.username = userStore.user?.username
  form.bio = userStore.user?.bio
  form.email = userStore.user?.email
})
</script>

<style scoped>
.form-page { display: flex; flex: 1; background-color: #f4f7f5; }
.form-card { display: flex; margin: 18px 14px 54px; padding: 20px; flex-direction: column; border-radius: 14px; background-color: #fff; }
.form-title { margin-bottom: 10px; font-size: 28px; font-weight: 700; color: #26352c; text-align: center; }
.field { display: flex; margin-top: 15px; flex-direction: column; }
.field-label { margin-bottom: 7px; font-size: 14px; color: #526158; }
input, textarea { padding: 0 14px; border: 1px solid #cbd6ce; border-radius: 9px; background-color: #fff; font-size: 16px; color: #253129; }
input { height: 48px; } textarea { height: 132px; padding-top: 12px; }
.primary-button, .logout-button { display: flex; height: 50px; margin-top: 22px; align-items: center; justify-content: center; border-radius: 9px; font-size: 16px; font-weight: 600; }
.primary-button { background-color: #4f9b64; color: #fff; } .logout-button { border: 1px solid #ba4e4e; color: #ba4e4e; }
.button-disabled { opacity: .45; } .separator { height: 1px; margin-top: 24px; background-color: #e1e7e3; }
.error-panel, .error-row { margin-top: 8px; padding: 10px; border-radius: 7px; background-color: #fff0f0; color: #a73737; }
</style>
