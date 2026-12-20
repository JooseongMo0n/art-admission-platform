<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import AdminFilter from '@/components/admin/AdminFilter.vue'
import AdminTable from '@/components/admin/AdminTable.vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Coins, Send, Building2, Clock, CheckCircle, PauseCircle } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const searchValue = ref('')
const filterValues = ref<Record<string, string>>({})
const selectedItems = ref<any[]>([])
const currentPage = ref(1)
const pageSize = 10
const total = ref(0)
const loading = ref(false)

// 통계 데이터
const summaryStats = ref({
  monthlyRevenue: 0,
  settlementAmount: 0,
  platformFee: 0,
  pendingCount: 0
})

const filters = [
  {
    key: 'status',
    label: '정산 상태',
    options: [
      { value: 'pending', label: '지급예정' },
      { value: 'confirmed', label: '확정' },
      { value: 'paid', label: '지급완료' },
      { value: 'hold', label: '보류' }
    ]
  },
  {
    key: 'period',
    label: '정산 기간',
    options: [
      { value: '2024-12', label: '2024년 12월' },
      { value: '2024-11', label: '2024년 11월' },
      { value: '2024-10', label: '2024년 10월' }
    ]
  }
]

const columns = [
  { key: 'instructor', label: '강사 / 정산기간', width: '200px' },
  { key: 'totalRevenue', label: '총 매출', width: '130px' },
  { key: 'platformFee', label: '수수료', width: '120px' },
  { key: 'netAmount', label: '정산금액', width: '130px' },
  { key: 'status', label: '상태', width: '100px' }
]

const settlements = ref<any[]>([])

// 정산 목록 가져오기
const fetchSettlements = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      limit: pageSize
    }
    // 상태 필터
    if (filterValues.value.status) {
      params.status = filterValues.value.status
    }
    if (filterValues.value.period) {
      const [year, month] = filterValues.value.period.split('-')
      params.year = year
      params.month = month
    }

    const response = await adminApi.get('/admin/settlements', { params })
    const data = response.data.data

    settlements.value = (data.settlements || []).map((s: any) => ({
      id: s.id,
      instructorName: s.instructorName || '알 수 없음',
      period: s.period || `${s.year}.${String(s.month).padStart(2, '0')}`,
      totalRevenue: s.totalRevenue || 0,
      platformFee: s.platformCommission || 0,
      netAmount: s.netAmount || 0,
      status: s.status,
      holdReason: s.holdReason
    }))

    total.value = data.pagination?.total || 0

    // 통계 업데이트 (백엔드 stats 활용)
    const statsData = data.stats || []
    let totalPending = 0
    let totalRevenue = 0
    let totalFee = 0
    let totalNet = 0

    statsData.forEach((stat: any) => {
      if (stat.status === 'pending') {
        totalPending = stat._count?.id || 0
      }
      totalRevenue += stat._sum?.totalRevenue || 0
      totalFee += stat._sum?.platformCommission || 0
      totalNet += stat._sum?.netAmount || 0
    })

    summaryStats.value = {
      monthlyRevenue: totalRevenue || settlements.value.reduce((acc, s) => acc + s.totalRevenue, 0),
      settlementAmount: totalNet || settlements.value.reduce((acc, s) => acc + s.netAmount, 0),
      platformFee: totalFee || settlements.value.reduce((acc, s) => acc + s.platformFee, 0),
      pendingCount: totalPending
    }
  } catch (error) {
    console.error('정산 목록 로딩 실패:', error)
    settlements.value = []
  } finally {
    loading.value = false
  }
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    maximumFractionDigits: 0
  }).format(value)
}

const getStatusVariant = (status: string): 'warning' | 'success' | 'neutral' | 'destructive' => {
  const variants: Record<string, 'warning' | 'success' | 'neutral' | 'destructive'> = {
    pending: 'warning',
    confirmed: 'success',
    paid: 'neutral',
    hold: 'destructive'
  }
  return variants[status] || 'neutral'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '지급예정',
    confirmed: '확정',
    paid: '지급완료',
    hold: '보류'
  }
  return labels[status] || status
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const viewDetail = (settlement: any) => {
  console.log('View settlement:', settlement)
}

const approveSettlement = async (settlement: any) => {
  try {
    await adminApi.put(`/admin/settlements/${settlement.id}/confirm`)
    fetchSettlements() // 새로고침
  } catch (error) {
    console.error('정산 승인 실패:', error)
    alert('정산 승인에 실패했습니다.')
  }
}

