<template>
  <section class="collapsible-section">
    <div class="section-header">
      <h2 class="section-title">{{ title }}</h2>
      <button
        v-if="showToggle"
        class="toggle-btn"
        :class="{ rotated: !modelValue }"
        @click="$emit('update:modelValue', !modelValue)"
      >
        <img :src="chevronIcon" alt="토글" />
      </button>
    </div>

    <div v-show="showToggle ? modelValue : true" class="section-content">
      <slot></slot>
    </div>
  </section>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  modelValue: {
    type: Boolean,
    default: true
  },
  showToggle: {
    type: Boolean,
    default: true
  }
})

defineEmits(['update:modelValue'])

const chevronIcon = new URL('@/assets/icons/icon-arrow-up.svg', import.meta.url).href
</script>

<style scoped>
.collapsible-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.section-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #0f0f0f;
  margin: 0;
}

.section-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.toggle-btn {
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: transform 0.3s ease;
  flex-shrink: 0;
}

.toggle-btn.rotated {
  transform: rotate(180deg);
}

.toggle-btn img {
  width: 100%;
  height: 100%;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .collapsible-section {
    padding: 0;
    border: none;
    gap: 20px;
  }

  .section-header {
    padding-bottom: 20px;
  }

  .section-title {
    font-size: 24px;
    letter-spacing: -0.96px;
  }

  .toggle-btn {
    width: 32px;
    height: 32px;
  }
}
</style>
