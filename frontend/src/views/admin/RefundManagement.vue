<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import AdminFilter from '@/components/admin/AdminFilter.vue'
import AdminTable from '@/components/admin/AdminTable.vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Clock, CheckCircle, Banknote, BarChart3 } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const searchValue = ref('')
const filterValues = ref<Record<string, string>>({})
const currentPage = ref(1)
const pageSize = 10
const total = ref(0)
const loading = ref(false)

// 통계 데이터
const stats = ref({
  pendingCount: 0,
  monthlyProcessed: 0,
  monthlyRefundAmount: 0,
  refundRate: 0
})

const filters = [
  {
    key: 'status',
    label: '처리 상태',
    options: [
      { value: 'pending', label: '대기중' },
      { value: 'approved', label: '승인' },
      { value: 'rejected', label: '반려' },
      { value: 'completed', label: '완료' }
    ]
  },
  {
    key: 'type',
    label: '환불 유형',
    options: [
      { value: 'ai_report', label: 'AI 분석' },
      { value: 'consulting_class', label: '컨설팅/수업' }
    ]
  }
]

const columns = [
  { key: 'order', label: '주문정보', width: '200px' },
  { key: 'type', label: '유형', width: '100px' },
  { key: 'userName', label: '신청자', width: '100px' },
  { key: 'amount', label: '환불금액', width: '120px' },
  { key: 'reason', label: '환불사유', width: '200px' },
  { key: 'status', label: '상태', width: '100px' },
  { key: 'createdAt', label: '신청일', width: '100px' }
]

const refunds = ref<any[]>([])
const showDetailModal = ref(false)
const selectedRefund = ref<any>(null)

// 환불 목록 가져오기
const fetchRefunds = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      limit: pageSize
    }
    if (searchValue.value) params.search = searchValue.value
    if (filterValues.value.status) params.status = filterValues.value.status
    if (filterValues.value.type) params.type = filterValues.value.type

    const response = await adminApi.get('/admin/refunds', { params })
    const data = response.data.data

    refunds.value = (data.refunds || []).map((r: any) => ({
      id: r.id,
      orderId: r.order?.id ? `ORD-${r.order.id}` : '-',
      productName: r.order?.usageCredits?.[0]?.productName || '-',
      orderType: r.order?.orderType || '-',
      userName: r.requester?.name || '-',
      amount: r.refundAmount,
      reason: r.refundReason || '-',
      status: r.status === 'requested' ? 'pending' : r.status,
      createdAt: formatDate(r.requestedAt)
    }))

    total.value = data.pagination?.total || 0

    // 통계 업데이트 (백엔드 stats 구조에 맞게)
    const statsData = data.stats || {}
    stats.value.pendingCount = statsData.requested || 0
    stats.value.monthlyProcessed = (statsData.approved || 0) + (statsData.completed || 0)
    stats.value.monthlyRefundAmount = 0 // TODO: 백엔드에서 금액 통계 추가 필요
    stats.value.refundRate = 0 // TODO: 백엔드에서 환불률 통계 추가 필요
  } catch (error) {
    console.error('환불 목록 로딩 실패:', error)
    refunds.value = []
  } finally {
    loading.value = false
  }
}

// 날짜 포맷
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    maximumFractionDigits: 0
  }).format(value)
}

const getStatusVariant = (status: string): 'warning' | 'success' | 'destructive' | 'neutral' => {
  const variants: Record<string, 'warning' | 'success' | 'destructive' | 'neutral'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive',
    completed: 'neutral'
  }
  return variants[status] || 'neutral'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '대기중',
    approved: '승인',
    rejected: '반려',
    completed: '완료'
  }
  return labels[status] || status
}

const getTypeLabel = (orderType: string) => {
  const labels: Record<string, string> = {
    ai_report: 'AI 분석',
    credit_pack: 'AI 분석',
    consulting: '컨설팅'
  }
  return labels[orderType] || orderType
}