const markAsPaid = async (settlement: any) => {
  try {
    await adminApi.put(`/admin/settlements/${settlement.id}/pay`)
    fetchSettlements() // 새로고침
  } catch (error) {
    console.error('지급 완료 처리 실패:', error)
    alert('지급 완료 처리에 실패했습니다.')
  }
}

const holdSettlement = async (settlement: any) => {
  const reason = prompt('보류 사유를 입력해주세요:')
  if (!reason) return

  try {
    await adminApi.put(`/admin/settlements/${settlement.id}/hold`, { reason })
    fetchSettlements() // 새로고침
  } catch (error) {
    console.error('정산 보류 실패:', error)
    alert('정산 보류 처리에 실패했습니다.')
  }
}

const releaseSettlement = async (settlement: any) => {
  try {
    await adminApi.put(`/admin/settlements/${settlement.id}/release`)
    fetchSettlements() // 새로고침
  } catch (error) {
    console.error('보류 해제 실패:', error)
    alert('보류 해제에 실패했습니다.')
  }
}

const approveBulk = async () => {
  try {
    const pendingItems = selectedItems.value.filter(item => item.status === 'pending')
    for (const item of pendingItems) {
      await adminApi.put(`/admin/settlements/${item.id}/confirm`)
    }
    selectedItems.value = []
    fetchSettlements() // 새로고침
  } catch (error) {
    console.error('일괄 승인 실패:', error)
    alert('일괄 승인에 실패했습니다.')
  }
}

// 페이지 변경시 데이터 새로 로드
watch(currentPage, fetchSettlements)

// 필터 변경시 첫 페이지로 이동 후 로드
watch([searchValue, filterValues], () => {
  currentPage.value = 1
  fetchSettlements()
}, { deep: true })

onMounted(() => {
  fetchSettlements()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-3xl font-bold text-foreground">정산 관리</h1>
      <p class="text-muted-foreground mt-1">강사별 매출 및 정산 현황을 관리합니다.</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="summaryStats.monthlyRevenue" label="이번 달 총 매출" color="blue" format="currency">
        <template #icon><Coins :size="24" /></template>
      </StatCard>
      <StatCard :value="summaryStats.settlementAmount" label="정산 예정" color="green" format="currency">
        <template #icon><Send :size="24" /></template>
      </StatCard>
      <StatCard :value="summaryStats.platformFee" label="플랫폼 수수료" color="yellow" format="currency">
        <template #icon><Building2 :size="24" /></template>
      </StatCard>
      <StatCard :value="summaryStats.pendingCount" label="정산 대기" color="red">
        <template #icon><Clock :size="24" /></template>
      </StatCard>
    </div>

    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="강사명으로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
    >
      <template #actions>
        <Button :disabled="selectedItems.length === 0" @click="approveBulk">
          <CheckCircle class="h-4 w-4 mr-2" />
          일괄 정산 승인
        </Button>
      </template>
    </AdminFilter>

    <AdminTable
      title="정산 내역"
      :columns="columns"
      :data="settlements"
      :selectable="true"
      v-model:selectedItems="selectedItems"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      @page-change="handlePageChange"
    >
      <template #cell-instructor="{ row }">
        <div class="flex flex-col gap-0.5">
          <span class="text-sm font-medium text-foreground">{{ row.instructorName }}</span>
          <span class="text-xs text-muted-foreground">{{ row.period }}</span>
        </div>
      </template>

      <template #cell-totalRevenue="{ row }">
        <span class="font-medium">{{ formatCurrency(row.totalRevenue) }}</span>
      </template>

      <template #cell-platformFee="{ row }">
        <span class="text-warning">-{{ formatCurrency(row.platformFee) }}</span>
      </template>

      <template #cell-netAmount="{ row }">
        <span class="font-semibold text-success">{{ formatCurrency(row.netAmount) }}</span>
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
            @click="approveSettlement(row)"
          >
            확정
          </Button>
          <Button
            v-if="row.status === 'confirmed'"
            variant="default"
            size="sm"
            @click="markAsPaid(row)"
          >
            지급완료
          </Button>
          <Button
            v-if="row.status === 'pending' || row.status === 'confirmed'"
            variant="secondary"
            size="sm"
            @click="holdSettlement(row)"
          >
            보류
          </Button>
          <Button
            v-if="row.status === 'hold'"
            variant="outline"
            size="sm"
            @click="releaseSettlement(row)"
          >
            보류해제
          </Button>
        </div>
      </template>
    </AdminTable>
  </div>
</template>
