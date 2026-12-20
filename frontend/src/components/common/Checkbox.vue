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
  <label class="checkbox" @click.prevent="handleClick">
    <div class="checkbox__box" :class="{ 'checkbox__box--active': isActive }">
      <img
        v-if="isActive"
        src="@/assets/icons/icon-checkbox.svg"
        alt="checkbox"
        class="checkbox__icon"
      />
    </div>
    <span v-if="label" class="checkbox__label">{{ label }}</span>
  </label>
</template>

<style scoped>
.checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
}

.checkbox__box {
  width: 24px;
  height: 24px;
  border-radius: 3px;
  background-color: #FFFFFF;
  border: 1px solid #F1F1F1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.checkbox__box--active {
  background-color: #1144FF;
  border-color: #1144FF;
}

.checkbox__icon {
  width: 100%;
  height: 100%;
  display: block;
}

.checkbox__label {
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0F0F0F;
}
</style>
