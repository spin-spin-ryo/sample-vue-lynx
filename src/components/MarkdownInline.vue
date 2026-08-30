<script setup lang="ts">
import type { MarkdownNode } from 'src/plugins/marked'

defineProps<{ nodes: MarkdownNode[] }>()
</script>

<template>
  <text>
    <template v-for="(node, index) in nodes" :key="`${index}-${node.type}`">
      <text v-if="node.type === 'strong'" class="md-strong"><MarkdownInline :nodes="node.children ?? []" /></text>
      <text v-else-if="node.type === 'em'" class="md-em"><MarkdownInline :nodes="node.children ?? []" /></text>
      <text v-else-if="node.type === 'link'" class="md-link"><MarkdownInline :nodes="node.children ?? []" /><text v-if="node.href"> ({{ node.href }})</text></text>
      <text v-else-if="node.type === 'code'" class="md-code">{{ node.text }}</text>
      <text v-else>{{ node.text }}</text>
    </template>
  </text>
</template>

<style scoped>
.md-strong { font-weight: 700; }
.md-em { font-style: italic; }
.md-link { color: #3b8d75; text-decoration: underline; }
.md-code { color: #b42318; background-color: #f2f4f7; }
</style>
