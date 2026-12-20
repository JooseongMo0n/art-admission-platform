<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminFilter from '@/components/admin/AdminFilter.vue'
import AdminTable from '@/components/admin/AdminTable.vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Ticket, Send, CheckCircle, Coins, Plus } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

interface Coupon {
  id: number
  code: string
  name: string
  description: string | null
  discountType: string
  discountValue: number
  minOrderAmount: number | null
  maxDiscountAmount: number | null
  usageLimit: number | null
  usedCount: number
  userUsageLimit: number
  expiresAt: string | null
  isActive: boolean
  createdAt: string
  actualUsedCount?: number
}

interface Stats {
  totalCoupons: number
  activeCoupons: number
  inactiveCoupons: number
  totalUsages: number
  totalDiscountAmount: number
}

const searchValue = ref('')
const filterValues = ref<Record<string, string>>({})
const currentPage = ref(1)
const pageSize = 20
const total = ref(0)
const loading = ref(false)
const coupons = ref<Coupon[]>([])
const stats = ref<Stats>({
  totalCoupons: 0,
  activeCoupons: 0,
  inactiveCoupons: 0,
  totalUsages: 0,
  totalDiscountAmount: 0
})

// Modal states
const showCreateModal = ref(false)
const showEditModal = ref(false)
const editingCoupon = ref<Coupon | null>(null)
const formLoading = ref(false)

// Form data
const formData = ref({
  code: '',
  name: '',
  description: '',
  discountType: 'percentage',
  discountValue: 0,
  minOrderAmount: null as number | null,
  maxDiscountAmount: null as number | null,
  usageLimit: null as number | null,
  userUsageLimit: 1,
  expiresAt: '',
  isActive: true
})

const filters = [
  {
    key: 'discountType',
    label: '할인 유형',
    options: [
      { value: 'percentage', label: '할인율(%)' },
      { value: 'fixed', label: '고정금액' }
    ]
  },
  {
    key: 'isActive',
    label: '상태',
    options: [
      { value: 'true', label: '활성' },
      { value: 'false', label: '비활성' }
    ]
  }
]

const columns = [
  { key: 'coupon', label: '쿠폰정보', width: '280px' },
  { key: 'discount', label: '할인', width: '120px' },
  { key: 'usage', label: '사용현황', width: '100px' },
  { key: 'validUntil', label: '유효기간', width: '120px' },
  { key: 'status', label: '상태', width: '80px' }
]

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ko-KR').format(value) + '원'
}

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '무기한'
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR')
}

const getCouponStatus = (coupon: Coupon) => {
  if (!coupon.isActive) return 'inactive'
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return 'expired'
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return 'depleted'
  return 'active'
}

const getStatusVariant = (status: string): 'success' | 'destructive' | 'secondary' => {
  const variants: Record<string, 'success' | 'destructive' | 'secondary'> = {
    active: 'success',
    inactive: 'secondary',
    expired: 'destructive',
    depleted: 'destructive'
  }
  return variants[status] || 'secondary'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    active: '활성',
    inactive: '비활성',
    expired: '만료',
    depleted: '소진'
  }
  return labels[status] || status
}

