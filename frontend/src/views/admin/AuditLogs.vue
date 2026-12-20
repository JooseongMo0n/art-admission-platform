<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import AdminFilter from '@/components/admin/AdminFilter.vue'
import AdminTable from '@/components/admin/AdminTable.vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  ClipboardList, BarChart3, User, AlertTriangle,
  Plus, Pencil, Trash2, CheckCircle, XCircle, KeyRound, Download
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const searchValue = ref('')
const filterValues = ref<Record<string, string>>({})
const currentPage = ref(1)
const pageSize = 10
const total = ref(0)
const loading = ref(false)

// 통계
const stats = ref({
  todayCount: 0,
  monthCount: 0,
  activeAdminCount: 0,
  warningCount: 0
})

const filters = [
  {
    key: 'actionType',
    label: '작업 유형',
    options: [
      { value: 'create', label: '생성' },
      { value: 'update', label: '수정' },
      { value: 'delete', label: '삭제' },
      { value: 'approve', label: '승인' },
      { value: 'reject', label: '반려' },
      { value: 'login', label: '로그인' }
    ]
  },
  {
    key: 'level',
    label: '중요도',
    options: [
      { value: 'info', label: '일반' },
      { value: 'warning', label: '주의' },
      { value: 'critical', label: '중요' }
    ]
  },
  {
    key: 'admin',
    label: '관리자',
    options: [
      { value: 'admin1', label: '김관리' },
      { value: 'admin2', label: '이운영' },
      { value: 'admin3', label: '박담당' }
    ]
  }
]

const columns = [
  { key: 'action', label: '작업 내용', width: '300px' },
  { key: 'admin', label: '관리자', width: '120px' },
  { key: 'level', label: '중요도', width: '80px' },
  { key: 'ip', label: 'IP 주소', width: '130px' },
  { key: 'createdAt', label: '일시', width: '150px' }
]

const logs = ref<any[]>([])
const recentActivities = ref<any[]>([])

// 감사 로그 목록 가져오기
const fetchAuditLogs = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      limit: pageSize
    }
    if (searchValue.value) params.search = searchValue.value
    if (filterValues.value.actionType) params.actionType = filterValues.value.actionType
    if (filterValues.value.level) params.level = filterValues.value.level
    if (filterValues.value.admin) params.adminId = filterValues.value.admin

    const response = await adminApi.get('/admin/audit-logs', { params })
    const data = response.data.data

    logs.value = (data.logs || []).map((log: any) => ({
      id: log.id,
      action: log.action,
      target: log.target || log.description || '-',
      actionType: log.actionType,
      adminName: log.adminName,
      level: log.level,
      ipAddress: log.ipAddress || '-',
      createdAt: formatDateTime(log.createdAt)
    }))

    total.value = data.pagination?.total || 0

    // 통계 업데이트
    stats.value = data.stats || {
      todayCount: 0,
      monthCount: 0,
      activeAdminCount: 0,
      warningCount: 0
    }

    // 최근 활동 업데이트
    recentActivities.value = data.recentActivities || []
  } catch (error) {
    console.error('감사 로그 로딩 실패:', error)
    logs.value = []
  } finally {
    loading.value = false
  }
}

// 날짜 포맷
const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
}

const getLevelVariant = (level: string) => {
  const variants: Record<string, 'neutral' | 'warning' | 'destructive'> = {
    info: 'neutral',
    warning: 'warning',
    critical: 'destructive'
  }
  return variants[level] || 'neutral'
}

const getLevelLabel = (level: string) => {
  const labels: Record<string, string> = {
    info: '일반',
    warning: '주의',
    critical: '중요'
  }
  return labels[level] || level
}

const getActionIconClass = (actionType: string) => {
  const classes: Record<string, string> = {
    create: 'bg-success/15 text-success',
    update: 'bg-primary/15 text-primary',
    delete: 'bg-destructive/15 text-destructive',
    approve: 'bg-success/15 text-success',
    reject: 'bg-destructive/15 text-destructive',
    login: 'bg-muted text-muted-foreground'
  }
  return classes[actionType] || 'bg-muted text-muted-foreground'
}

