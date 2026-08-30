import { ref } from 'vue-lynx'
import { api } from 'src/services'

export function useTags() {
  const tags = ref<string[]>([])
  const tagsDownloading = ref(false)
  const tagsError = ref('')

  async function fetchTags(): Promise<void> {
    tags.value = []
    tagsError.value = ''
    tagsDownloading.value = true
    try {
      tags.value = await api.tags.getTags().then(({ data }) => data.tags)
    }
    catch (error) {
      tagsError.value = error instanceof Error
        ? error.message
        : 'Popular tags could not be downloaded.'
    }
    finally {
      tagsDownloading.value = false
    }
  }

  return {
    fetchTags,
    tags,
    tagsDownloading,
    tagsError,
  }
}