// API 호출
const fetchCoupons = async () => {
  loading.value = true
  try {
    const params: Record<string, string | number> = {
      page: currentPage.value,
      limit: pageSize
    }
    if (searchValue.value) params.search = searchValue.value
    if (filterValues.value.discountType) params.discountType = filterValues.value.discountType
    if (filterValues.value.isActive) params.isActive = filterValues.value.isActive

    const response = await adminApi.get('/admin/coupons', { params })
    if (response.data.success) {
      coupons.value = response.data.data.coupons
      total.value = response.data.data.pagination.total
    }
  } catch (error) {
    console.error('Failed to fetch coupons:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  try {
    const response = await adminApi.get('/admin/coupons/stats')
    if (response.data.success) {
      stats.value = response.data.data
    }
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  }
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchCoupons()
}

const handleSearch = () => {
  currentPage.value = 1
  fetchCoupons()
}

const resetForm = () => {
  formData.value = {
    code: '',
    name: '',
    description: '',
    discountType: 'percentage',
    discountValue: 0,
    minOrderAmount: null,
    maxDiscountAmount: null,
    usageLimit: null,
    userUsageLimit: 1,
    expiresAt: '',
    isActive: true
  }
}

const openCreateModal = () => {
  resetForm()
  showCreateModal.value = true
}

const openEditModal = (coupon: Coupon) => {
  editingCoupon.value = coupon
  formData.value = {
    code: coupon.code,
    name: coupon.name,
    description: coupon.description || '',
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    minOrderAmount: coupon.minOrderAmount,
    maxDiscountAmount: coupon.maxDiscountAmount,
    usageLimit: coupon.usageLimit,
    userUsageLimit: coupon.userUsageLimit,
    expiresAt: coupon.expiresAt ? coupon.expiresAt.split('T')[0] : '',
    isActive: coupon.isActive
  }
  showEditModal.value = true
}

const createCoupon = async () => {
  formLoading.value = true
  try {
    const payload = {
      ...formData.value,
      expiresAt: formData.value.expiresAt || null
    }
    const response = await adminApi.post('/admin/coupons', payload)
    if (response.data.success) {
      showCreateModal.value = false
      await Promise.all([fetchCoupons(), fetchStats()])
      alert('쿠폰이 생성되었습니다.')
    }
  } catch (error: any) {
    alert(error.response?.data?.message || '쿠폰 생성에 실패했습니다.')
  } finally {
    formLoading.value = false
  }
}

const updateCoupon = async () => {
  if (!editingCoupon.value) return
  formLoading.value = true
  try {
    const payload = {
      ...formData.value,
      expiresAt: formData.value.expiresAt || null
    }
    const response = await adminApi.put(`/admin/coupons/${editingCoupon.value.id}`, payload)
    if (response.data.success) {
      showEditModal.value = false
      await fetchCoupons()
      alert('쿠폰이 수정되었습니다.')
    }
  } catch (error: any) {
    alert(error.response?.data?.message || '쿠폰 수정에 실패했습니다.')
  } finally {
    formLoading.value = false
  }
}

const toggleCoupon = async (coupon: Coupon) => {
  try {
    const response = await adminApi.put(`/admin/coupons/${coupon.id}/toggle`)
    if (response.data.success) {
      await Promise.all([fetchCoupons(), fetchStats()])
    }
  } catch (error: any) {
    alert(error.response?.data?.message || '상태 변경에 실패했습니다.')
  }
}

const deleteCoupon = async (coupon: Coupon) => {
  if (!confirm(`'${coupon.name}' 쿠폰을 삭제하시겠습니까?`)) return
  try {
    const response = await adminApi.delete(`/admin/coupons/${coupon.id}`)
    if (response.data.success) {
      await Promise.all([fetchCoupons(), fetchStats()])
      alert('쿠폰이 삭제되었습니다.')
    }
  } catch (error: any) {
    alert(error.response?.data?.message || '쿠폰 삭제에 실패했습니다.')
  }
}

onMounted(() => {
  fetchCoupons()
  fetchStats()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-3xl font-bold text-foreground">쿠폰 관리</h1>
      <p class="text-muted-foreground mt-1">쿠폰을 생성하고 사용 현황을 관리합니다.</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="stats.activeCoupons" label="활성 쿠폰" color="green">
        <template #icon><Ticket :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.totalCoupons" label="전체 쿠폰" color="blue">
        <template #icon><Send :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.totalUsages" label="총 사용 횟수" color="yellow">
        <template #icon><CheckCircle :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.totalDiscountAmount" label="총 할인액" color="red" format="currency">
        <template #icon><Coins :size="24" /></template>
      </StatCard>
    </div>

    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="쿠폰 코드, 쿠폰명으로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
      @search="handleSearch"
    >
      <template #actions>
        <Button @click="openCreateModal">
          <Plus class="h-4 w-4 mr-2" />
          쿠폰 생성
        </Button>
      </template>
    </AdminFilter>

    <AdminTable
      title="쿠폰 목록"
      :columns="columns"
      :data="coupons"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      :loading="loading"
      @page-change="handlePageChange"
    >
      <template #cell-coupon="{ row }">
        <div class="flex flex-col gap-1">
          <span class="text-sm font-medium text-foreground">{{ row.name }}</span>
          <code class="text-xs font-mono text-primary bg-muted px-2 py-0.5 rounded w-fit">
            {{ row.code }}
          </code>
          <span v-if="row.description" class="text-xs text-muted-foreground">{{ row.description }}</span>
        </div>
      </template>

      <template #cell-discount="{ row }">
        <div class="flex flex-col gap-0.5">
          <span v-if="row.discountType === 'percentage'" class="font-medium">{{ row.discountValue }}% 할인</span>
          <span v-else class="font-medium">{{ formatCurrency(row.discountValue) }} 할인</span>
          <span v-if="row.maxDiscountAmount" class="text-xs text-muted-foreground">
            (최대 {{ formatCurrency(row.maxDiscountAmount) }})
          </span>
          <span v-if="row.minOrderAmount" class="text-xs text-muted-foreground">
            {{ formatCurrency(row.minOrderAmount) }} 이상
          </span>
        </div>
      </template>

      <template #cell-usage="{ row }">
        <span class="text-sm">
          {{ row.usedCount }} / {{ row.usageLimit || '∞' }}
        </span>
      </template>

      <template #cell-validUntil="{ row }">
        <span class="text-sm">{{ formatDate(row.expiresAt) }}</span>
      </template>

      <template #cell-status="{ row }">
        <Badge :variant="getStatusVariant(getCouponStatus(row))">
          {{ getStatusLabel(getCouponStatus(row)) }}
        </Badge>
      </template>

      <template #rowActions="{ row }">
        <div class="flex gap-2">
          <Button variant="outline" size="sm" @click="openEditModal(row)">
            수정
          </Button>
          <Button
            :variant="row.isActive ? 'secondary' : 'default'"
            size="sm"
            @click="toggleCoupon(row)"
          >
            {{ row.isActive ? '비활성화' : '활성화' }}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            @click="deleteCoupon(row)"
          >
            삭제
          </Button>
        </div>
      </template>
    </AdminTable>

    <!-- Create Modal -->
    <Dialog v-model:open="showCreateModal">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>쿠폰 생성</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>쿠폰 코드 *</Label>
              <Input v-model="formData.code" placeholder="예: WELCOME10" class="uppercase" />
            </div>
            <div class="space-y-2">
              <Label>쿠폰명 *</Label>
              <Input v-model="formData.name" placeholder="예: 신규 가입 할인" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>설명</Label>
            <Textarea v-model="formData.description" placeholder="쿠폰 설명 (선택)" rows="2" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>할인 유형 *</Label>
              <Select v-model="formData.discountType">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">할인율 (%)</SelectItem>
                  <SelectItem value="fixed">고정 금액 (원)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>할인 값 *</Label>
              <Input v-model.number="formData.discountValue" type="number" :placeholder="formData.discountType === 'percentage' ? '10' : '5000'" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>최소 주문 금액</Label>
              <Input v-model.number="formData.minOrderAmount" type="number" placeholder="30000" />
            </div>
            <div class="space-y-2">
              <Label>최대 할인 금액</Label>
              <Input v-model.number="formData.maxDiscountAmount" type="number" placeholder="10000" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>총 사용 한도</Label>
              <Input v-model.number="formData.usageLimit" type="number" placeholder="무제한" />
            </div>
            <div class="space-y-2">
              <Label>유저당 사용 횟수</Label>
              <Input v-model.number="formData.userUsageLimit" type="number" placeholder="1" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>만료일</Label>
              <Input v-model="formData.expiresAt" type="date" />
            </div>
            <div class="space-y-2 flex items-end">
              <div class="flex items-center space-x-2">
                <Switch v-model:checked="formData.isActive" />
                <Label>활성화</Label>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showCreateModal = false">취소</Button>
          <Button @click="createCoupon" :disabled="formLoading">
            {{ formLoading ? '생성 중...' : '생성' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Edit Modal -->
    <Dialog v-model:open="showEditModal">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>쿠폰 수정</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>쿠폰 코드 *</Label>
              <Input v-model="formData.code" placeholder="예: WELCOME10" class="uppercase" />
            </div>
            <div class="space-y-2">
              <Label>쿠폰명 *</Label>
              <Input v-model="formData.name" placeholder="예: 신규 가입 할인" />
            </div>
          </div>
          <div class="space-y-2">
            <Label>설명</Label>
            <Textarea v-model="formData.description" placeholder="쿠폰 설명 (선택)" rows="2" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>할인 유형 *</Label>
              <Select v-model="formData.discountType">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">할인율 (%)</SelectItem>
                  <SelectItem value="fixed">고정 금액 (원)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>할인 값 *</Label>
              <Input v-model.number="formData.discountValue" type="number" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>최소 주문 금액</Label>
              <Input v-model.number="formData.minOrderAmount" type="number" />
            </div>
            <div class="space-y-2">
              <Label>최대 할인 금액</Label>
              <Input v-model.number="formData.maxDiscountAmount" type="number" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>총 사용 한도</Label>
              <Input v-model.number="formData.usageLimit" type="number" />
            </div>
            <div class="space-y-2">
              <Label>유저당 사용 횟수</Label>
              <Input v-model.number="formData.userUsageLimit" type="number" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>만료일</Label>
              <Input v-model="formData.expiresAt" type="date" />
            </div>
            <div class="space-y-2 flex items-end">
              <div class="flex items-center space-x-2">
                <Switch v-model:checked="formData.isActive" />
                <Label>활성화</Label>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showEditModal = false">취소</Button>
          <Button @click="updateCoupon" :disabled="formLoading">
            {{ formLoading ? '저장 중...' : '저장' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