const getDotClass = (level: string) => {
  const classes: Record<string, string> = {
    info: 'bg-primary',
    warning: 'bg-warning',
    critical: 'bg-destructive'
  }
  return classes[level] || 'bg-primary'
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const viewDetail = (log: any) => {
  console.log('View log:', log)
  // TODO: 상세 모달 구현
}

// 페이지 변경시 데이터 로드
watch(currentPage, fetchAuditLogs)

// 필터 변경시 첫 페이지로 이동 후 로드
watch([searchValue, filterValues], () => {
  currentPage.value = 1
  fetchAuditLogs()
}, { deep: true })

onMounted(() => {
  fetchAuditLogs()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-3xl font-bold text-foreground">감사 로그</h1>
      <p class="text-muted-foreground mt-1">관리자 작업 기록을 확인하고 추적합니다.</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="stats.todayCount" label="오늘 작업" color="blue">
        <template #icon><ClipboardList :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.monthCount" label="이번 달 작업" color="green">
        <template #icon><BarChart3 :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.activeAdminCount" label="활동 관리자" color="yellow">
        <template #icon><User :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.warningCount" label="주의 필요" color="red">
        <template #icon><AlertTriangle :size="24" /></template>
      </StatCard>
    </div>

    <!-- Filter -->
    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="작업 내용, 관리자명으로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
    >
      <template #actions>
        <Button variant="outline">
          <Download class="h-4 w-4 mr-2" />
          로그 내보내기
        </Button>
      </template>
    </AdminFilter>

    <!-- Table -->
    <AdminTable
      title="작업 기록"
      :columns="columns"
      :data="logs"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      @page-change="handlePageChange"
    >
      <template #cell-action="{ row }">
        <div class="flex items-center gap-3">
          <div
            class="w-9 h-9 rounded-lg flex items-center justify-center"
            :class="getActionIconClass(row.actionType)"
          >
            <Plus v-if="row.actionType === 'create'" class="h-4 w-4" />
            <Pencil v-else-if="row.actionType === 'update'" class="h-4 w-4" />
            <Trash2 v-else-if="row.actionType === 'delete'" class="h-4 w-4" />
            <CheckCircle v-else-if="row.actionType === 'approve'" class="h-4 w-4" />
            <XCircle v-else-if="row.actionType === 'reject'" class="h-4 w-4" />
            <KeyRound v-else-if="row.actionType === 'login'" class="h-4 w-4" />
            <ClipboardList v-else class="h-4 w-4" />
          </div>
          <div class="flex flex-col">
            <span class="text-sm font-medium text-foreground">{{ row.action }}</span>
            <span class="text-xs text-muted-foreground">{{ row.target }}</span>
          </div>
        </div>
      </template>

      <template #cell-admin="{ row }">
        <div class="flex items-center gap-2">
          <Avatar class="h-7 w-7">
            <AvatarFallback class="bg-primary/20 text-primary text-xs">
              {{ row.adminName.charAt(0) }}
            </AvatarFallback>
          </Avatar>
          <span class="text-sm">{{ row.adminName }}</span>
        </div>
      </template>

      <template #cell-level="{ row }">
        <Badge :variant="getLevelVariant(row.level)">
          {{ getLevelLabel(row.level) }}
        </Badge>
      </template>

      <template #cell-ip="{ row }">
        <code class="text-xs text-muted-foreground bg-muted px-2 py-1 rounded font-mono">
          {{ row.ipAddress }}
        </code>
      </template>

      <template #rowActions="{ row }">
        <Button variant="outline" size="sm" @click="viewDetail(row)">
          상세
        </Button>
      </template>
    </AdminTable>

    <!-- Activity Timeline -->
    <Card>
      <CardHeader>
        <CardTitle class="text-lg">최근 주요 활동</CardTitle>
      </CardHeader>
      <CardContent class="pt-0">
        <div v-if="recentActivities.length > 0" class="space-y-0">
          <div
            v-for="(activity, index) in recentActivities"
            :key="activity.id"
            class="flex gap-4 py-4"
            :class="{ 'border-b': index < recentActivities.length - 1 }"
          >
            <div
              class="w-3 h-3 rounded-full mt-1.5 flex-shrink-0"
              :class="getDotClass(activity.level)"
            />
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-center mb-1">
                <span class="text-sm font-medium text-foreground">{{ activity.adminName }}</span>
                <span class="text-xs text-muted-foreground">{{ activity.time }}</span>
              </div>
              <p class="text-sm text-foreground">{{ activity.action }}</p>
              <span class="text-xs text-muted-foreground">{{ activity.target }}</span>
            </div>
          </div>
        </div>
        <div v-else class="py-8 text-center text-muted-foreground">
          <ClipboardList class="h-10 w-10 mx-auto mb-2 opacity-50" />
          <p class="text-sm">아직 기록된 활동이 없습니다</p>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
