<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  label: {
    type: String,
    default: ''
  },
  value: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const isActive = computed(() => props.modelValue)

const handleClick = () => {
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button 
    class="checkbox-button" 
    :class="{ 'checkbox-button--active': isActive }"
    @click.prevent="handleClick"
    type="button"
  >
    <img 
      v-if="isActive" 
      src="@/assets/icons/icon-checkbox-primary.svg" 
      alt="checked" 
      class="checkbox-button__icon"
    />
    <img 
      v-else
      src="@/assets/icons/icon-checkbox-inactive.svg" 
      alt="unchecked" 
      class="checkbox-button__icon"
    />
    <span v-if="label" class="checkbox-button__label">{{ label }}</span>
  </button>
</template>

<style scoped>
.checkbox-button {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  background-color: #FFFFFF;
  cursor: pointer;
  user-select: none;
  transition: all 0.2s ease;
}

.checkbox-button--active {
  border-color: #1144FF;
}

.checkbox-button__icon {
  width: 12px;
  height: 10px;
  flex-shrink: 0;
}

.checkbox-button__label {
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #8A8A8A;
  transition: color 0.2s ease;
}

.checkbox-button--active .checkbox-button__label {
  color: #1144FF;
}
</style>
