<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { computed } from "vue"
import { CheckIcon } from '@radix-icons/vue'
import { cn } from "@/lib/utils"

interface Props {
  checked?: boolean
  disabled?: boolean
  class?: HTMLAttributes["class"]
}

const props = withDefaults(defineProps<Props>(), {
  checked: false,
  disabled: false
})

const emit = defineEmits<{
  'update:checked': [value: boolean]
}>()

const isChecked = computed({
  get: () => props.checked,
  set: (val) => emit('update:checked', val)
})
</script>

<template>
  <label
    :class="cn(
      'relative inline-flex cursor-pointer',
      disabled && 'cursor-not-allowed opacity-50',
      props.class
    )"
  >
    <input
      type="checkbox"
      v-model="isChecked"
      :disabled="disabled"
      class="peer sr-only"
    />
    <div
      :class="cn(
        'grid place-content-center h-4 w-4 shrink-0 rounded-sm border border-primary shadow',
        'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
        'peer-checked:bg-primary peer-checked:text-primary-foreground'
      )"
    >
      <CheckIcon v-if="isChecked" class="h-4 w-4 text-current" />
    </div>
  </label>
</template>
