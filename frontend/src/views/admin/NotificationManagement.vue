<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminFilter from '@/components/admin/AdminFilter.vue'
import AdminTable from '@/components/admin/AdminTable.vue'
import StatusBadge from '@/components/admin/StatusBadge.vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Send, Mail, CheckCircle, MousePointerClick } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

// Form state
const targetType = ref('all')
const notificationType = ref('info')
const specificUsers = ref('')
const title = ref('')
const content = ref('')
const linkUrl = ref('')
const scheduledAt = ref('')
const isSending = ref(false)

// List state
const searchValue = ref('')
const filterValues = ref({})
const currentPage = ref(1)
const pageSize = 10
const total = ref(0)
const isLoading = ref(false)

const filters = [
  {
    key: 'type',
    label: '알림 유형',
    options: [
      { value: 'info', label: '일반 안내' },
      { value: 'event', label: '이벤트' },
      { value: 'system', label: '시스템 공지' },
      { value: 'promotion', label: '프로모션' }
    ]
  },
  {
    key: 'status',
    label: '상태',
    options: [
      { value: 'sent', label: '발송완료' },
      { value: 'scheduled', label: '예약됨' },
      { value: 'cancelled', label: '취소됨' }
    ]
  }
]

const columns = [
  { key: 'notification', label: '알림 내용', width: '300px' },
  { key: 'target', label: '발송 대상', width: '100px' },
  { key: 'stats', label: '통계', width: '150px' },
  { key: 'status', label: '상태', width: '100px' },
  { key: 'createdAt', label: '발송일', width: '120px' }
]

const notifications = ref([])

const getTargetLabel = (type: string) => {
  const labels: Record<string, string> = {
    all: '전체',
    students: '학생',
    instructors: '강사',
    specific: '특정'
  }
  return labels[type] || type
}

const getTargetVariant = (type: string) => {
  const variants: Record<string, 'default' | 'success' | 'warning' | 'neutral'> = {
    all: 'default',
    students: 'success',
    instructors: 'warning',
    specific: 'neutral'
  }
  return variants[type] || 'neutral'
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchNotifications()
}

const resetForm = () => {
  targetType.value = 'all'
  notificationType.value = 'info'
  specificUsers.value = ''
  title.value = ''
  content.value = ''
  linkUrl.value = ''
  scheduledAt.value = ''
}

// 발송 내역 조회
const fetchNotifications = async () => {
  isLoading.value = true
  try {
    const params = {
      page: currentPage.value,
      limit: pageSize,
      search: searchValue.value || undefined
    }
    const res = await adminApi.get('/admin/notifications', { params })
    if (res.data?.success) {
      notifications.value = res.data.data.notifications.map((n: any) => ({
        ...n,
        sentCount: n.sentCount || 0,
        readCount: n.readCount || 0,
        status: 'sent',
        createdAt: formatDateTime(n.createdAt)
      }))
      total.value = res.data.data.pagination.total
    }
  } catch (err: any) {
    console.error('발송 내역 조회 실패:', err)
    alert(err.response?.data?.error?.message || '발송 내역을 불러오는데 실패했습니다.')
  } finally {
    isLoading.value = false
  }
}

// 날짜 포맷팅
const formatDateTime = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).replace(/\. /g, '-').replace('.', '')
}

// 알림 발송
const sendNotification = async () => {
  if (!title.value.trim()) {
    alert('알림 제목을 입력해주세요.')
    return
  }

  if (!content.value.trim()) {
    alert('알림 내용을 입력해주세요.')
    return
  }

  isSending.value = true
  try {
    const payload = {
      targetType: targetType.value,
      type: notificationType.value,
      title: title.value,
      content: content.value,
      linkUrl: linkUrl.value || undefined,
      targetUserIds: targetType.value === 'specific'
        ? specificUsers.value.split(',').map(s => s.trim()).filter(Boolean)
        : undefined
    }

    const res = await adminApi.post('/admin/notifications', payload)
    if (res.data?.success) {
      alert(res.data.message || `${res.data.data.sentCount}명에게 알림을 발송했습니다.`)
      resetForm()
      fetchNotifications()
    }
  } catch (err: any) {
    console.error('알림 발송 실패:', err)
    alert(err.response?.data?.error?.message || '알림 발송에 실패했습니다.')
  } finally {
    isSending.value = false
  }
}

const viewDetail = (notification: any) => {
  console.log('View notification:', notification)
}

