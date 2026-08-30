<script setup lang="ts">
import { computed, ref, watch } from 'vue-lynx'
import { avatarInitials, safeImageSource } from 'src/utils/ui-logic'

const props = withDefaults(defineProps<{ src?: string | null, username?: string, size?: number }>(), {
  src: '',
  username: '',
  size: 38,
})
const failed = ref(false)
const safeSource = computed(() => safeImageSource(props.src))
const showImage = computed(() => safeSource.value !== '' && !failed.value)
const initials = computed(() => avatarInitials(props.username))
const avatarStyle = computed(() => ({ width: `${props.size}px`, height: `${props.size}px`, borderRadius: `${props.size / 2}px` }))
watch(safeSource, () => {
  failed.value = false
})
</script>

<template>
  <image
    v-if="showImage"
    class="app-avatar"
    :style="avatarStyle"
    mode="aspectFill"
    :src="safeSource"
    @error="failed = true"
  />
  <view v-else class="app-avatar app-avatar--fallback" :style="avatarStyle"><text class="app-avatar-initials">{{ initials }}</text></view>
</template>

<style scoped>
.app-avatar { flex-shrink: 0; background-color: #e7eee7; }
.app-avatar--fallback { display: flex; align-items: center; justify-content: center; }
.app-avatar-initials { color: #397d45; font-size: 13px; font-weight: 700; }
</style>
