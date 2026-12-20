<script setup lang="ts">
import { computed, useSlots } from 'vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

interface Column {
  key: string
  label: string
  width?: string
}

interface RowData {
  id: string | number
  [key: string]: unknown
}

const props = withDefaults(defineProps<{
  title?: string
  columns: Column[]
  data?: RowData[]
  selectable?: boolean
  selectedItems?: (string | number)[]
  emptyText?: string
  currentPage?: number
  pageSize?: number
  total?: number
}>(), {
  title: '',
  data: () => [],
  selectable: false,
  selectedItems: () => [],
  emptyText: '데이터가 없습니다.',
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const emit = defineEmits<{
  'update:selectedItems': [value: (string | number)[]]
  'page-change': [page: number]
}>()

const slots = useSlots()

const totalColumns = computed(() => {
  let count = props.columns.length
  if (props.selectable) count++
  if (slots.rowActions) count++
  return count
})

const totalPages = computed(() => Math.ceil(props.total / props.pageSize))

const visiblePages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, props.currentPage - 2)
  const end = Math.min(totalPages.value, start + 4)

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

const allSelected = computed(() => {
  return props.data.length > 0 && props.data.every(row => props.selectedItems.includes(row.id))
})

const toggleAll = () => {
  if (allSelected.value) {
    emit('update:selectedItems', [])
  } else {
    emit('update:selectedItems', props.data.map(row => row.id))
  }
}

const toggleItem = (id: string | number) => {
  const newSelected = [...props.selectedItems]
  const index = newSelected.indexOf(id)
  if (index > -1) {
    newSelected.splice(index, 1)
  } else {
    newSelected.push(id)
  }
  emit('update:selectedItems', newSelected)
}

const isSelected = (id: string | number) => props.selectedItems.includes(id)
</script>

<template>
  <Card>
    <CardHeader v-if="title || $slots.actions" class="flex flex-row items-center justify-between space-y-0 pb-4">
      <CardTitle v-if="title" class="text-lg font-semibold">{{ title }}</CardTitle>
      <div class="flex items-center gap-2">
        <slot name="actions" />
      </div>
    </CardHeader>

    <CardContent class="p-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead v-if="selectable" class="w-12">
              <Checkbox
                :checked="allSelected"
                @update:checked="toggleAll"
              />
            </TableHead>
            <TableHead
              v-for="column in columns"
              :key="column.key"
              :style="{ width: column.width }"
            >
              {{ column.label }}
            </TableHead>
            <TableHead v-if="$slots.rowActions" class="w-28">액션</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(row, index) in data" :key="row.id || index">
            <TableCell v-if="selectable">
              <Checkbox
                :checked="isSelected(row.id)"
                @update:checked="() => toggleItem(row.id)"
              />
            </TableCell>
            <TableCell v-for="column in columns" :key="column.key">
              <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]">
                {{ row[column.key] }}
              </slot>
            </TableCell>
            <TableCell v-if="$slots.rowActions">
              <slot name="rowActions" :row="row" />
            </TableCell>
          </TableRow>
          <TableRow v-if="data.length === 0">
            <TableCell :colspan="totalColumns" class="h-24 text-center">
              <span class="text-muted-foreground">{{ emptyText }}</span>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <div v-if="totalPages > 1" class="flex items-center justify-between px-6 py-4 border-t">
        <div class="text-sm text-muted-foreground">
          {{ (currentPage - 1) * pageSize + 1 }} - {{ Math.min(currentPage * pageSize, total) }} / {{ total }}개
        </div>
        <div class="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            :disabled="currentPage === 1"
            @click="$emit('page-change', currentPage - 1)"
          >
            <ChevronLeft class="h-4 w-4" />
            이전
          </Button>
          <Button
            v-for="page in visiblePages"
            :key="page"
            :variant="page === currentPage ? 'default' : 'outline'"
            size="sm"
            @click="$emit('page-change', page)"
          >
            {{ page }}
          </Button>
          <Button
            variant="outline"
            size="sm"
            :disabled="currentPage === totalPages"
            @click="$emit('page-change', currentPage + 1)"
          >
            다음
            <ChevronRight class="h-4 w-4" />
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
