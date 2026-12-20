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
  }
})

const emit = defineEmits(['update:modelValue'])

const isActive = computed(() => props.modelValue)

const handleClick = () => {
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <label class="radio-checkbox" @click.prevent="handleClick">
    <div class="radio-checkbox__box" :class="{ 'radio-checkbox__box--active': isActive }">
      <img 
        src="@/assets/icons/icon-checkbox.svg"
        alt="checkbox" 
        class="radio-checkbox__icon"
      />
    </div>
    <span v-if="label" class="radio-checkbox__label">{{ label }}</span>
  </label>
</template>

<style scoped>
.radio-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.radio-checkbox__box {
  width: 24px;
  height: 24px;
  border-radius: 3px;
  background-color: #D9D9D9;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
  flex-shrink: 0;
}

.radio-checkbox__box--active {
  background-color: #1144FF;
}

.radio-checkbox__icon {
  width: 100%;
  height: 100%;
  display: block;
}

.radio-checkbox__label {
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0F0F0F;
}
</style>

