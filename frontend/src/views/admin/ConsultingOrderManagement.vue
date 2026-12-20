<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Loader2, Search, Eye, UserCheck, ChevronLeft, ChevronRight, CreditCard, Calendar, Users } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const loading = ref(false)
const orders = ref<any[]>([])
const stats = reactive({
  total: 0,
  pending: 0,
  paid: 0,
  cancelled: 0,
  refunded: 0
})
const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

// 필터
const filters = reactive({
  status: '',
  search: '',
  startDate: '',
  endDate: ''
})

// 상세 모달
const showDetailModal = ref(false)
const selectedOrder = ref<any>(null)
const detailLoading = ref(false)

// 강사 배정 모달
const showAssignModal = ref(false)
const assignForm = reactive({
  instructorId: '',
  totalSessions: 1
})
const instructors = ref<any[]>([])
const classInstructors = ref<any[]>([]) // 클래스별 강사 목록
const assignLoading = ref(false)

// 상태 뱃지
const getStatusBadge = (status: string) => {
  const map: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: '결제대기', variant: 'default' },
    paid: { label: '결제완료', variant: 'outline' },
    cancelled: { label: '취소', variant: 'destructive' },
    refunded: { label: '환불', variant: 'secondary' }
  }
  return map[status] || { label: status, variant: 'default' }
}

// 예약 상태 뱃지
const getBookingStatusBadge = (status: string) => {
  const map: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: '미배정', variant: 'default' },
    matched: { label: '매칭완료', variant: 'outline' },
    in_progress: { label: '진행중', variant: 'secondary' },
    completed: { label: '수업완료', variant: 'outline' },
    cancelled: { label: '취소', variant: 'destructive' }
  }
  return map[status] || { label: status, variant: 'default' }
}

// 목록 조회
const fetchOrders = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams()
    params.append('page', pagination.page.toString())
    params.append('limit', pagination.limit.toString())
    if (filters.status && filters.status !== 'all') params.append('status', filters.status)
    if (filters.search) params.append('search', filters.search)
    if (filters.startDate) params.append('startDate', filters.startDate)
    if (filters.endDate) params.append('endDate', filters.endDate)

    const res = await adminApi.get(`/admin/consulting-orders?${params.toString()}`)
    if (res.data.success) {
      orders.value = res.data.data.orders
      Object.assign(stats, res.data.data.stats)
      Object.assign(pagination, res.data.data.pagination)
    }
  } catch (error) {
    console.error('주문 목록 로드 실패:', error)
  } finally {
    loading.value = false
  }
}

// 상세 조회
const viewDetail = async (order: any) => {
  detailLoading.value = true
  showDetailModal.value = true
  try {
    const res = await adminApi.get(`/admin/consulting-orders/${order.id}`)
    if (res.data.success) {
      selectedOrder.value = res.data.data
    }
  } catch (error) {
    console.error('주문 상세 조회 실패:', error)
  } finally {
    detailLoading.value = false
  }
}

// 강사 목록 조회
const fetchInstructors = async () => {
  try {
    const res = await adminApi.get('/admin/instructors')
    if (res.data.success) {
      instructors.value = res.data.data.instructors || res.data.data || []
    }
  } catch (error) {
    console.error('강사 목록 로드 실패:', error)
  }
}

// 강사 배정 모달 열기
const openAssignModal = async (order: any) => {
  selectedOrder.value = order
  assignForm.instructorId = ''
  assignForm.totalSessions = order.class?.totalSessions || 1

  // 해당 클래스의 강사 목록 가져오기
  if (order.class?.id) {
    try {
      const res = await adminApi.get(`/classes/${order.class.id}`)
      if (res.data.success && res.data.data.instructors) {
        classInstructors.value = res.data.data.instructors
      } else {
        classInstructors.value = []
      }
    } catch (error) {
      console.error('클래스 강사 목록 로드 실패:', error)
      classInstructors.value = []
    }
  } else {
    classInstructors.value = []
  }

  showAssignModal.value = true
}

