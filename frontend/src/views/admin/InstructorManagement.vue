<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminFilter from '@/components/admin/AdminFilter.vue'
import AdminTable from '@/components/admin/AdminTable.vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { GraduationCap, Clock, CheckCircle, Star, Eye } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const searchValue = ref('')
const filterValues = ref<Record<string, string>>({})
const currentPage = ref(1)
const pageSize = 20
const total = ref(0)
const instructors = ref<any[]>([])
const loading = ref(false)
const showModal = ref(false)
const editingInstructor = ref<any>(null)

const formData = ref({
  isVerified: false,
  isMatchable: false,
  displayOnMain: false
})

const filters = [
  {
    key: 'isVerified',
    label: '승인 상태',
    options: [
      { value: 'true', label: '승인됨' },
      { value: 'false', label: '대기중' }
    ]
  },
  {
    key: 'displayOnMain',
    label: '메인 노출',
    options: [
      { value: 'true', label: '노출 중' },
      { value: 'false', label: '미노출' }
    ]
  }
]

const columns = [
  { key: 'name', label: '강사정보', width: '250px' },
  { key: 'isVerified', label: '인증상태', width: '100px' },
  { key: 'isMatchable', label: '계약강사', width: '100px' },
  { key: 'displayOnMain', label: '메인노출', width: '100px' },
  { key: 'studentCount', label: '학생 수', width: '80px' },
  { key: 'classCount', label: '강의수', width: '80px' },
  { key: 'createdAt', label: '등록일', width: '100px' }
]

const stats = computed(() => ({
  total: total.value,
  pending: instructors.value.filter(i => !i.isVerified).length,
  verified: instructors.value.filter(i => i.isVerified).length,
  mainDisplay: instructors.value.filter(i => i.displayOnMain).length
}))

const fetchInstructors = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      limit: pageSize
    }
    if (searchValue.value) params.search = searchValue.value
    if (filterValues.value.isVerified) params.isVerified = filterValues.value.isVerified
    if (filterValues.value.displayOnMain) params.displayOnMain = filterValues.value.displayOnMain

    const response = await adminApi.get('/admin/instructors', { params })
    instructors.value = response.data.data?.instructors || []
    total.value = response.data.data?.pagination?.total || 0
  } catch (err) {
    console.error('강사 목록 로딩 실패:', err)
  } finally {
    loading.value = false
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('ko-KR')
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchInstructors()
}

const openEditModal = (instructor: any) => {
  editingInstructor.value = instructor
  formData.value = {
    isVerified: instructor.isVerified || false,
    isMatchable: instructor.isMatchable || false,
    displayOnMain: instructor.displayOnMain || false
  }
  showModal.value = true
}

const saveInstructor = async () => {
  if (!editingInstructor.value) return
  try {
    await adminApi.put(`/admin/instructors/${editingInstructor.value.id}`, formData.value)
    showModal.value = false
    fetchInstructors()
  } catch (err) {
    console.error('강사 저장 실패:', err)
    alert('저장에 실패했습니다.')
  }
}

const toggleVerified = async (instructor: any) => {
  try {
    await adminApi.put(`/admin/instructors/${instructor.id}`, { isVerified: !instructor.isVerified })
    fetchInstructors()
  } catch (err) {
    console.error('승인 상태 변경 실패:', err)
  }
}

const toggleMainDisplay = async (instructor: any) => {
  try {
    await adminApi.put(`/admin/instructors/${instructor.id}`, { displayOnMain: !instructor.displayOnMain })
    fetchInstructors()
  } catch (err) {
    console.error('메인 노출 변경 실패:', err)
  }
}

onMounted(() => {
  fetchInstructors()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-3xl font-bold text-foreground">강사 관리</h1>
      <p class="text-muted-foreground mt-1">강사 승인, 프로필 검수 및 메인 페이지 노출을 관리합니다.</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="stats.total" label="전체 강사" color="blue">
        <template #icon><GraduationCap :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.pending" label="승인 대기" color="yellow">
        <template #icon><Clock :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.verified" label="승인됨" color="green">
        <template #icon><CheckCircle :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.mainDisplay" label="메인 노출" color="purple">
        <template #icon><Star :size="24" /></template>
      </StatCard>
    </div>

    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="강사명, 전문분야로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
      @search="fetchInstructors"
    />

    <AdminTable
      title="강사 목록"
      :columns="columns"
      :data="instructors"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      :loading="loading"
      @page-change="handlePageChange"
    >
      <template #cell-name="{ row }">
        <div class="flex items-center gap-3">
          <Avatar class="h-10 w-10">
            <AvatarImage v-if="row.user?.profileImageUrl" :src="row.user.profileImageUrl" />
            <AvatarFallback class="bg-success/20 text-success text-base">
              {{ (row.displayName || row.user?.name || '?').charAt(0) }}
            </AvatarFallback>
          </Avatar>
          <div class="flex flex-col">
            <span class="text-sm font-medium text-foreground">{{ row.displayName || row.user?.name }}</span>
            <span class="text-xs text-muted-foreground">{{ row.expertise?.join(', ') || '-' }}</span>
          </div>
        </div>
      </template>

      <template #cell-isVerified="{ row }">
        <Badge :variant="row.isVerified ? 'success' : 'warning'">
          {{ row.isVerified ? '승인됨' : '대기중' }}
        </Badge>
      </template>

      <template #cell-isMatchable="{ row }">
        <Badge v-if="row.isMatchable" variant="default" class="bg-blue-500">
          계약
        </Badge>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #cell-displayOnMain="{ row }">
        <Badge v-if="row.displayOnMain" variant="default" class="bg-purple-500">
          <Eye :size="12" class="mr-1" /> 노출
        </Badge>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #cell-studentCount="{ row }">
        <span class="font-medium">{{ row.studentCount || 0 }}</span>
      </template>

      <template #cell-classCount="{ row }">
        {{ row._count?.classes || 0 }}
      </template>

      <template #cell-createdAt="{ row }">
        {{ formatDate(row.createdAt) }}
      </template>

      <template #rowActions="{ row }">
        <div class="flex gap-2">
          <Button variant="outline" size="sm" @click="openEditModal(row)">
            수정
          </Button>
          <Button
            :variant="row.isVerified ? 'secondary' : 'default'"
            size="sm"
            @click="toggleVerified(row)"
          >
            {{ row.isVerified ? '승인취소' : '승인' }}
          </Button>
          <Button
            :variant="row.displayOnMain ? 'destructive' : 'outline'"
            size="sm"
            @click="toggleMainDisplay(row)"
          >
            {{ row.displayOnMain ? '메인해제' : '메인노출' }}
          </Button>
        </div>
      </template>
    </AdminTable>

    <!-- Edit Modal -->
    <Dialog v-model:open="showModal">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>강사 상태 수정</DialogTitle>
        </DialogHeader>

        <div class="py-4">
          <div class="flex flex-col gap-4">
            <div class="flex items-center justify-between">
              <Label>승인됨</Label>
              <Switch v-model:checked="formData.isVerified" />
            </div>
            <div class="flex items-center justify-between">
              <Label>계약 강사</Label>
              <Switch v-model:checked="formData.isMatchable" />
            </div>
            <div class="flex items-center justify-between">
              <Label>메인 페이지 노출</Label>
              <Switch v-model:checked="formData.displayOnMain" />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showModal = false">취소</Button>
          <Button @click="saveInstructor">저장</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
