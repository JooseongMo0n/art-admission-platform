<script setup lang="ts">
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search } from 'lucide-vue-next'

interface FilterOption {
  value: string
  label: string
}

interface Filter {
  key: string
  label: string
  options: FilterOption[]
}

const props = withDefaults(defineProps<{
  searchValue?: string
  searchPlaceholder?: string
  filters?: Filter[]
  filterValues?: Record<string, string>
}>(), {
  searchValue: '',
  searchPlaceholder: '검색어를 입력하세요',
  filters: () => [],
  filterValues: () => ({})
})

const emit = defineEmits<{
  'update:searchValue': [value: string]
  'update:filterValues': [value: Record<string, string>]
}>()

const updateFilter = (key: string, value: string) => {
  emit('update:filterValues', {
    ...props.filterValues,
    [key]: value === '__all__' ? '' : value
  })
}

const handleSearchInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:searchValue', target.value)
}
</script>

<template>
  <div class="flex items-center gap-4 flex-wrap mb-6">
    <div class="relative flex-1 max-w-sm">
      <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="text"
        :placeholder="searchPlaceholder"
        :model-value="searchValue"
        class="pl-9"
        @input="handleSearchInput"
      />
    </div>

    <Select
      v-for="filter in filters"
      :key="filter.key"
      :model-value="filterValues[filter.key] || '__all__'"
      @update:model-value="(value) => updateFilter(filter.key, value as string)"
    >
      <SelectTrigger class="w-40">
        <SelectValue :placeholder="filter.label" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__all__">전체</SelectItem>
        <SelectItem
          v-for="option in filter.options"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </SelectItem>
      </SelectContent>
    </Select>

    <slot name="actions" />
  </div>
</template>
