<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import StatCard from '@/components/admin/StatCard.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Users, GraduationCap, Coins, Clock, Megaphone, Ticket, BarChart3, ClipboardList, ChevronRight } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

// Stats data
const stats = ref({
  totalUsers: 0,
  totalInstructors: 0,
  monthlyRevenue: 0,
  pendingCount: 0
})

// Recent data
const recentUsers = ref<any[]>([])
const pendingInstructors = ref<any[]>([])
const recentRefunds = ref<any[]>([])
const loading = ref(true)

// Fetch dashboard data
const fetchDashboardData = async () => {
  try {
    loading.value = true
    const response = await adminApi.get('/admin/dashboard')
    if (response.data.success) {
      const data = response.data.data
      stats.value = data.stats
      recentUsers.value = data.recentUsers
      pendingInstructors.value = data.pendingInstructors
      recentRefunds.value = data.recentRefunds
    }
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchDashboardData()
})

const quickActions = [
  { to: '/admin/notifications', icon: Megaphone, title: '공지 발송', description: '전체 회원에게 알림' },
  { to: '/admin/coupons', icon: Ticket, title: '쿠폰 생성', description: '새 쿠폰 만들기' },
  { to: '/admin/statistics', icon: BarChart3, title: '통계 보기', description: '상세 데이터 분석' },
  { to: '/admin/audit-logs', icon: ClipboardList, title: '활동 로그', description: '관리자 작업 기록' },
]

const getRoleLabel = (role: string) => {
  const labels: Record<string, string> = {
    student: '학생',
    instructor: '강사',
    academy: '학원',
    admin: '관리자'
  }
  return labels[role] || role
}

const getRoleVariant = (role: string): 'default' | 'secondary' | 'outline' => {
  const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
    student: 'secondary',
    instructor: 'default',
    academy: 'outline',
    admin: 'default'
  }
  return variants[role] || 'secondary'
}

