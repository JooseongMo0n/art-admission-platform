<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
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
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const searchValue = ref('')
const filterValues = ref<Record<string, string>>({})
const currentPage = ref(1)
const pageSize = 10
const total = ref(0)
const loading = ref(false)

// 통계 데이터
const stats = ref({
  pending: { count: 0, totalRefund: 0, totalDeduction: 0 },
  resolved: { count: 0, totalRefund: 0, totalDeduction: 0 },
  rejected: { count: 0, totalRefund: 0, totalDeduction: 0 }
})

const filters = [
  {
    key: 'status',
    label: '처리 상태',
    options: [
      { value: 'pending', label: '처리대기' },
      { value: 'resolved', label: '처리완료' },
      { value: 'rejected', label: '거절됨' }
    ]
  }
]

const columns = [
  { key: 'booking', label: '예약정보', width: '200px' },
  { key: 'student', label: '학생', width: '100px' },
  { key: 'instructor', label: '강사', width: '100px' },
  { key: 'progress', label: '진행상태', width: '100px' },
  { key: 'refundAmount', label: '환불금액', width: '120px' },
  { key: 'deduction', label: '강사차감', width: '120px' },
  { key: 'status', label: '상태', width: '100px' },
  { key: 'createdAt', label: '생성일', width: '100px' }
]

const disputes = ref<any[]>([])

// 분쟁 생성 모달
const showCreateModal = ref(false)
const createForm = ref({
  bookingId: '',
  reason: '',
  refundAmount: 0,
  note: ''
})
const calculatedAmount = ref<any>(null)
const calculatingAmount = ref(false)

// 분쟁 목록 가져오기
const fetchDisputes = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      limit: pageSize
    }
    if (searchValue.value) params.search = searchValue.value
    if (filterValues.value.status) params.status = filterValues.value.status

    const response = await adminApi.get('/admin/disputes', { params })
    const data = response.data.data

    disputes.value = (data.disputes || []).map((d: any) => ({
      id: d.id,
      bookingId: d.bookingId,
      className: d.className || '-',
      studentName: d.studentName || '-',
      studentEmail: d.studentEmail || '-',
      instructorName: d.instructorName || '-',
      progressAtDispute: d.progressAtDispute,
      totalSessions: d.totalSessions,
      refundAmount: d.refundAmount,
      instructorDeduction: d.instructorDeduction,
      reason: d.reason,
      status: d.status,
      statusLabel: d.statusLabel,
      processedByName: d.processedByName,
      processedAt: d.processedAt ? formatDate(d.processedAt) : '-',
      createdAt: formatDate(d.createdAt),
      note: d.note
    }))

    total.value = data.pagination?.total || 0

    // 통계 업데이트
    if (data.stats) {
      stats.value = {
        pending: data.stats.pending || { count: 0, totalRefund: 0, totalDeduction: 0 },
        resolved: data.stats.resolved || { count: 0, totalRefund: 0, totalDeduction: 0 },
        rejected: data.stats.rejected || { count: 0, totalRefund: 0, totalDeduction: 0 }
      }
    }
  } catch (error) {
    console.error('분쟁 목록 로딩 실패:', error)
    disputes.value = []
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
    resolved: 'success',
    rejected: 'destructive'
  }
  return variants[status] || 'neutral'
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

// 금액 계산 (미리보기)
const calculateAmount = async () => {
  if (!createForm.value.bookingId) {
    alert('예약 ID를 입력하세요.')
    return
  }

  calculatingAmount.value = true
  try {
    const response = await adminApi.get(`/admin/disputes/calculate/${createForm.value.bookingId}`)
    calculatedAmount.value = response.data.data
    createForm.value.refundAmount = calculatedAmount.value.suggestedRefundAmount
  } catch (error: any) {
    console.error('금액 계산 실패:', error)
    alert(error.response?.data?.message || '금액 계산에 실패했습니다.')
    calculatedAmount.value = null
  } finally {
    calculatingAmount.value = false
  }
}

// 분쟁 생성
const createDispute = async () => {
  if (!createForm.value.bookingId || !createForm.value.reason) {
    alert('예약 ID와 사유를 입력하세요.')
    return
  }

  try {
    await adminApi.post('/admin/disputes', {
      bookingId: parseInt(createForm.value.bookingId),
      reason: createForm.value.reason,
      refundAmount: createForm.value.refundAmount,
      note: createForm.value.note
    })
    alert('분쟁이 생성되었습니다.')
    showCreateModal.value = false
    resetCreateForm()
    fetchDisputes()
  } catch (error: any) {
    console.error('분쟁 생성 실패:', error)
    alert(error.response?.data?.message || '분쟁 생성에 실패했습니다.')
  }
}

const resetCreateForm = () => {
  createForm.value = {
    bookingId: '',
    reason: '',
    refundAmount: 0,
    note: ''
  }
  calculatedAmount.value = null
}

