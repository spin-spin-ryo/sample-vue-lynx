import type { ComputedRef } from 'vue'
import { ref, watch } from 'vue-lynx'
import { api } from 'src/services'
import type { Profile } from 'src/services/api'

interface UseProfileProps {
  username: ComputedRef<string>
}

export function useProfile({ username }: UseProfileProps) {
  const profile = ref<Profile | null>(null)
  const profileDownloading = ref(false)
  const profileError = ref('')

  async function fetchProfile(): Promise<void> {
    updateProfile(null)
    profileError.value = ''
    if (!username.value)
      return
    profileDownloading.value = true
    try {
      const profileData = await api.profiles.getProfileByUsername(username.value).then(res => res.data.profile)
      updateProfile(profileData)
    }
    catch {
      profileError.value = 'Profile could not be loaded.'
    }
    finally {
      profileDownloading.value = false
    }
  }

  function updateProfile(profileData: Profile | null): void {
    profile.value = profileData
  }

  watch(username, fetchProfile, { immediate: true })

  return {
    profile,
    profileDownloading,
    profileError,
    fetchProfile,
    updateProfile,
  }
}