// 강사 배정 실행
const assignInstructor = async () => {
  if (!assignForm.instructorId) {
    alert('강사를 선택해주세요.')
    return
  }

  assignLoading.value = true
  try {
    const res = await adminApi.post(`/admin/consulting-orders/${selectedOrder.value.id}/assign-instructor`, {
      instructorId: parseInt(assignForm.instructorId),
      totalSessions: assignForm.totalSessions
    })
    if (res.data.success) {
      alert('강사 배정이 완료되었습니다.')
      showAssignModal.value = false
      fetchOrders()
    }
  } catch (error: any) {
    console.error('강사 배정 실패:', error)
    alert(error.response?.data?.message || '강사 배정에 실패했습니다.')
  } finally {
    assignLoading.value = false
  }
}

// 상태 변경
const updateStatus = async (orderId: number, status: string) => {
  if (!confirm(`주문 상태를 "${getStatusBadge(status).label}"로 변경하시겠습니까?`)) return

  try {
    const res = await adminApi.put(`/admin/consulting-orders/${orderId}/status`, { status })
    if (res.data.success) {
      alert('상태가 변경되었습니다.')
      fetchOrders()
      if (showDetailModal.value && selectedOrder.value?.id === orderId) {
        selectedOrder.value.status = status
      }
    }
  } catch (error) {
    console.error('상태 변경 실패:', error)
    alert('상태 변경에 실패했습니다.')
  }
}

// 날짜 포맷
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 금액 포맷
const formatPrice = (price: number) => {
  return (price || 0).toLocaleString() + '원'
}

// 페이지 변경
const changePage = (newPage: number) => {
  if (newPage < 1 || newPage > pagination.totalPages) return
  pagination.page = newPage
  fetchOrders()
}

// 검색
const handleSearch = () => {
  pagination.page = 1
  fetchOrders()
}

// 필터 초기화
const resetFilters = () => {
  filters.status = ''
  filters.search = ''
  filters.startDate = ''
  filters.endDate = ''
  pagination.page = 1
  fetchOrders()
}

