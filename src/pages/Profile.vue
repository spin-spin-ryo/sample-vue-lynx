<template>
  <view class="profile-page">
    <view class="profile-header">
      <view v-if="profileDownloading" class="profile-state"><text class="state-text">Profile is downloading...</text></view>
      <view v-else-if="profileError" class="profile-state">
        <text class="state-text state-text--error">{{ profileError }}</text>
        <view class="retry-button" @tap="fetchProfile"><text class="retry-label">Try again</text></view>
      </view>
      <view v-else-if="profile" class="profile-card">
        <AppAvatar :size="76" :src="profile.image" :username="profile.username" />
        <view class="profile-copy">
          <text class="profile-name">{{ profile.username }}</text>
          <text v-if="profile.bio" class="profile-bio">{{ profile.bio }}</text>
          <text v-else class="profile-bio profile-bio--empty">No bio provided.</text>
        </view>
        <AppLink v-if="showEdit" name="settings"><view class="profile-action"><text class="profile-action-label">Edit profile settings</text></view></AppLink>
        <view
          v-if="showFollow"
          class="profile-action"
          :class="{ 'profile-action--disabled': followProcessGoing }"
          @tap="handleFollow"
        >
          <text class="profile-action-label">{{ followProcessGoing ? 'Updating...' : `${profile.following ? 'Unfollow' : 'Follow'} ${profile.username}` }}</text>
        </view>
        <text v-if="followError" class="state-text state-text--error">{{ followError }}</text>
      </view>
    </view>
    <view class="profile-feed"><ArticlesList use-user-favorited use-user-feed /></view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue-lynx'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import AppAvatar from 'src/components/AppAvatar.vue'
import AppLink from 'src/components/AppLink.vue'
import ArticlesList from 'src/components/ArticlesList.vue'
import { useFollow } from 'src/composable/use-follow-profile'
import { useProfile } from 'src/composable/use-profile'
import type { Profile } from 'src/services/api'
import { useUserStore } from 'src/store/user'

const route = useRoute()
const username = computed<string>(() => route.params.username as string)
const followError = ref('')
const { profile, profileDownloading, profileError, fetchProfile, updateProfile } = useProfile({ username })
const { followProcessGoing, toggleFollow } = useFollow({ following: computed(() => profile.value?.following ?? false), username, onUpdate: (value: Profile) => updateProfile(value) })
const { user, isAuthorized } = storeToRefs(useUserStore())
const showEdit = computed(() => isAuthorized.value && user.value?.username === username.value)
const showFollow = computed(() => isAuthorized.value && user.value?.username !== username.value)

async function handleFollow(): Promise<void> {
  if (followProcessGoing.value) return
  followError.value = ''
  try {
    await toggleFollow()
  }
  catch {
    followError.value = 'Profile follow status could not be updated.'
  }
}
</script>

<style scoped>
.profile-page { display: flex; flex: 1; min-height: 0; flex-direction: column; background-color: #f4f7f4; }
.profile-header { display: flex; flex-shrink: 0; justify-content: center; padding: 20px 16px 16px; background-color: #e9f0e9; }
.profile-card { display: flex; width: 100%; max-width: 720px; flex-direction: column; align-items: center; }
.profile-copy { display: flex; flex-direction: column; align-items: center; margin-top: 10px; }
.profile-name { color: #263226; font-size: 22px; font-weight: 700; }
.profile-bio { max-width: 560px; color: #687268; font-size: 14px; line-height: 20px; margin-top: 5px; text-align: center; }
.profile-bio--empty { color: #939d93; }
.profile-action { display: flex; min-height: 40px; align-items: center; justify-content: center; border-color: #738073; border-radius: 6px; border-style: solid; border-width: 1px; margin-top: 12px; padding: 8px 14px; }
.profile-action--disabled { opacity: 0.55; }
.profile-action-label { color: #4c5b4c; font-size: 13px; font-weight: 600; text-align: center; }
.profile-state { display: flex; min-height: 100px; flex-direction: column; align-items: center; justify-content: center; }
.state-text { color: #687268; font-size: 14px; text-align: center; }
.state-text--error { color: #b54545; margin-top: 8px; }
.retry-button { background-color: #5cb85c; border-radius: 6px; margin-top: 12px; padding: 9px 16px; }
.retry-label { color: #ffffff; font-size: 13px; font-weight: 600; }
.profile-feed { display: flex; flex: 1; min-height: 0; width: 100%; max-width: 760px; align-self: center; flex-direction: column; padding: 0 12px; }
</style>