// 입력한 환불금액 기준 실시간 정산 계산
const customSettlementPreview = computed(() => {
  if (!calculatedAmount.value || !createForm.value.refundAmount) return null

  const refundAmount = createForm.value.refundAmount
  const totalPrice = calculatedAmount.value.totalPrice
  const commissionRate = calculatedAmount.value.commissionRate

  // 정산 대상 금액 = 클래스 가격 - 환불금액
  const netRevenue = Math.max(0, totalPrice - refundAmount)
  const commission = Math.floor(netRevenue * (commissionRate / 100))
  const instructorPayment = netRevenue - commission

  return {
    netRevenue,
    commission,
    instructorPayment
  }
})

// 분쟁 처리 (환불 + 정산 차감)
const resolveDispute = async (dispute: any, testMode = false) => {
  const confirmed = confirm(
    `정말 이 분쟁을 처리하시겠습니까?\n\n` +
    `학생 환불 금액: ${formatCurrency(dispute.refundAmount)}\n` +
    `강사 정산 차감: ${formatCurrency(dispute.instructorDeduction)}\n` +
    `(환불금액 × (1-수수료율))\n\n` +
    `이 작업은 되돌릴 수 없습니다.`
  )
  if (!confirmed) return

  try {
    await adminApi.put(`/admin/disputes/${dispute.id}/resolve`, { testMode })
    alert(testMode ? '테스트 분쟁 처리가 완료되었습니다.' : '분쟁 처리가 완료되었습니다.')
    fetchDisputes()
  } catch (error: any) {
    console.error('분쟁 처리 실패:', error)
    alert(error.response?.data?.message || '분쟁 처리에 실패했습니다.')
  }
}

// 분쟁 거절
const rejectDispute = async (dispute: any) => {
  const rejectionReason = prompt('거절 사유를 입력하세요:')
  if (!rejectionReason) return

  try {
    await adminApi.put(`/admin/disputes/${dispute.id}/reject`, { rejectionReason })
    alert('분쟁이 거절되었습니다.')
    fetchDisputes()
  } catch (error: any) {
    console.error('분쟁 거절 실패:', error)
    alert(error.response?.data?.message || '분쟁 거절에 실패했습니다.')
  }
}

// 페이지 변경시 데이터 새로 로드
watch(currentPage, fetchDisputes)

// 필터 변경시 첫 페이지로 이동 후 로드
watch([searchValue, filterValues], () => {
  currentPage.value = 1
  fetchDisputes()
}, { deep: true })

