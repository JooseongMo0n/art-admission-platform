<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Coins, Users, Bot, GraduationCap } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const selectedRange = ref('month')
const startDate = ref('')
const endDate = ref('')
const loading = ref(false)

const dateRanges = [
  { key: 'today', label: '오늘' },
  { key: 'week', label: '이번 주' },
  { key: 'month', label: '이번 달' },
  { key: 'quarter', label: '분기' },
  { key: 'year', label: '올해' }
]

// 통계 데이터
const summary = ref({
  totalRevenue: 0,
  revenueTrend: 0,
  newUsers: 0,
  newUsersTrend: 0,
  aiReportCount: 0,
  aiReportTrend: 0,
  classBookingCount: 0,
  classBookingTrend: 0,
  totalUsers: 0
})

const monthlyRevenue = ref<any[]>([])
const topInstructors = ref<any[]>([])
const serviceUsage = ref({
  total: 0,
  ai: { count: 0, percentage: 0 },
  class: { count: 0, percentage: 0 }
})

// 월별 차트 높이 계산
const chartHeights = computed(() => {
  const maxRevenue = Math.max(...monthlyRevenue.value.map(m => m.revenue), 1)
  return monthlyRevenue.value.map(m => Math.round((m.revenue / maxRevenue) * 100))
})

// 통계 데이터 가져오기
const fetchStatistics = async () => {
  loading.value = true
  try {
    const params: Record<string, string> = { range: selectedRange.value }
    if (selectedRange.value === 'custom') {
      if (startDate.value) params.startDate = startDate.value
      if (endDate.value) params.endDate = endDate.value
    }

    const response = await adminApi.get('/admin/statistics', { params })
    const data = response.data.data

    summary.value = data.summary
    monthlyRevenue.value = data.monthlyRevenue || []
    topInstructors.value = data.topInstructors || []
    serviceUsage.value = data.serviceUsage || { total: 0, ai: { count: 0, percentage: 0 }, class: { count: 0, percentage: 0 } }
  } catch (error) {
    console.error('통계 데이터 로딩 실패:', error)
  } finally {
    loading.value = false
  }
}

// 범위 변경 시 데이터 새로고침
watch(selectedRange, () => {
  if (selectedRange.value !== 'custom') {
    fetchStatistics()
  }
})

// 커스텀 날짜 조회
const handleCustomSearch = () => {
  selectedRange.value = 'custom'
  fetchStatistics()
}

onMounted(() => {
  fetchStatistics()
})

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    maximumFractionDigits: 0
  }).format(value)
}