onMounted(() => {
  fetchOrders()
  fetchInstructors()
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">컨설팅 결제 관리</h1>
    </div>

    <!-- 통계 카드 -->
    <div class="grid grid-cols-5 gap-4 mb-6">
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">전체</p>
              <p class="text-2xl font-bold">{{ stats.total }}</p>
            </div>
            <CreditCard class="w-8 h-8 text-gray-400" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">결제대기</p>
              <p class="text-2xl font-bold text-yellow-600">{{ stats.pending }}</p>
            </div>
            <Calendar class="w-8 h-8 text-yellow-400" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">결제완료</p>
              <p class="text-2xl font-bold text-green-600">{{ stats.paid }}</p>
            </div>
            <CreditCard class="w-8 h-8 text-green-400" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">취소</p>
              <p class="text-2xl font-bold text-red-600">{{ stats.cancelled }}</p>
            </div>
            <CreditCard class="w-8 h-8 text-red-400" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">환불</p>
              <p class="text-2xl font-bold text-gray-600">{{ stats.refunded }}</p>
            </div>
            <CreditCard class="w-8 h-8 text-gray-400" />
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- 필터 -->
    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="flex gap-4 items-end flex-wrap">
          <div class="flex-1 min-w-[200px]">
            <Label>검색</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="filters.search"
                placeholder="주문번호, 이름, 이메일, 전화번호"
                class="pl-10"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          <div class="w-40">
            <Label>상태</Label>
            <Select v-model="filters.status" @update:model-value="handleSearch">
              <SelectTrigger>
                <SelectValue placeholder="전체" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="pending">결제대기</SelectItem>
                <SelectItem value="paid">결제완료</SelectItem>
                <SelectItem value="cancelled">취소</SelectItem>
                <SelectItem value="refunded">환불</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="w-40">
            <Label>시작일</Label>
            <Input
              v-model="filters.startDate"
              type="date"
            />
          </div>
          <div class="w-40">
            <Label>종료일</Label>
            <Input
              v-model="filters.endDate"
              type="date"
            />
          </div>
          <Button @click="handleSearch">검색</Button>
          <Button variant="outline" @click="resetFilters">초기화</Button>
        </div>
      </CardContent>
    </Card>

    <!-- 목록 -->
    <Card>
      <CardHeader>
        <CardTitle>컨설팅 주문 목록 ({{ pagination.total }}건)</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex items-center justify-center py-20">
          <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[100px]">주문번호</TableHead>
              <TableHead class="w-[150px]">클래스</TableHead>
              <TableHead>주문자</TableHead>
              <TableHead class="w-[120px]">학생정보</TableHead>
              <TableHead class="text-right">결제금액</TableHead>
              <TableHead>결제상태</TableHead>
              <TableHead>수업현황</TableHead>
              <TableHead>배정강사</TableHead>
              <TableHead>주문일</TableHead>
              <TableHead class="w-[120px]">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="order in orders" :key="order.id">
              <TableCell class="font-mono text-xs">{{ order.orderNumber?.slice(-8) || order.id }}</TableCell>
              <TableCell class="max-w-[150px]">
                <span class="font-medium truncate block" :title="order.class?.title">{{ order.class?.title || '-' }}</span>
              </TableCell>
              <TableCell>
                <div>
                  <span class="font-medium">{{ order.user?.name || '-' }}</span>
                </div>
                <div class="text-xs text-gray-500">{{ order.user?.email }}</div>
              </TableCell>
              <TableCell class="max-w-[120px]">
                <div v-if="order.consultingInfo" class="truncate">
                  <span class="font-medium truncate block" :title="order.consultingInfo.studentName">{{ order.consultingInfo.studentName || '-' }}</span>
                  <div class="text-xs text-gray-500 truncate" :title="order.consultingInfo.studentPhone">{{ order.consultingInfo.studentPhone }}</div>
                </div>
                <span v-else class="text-gray-400">-</span>
              </TableCell>
              <TableCell class="text-right font-medium">
                {{ formatPrice(order.finalAmount) }}
              </TableCell>
              <TableCell>
                <Badge :variant="getStatusBadge(order.status).variant">
                  {{ getStatusBadge(order.status).label }}
                </Badge>
              </TableCell>
              <TableCell>
                <div v-if="order.booking">
                  <Badge :variant="getBookingStatusBadge(order.booking.status).variant" class="mb-1">
                    {{ getBookingStatusBadge(order.booking.status).label }}
                  </Badge>
                  <div class="text-xs text-gray-500">
                    {{ order.booking.completedSessions }}/{{ order.booking.totalSessions }}회
                  </div>
                </div>
                <span v-else class="text-gray-400">미배정</span>
              </TableCell>
              <TableCell>
                <span v-if="order.booking?.instructorName">
                  {{ order.booking.instructorName }}
                </span>
                <span v-else class="text-gray-400">-</span>
              </TableCell>
              <TableCell class="text-sm">{{ formatDate(order.createdAt) }}</TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="viewDetail(order)" title="상세보기">
                    <Eye class="w-4 h-4" />
                  </Button>
                  <Button
                    v-if="order.status === 'paid' && (!order.booking || order.booking.status === 'pending')"
                    variant="ghost"
                    size="icon"
                    @click="openAssignModal(order)"
                    title="강사 배정"
                  >
                    <UserCheck class="w-4 h-4 text-blue-600" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="orders.length === 0">
              <TableCell colspan="10" class="text-center py-10 text-gray-500">
                주문 내역이 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <!-- 페이지네이션 -->
        <div v-if="pagination.totalPages > 1" class="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="icon"
            :disabled="pagination.page === 1"
            @click="changePage(pagination.page - 1)"
          >
            <ChevronLeft class="w-4 h-4" />
          </Button>
          <span class="text-sm text-gray-600">
            {{ pagination.page }} / {{ pagination.totalPages }}
          </span>
          <Button
            variant="outline"
            size="icon"
            :disabled="pagination.page === pagination.totalPages"
            @click="changePage(pagination.page + 1)"
          >
            <ChevronRight class="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- 상세 모달 -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>주문 상세</DialogTitle>
        </DialogHeader>

        <div v-if="detailLoading" class="flex items-center justify-center py-10">
          <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
        </div>

        <div v-else-if="selectedOrder" class="space-y-4">
          <!-- 주문 기본 정보 -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <h4 class="font-semibold mb-3">주문 정보</h4>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span class="text-gray-500">주문번호:</span>
                <span class="ml-2 font-mono">{{ selectedOrder.orderNumber }}</span>
              </div>
              <div>
                <span class="text-gray-500">상태:</span>
                <Badge :variant="getStatusBadge(selectedOrder.status).variant" class="ml-2">
                  {{ getStatusBadge(selectedOrder.status).label }}
                </Badge>
              </div>
              <div>
                <span class="text-gray-500">주문일:</span>
                <span class="ml-2">{{ formatDate(selectedOrder.createdAt) }}</span>
              </div>
              <div>
                <span class="text-gray-500">결제일:</span>
                <span class="ml-2">{{ formatDate(selectedOrder.paidAt) }}</span>
              </div>
            </div>
          </div>

          <!-- 결제 정보 -->
          <div class="p-4 bg-blue-50 rounded-lg">
            <h4 class="font-semibold mb-3">결제 정보</h4>
            <div class="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span class="text-gray-500">총 금액:</span>
                <span class="ml-2">{{ formatPrice(selectedOrder.totalAmount) }}</span>
              </div>
              <div>
                <span class="text-gray-500">할인:</span>
                <span class="ml-2 text-red-500">-{{ formatPrice(selectedOrder.discountAmount) }}</span>
              </div>
              <div>
                <span class="text-gray-500">최종 결제:</span>
                <span class="ml-2 font-bold">{{ formatPrice(selectedOrder.finalAmount) }}</span>
              </div>
            </div>
            <div v-if="selectedOrder.payments?.length > 0" class="mt-3 pt-3 border-t border-blue-200">
              <div class="text-sm">
                <span class="text-gray-500">결제수단:</span>
                <span class="ml-2">{{ selectedOrder.payments[0].method }}</span>
                <span v-if="selectedOrder.payments[0].cardCompany" class="ml-2">
                  ({{ selectedOrder.payments[0].cardCompany }} *{{ selectedOrder.payments[0].cardLast4 }})
                </span>
              </div>
            </div>
          </div>

          <!-- 클래스 정보 -->
          <div class="p-4 bg-purple-50 rounded-lg">
            <h4 class="font-semibold mb-3">클래스 정보</h4>
            <div class="text-sm">
              <p class="font-medium">{{ selectedOrder.class?.title || '-' }}</p>
              <p class="text-gray-500">{{ selectedOrder.class?.category }}</p>
              <p class="text-gray-500">기본가: {{ formatPrice(selectedOrder.class?.price) }}</p>
            </div>
          </div>

          <!-- 주문자 정보 -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <h4 class="font-semibold mb-3">주문자 정보</h4>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span class="text-gray-500">이름:</span>
                <span class="ml-2">{{ selectedOrder.user?.name || '-' }}</span>
              </div>
              <div>
                <span class="text-gray-500">이메일:</span>
                <span class="ml-2">{{ selectedOrder.user?.email }}</span>
              </div>
              <div>
                <span class="text-gray-500">연락처:</span>
                <span class="ml-2">{{ selectedOrder.user?.phone || '-' }}</span>
              </div>
              <div>
                <span class="text-gray-500">닉네임:</span>
                <span class="ml-2">{{ selectedOrder.user?.nickname || '-' }}</span>
              </div>
            </div>
          </div>

          <!-- 컨설팅 정보 -->
          <div v-if="selectedOrder.consultingInfo" class="p-4 bg-green-50 rounded-lg">
            <h4 class="font-semibold mb-3">학생/컨설팅 정보</h4>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span class="text-gray-500">학생 이름:</span>
                <span class="ml-2">{{ selectedOrder.consultingInfo.studentName || '-' }}</span>
              </div>
              <div>
                <span class="text-gray-500">학생 연락처:</span>
                <span class="ml-2">{{ selectedOrder.consultingInfo.studentPhone || '-' }}</span>
              </div>
              <div>
                <span class="text-gray-500">학교:</span>
                <span class="ml-2">{{ selectedOrder.consultingInfo.infoField1 || '-' }}</span>
              </div>
              <div>
                <span class="text-gray-500">학년:</span>
                <span class="ml-2">{{ selectedOrder.consultingInfo.infoField2 || '-' }}</span>
              </div>
              <div>
                <span class="text-gray-500">희망 전공:</span>
                <span class="ml-2">{{ selectedOrder.consultingInfo.infoField3 || '-' }}</span>
              </div>
              <div>
                <span class="text-gray-500">목표 대학:</span>
                <span class="ml-2">{{ selectedOrder.consultingInfo.infoField4 || '-' }}</span>
              </div>
            </div>
            <div v-if="selectedOrder.consultingInfo.infoField5" class="mt-3">
              <span class="text-gray-500 text-sm">현재 상황:</span>
              <p class="mt-1 text-sm">{{ selectedOrder.consultingInfo.infoField5 }}</p>
            </div>
            <div v-if="selectedOrder.consultingInfo.infoField6" class="mt-3">
              <span class="text-gray-500 text-sm">추가 정보:</span>
              <p class="mt-1 text-sm whitespace-pre-wrap">{{ selectedOrder.consultingInfo.infoField6 }}</p>
            </div>
          </div>

          <!-- 예약/수업 정보 -->
          <div v-if="selectedOrder.bookings?.length > 0" class="p-4 bg-yellow-50 rounded-lg">
            <h4 class="font-semibold mb-3">수업 정보</h4>
            <div v-for="booking in selectedOrder.bookings" :key="booking.id" class="space-y-2">
              <div class="flex items-center gap-2">
                <Badge :variant="getBookingStatusBadge(booking.status).variant">
                  {{ getBookingStatusBadge(booking.status).label }}
                </Badge>
                <span class="text-sm">
                  강사: {{ booking.instructor?.displayName || booking.instructor?.user?.name || '-' }}
                </span>
              </div>
              <div class="text-sm text-gray-500">
                매칭일: {{ formatDate(booking.matchedAt) }}
              </div>
              <div v-if="booking.sessions?.length > 0" class="mt-2">
                <p class="text-sm font-medium mb-2">세션 목록 ({{ booking.sessions.filter((s: any) => s.status === 'completed').length }}/{{ booking.sessions.length }}회 완료)</p>
                <div class="space-y-1">
                  <div v-for="session in booking.sessions" :key="session.id" class="flex items-center gap-2 text-sm">
                    <span class="w-16">{{ session.sessionNumber }}회차</span>
                    <Badge variant="outline" class="text-xs">
                      {{ session.status === 'completed' ? '완료' : session.status === 'scheduled' ? '예정' : session.status }}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 상태 변경 버튼 -->
          <div class="flex gap-2 pt-4 border-t">
            <Button
              v-if="selectedOrder.status === 'paid' && (!selectedOrder.bookings?.length || selectedOrder.bookings?.every(b => b.status === 'pending'))"
              @click="openAssignModal(selectedOrder); showDetailModal = false"
            >
              <UserCheck class="w-4 h-4 mr-2" />
              강사 배정
            </Button>
            <Button
              v-if="selectedOrder.status === 'pending'"
              variant="outline"
              @click="updateStatus(selectedOrder.id, 'cancelled')"
            >
              주문 취소
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <!-- 강사 배정 모달 -->
    <Dialog v-model:open="showAssignModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>강사 배정</DialogTitle>
          <DialogDescription>
            주문 #{{ selectedOrder?.orderNumber?.slice(-8) }}에 강사를 배정합니다.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4">
          <div>
            <Label>강사 선택 *</Label>
            <Select v-model="assignForm.instructorId" :disabled="classInstructors.length === 0">
              <SelectTrigger>
                <SelectValue :placeholder="classInstructors.length === 0 ? '이 클래스에 등록된 강사가 없습니다' : '강사를 선택하세요'" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="instructor in classInstructors"
                  :key="instructor.id"
                  :value="instructor.id.toString()"
                >
                  {{ instructor.displayName || instructor.user?.name || `강사 #${instructor.id}` }}
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="classInstructors.length === 0" class="text-sm text-red-500 mt-1">
              이 클래스에 강사를 먼저 등록해주세요.
            </p>
          </div>

          <div>
            <Label>총 수업 횟수</Label>
            <Input
              v-model.number="assignForm.totalSessions"
              type="number"
              min="1"
              max="100"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showAssignModal = false">취소</Button>
          <Button @click="assignInstructor" :disabled="assignLoading">
            <Loader2 v-if="assignLoading" class="w-4 h-4 mr-2 animate-spin" />
            배정 완료
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
