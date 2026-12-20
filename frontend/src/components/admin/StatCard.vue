<script setup lang="ts">
import { computed } from 'vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { TrendingUp, TrendingDown } from 'lucide-vue-next'

type ColorType = 'blue' | 'green' | 'yellow' | 'red'
type FormatType = 'number' | 'currency' | 'percent'

const props = withDefaults(defineProps<{
  value: number | string
  label: string
  color?: ColorType
  trend?: number | null
  format?: FormatType
}>(), {
  color: 'blue',
  trend: null,
  format: 'number'
})

const formattedValue = computed(() => {
  const num = Number(props.value)

  switch (props.format) {
    case 'currency':
      return new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW',
        maximumFractionDigits: 0
      }).format(num)
    case 'percent':
      return `${num.toFixed(1)}%`
    default:
      return new Intl.NumberFormat('ko-KR').format(num)
  }
})

const iconColorClass = computed(() => {
  const colorMap: Record<ColorType, string> = {
    blue: 'bg-primary/20 text-primary',
    green: 'bg-success/20 text-success',
    yellow: 'bg-warning/20 text-warning',
    red: 'bg-destructive/20 text-destructive'
  }
  return colorMap[props.color]
})
</script>

<template>
  <Card>
    <CardHeader class="flex flex-row items-center justify-between pb-2 space-y-0">
      <div
        class="w-10 h-10 rounded-lg flex items-center justify-center"
        :class="iconColorClass"
      >
        <slot name="icon" />
      </div>
      <div
        v-if="trend !== null"
        class="flex items-center gap-1 text-sm"
        :class="trend > 0 ? 'text-success' : 'text-destructive'"
      >
        <TrendingUp v-if="trend > 0" class="h-4 w-4" />
        <TrendingDown v-else class="h-4 w-4" />
        <span>{{ Math.abs(trend) }}%</span>
      </div>
    </CardHeader>
    <CardContent>
      <div class="text-2xl font-bold text-foreground">{{ formattedValue }}</div>
      <p class="text-xs text-muted-foreground mt-1">{{ label }}</p>
    </CardContent>
  </Card>
</template>
