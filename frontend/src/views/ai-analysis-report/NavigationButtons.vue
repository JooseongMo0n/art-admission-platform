<template>
  <div class="nav-buttons">
    <Button
      padding="7px 18px 7px 15px"
      border-style="solid"
      border-width="1px"
      border-color="#8a8a8a"
      border-radius="6px"
      text-color="#8a8a8a"
      background-color="transparent"
      :font-size="18"
      :font-weight="600"
      icon-position="left"
      icon-type="chevron"
      icon-color="gray"
      :gap="8"
      @click="$emit('prev')"
    >
      이전
    </Button>
    <Button
      padding="7px 15px 7px 18px"
      border-style="solid"
      border-width="1px"
      border-color="#1144ff"
      border-radius="6px"
      text-color="#1144ff"
      background-color="transparent"
      :font-size="18"
      :font-weight="600"
      icon-position="right"
      icon-type="chevron"
      icon-color="primary"
      :gap="8"
      @click="$emit('next')"
    >
      다음
    </Button>
  </div>
</template>

<script setup>
import Button from '@/components/common/Button.vue'

defineEmits(['prev', 'next'])
</script>

<style scoped>
.nav-buttons {
  width: 100%;
  max-width: 1728px;
  margin: 0 auto;
  margin-bottom: 120px;
  margin-top: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

@media (max-width: 768px) {
  .nav-buttons {
    padding: 0 20px;
  }
}
</style>
