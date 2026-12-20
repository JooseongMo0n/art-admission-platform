<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
import { Loader2, Search, Eye, UserCheck, Trash2, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const loading = ref(false)
const requests = ref<any[]>([])
const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

// 필터
const filters = reactive({
  status: '',
  search: ''
})

// 상세 모달
const showDetailModal = ref(false)
const selectedRequest = ref<any>(null)

// 매칭 모달
const showMatchModal = ref(false)
const matchForm = reactive({
  instructorId: '',
  totalSessions: 1,
  price: 0
})
const instructors = ref<any[]>([])
const matchingLoading = ref(false)

// 상태 뱃지 색상
const getStatusBadge = (status: string) => {
  const map: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: '대기중', variant: 'default' },
    contacted: { label: '연락완료', variant: 'secondary' },
    paid: { label: '결제완료', variant: 'outline' },
    matched: { label: '매칭완료', variant: 'outline' },
    completed: { label: '수업완료', variant: 'outline' },
    cancelled: { label: '취소', variant: 'destructive' }
  }
  return map[status] || { label: status, variant: 'default' }
}

// 결제 상태 뱃지
const getPaymentBadge = (order: any) => {
  if (!order) return { label: '미결제', variant: 'destructive' as const }
  const map: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    PENDING: { label: '결제대기', variant: 'default' },
    PAID: { label: '결제완료', variant: 'outline' },
    CANCELLED: { label: '결제취소', variant: 'destructive' },
    REFUNDED: { label: '환불완료', variant: 'secondary' }
  }
  return map[order.status] || { label: order.status, variant: 'default' }
}

// 전형 타입 변환
const getAdmissionTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    jungsi: '정시',
    susi: '수시'
  }
  return map[type] || type
}

// 목록 조회
const fetchRequests = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams()
    params.append('page', pagination.page.toString())
    params.append('limit', pagination.limit.toString())
    if (filters.status && filters.status !== 'all') params.append('status', filters.status)
    if (filters.search) params.append('search', filters.search)

    const res = await adminApi.get(`/admin/classes/consulting-requests?${params.toString()}`)
    if (res.data.success) {
      requests.value = res.data.data.requests
      Object.assign(pagination, res.data.data.pagination)
    }
  } catch (error) {
    console.error('상담 신청 목록 로드 실패:', error)
  } finally {
    loading.value = false
  }
}

// 상세 조회
const viewDetail = async (request: any) => {
  try {
    const res = await adminApi.get(`/admin/classes/consulting-requests/${request.id}`)
    if (res.data.success) {
      selectedRequest.value = res.data.data
      showDetailModal.value = true
    }
  } catch (error) {
    console.error('상담 신청 상세 조회 실패:', error)
  }
}