const getTypeVariant = (orderType: string): 'default' | 'secondary' => {
  return orderType === 'consulting' ? 'secondary' : 'default'
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const viewDetail = async (refund: any) => {
  try {
    const response = await adminApi.get(`/admin/refunds/${refund.id}`)
    if (response.data.success) {
      selectedRefund.value = response.data.data
      showDetailModal.value = true
    }
  } catch (error) {
    console.error('환불 상세 조회 실패:', error)
    alert('환불 정보를 불러오는데 실패했습니다.')
  }
}

const approveRefund = async (refund: any, testMode = false) => {
  if (!confirm(testMode ? '테스트 환불 승인을 진행하시겠습니까?' : '환불 승인을 진행하시겠습니까?')) {
    return
  }

  try {
    await adminApi.put(`/admin/refunds/${refund.id}/approve`, { testMode })
    alert(testMode ? '테스트 환불 승인이 완료되었습니다.' : '환불 승인이 완료되었습니다.')
    fetchRefunds() // 새로고침
  } catch (error: any) {
    console.error('환불 승인 실패:', error)
    const message = error.response?.data?.message || '환불 승인에 실패했습니다.'
    alert(message)
  }
}

const rejectRefund = async (refund: any) => {
  const rejectionReason = prompt('반려 사유를 입력하세요:')
  if (!rejectionReason || !rejectionReason.trim()) {
    alert('반려 사유를 입력해주세요.')
    return
  }

  try {
    await adminApi.put(`/admin/refunds/${refund.id}/reject`, { rejectionReason })
    alert('환불이 반려되었습니다.')
    fetchRefunds() // 새로고침
  } catch (error: any) {
    console.error('환불 반려 실패:', error)
    const message = error.response?.data?.message || '환불 반려에 실패했습니다.'
    alert(message)
  }
}

// 페이지 변경시 데이터 새로 로드
watch(currentPage, fetchRefunds)

// 필터 변경시 첫 페이지로 이동 후 로드
watch([searchValue, filterValues], () => {
  currentPage.value = 1
  fetchRefunds()
}, { deep: true })

onMounted(() => {
  fetchRefunds()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-3xl font-bold text-foreground">환불 관리</h1>
      <p class="text-muted-foreground mt-1">환불 요청을 검토하고 처리합니다.</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="stats.pendingCount" label="처리 대기" color="yellow">
        <template #icon><Clock :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.monthlyProcessed" label="이번 달 처리" color="green">
        <template #icon><CheckCircle :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.monthlyRefundAmount" label="이번 달 환불액" color="red" format="currency">
        <template #icon><Banknote :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.refundRate" label="환불률" color="blue" format="percent">
        <template #icon><BarChart3 :size="24" /></template>
      </StatCard>
    </div>

    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="주문번호, 회원명으로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
    />

    <AdminTable
      title="환불 요청 목록"
      :columns="columns"
      :data="refunds"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      @page-change="handlePageChange"
    >
      <template #cell-order="{ row }">
        <div class="flex flex-col gap-0.5">
          <span class="text-sm font-medium text-foreground">{{ row.orderId }}</span>
          <span class="text-xs text-muted-foreground">{{ row.productName }}</span>
        </div>
      </template>

      <template #cell-type="{ row }">
        <Badge :variant="getTypeVariant(row.orderType)">
          {{ getTypeLabel(row.orderType) }}
        </Badge>
      </template>

      <template #cell-amount="{ row }">
        <span class="font-medium text-destructive">{{ formatCurrency(row.amount) }}</span>
      </template>

      <template #cell-status="{ row }">
        <Badge :variant="getStatusVariant(row.status)">
          {{ getStatusLabel(row.status) }}
        </Badge>
      </template>

      <template #rowActions="{ row }">
        <div class="flex gap-2">
          <Button variant="outline" size="sm" @click="viewDetail(row)">
            상세
          </Button>
          <Button
            v-if="row.status === 'pending'"
            variant="default"
            size="sm"
            @click="approveRefund(row)"
          >
            승인
          </Button>
          <Button
            v-if="row.status === 'pending'"
            variant="secondary"
            size="sm"
            @click="approveRefund(row, true)"
          >
            테스트승인
          </Button>
          <Button
            v-if="row.status === 'pending'"
            variant="destructive"
            size="sm"
            @click="rejectRefund(row)"
          >
            반려
          </Button>
        </div>
      </template>
    </AdminTable>

    <!-- 환불 상세 모달 -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>환불 상세 정보</DialogTitle>
          <DialogDescription>환불 요청 상세 내용을 확인하고 처리할 수 있습니다.</DialogDescription>
        </DialogHeader>

        <div v-if="selectedRefund" class="space-y-4">
          <!-- 주문 정보 -->
          <div class="border rounded-lg p-4 space-y-2">
            <h3 class="font-semibold text-sm text-muted-foreground">주문 정보</h3>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span class="text-muted-foreground">주문번호:</span>
                <span class="ml-2 font-medium">ORD-{{ selectedRefund.orderId }}</span>
              </div>
              <div>
                <span class="text-muted-foreground">주문 유형:</span>
                <span class="ml-2">{{ getTypeLabel(selectedRefund.order?.orderType) }}</span>
              </div>
              <div v-if="selectedRefund.booking">
                <span class="text-muted-foreground">클래스:</span>
                <span class="ml-2">{{ selectedRefund.booking.class?.title }}</span>
              </div>
              <div v-if="selectedRefund.order?.usageCredits?.[0]">
                <span class="text-muted-foreground">상품명:</span>
                <span class="ml-2">{{ selectedRefund.order.usageCredits[0].productName }}</span>
              </div>
            </div>
          </div>

          <!-- 신청자 정보 -->
          <div class="border rounded-lg p-4 space-y-2">
            <h3 class="font-semibold text-sm text-muted-foreground">신청자 정보</h3>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span class="text-muted-foreground">이름:</span>
                <span class="ml-2 font-medium">{{ selectedRefund.requester?.name }}</span>
              </div>
              <div>
                <span class="text-muted-foreground">이메일:</span>
                <span class="ml-2">{{ selectedRefund.requester?.email }}</span>
              </div>
              <div v-if="selectedRefund.requester?.phone">
                <span class="text-muted-foreground">연락처:</span>
                <span class="ml-2">{{ selectedRefund.requester.phone }}</span>
              </div>
            </div>
          </div>

          <!-- 환불 정보 -->
          <div class="border rounded-lg p-4 space-y-2">
            <h3 class="font-semibold text-sm text-muted-foreground">환불 정보</h3>
            <div class="space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-muted-foreground">환불 금액:</span>
                <span class="font-semibold text-destructive text-lg">{{ formatCurrency(selectedRefund.refundAmount) }}</span>
              </div>
              <div>
                <span class="text-muted-foreground">환불 사유:</span>
                <p class="mt-1 p-2 bg-muted rounded text-sm">{{ selectedRefund.refundReason }}</p>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">신청일:</span>
                <span>{{ formatDate(selectedRefund.requestedAt) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">상태:</span>
                <Badge :variant="getStatusVariant(selectedRefund.status)">
                  {{ getStatusLabel(selectedRefund.status) }}
                </Badge>
              </div>
              <div v-if="selectedRefund.processedAt" class="flex justify-between">
                <span class="text-muted-foreground">처리일:</span>
                <span>{{ formatDate(selectedRefund.processedAt) }}</span>
              </div>
              <div v-if="selectedRefund.processor">
                <span class="text-muted-foreground">처리자:</span>
                <span class="ml-2">{{ selectedRefund.processor.name }}</span>
              </div>
            </div>
          </div>

          <!-- 컨설팅 정보 (있는 경우) -->
          <div v-if="selectedRefund.booking" class="border rounded-lg p-4 space-y-2">
            <h3 class="font-semibold text-sm text-muted-foreground">컨설팅 정보</h3>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span class="text-muted-foreground">학생:</span>
                <span class="ml-2">{{ selectedRefund.booking.student?.user?.name }}</span>
              </div>
              <div>
                <span class="text-muted-foreground">강사:</span>
                <span class="ml-2">{{ selectedRefund.booking.instructor?.user?.name || '미배정' }}</span>
              </div>
              <div>
                <span class="text-muted-foreground">총 횟수:</span>
                <span class="ml-2">{{ selectedRefund.booking.class?.totalSessions }}회</span>
              </div>
              <div>
                <span class="text-muted-foreground">진행 횟수:</span>
                <span class="ml-2">{{ selectedRefund.booking.progressCount || 0 }}회</span>
              </div>
              <div class="col-span-2">
                <span class="text-muted-foreground">결제 금액:</span>
                <span class="ml-2">{{ formatCurrency(selectedRefund.booking.class?.price || 0) }}</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showDetailModal = false">
            닫기
          </Button>
          <Button
            v-if="selectedRefund?.status === 'requested'"
            variant="default"
            @click="approveRefund(selectedRefund); showDetailModal = false"
          >
            승인
          </Button>
          <Button
            v-if="selectedRefund?.status === 'requested'"
            variant="secondary"
            @click="approveRefund(selectedRefund, true); showDetailModal = false"
          >
            테스트승인
          </Button>
          <Button
            v-if="selectedRefund?.status === 'requested'"
            variant="destructive"
            @click="rejectRefund(selectedRefund); showDetailModal = false"
          >
            반려
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