const cancelNotification = (notification: any) => {
  notification.status = 'cancelled'
}

onMounted(() => {
  fetchNotifications()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-3xl font-bold text-foreground">알림 발송</h1>
      <p class="text-muted-foreground mt-1">회원들에게 단체 또는 개별 알림을 발송합니다.</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="1234" label="오늘 발송" color="blue">
        <template #icon><Send :size="24" /></template>
      </StatCard>
      <StatCard :value="45678" label="이번 달 발송" color="green">
        <template #icon><Mail :size="24" /></template>
      </StatCard>
      <StatCard :value="98.5" label="도달률" color="yellow" format="percent">
        <template #icon><CheckCircle :size="24" /></template>
      </StatCard>
      <StatCard :value="23.4" label="클릭률" color="red" format="percent">
        <template #icon><MousePointerClick :size="24" /></template>
      </StatCard>
    </div>

    <!-- Send Notification Form -->
    <Card>
      <CardHeader>
        <CardTitle class="text-lg">새 알림 발송</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <Label>발송 대상</Label>
            <Select v-model="targetType">
              <SelectTrigger>
                <SelectValue placeholder="대상 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 회원</SelectItem>
                <SelectItem value="students">학생 회원</SelectItem>
                <SelectItem value="instructors">강사 회원</SelectItem>
                <SelectItem value="specific">특정 회원</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>알림 유형</Label>
            <Select v-model="notificationType">
              <SelectTrigger>
                <SelectValue placeholder="유형 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="info">일반 안내</SelectItem>
                <SelectItem value="event">이벤트</SelectItem>
                <SelectItem value="system">시스템 공지</SelectItem>
                <SelectItem value="promotion">프로모션</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div v-if="targetType === 'specific'" class="col-span-2 space-y-2">
            <Label>회원 선택</Label>
            <Input
              v-model="specificUsers"
              type="text"
              placeholder="회원 이름 또는 이메일을 입력하세요 (쉼표로 구분)"
            />
          </div>

          <div class="col-span-2 space-y-2">
            <Label>알림 제목</Label>
            <Input
              v-model="title"
              type="text"
              placeholder="알림 제목을 입력하세요"
            />
          </div>

          <div class="col-span-2 space-y-2">
            <Label>알림 내용</Label>
            <Textarea
              v-model="content"
              rows="4"
              placeholder="알림 내용을 입력하세요"
            />
          </div>

          <div class="space-y-2">
            <Label>링크 URL (선택)</Label>
            <Input
              v-model="linkUrl"
              type="text"
              placeholder="https://..."
            />
          </div>

          <div class="space-y-2">
            <Label>예약 발송</Label>
            <Input
              v-model="scheduledAt"
              type="datetime-local"
            />
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-6 pt-6 border-t">
          <Button variant="outline" @click="resetForm">
            초기화
          </Button>
          <Button @click="sendNotification" :disabled="isSending">
            {{ isSending ? '발송 중...' : (scheduledAt ? '예약 발송' : '즉시 발송') }}
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Notification History -->
    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="알림 제목으로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
    />

    <AdminTable
      title="발송 내역"
      :columns="columns"
      :data="notifications"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      @page-change="handlePageChange"
    >
      <template #cell-notification="{ row }">
        <div class="flex flex-col gap-1">
          <span class="text-sm font-medium text-foreground">{{ row.title }}</span>
          <span class="text-xs text-muted-foreground">{{ row.content.substring(0, 50) }}...</span>
        </div>
      </template>

      <template #cell-target="{ row }">
        <Badge :variant="getTargetVariant(row.targetType)">
          {{ getTargetLabel(row.targetType) }}
        </Badge>
      </template>

      <template #cell-stats="{ row }">
        <div class="flex flex-col gap-0.5 text-xs text-muted-foreground">
          <span>발송: {{ row.sentCount.toLocaleString() }}</span>
          <span>읽음: {{ row.readCount.toLocaleString() }}</span>
        </div>
      </template>

      <template #cell-status="{ row }">
        <StatusBadge :status="row.status" />
      </template>

      <template #rowActions="{ row }">
        <div class="flex gap-2">
          <Button variant="outline" size="sm" @click="viewDetail(row)">
            상세
          </Button>
          <Button
            v-if="row.status === 'scheduled'"
            variant="destructive"
            size="sm"
            @click="cancelNotification(row)"
          >
            취소
          </Button>
        </div>
      </template>
    </AdminTable>
  </div>
</template>
