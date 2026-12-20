<template>
  <div class="page-wrapper" :style="wrapperStyle">
    <slot></slot>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  gap: {
    type: Number,
    default: 80
  },
  mobileGap: {
    type: Number,
    default: 40
  }
})

const wrapperStyle = computed(() => ({
  '--desktop-gap': `${props.gap}px`,
  '--mobile-gap': `${props.mobileGap}px`
}))
</script>

<style scoped>
.page-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--desktop-gap);
  background-color: #ffffff;
  margin: 0 auto;
  max-width: 1728px;
  min-width: 1728px;
}

@media (min-width: 769px) and (max-width: 1600px) {
  .page-wrapper {
    min-width: 1828px;
  }
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .page-wrapper {
    min-width: 100%;
    max-width: 100%;
    width: 100%;
    gap: var(--mobile-gap);
  }
}
</style>
