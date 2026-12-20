<script setup lang="ts">
import { ref, computed } from 'vue'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Search, X } from 'lucide-vue-next'

interface SelectItem {
  id: number
  name: string
  [key: string]: any
}

const props = withDefaults(defineProps<{
  modelValue: number[]
  items: SelectItem[]
  label?: string
  placeholder?: string
  emptyText?: string
  maxHeight?: string
  displayKey?: string
}>(), {
  label: '',
  placeholder: '검색...',
  emptyText: '항목이 없습니다',
  maxHeight: '10rem',
  displayKey: 'name'
})

const emit = defineEmits<{
  'update:modelValue': [value: number[]]
}>()

const searchQuery = ref('')

const filteredItems = computed(() => {
  if (!searchQuery.value) return props.items
  const query = searchQuery.value.toLowerCase()
  return props.items.filter(item => {
    const displayValue = getDisplayName(item)
    return displayValue.toLowerCase().includes(query)
  })
})

const selectedItems = computed(() => {
  return props.modelValue
    .map(id => props.items.find(item => item.id === id))
    .filter(Boolean) as SelectItem[]
})

const getDisplayName = (item: SelectItem): string => {
  if (props.displayKey === 'name') {
    return item.name || ''
  }
  return item[props.displayKey] || item.name || ''
}

const toggleItem = (itemId: number) => {
  const index = props.modelValue.indexOf(itemId)
  if (index > -1) {
    const newValue = [...props.modelValue]
    newValue.splice(index, 1)
    emit('update:modelValue', newValue)
  } else {
    emit('update:modelValue', [...props.modelValue, itemId])
  }
}

const removeItem = (itemId: number) => {
  const newValue = props.modelValue.filter(id => id !== itemId)
  emit('update:modelValue', newValue)
}

const clearSearch = () => {
  searchQuery.value = ''
}

defineExpose({ clearSearch })
</script>

<template>
  <div class="space-y-2">
    <Label v-if="label">{{ label }}</Label>

    <!-- 선택된 항목 Badge 표시 -->
    <div v-if="selectedItems.length > 0" class="flex flex-wrap gap-1 mb-2">
      <Badge
        v-for="item in selectedItems"
        :key="item.id"
        variant="default"
        class="text-xs"
      >
        {{ getDisplayName(item) }}
        <button
          type="button"
          @click="removeItem(item.id)"
          class="ml-1 hover:text-destructive"
        >
          <X :size="12" />
        </button>
      </Badge>
    </div>

    <!-- 검색 입력 -->
    <div class="relative">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" :size="16" />
      <Input
        v-model="searchQuery"
        :placeholder="placeholder"
        class="pl-9 h-9"
      />
    </div>

    <!-- 항목 목록 -->
    <div
      class="overflow-y-auto border rounded-md p-2 space-y-1"
      :style="{ maxHeight: maxHeight }"
    >
      <label
        v-for="item in filteredItems"
        :key="item.id"
        class="flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer hover:bg-muted transition-colors"
        :class="{ 'bg-primary/10': modelValue.includes(item.id) }"
      >
        <input
          type="checkbox"
          :checked="modelValue.includes(item.id)"
          @change="toggleItem(item.id)"
          class="rounded border-gray-300"
        />
        <span class="text-sm">{{ getDisplayName(item) }}</span>
      </label>
      <span v-if="filteredItems.length === 0" class="text-muted-foreground text-sm p-2 block">
        {{ searchQuery ? '검색 결과가 없습니다' : emptyText }}
      </span>
    </div>
  </div>
</template>
