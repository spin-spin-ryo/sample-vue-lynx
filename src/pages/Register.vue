<template>
  <scroll-view class="form-page" scroll-orientation="vertical">
    <view class="form-card">
      <text class="form-title">Sign up</text>
      <AppLink class="form-link" name="login"><text>Have an account?</text></AppLink>
      <view v-if="validationError" class="error-panel"><text>{{ validationError }}</text></view>
      <view v-for="(error, field) in errors" :key="field" class="error-row"><text>{{ field }} {{ error?.[0] ?? '' }}</text></view>
      <view class="field">
        <text class="field-label">Username</text><input
          type="text"
          :value="form.username"
          placeholder="Your name"
          @input="setUsername"
        >
      </view>
      <view class="field">
        <text class="field-label">Email</text><input
          type="text"
          :value="form.email"
          placeholder="Email"
          @input="setEmail"
        >
      </view>
      <view class="field">
        <text class="field-label">Password</text><input
          type="password"
          :value="form.password"
          placeholder="Password (8 characters minimum)"
          @input="setPassword"
        >
      </view>
      <view class="primary-button" :class="{ 'button-disabled': !canSubmit }" @tap="register"><text>{{ submitting ? 'Creating account…' : 'Sign up' }}</text></view>
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue-lynx'
import AppLink from 'src/components/AppLink.vue'
import { routerPush } from 'src/router'
import { api, isFetchError } from 'src/services'
import type { NewUser } from 'src/services/api'
import { useUserStore } from 'src/store/user'
import { canRegister, lynxInputValue } from 'src/utils/ui-logic'

type FieldErrors = Record<string, string[] | undefined>
const form: NewUser = reactive({ username: '', email: '', password: '' })
const errors = ref<FieldErrors>({})
const validationError = ref('')
const submitting = ref(false)
const canSubmit = computed(() => canRegister(form.username, form.email, form.password, submitting.value))
const { updateUser } = useUserStore()
function setUsername(event: Parameters<typeof lynxInputValue>[0]) {
  form.username = lynxInputValue(event)
}
function setEmail(event: Parameters<typeof lynxInputValue>[0]) {
  form.email = lynxInputValue(event)
}
function setPassword(event: Parameters<typeof lynxInputValue>[0]) {
  form.password = lynxInputValue(event)
}

async function register() {
  if (!canSubmit.value) {
    validationError.value = 'Enter a username, email, and a password of at least 8 characters.'
    return
  }
  errors.value = {}
  validationError.value = ''
  submitting.value = true
  try {
    const result = await api.users.createUser({ user: form })
    updateUser(result.data.user)
    await routerPush('global-feed')
  }
  catch (error) {
    if (isFetchError(error)) errors.value = error.error?.errors ?? {}
    else validationError.value = 'Unable to create your account. Please try again.'
  }
  finally { submitting.value = false }
}
</script>

<style scoped>
.form-page { display: flex; flex: 1; background-color: #f4f7f5; }
.form-card { display: flex; margin: 24px 16px 48px; padding: 22px; flex-direction: column; border-radius: 14px; background-color: #fff; }
.form-title { font-size: 30px; font-weight: 700; color: #26352c; text-align: center; }
.form-link { margin: 10px 0 20px; color: #4f9b64; text-align: center; }
.field { display: flex; margin-top: 16px; flex-direction: column; }
.field-label { margin-bottom: 7px; font-size: 14px; color: #526158; }
input { height: 50px; padding: 0 14px; border: 1px solid #cbd6ce; border-radius: 9px; background-color: #fff; font-size: 17px; color: #253129; }
.primary-button { display: flex; height: 50px; margin-top: 22px; align-items: center; justify-content: center; border-radius: 9px; background-color: #4f9b64; color: #fff; font-size: 17px; font-weight: 600; }
.button-disabled { opacity: .45; }
.error-panel, .error-row { margin-top: 8px; padding: 10px; border-radius: 7px; background-color: #fff0f0; color: #a73737; }
</style>
