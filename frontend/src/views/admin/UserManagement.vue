<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import AdminFilter from '@/components/admin/AdminFilter.vue'
import AdminTable from '@/components/admin/AdminTable.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Download, Users } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const searchValue = ref('')
const filterValues = ref<Record<string, string>>({})
const selectedItems = ref<any[]>([])
const currentPage = ref(1)
const pageSize = 10
const total = ref(0)
const loading = ref(false)
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const filters = [
  {
    key: 'role',
    label: '역할 선택',
    options: [
      { value: 'student', label: '학생' },
      { value: 'teacher', label: '강사(비계약)' },
      { value: 'instructor', label: '강사(계약)' },
      { value: 'academy', label: '학원' },
      { value: 'admin', label: '관리자' }
    ]
  },
  {
    key: 'status',
    label: '상태 선택',
    options: [
      { value: 'active', label: '활성' },
      { value: 'inactive', label: '비활성' },
      { value: 'suspended', label: '정지' }
    ]
  }
]

const columns = [
  { key: 'name', label: '회원정보', width: '280px' },
  { key: 'role', label: '역할', width: '100px' },
  { key: 'phone', label: '연락처', width: '140px' },
  { key: 'status', label: '상태', width: '100px' },
  { key: 'createdAt', label: '가입일', width: '120px' }
]

const users = ref<any[]>([])

// API: 회원 목록 조회
const fetchUsers = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(currentPage.value),
      limit: String(pageSize)
    })

    if (searchValue.value) {
      params.append('search', searchValue.value)
    }
    if (filterValues.value.role) {
      params.append('role', filterValues.value.role)
    }
    if (filterValues.value.status) {
      params.append('status', filterValues.value.status)
    }

    const response = await adminApi.get(`/admin/users?${params}`)

    if (response.data.success) {
      users.value = response.data.data.users
      total.value = response.data.data.pagination.total
    }
  } catch (error) {
    console.error('Fetch users error:', error)
  } finally {
    loading.value = false
  }
}

// 검색 디바운스
watch(searchValue, () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    fetchUsers()
  }, 300)
})

// 필터 변경 감지
watch(filterValues, () => {
  currentPage.value = 1
  fetchUsers()
}, { deep: true })

onMounted(() => {
  fetchUsers()
})

const getRoleLabel = (role: string) => {
  const labels: Record<string, string> = {
    student: '학생',
    teacher: '강사(비계약)',
    instructor: '강사(계약)',
    academy: '학원',
    admin: '관리자'
  }
  return labels[role] || role
}

const getRoleVariant = (role: string): 'default' | 'secondary' | 'outline' | 'destructive' => {
  const variants: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
    student: 'secondary',
    teacher: 'outline',
    instructor: 'default',
    academy: 'outline',
    admin: 'destructive'
  }
  return variants[role] || 'secondary'
}

const getStatusVariant = (status: string): 'success' | 'warning' | 'destructive' | 'neutral' => {
  const variants: Record<string, 'success' | 'warning' | 'destructive' | 'neutral'> = {
    active: 'success',
    inactive: 'neutral',
    suspended: 'destructive'
  }
  return variants[status] || 'neutral'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    active: '활성',
    inactive: '비활성',
    suspended: '정지'
  }
  return labels[status] || status
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchUsers()
}

const viewUser = (user: any) => {
  console.log('View user:', user)
}

// API: 회원 상태 변경
const toggleUserStatus = async (user: any) => {
  try {
    const newStatus = user.status === 'active' ? 'suspended' : 'active'
    const response = await adminApi.put(`/admin/users/${user.id}/status`, {
      status: newStatus
    })

    if (response.data.success) {
      user.status = newStatus
    }
  } catch (error: any) {
    console.error('Toggle status error:', error)
    alert(error.response?.data?.message || '상태 변경 중 오류가 발생했습니다.')
  }
}

// API: 역할 변경 (teacher → instructor)
const upgradeToInstructor = async (user: any) => {
  if (!confirm(`${user.name || user.email}님을 계약 강사(instructor)로 승급하시겠습니까?`)) {
    return
  }

  try {
    const response = await adminApi.put(`/admin/users/${user.id}/role`, {
      newRole: 'instructor'
    })

    if (response.data.success) {
      user.role = 'instructor'
      alert('계약 강사로 승급되었습니다.')
    }
  } catch (error: any) {
    console.error('Upgrade role error:', error)
    alert(error.response?.data?.message || '역할 변경 중 오류가 발생했습니다.')
  }
}

// 날짜 포맷팅
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center gap-3">
      <Users class="h-6 w-6 text-primary" />
      <div>
        <h1 class="text-3xl font-bold text-foreground">회원 관리</h1>
        <p class="text-muted-foreground mt-1">전체 회원을 조회하고 관리합니다.</p>
      </div>
    </div>

    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="이름, 이메일로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
    >
      <template #actions>
        <Button variant="outline">
          <Download class="h-4 w-4 mr-2" />
          내보내기
        </Button>
      </template>
    </AdminFilter>

    <AdminTable
      title="회원 목록"
      :columns="columns"
      :data="users"
      :selectable="true"
      v-model:selectedItems="selectedItems"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      @page-change="handlePageChange"
    >
      <template #cell-name="{ row }">
        <div class="flex items-center gap-3">
          <Avatar class="h-9 w-9">
            <AvatarFallback class="bg-primary/20 text-primary">
              {{ row.name?.charAt(0) || '?' }}
            </AvatarFallback>
          </Avatar>
          <div class="flex flex-col">
            <span class="text-sm font-medium text-foreground">{{ row.name || '(이름 없음)' }}</span>
            <span class="text-xs text-muted-foreground">{{ row.email }}</span>
          </div>
        </div>
      </template>

      <template #cell-role="{ row }">
        <Badge :variant="getRoleVariant(row.role)">
          {{ getRoleLabel(row.role) }}
        </Badge>
      </template>

      <template #cell-status="{ row }">
        <Badge :variant="getStatusVariant(row.status)">
          {{ getStatusLabel(row.status) }}
        </Badge>
      </template>

      <template #cell-createdAt="{ row }">
        {{ formatDate(row.createdAt) }}
      </template>

      <template #rowActions="{ row }">
        <div class="flex gap-2">
          <Button variant="outline" size="sm" @click="viewUser(row)">
            상세
          </Button>
          <Button
            v-if="row.role === 'teacher'"
            variant="default"
            size="sm"
            @click="upgradeToInstructor(row)"
          >
            계약 강사 승급
          </Button>
          <Button
            :variant="row.status === 'active' ? 'destructive' : 'default'"
            size="sm"
            @click="toggleUserStatus(row)"
          >
            {{ row.status === 'active' ? '정지' : '활성화' }}
          </Button>
        </div>
      </template>
    </AdminTable>
  </div>
</template>