onMounted(() => {
  fetchDisputes()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex justify-between items-start">
      <div>
        <h1 class="text-3xl font-bold text-foreground">분쟁 처리</h1>
        <p class="text-muted-foreground mt-1">환불 불가 상태(1/3 이상 진행)에서 예외적 환불을 처리합니다.</p>
      </div>
      <Button @click="showCreateModal = true">
        분쟁 생성
      </Button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="stats.pending.count" label="처리 대기" color="yellow">
        <template #icon><Clock :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.resolved.count" label="처리 완료" color="green">
        <template #icon><CheckCircle :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.rejected.count" label="거절됨" color="red">
        <template #icon><XCircle :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.resolved.totalRefund" label="총 환불액" color="blue" format="currency">
        <template #icon><AlertTriangle :size="24" /></template>
      </StatCard>
    </div>

    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="학생명, 강의명으로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
    />

    <AdminTable
      title="분쟁 목록"
      :columns="columns"
      :data="disputes"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      @page-change="handlePageChange"
    >
      <template #cell-booking="{ row }">
        <div class="flex flex-col gap-0.5">
          <span class="text-sm font-medium text-foreground">{{ row.className }}</span>
          <span class="text-xs text-muted-foreground">예약 #{{ row.bookingId }}</span>
        </div>
      </template>

      <template #cell-student="{ row }">
        <div class="flex flex-col gap-0.5">
          <span class="text-sm font-medium">{{ row.studentName }}</span>
          <span class="text-xs text-muted-foreground">{{ row.studentEmail }}</span>
        </div>
      </template>

      <template #cell-instructor="{ row }">
        <span class="text-sm">{{ row.instructorName }}</span>
      </template>

      <template #cell-progress="{ row }">
        <span class="text-sm font-medium">{{ row.progressAtDispute }}/{{ row.totalSessions }}</span>
      </template>

      <template #cell-refundAmount="{ row }">
        <span class="font-medium text-destructive">{{ formatCurrency(row.refundAmount) }}</span>
      </template>

      <template #cell-deduction="{ row }">
        <span class="font-medium text-orange-600">{{ formatCurrency(row.instructorDeduction) }}</span>
      </template>

      <template #cell-status="{ row }">
        <Badge :variant="getStatusVariant(row.status)">
          {{ row.statusLabel }}
        </Badge>
      </template>

      <template #rowActions="{ row }">
        <div class="flex gap-2">
          <Button
            v-if="row.status === 'pending'"
            variant="default"
            size="sm"
            @click="resolveDispute(row)"
          >
            처리
          </Button>
          <Button
            v-if="row.status === 'pending'"
            variant="secondary"
            size="sm"
            @click="resolveDispute(row, true)"
          >
            테스트처리
          </Button>
          <Button
            v-if="row.status === 'pending'"
            variant="destructive"
            size="sm"
            @click="rejectDispute(row)"
          >
            거절
          </Button>
          <span v-if="row.status !== 'pending'" class="text-sm text-muted-foreground">
            {{ row.processedByName }} ({{ row.processedAt }})
          </span>
        </div>
      </template>
    </AdminTable>

    <!-- 분쟁 생성 모달 -->
    <Dialog v-model:open="showCreateModal">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>분쟁 생성</DialogTitle>
          <DialogDescription>
            환불 불가 상태의 예약에 대해 예외적 환불을 처리합니다.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <!-- 예약 ID 입력 -->
          <div class="space-y-2">
            <Label>예약 ID</Label>
            <div class="flex gap-2">
              <Input
                v-model="createForm.bookingId"
                type="number"
                placeholder="예약 ID를 입력하세요"
              />
              <Button
                variant="outline"
                @click="calculateAmount"
                :disabled="calculatingAmount"
              >
                {{ calculatingAmount ? '계산중...' : '금액 계산' }}
              </Button>
            </div>
          </div>

          <!-- 계산된 금액 정보 -->
          <div v-if="calculatedAmount" class="p-4 bg-muted rounded-lg space-y-2">
            <div class="flex justify-between text-sm">
              <span>강의명:</span>
              <span class="font-medium">{{ calculatedAmount.className }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>총 금액:</span>
              <span>{{ formatCurrency(calculatedAmount.totalPrice) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>회당 단가:</span>
              <span>{{ formatCurrency(calculatedAmount.perSessionPrice) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>진행 횟수:</span>
              <span>{{ calculatedAmount.progressCount }}/{{ calculatedAmount.totalSessions }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>남은 횟수:</span>
              <span>{{ calculatedAmount.remainingSessions }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>수수료율:</span>
              <span>{{ calculatedAmount.commissionRate }}%</span>
            </div>

            <div class="border-t pt-2 mt-2 space-y-1">
              <p class="text-xs text-muted-foreground mb-2">{{ calculatedAmount.formula }}</p>
              <div class="flex justify-between text-sm">
                <span>권장 환불액 (남은 횟수 기준):</span>
                <span class="font-medium text-destructive">{{ formatCurrency(calculatedAmount.suggestedRefundAmount) }}</span>
              </div>
            </div>

            <!-- 정산 시뮬레이션 -->
            <div v-if="calculatedAmount.suggestedSettlement" class="border-t pt-2 mt-2 space-y-2">
              <p class="text-xs font-medium">권장 환불 시 강사 정산 예상:</p>
              <div class="flex justify-between text-sm">
                <span>정산 대상 금액:</span>
                <span>{{ formatCurrency(calculatedAmount.suggestedSettlement.netRevenue) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span>플랫폼 수수료:</span>
                <span class="text-muted-foreground">-{{ formatCurrency(calculatedAmount.suggestedSettlement.commission) }}</span>
              </div>
              <div class="flex justify-between text-sm font-medium">
                <span>강사 지급액:</span>
                <span class="text-primary">{{ formatCurrency(calculatedAmount.suggestedSettlement.instructorPayment) }}</span>
              </div>
            </div>
          </div>

          <!-- 환불 금액 -->
          <div class="space-y-2">
            <Label>환불 금액 (학생에게 돌려줄 금액)</Label>
            <Input
              v-model.number="createForm.refundAmount"
              type="number"
              placeholder="환불 금액"
            />
            <p class="text-xs text-muted-foreground">운영진이 직접 입력하는 환불 금액입니다.</p>
          </div>

          <!-- 실시간 정산 미리보기 -->
          <div v-if="customSettlementPreview && calculatedAmount" class="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg space-y-1">
            <p class="text-xs font-medium text-blue-700 dark:text-blue-300">입력한 환불금액 기준 강사 정산:</p>
            <div class="flex justify-between text-sm">
              <span>정산 대상: {{ formatCurrency(calculatedAmount.totalPrice) }} - {{ formatCurrency(createForm.refundAmount) }}</span>
              <span class="font-medium">= {{ formatCurrency(customSettlementPreview.netRevenue) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span>수수료 ({{ calculatedAmount.commissionRate }}%):</span>
              <span class="text-muted-foreground">-{{ formatCurrency(customSettlementPreview.commission) }}</span>
            </div>
            <div class="flex justify-between text-sm font-medium border-t pt-1 mt-1">
              <span>강사 지급 예상액:</span>
              <span class="text-primary">{{ formatCurrency(customSettlementPreview.instructorPayment) }}</span>
            </div>
          </div>

          <!-- 사유 -->
          <div class="space-y-2">
            <Label>분쟁 사유 *</Label>
            <Textarea
              v-model="createForm.reason"
              placeholder="분쟁 사유를 입력하세요 (예: 강사 귀책, 법적 분쟁 등)"
              rows="3"
            />
          </div>

          <!-- 관리자 메모 -->
          <div class="space-y-2">
            <Label>관리자 메모</Label>
            <Textarea
              v-model="createForm.note"
              placeholder="내부 메모 (선택사항)"
              rows="2"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showCreateModal = false">
            취소
          </Button>
          <Button @click="createDispute">
            분쟁 생성
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
