<script setup lang="ts">
import type { MarkdownNode } from 'src/plugins/marked'
import MarkdownInline from './MarkdownInline.vue'

defineProps<{ nodes: MarkdownNode[] }>()
</script>

<template>
  <view class="markdown">
    <template v-for="(node, index) in nodes" :key="`${index}-${node.type}`">
      <text v-if="node.type === 'heading'" class="md-heading" :class="`md-h${node.depth ?? 2}`"><MarkdownInline :nodes="node.children ?? []" /></text>
      <text v-else-if="node.type === 'paragraph'" class="md-paragraph"><MarkdownInline :nodes="node.children ?? []" /></text>
      <view v-else-if="node.type === 'blockquote'" class="md-blockquote"><MarkdownRenderer :nodes="node.children ?? []" /></view>
      <view v-else-if="node.type === 'list'" class="md-list">
        <view v-for="(item, itemIndex) in node.children ?? []" :key="itemIndex" class="md-list-item">
          <text class="md-marker">{{ node.ordered ? `${itemIndex + 1}.` : '•' }}</text>
          <view class="md-list-content"><MarkdownRenderer :nodes="item.children ?? []" /></view>
        </view>
      </view>
      <view v-else-if="node.type === 'code'" class="md-code-block"><text>{{ node.text }}</text></view>
      <image
        v-else-if="node.type === 'image' && node.href"
        class="md-image"
        mode="aspectFit"
        :src="node.href"
      />
      <text v-else-if="node.type === 'image'" class="md-image-alt">[Image: {{ node.text || 'unavailable' }}]</text>
      <view v-else-if="node.type === 'hr'" class="md-hr" />
      <MarkdownInline v-else :nodes="[node]" />
    </template>
  </view>
</template>

<style scoped>
.markdown { display: flex; flex-direction: column; gap: 12px; }
.md-heading { color: #1d2939; font-weight: 700; }
.md-h1 { font-size: 30px; }
.md-h2 { font-size: 25px; }
.md-h3 { font-size: 21px; }
.md-h4, .md-h5, .md-h6 { font-size: 18px; }
.md-paragraph { color: #344054; font-size: 17px; line-height: 26px; }
.md-blockquote { border-left-width: 4px; border-left-color: #5cb85c; padding-left: 14px; }
.md-list { display: flex; flex-direction: column; gap: 6px; }
.md-list-item { display: flex; flex-direction: row; align-items: flex-start; }
.md-marker { width: 28px; color: #475467; }
.md-list-content { flex: 1; }
.md-code-block { padding: 14px; background-color: #f2f4f7; border-radius: 6px; }
.md-code-block text { color: #101828; font-family: monospace; }
.md-image { width: 100%; height: 240px; border-radius: 6px; }
.md-image-alt { color: #667085; font-style: italic; }
.md-hr { height: 1px; background-color: #d0d5dd; }
</style>
