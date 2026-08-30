<template>
  <RouterLink
    v-slot="{ navigate, isActive }"
    :to="{ name: props.name, params: props.params }"
    custom
  >
    <view
      class="interactive-link"
      :class="[
        { 'interactive-link--active': isActive },
        isActive ? props.activeClass : '',
      ]"
      @tap="navigate"
    >
      <slot />
    </view>
  </RouterLink>
</template>

<script setup lang="ts">
import type { RouteParams } from 'vue-router'
import type { AppRouteNames } from 'src/router'

export interface AppLinkProps {
  name: AppRouteNames
  params?: Partial<RouteParams>
  activeClass?: string
}

const props = withDefaults(defineProps<AppLinkProps>(), {
  params: () => ({}),
  activeClass: 'active',
})
</script>