const getStatusVariant = (status: string): 'warning' | 'success' | 'neutral' => {
  const variants: Record<string, 'warning' | 'success' | 'neutral'> = {
    pending: 'warning',
    approved: 'success',
    completed: 'neutral'
  }
  return variants[status] || 'neutral'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '대기중',
    approved: '승인',
    completed: '완료'
  }
  return labels[status] || status
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    maximumFractionDigits: 0
  }).format(value)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-3xl font-bold text-foreground">대시보드</h1>
      <p class="text-muted-foreground mt-1">Art Admission 관리자 대시보드입니다.</p>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard
        :value="stats.totalUsers"
        label="총 회원수"
        color="blue"
      >
        <template #icon>
          <Users :size="24" />
        </template>
      </StatCard>
      <StatCard
        :value="stats.totalInstructors"
        label="강사 수"
        color="green"
      >
        <template #icon>
          <GraduationCap :size="24" />
        </template>
      </StatCard>
      <StatCard
        :value="stats.monthlyRevenue"
        label="이번 달 매출"
        color="yellow"
        format="currency"
      >
        <template #icon>
          <Coins :size="24" />
        </template>
      </StatCard>
      <StatCard
        :value="stats.pendingCount"
        label="처리 대기"
        color="red"
      >
        <template #icon>
          <Clock :size="24" />
        </template>
      </StatCard>
    </div>

    <!-- Content Grid -->
    <div class="grid grid-cols-2 gap-6">
      <!-- Recent Users -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between pb-4">
          <CardTitle class="text-lg">최근 가입 회원</CardTitle>
          <RouterLink to="/admin/users">
            <Button variant="ghost" size="sm">
              전체보기
              <ChevronRight class="h-4 w-4 ml-1" />
            </Button>
          </RouterLink>
        </CardHeader>
        <CardContent class="pt-0">
          <Table v-if="recentUsers.length > 0">
            <TableHeader>
              <TableRow>
                <TableHead>이름</TableHead>
                <TableHead>이메일</TableHead>
                <TableHead>역할</TableHead>
                <TableHead>가입일</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="user in recentUsers" :key="user.id">
                <TableCell class="font-medium">{{ user.name }}</TableCell>
                <TableCell class="text-muted-foreground">{{ user.email }}</TableCell>
                <TableCell>
                  <Badge :variant="getRoleVariant(user.role)">
                    {{ getRoleLabel(user.role) }}
                  </Badge>
                </TableCell>
                <TableCell class="text-muted-foreground">{{ user.createdAt }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Users class="h-10 w-10 mb-2 opacity-50" />
            <p class="text-sm">최근 가입한 회원이 없습니다</p>
          </div>
        </CardContent>
      </Card>

      <!-- Pending Approvals -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between pb-4">
          <CardTitle class="text-lg">승인 대기 강사</CardTitle>
          <RouterLink to="/admin/instructors">
            <Button variant="ghost" size="sm">
              전체보기
              <ChevronRight class="h-4 w-4 ml-1" />
            </Button>
          </RouterLink>
        </CardHeader>
        <CardContent class="pt-0">
          <Table v-if="pendingInstructors.length > 0">
            <TableHeader>
              <TableRow>
                <TableHead>이름</TableHead>
                <TableHead>전문분야</TableHead>
                <TableHead>신청일</TableHead>
                <TableHead>상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="instructor in pendingInstructors" :key="instructor.id">
                <TableCell class="font-medium">{{ instructor.name }}</TableCell>
                <TableCell>{{ instructor.expertise }}</TableCell>
                <TableCell class="text-muted-foreground">{{ instructor.appliedAt }}</TableCell>
                <TableCell>
                  <Badge variant="warning">대기중</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <GraduationCap class="h-10 w-10 mb-2 opacity-50" />
            <p class="text-sm">승인 대기 중인 강사가 없습니다</p>
          </div>
        </CardContent>
      </Card>

      <!-- Recent Refunds -->
      <Card>
        <CardHeader class="flex flex-row items-center justify-between pb-4">
          <CardTitle class="text-lg">최근 환불 요청</CardTitle>
          <RouterLink to="/admin/refunds">
            <Button variant="ghost" size="sm">
              전체보기
              <ChevronRight class="h-4 w-4 ml-1" />
            </Button>
          </RouterLink>
        </CardHeader>
        <CardContent class="pt-0">
          <Table v-if="recentRefunds.length > 0">
            <TableHeader>
              <TableRow>
                <TableHead>주문번호</TableHead>
                <TableHead>회원</TableHead>
                <TableHead>금액</TableHead>
                <TableHead>상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="refund in recentRefunds" :key="refund.id">
                <TableCell class="font-medium">{{ refund.orderId }}</TableCell>
                <TableCell>{{ refund.userName }}</TableCell>
                <TableCell class="text-destructive font-medium">{{ formatCurrency(refund.amount) }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusVariant(refund.status)">
                    {{ getStatusLabel(refund.status) }}
                  </Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div v-else class="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Coins class="h-10 w-10 mb-2 opacity-50" />
            <p class="text-sm">환불 요청이 없습니다</p>
          </div>
        </CardContent>
      </Card>

      <!-- Quick Actions -->
      <Card>
        <CardHeader class="pb-4">
          <CardTitle class="text-lg">빠른 작업</CardTitle>
        </CardHeader>
        <CardContent class="pt-0">
          <div class="flex flex-col gap-3">
            <RouterLink
              v-for="action in quickActions"
              :key="action.to"
              :to="action.to"
              class="flex items-center gap-4 p-4 bg-muted/50 hover:bg-muted rounded-lg transition-colors"
            >
              <div class="flex items-center justify-center text-muted-foreground">
                <component :is="action.icon" :size="20" />
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-sm font-semibold text-foreground">{{ action.title }}</span>
                <span class="text-xs text-muted-foreground">{{ action.description }}</span>
              </div>
            </RouterLink>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
