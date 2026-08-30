<template>
  <view
    class="pagination"
    data-testid="pagination"
  >
    <view
      v-for="pageNumber in pagesCount"
      :key="pageNumber"
      class="page-item"
      :class="{ 'page-item--active': isActive(pageNumber) }"
      @tap="onPageChange(pageNumber)"
    >
      <text class="page-link">{{ pageNumber }}</text>
      <text
        v-if="isActive(pageNumber)"
        class="page-current"
      >
        Current page
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, toRefs } from 'vue-lynx'
import { limit } from 'src/services'
import { paginationPageCount } from 'src/utils/ui-logic'

interface Props {
  page: number
  count: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'page-change', index: number): void
}>()

const { count, page } = toRefs(props)
const pagesCount = computed(() => paginationPageCount(count.value, limit))
const isActive = (index: number) => page.value === index
const onPageChange = (index: number) => emit('page-change', index)
</script>

<style scoped>
.pagination {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  padding: 12px 16px;
}

.page-item {
  display: flex;
  min-width: 42px;
  min-height: 42px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border-color: #cfd8cf;
  border-radius: 6px;
  border-style: solid;
  border-width: 1px;
  margin: 4px;
  padding: 5px 8px;
}

.page-item--active {
  background-color: #5cb85c;
  border-color: #5cb85c;
}

.page-link {
  color: #397d45;
  font-size: 15px;
  font-weight: 600;
}

.page-item--active .page-link {
  color: #ffffff;
}

.page-current {
  color: #ffffff;
  font-size: 9px;
  margin-top: 1px;
}
</style>