// 상태 업데이트
const updateStatus = async (requestId: number, status: string, adminNote?: string) => {
  try {
    const res = await adminApi.put(`/admin/classes/consulting-requests/${requestId}`, {
      status,
      adminNote
    })
    if (res.data.success) {
      alert('상태가 업데이트되었습니다.')
      fetchRequests()
      if (showDetailModal.value) {
        selectedRequest.value.status = status
      }
    }
  } catch (error) {
    console.error('상태 업데이트 실패:', error)
    alert('상태 업데이트에 실패했습니다.')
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

// 매칭 모달 열기
const openMatchModal = (request: any) => {
  selectedRequest.value = request
  matchForm.instructorId = ''
  matchForm.totalSessions = 1
  matchForm.price = request.class?.price || 0
  showMatchModal.value = true
}

// 강사 매칭 실행
const matchInstructor = async () => {
  if (!matchForm.instructorId) {
    alert('강사를 선택해주세요.')
    return
  }

  matchingLoading.value = true
  try {
    const res = await adminApi.post(`/admin/classes/consulting-requests/${selectedRequest.value.id}/match`, {
      instructorId: parseInt(matchForm.instructorId),
      totalSessions: matchForm.totalSessions,
      price: matchForm.price
    })
    if (res.data.success) {
      alert('강사 매칭이 완료되었습니다.')
      showMatchModal.value = false
      fetchRequests()
    }
  } catch (error: any) {
    console.error('강사 매칭 실패:', error)
    alert(error.response?.data?.message || '강사 매칭에 실패했습니다.')
  } finally {
    matchingLoading.value = false
  }
}

// 삭제
const deleteRequest = async (requestId: number) => {
  if (!confirm('정말 삭제하시겠습니까?')) return

  try {
    const res = await adminApi.delete(`/admin/classes/consulting-requests/${requestId}`)
    if (res.data.success) {
      alert('삭제되었습니다.')
      fetchRequests()
    }
  } catch (error) {
    console.error('삭제 실패:', error)
    alert('삭제에 실패했습니다.')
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

// 페이지 변경
const changePage = (newPage: number) => {
  if (newPage < 1 || newPage > pagination.totalPages) return
  pagination.page = newPage
  fetchRequests()
}

// 검색
const handleSearch = () => {
  pagination.page = 1
  fetchRequests()
}

onMounted(() => {
  fetchRequests()
  fetchInstructors()
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">상담 신청 관리</h1>
    </div>

    <!-- 필터 -->
    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="flex gap-4 items-end">
          <div class="flex-1">
            <Label>검색</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                v-model="filters.search"
                placeholder="이름 또는 전화번호 검색"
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
                <SelectItem value="pending">대기중</SelectItem>
                <SelectItem value="contacted">연락완료</SelectItem>
                <SelectItem value="paid">결제완료</SelectItem>
                <SelectItem value="matched">매칭완료</SelectItem>
                <SelectItem value="completed">수업완료</SelectItem>
                <SelectItem value="cancelled">취소</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button @click="handleSearch">검색</Button>
        </div>
      </CardContent>
    </Card>

    <!-- 목록 -->
    <Card>
      <CardHeader>
        <CardTitle>상담 신청 목록 ({{ pagination.total }}건)</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex items-center justify-center py-20">
          <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[80px]">ID</TableHead>
              <TableHead>클래스</TableHead>
              <TableHead>신청자</TableHead>
              <TableHead>연락처</TableHead>
              <TableHead>전형</TableHead>
              <TableHead>결제</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>배정강사</TableHead>
              <TableHead>신청일</TableHead>
              <TableHead class="w-[150px]">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="request in requests" :key="request.id">
              <TableCell>{{ request.id }}</TableCell>
              <TableCell>
                <span class="font-medium">{{ request.class?.title || '-' }}</span>
              </TableCell>
              <TableCell>
                <div>
                  <span class="font-medium">{{ request.name }}</span>
                  <span v-if="request.user" class="text-xs text-gray-500 ml-1">(회원)</span>
                </div>
                <div class="text-xs text-gray-500">{{ request.grade }}</div>
              </TableCell>
              <TableCell>{{ request.phone }}</TableCell>
              <TableCell>{{ getAdmissionTypeLabel(request.admissionType) }}</TableCell>
              <TableCell>
                <Badge :variant="getPaymentBadge(request.order).variant">
                  {{ getPaymentBadge(request.order).label }}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge :variant="getStatusBadge(request.status).variant">
                  {{ getStatusBadge(request.status).label }}
                </Badge>
              </TableCell>
              <TableCell>
                <span v-if="request.matchedInstructor">
                  {{ request.matchedInstructor.displayName || request.matchedInstructor.user?.name || '-' }}
                </span>
                <span v-else class="text-gray-400">-</span>
              </TableCell>
              <TableCell>{{ formatDate(request.createdAt) }}</TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="viewDetail(request)" title="상세보기">
                    <Eye class="w-4 h-4" />
                  </Button>
                  <Button
                    v-if="request.order?.status === 'PAID' && !request.bookingId"
                    variant="ghost"
                    size="icon"
                    @click="openMatchModal(request)"
                    title="강사 매칭"
                  >
                    <UserCheck class="w-4 h-4 text-blue-600" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="deleteRequest(request.id)" title="삭제">
                    <Trash2 class="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="requests.length === 0">
              <TableCell colspan="10" class="text-center py-10 text-gray-500">
                상담 신청이 없습니다.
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
      <DialogContent class="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>상담 신청 상세</DialogTitle>
        </DialogHeader>

        <div v-if="selectedRequest" class="space-y-4">
          <!-- 클래스 정보 -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <h4 class="font-semibold mb-2">클래스 정보</h4>
            <p>{{ selectedRequest.class?.title || '-' }}</p>
            <p class="text-sm text-gray-500" v-if="selectedRequest.class?.price">
              가격: {{ selectedRequest.class.price.toLocaleString() }}원
            </p>
          </div>

          <!-- 결제 정보 -->
          <div class="p-4 bg-blue-50 rounded-lg">
            <h4 class="font-semibold mb-2">결제 정보</h4>
            <div v-if="selectedRequest.order">
              <div class="flex items-center gap-2">
                <Badge :variant="getPaymentBadge(selectedRequest.order).variant">
                  {{ getPaymentBadge(selectedRequest.order).label }}
                </Badge>
                <span class="text-sm">{{ selectedRequest.order.finalAmount?.toLocaleString() }}원</span>
              </div>
              <p class="text-xs text-gray-500 mt-1" v-if="selectedRequest.order.paidAt">
                결제일: {{ formatDate(selectedRequest.order.paidAt) }}
              </p>
            </div>
            <p v-else class="text-gray-500">결제 정보 없음</p>
          </div>

          <!-- 매칭 정보 -->
          <div v-if="selectedRequest.matchedInstructor || selectedRequest.booking" class="p-4 bg-green-50 rounded-lg">
            <h4 class="font-semibold mb-2">매칭 정보</h4>
            <p v-if="selectedRequest.matchedInstructor">
              강사: {{ selectedRequest.matchedInstructor.displayName || selectedRequest.matchedInstructor.user?.name }}
            </p>
            <p v-if="selectedRequest.booking" class="text-sm text-gray-600">
              수업 상태: {{ selectedRequest.booking.status }}
              ({{ selectedRequest.booking.remainingSessions }}/{{ selectedRequest.booking.totalSessions }}회 남음)
            </p>
          </div>

          <!-- 신청자 정보 -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label class="text-gray-500">이름</Label>
              <p class="font-medium">{{ selectedRequest.name }}</p>
            </div>
            <div>
              <Label class="text-gray-500">연락처</Label>
              <p class="font-medium">{{ selectedRequest.phone }}</p>
            </div>
            <div>
              <Label class="text-gray-500">학년/나이</Label>
              <p>{{ selectedRequest.grade }}</p>
            </div>
            <div>
              <Label class="text-gray-500">지역</Label>
              <p>{{ selectedRequest.region }}</p>
            </div>
            <div>
              <Label class="text-gray-500">전형</Label>
              <p>{{ getAdmissionTypeLabel(selectedRequest.admissionType) }}</p>
            </div>
            <div>
              <Label class="text-gray-500">상태</Label>
              <Badge :variant="getStatusBadge(selectedRequest.status).variant">
                {{ getStatusBadge(selectedRequest.status).label }}
              </Badge>
            </div>
          </div>

          <!-- 희망 컨설팅 -->
          <div>
            <Label class="text-gray-500">희망 컨설팅</Label>
            <p class="whitespace-pre-wrap">{{ selectedRequest.consultingRequest }}</p>
          </div>

          <!-- 선호 일정 -->
          <div>
            <Label class="text-gray-500">선호 일정</Label>
            <p class="whitespace-pre-wrap">{{ selectedRequest.schedule }}</p>
          </div>

          <!-- 기타 문의 -->
          <div v-if="selectedRequest.message">
            <Label class="text-gray-500">기타 문의</Label>
            <p class="whitespace-pre-wrap">{{ selectedRequest.message }}</p>
          </div>

          <!-- 관리자 메모 -->
          <div>
            <Label class="text-gray-500">관리자 메모</Label>
            <Textarea
              v-model="selectedRequest.adminNote"
              placeholder="관리자 메모를 입력하세요"
              rows="3"
            />
          </div>

          <!-- 상태 변경 버튼 -->
          <div class="flex gap-2 pt-4 border-t">
            <Button
              v-if="selectedRequest.status === 'pending'"
              variant="outline"
              @click="updateStatus(selectedRequest.id, 'contacted', selectedRequest.adminNote)"
            >
              연락완료로 변경
            </Button>
            <Button
              v-if="selectedRequest.order?.status === 'PAID' && !selectedRequest.bookingId"
              @click="openMatchModal(selectedRequest); showDetailModal = false"
            >
              <UserCheck class="w-4 h-4 mr-2" />
              강사 매칭
            </Button>
            <Button
              v-if="selectedRequest.status === 'matched'"
              variant="outline"
              @click="updateStatus(selectedRequest.id, 'completed', selectedRequest.adminNote)"
            >
              수업완료 처리
            </Button>
            <Button
              v-if="selectedRequest.status !== 'cancelled' && selectedRequest.status !== 'completed'"
              variant="destructive"
              @click="updateStatus(selectedRequest.id, 'cancelled', selectedRequest.adminNote)"
            >
              취소 처리
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <!-- 매칭 모달 -->
    <Dialog v-model:open="showMatchModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>강사 매칭</DialogTitle>
          <DialogDescription>
            {{ selectedRequest?.name }}님의 상담 신청에 강사를 매칭합니다.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4">
          <div>
            <Label>강사 선택 *</Label>
            <Select v-model="matchForm.instructorId">
              <SelectTrigger>
                <SelectValue placeholder="강사를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="instructor in instructors"
                  :key="instructor.id"
                  :value="instructor.id.toString()"
                >
                  {{ instructor.displayName || instructor.user?.name || `강사 #${instructor.id}` }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>총 수업 횟수</Label>
            <Input
              v-model.number="matchForm.totalSessions"
              type="number"
              min="1"
            />
          </div>

          <div>
            <Label>결제 금액</Label>
            <Input
              v-model.number="matchForm.price"
              type="number"
              min="0"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showMatchModal = false">취소</Button>
          <Button @click="matchInstructor" :disabled="matchingLoading">
            <Loader2 v-if="matchingLoading" class="w-4 h-4 mr-2 animate-spin" />
            매칭 완료
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
