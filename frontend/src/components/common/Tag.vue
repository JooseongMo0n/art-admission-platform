<template>
  <span class="tag" :style="tagStyle">
    <slot></slot>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  backgroundColor: {
    type: String,
    default: '#FFFFFF'
  },
  textColor: {
    type: String,
    default: '#1144FF'
  },
  borderColor: {
    type: String,
    default: '#1144FF'
  },
  fontSize: {
    type: [String, Number],
    default: 16
  },
  padding: {
    type: String,
    default: '7px 18px'
  },
  borderRadius: {
    type: String,
    default: '6px'
  }
})

const tagStyle = computed(() => ({
  backgroundColor: props.backgroundColor,
  color: props.textColor,
  borderColor: props.borderColor,
  fontSize: typeof props.fontSize === 'number' ? `${props.fontSize}px` : props.fontSize,
  padding: props.padding,
  borderRadius: props.borderRadius
}))
</script>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
  white-space: nowrap;
}
</style>