const getMonthLabel = (month: number) => {
  return `${month}월`
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-3xl font-bold text-foreground">통계 대시보드</h1>
      <p class="text-muted-foreground mt-1">플랫폼 전체 통계 및 성과 지표를 확인합니다.</p>
    </div>

    <!-- Date Range Filter -->
    <Card>
      <CardContent class="py-4">
        <div class="flex justify-between items-center flex-wrap gap-4">
          <div class="flex gap-2">
            <Button
              v-for="range in dateRanges"
              :key="range.key"
              :variant="selectedRange === range.key ? 'default' : 'outline'"
              size="sm"
              @click="selectedRange = range.key"
            >
              {{ range.label }}
            </Button>
          </div>
          <div class="flex items-center gap-2">
            <Input type="date" v-model="startDate" class="w-36" />
            <span class="text-muted-foreground">~</span>
            <Input type="date" v-model="endDate" class="w-36" />
            <Button size="sm" @click="handleCustomSearch">조회</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Key Metrics -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="summary.totalRevenue" label="총 매출" color="blue" format="currency" :trend="summary.revenueTrend">
        <template #icon><Coins :size="24" /></template>
      </StatCard>
      <StatCard :value="summary.newUsers" label="신규 가입" color="green" :trend="summary.newUsersTrend">
        <template #icon><Users :size="24" /></template>
      </StatCard>
      <StatCard :value="summary.aiReportCount" label="AI 분석 건수" color="yellow" :trend="summary.aiReportTrend">
        <template #icon><Bot :size="24" /></template>
      </StatCard>
      <StatCard :value="summary.classBookingCount" label="강사 수업 건수" color="red" :trend="summary.classBookingTrend">
        <template #icon><GraduationCap :size="24" /></template>
      </StatCard>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-4 gap-5">
      <!-- Revenue Chart -->
      <Card class="col-span-2">
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <CardTitle class="text-base">매출 추이</CardTitle>
          <div class="flex gap-4 text-xs text-muted-foreground">
            <span class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-primary"></span>
              AI 분석
            </span>
            <span class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-success"></span>
              수업/컨설팅
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div class="h-48 flex flex-col">
            <div class="flex-1 flex items-end gap-2 pb-2">
              <div v-for="(height, i) in chartHeights" :key="i"
                class="flex-1 bg-gradient-to-t from-primary to-primary/30 rounded-t transition-all duration-300"
                :style="{ height: (height || 5) + '%' }">
              </div>
            </div>
            <div class="flex justify-between text-xs text-muted-foreground pt-2 border-t">
              <span v-for="m in monthlyRevenue" :key="m.month">
                {{ getMonthLabel(m.month) }}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- User Growth Chart -->
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-base">회원 증가 추이</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="h-28">
            <svg viewBox="0 0 200 100" class="w-full h-full">
              <path d="M0,100 L0,80 L20,70 L40,75 L60,60 L80,55 L100,45 L120,40 L140,35 L160,25 L180,20 L200,15 L200,100 Z" fill="hsl(var(--primary) / 0.2)" />
              <path d="M0,80 L20,70 L40,75 L60,60 L80,55 L100,45 L120,40 L140,35 L160,25 L180,20 L200,15" fill="none" stroke="hsl(var(--primary))" stroke-width="2" />
            </svg>
          </div>
          <div class="flex justify-between mt-4 pt-4 border-t">
            <div class="flex flex-col gap-1">
              <span class="text-xs text-muted-foreground">총 회원수</span>
              <span class="text-lg font-semibold">{{ summary.totalUsers.toLocaleString() }}</span>
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-xs text-muted-foreground">신규 가입</span>
              <span class="text-lg font-semibold text-success">+{{ summary.newUsers.toLocaleString() }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Service Usage Pie -->
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-base">서비스별 이용 비율</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="relative w-28 h-28 mx-auto my-4">
            <div class="w-full h-full rounded-full"
              :style="`background: conic-gradient(hsl(var(--primary)) 0deg ${serviceUsage.ai.percentage * 3.6}deg, hsl(var(--success)) ${serviceUsage.ai.percentage * 3.6}deg 360deg);`">
            </div>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <div class="w-16 h-16 bg-card rounded-full flex flex-col items-center justify-center">
                <span class="text-lg font-semibold">{{ serviceUsage.total.toLocaleString() }}</span>
                <span class="text-xs text-muted-foreground">건</span>
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-2 mt-4">
            <div class="flex items-center gap-2 text-xs">
              <span class="w-3 h-3 rounded bg-primary"></span>
              <span class="text-muted-foreground">AI 분석 ({{ serviceUsage.ai.percentage }}%)</span>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <span class="w-3 h-3 rounded bg-success"></span>
              <span class="text-muted-foreground">수업/컨설팅 ({{ serviceUsage.class.percentage }}%)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Detailed Stats Tables -->
    <div class="grid grid-cols-3 gap-5">
      <!-- Top Instructors -->
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-base">인기 강사 TOP 5</CardTitle>
        </CardHeader>
        <CardContent class="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-12">순위</TableHead>
                <TableHead>강사명</TableHead>
                <TableHead class="w-16">수업</TableHead>
                <TableHead class="w-24">매출</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="instructor in topInstructors" :key="instructor.id">
                <TableCell>
                  <span class="inline-flex items-center justify-center w-6 h-6 bg-muted rounded text-xs font-semibold">
                    {{ instructor.rank }}
                  </span>
                </TableCell>
                <TableCell class="font-medium">{{ instructor.name }}</TableCell>
                <TableCell>{{ instructor.classCount }}</TableCell>
                <TableCell class="text-sm">{{ formatCurrency(instructor.revenue) }}</TableCell>
              </TableRow>
              <TableRow v-if="topInstructors.length === 0">
                <TableCell colspan="4" class="text-center text-muted-foreground py-8">
                  데이터가 없습니다
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <!-- Popular Categories -->
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-base">인기 카테고리</CardTitle>
        </CardHeader>
        <CardContent class="pt-0">
          <div class="flex flex-col gap-4">
            <div v-for="category in popularCategories" :key="category.name" class="flex flex-col gap-1.5">
              <div class="flex justify-between text-sm">
                <span class="text-foreground">{{ category.name }}</span>
                <span class="text-muted-foreground">{{ category.count }}건</span>
              </div>
              <div class="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  class="h-full bg-primary rounded-full transition-all duration-300"
                  :style="{ width: category.percentage + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Conversion Metrics -->
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-base">전환 지표</CardTitle>
        </CardHeader>
        <CardContent class="pt-0">
          <div class="flex flex-col">
            <div
              v-for="(metric, index) in conversionMetrics"
              :key="metric.label"
              class="flex justify-between items-center py-4"
              :class="{ 'border-b': index < conversionMetrics.length - 1 }"
            >
              <span class="text-sm text-muted-foreground">{{ metric.label }}</span>
              <div class="flex items-center gap-2">
                <span class="text-base font-semibold">{{ metric.rate }}</span>
                <span :class="metric.positive ? 'text-success' : 'text-destructive'" class="text-xs">
                  {{ metric.trend }}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
