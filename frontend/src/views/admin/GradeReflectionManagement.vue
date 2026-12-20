<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Building2,
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  GraduationCap,
  BookOpen
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const items = ref<any[]>([])
const years = ref<number[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<any>(null)
const selectedYear = ref<string>('')
const searchQuery = ref('')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const stats = ref({
  total: 0,
  uniqueUniversityCount: 0
})

const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

const form = reactive({
  universityName: '',
  admissionType: '',
  admissionTypeName: '',
  departmentName: '',
  reflectionRatio: '',
  gradeYearRatio: '',
  elementRatio: '',
  reflectionMethod: '',
  usedIndicator: '',
  gradeScores: '{"1": 100, "2": 99, "3": 97, "4": 94, "5": 90, "6": 85, "7": 79, "8": 72, "9": 64}',
  year: new Date().getFullYear()
})

// 통계 조회
const fetchStats = async () => {
  try {
    const response = await adminApi.get('/admin/grade-reflections/stats')
    if (response.data?.success) {
      stats.value = response.data.data
    }
  } catch (err) {
    console.error('Stats fetch error:', err)
  }
}

// 연도 목록 조회
const fetchYears = async () => {
  try {
    const response = await adminApi.get('/admin/grade-reflections/years')
    if (response.data?.success) {
      years.value = response.data.data
      if (years.value.length > 0 && !selectedYear.value) {
        selectedYear.value = years.value[0].toString()
      }
    }
  } catch (err) {
    console.error('Years fetch error:', err)
  }
}

// 목록 조회
const fetchItems = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      limit: pagination.limit
    }
    if (searchQuery.value) params.search = searchQuery.value
    if (selectedYear.value) params.year = selectedYear.value

    const response = await adminApi.get('/admin/grade-reflections', { params })
    if (response.data?.success) {
      items.value = response.data.data.items
      pagination.total = response.data.data.pagination.total
      pagination.totalPages = response.data.data.pagination.totalPages
    }
  } catch (err) {
    console.error('Fetch error:', err)
  } finally {
    loading.value = false
  }
}

// 검색
const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchItems()
  }, 300)
}

// 연도 변경
const handleYearChange = (year: string) => {
  selectedYear.value = year
  pagination.page = 1
  fetchItems()
}

// 페이지 변경
const changePage = (newPage: number) => {
  if (newPage >= 1 && newPage <= pagination.totalPages) {
    pagination.page = newPage
    fetchItems()
  }
}

// 폼 초기화
const resetForm = () => {
  form.universityName = ''
  form.admissionType = ''
  form.admissionTypeName = ''
  form.departmentName = ''
  form.reflectionRatio = ''
  form.gradeYearRatio = ''
  form.elementRatio = ''
  form.reflectionMethod = ''
  form.usedIndicator = ''
  form.gradeScores = '{"1": 100, "2": 99, "3": 97, "4": 94, "5": 90, "6": 85, "7": 79, "8": 72, "9": 64}'
  form.year = new Date().getFullYear()
}

// 새로 만들기
const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

// 수정
const openEditModal = (item: any) => {
  isEditing.value = true
  editingId.value = item.id
  form.universityName = item.universityName || ''
  form.admissionType = item.admissionType || ''
  form.admissionTypeName = item.admissionTypeName || ''
  form.departmentName = item.departmentName || ''
  form.reflectionRatio = item.reflectionRatio || ''
  form.gradeYearRatio = item.gradeYearRatio || ''
  form.elementRatio = item.elementRatio || ''
  form.reflectionMethod = item.reflectionMethod || ''
  form.usedIndicator = item.usedIndicator || ''
  form.gradeScores = item.gradeScores ? JSON.stringify(item.gradeScores) : ''
  form.year = item.year
  showModal.value = true
}

// 저장
const handleSubmit = async () => {
  if (!form.universityName) {
    alert('대학명을 입력해주세요.')
    return
  }

  submitting.value = true
  try {
    const payload = { ...form }

    if (isEditing.value && editingId.value) {
      await adminApi.put(`/admin/grade-reflections/${editingId.value}`, payload)
    } else {
      await adminApi.post('/admin/grade-reflections', payload)
    }

    showModal.value = false
    fetchItems()
    fetchStats()
    resetForm()
  } catch (err: any) {
    alert(err.response?.data?.message || '저장에 실패했습니다.')
  } finally {
    submitting.value = false
  }
}

// 삭제 확인
const confirmDelete = (item: any) => {
  deleteTarget.value = item
  showDeleteModal.value = true
}

// 삭제
const handleDelete = async () => {
  if (!deleteTarget.value) return

  try {
    await adminApi.delete(`/admin/grade-reflections/${deleteTarget.value.id}`)
    showDeleteModal.value = false
    deleteTarget.value = null
    fetchItems()
    fetchStats()
  } catch (err: any) {
    alert(err.response?.data?.message || '삭제에 실패했습니다.')
  }
}

// 새로고침
const handleRefresh = () => {
  fetchItems()
  fetchStats()
}

// 텍스트 줄임
const truncate = (text: string, length: number = 30) => {
  if (!text) return '-'
  return text.length > length ? text.substring(0, length) + '...' : text
}

onMounted(() => {
  fetchStats()
  fetchYears()
  fetchItems()
})
</script>

<template>
  <div class="space-y-6">
    <!-- 헤더 -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">수시 성적 반영 방법 관리</h1>
        <p class="text-muted-foreground">대학별 학생부 교과 반영 방법을 관리합니다</p>
      </div>
      <div class="flex gap-2">
        <Button variant="outline" size="icon" @click="handleRefresh">
          <RefreshCw class="h-4 w-4" />
        </Button>
        <Button @click="openCreateModal">
          <Plus class="h-4 w-4 mr-2" />
          새 설정 추가
        </Button>
      </div>
    </div>

    <!-- 통계 카드 -->
    <div class="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">전체 설정</CardTitle>
          <BookOpen class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats.total.toLocaleString() }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">등록 대학 수</CardTitle>
          <Building2 class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats.uniqueUniversityCount.toLocaleString() }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">현재 연도</CardTitle>
          <GraduationCap class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ selectedYear || '-' }}</div>
        </CardContent>
      </Card>
    </div>

    <!-- 필터 -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4 items-end">
          <div class="flex-1 min-w-[200px]">
            <Label>검색</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="대학명, 전형명 검색"
                class="pl-9"
                @input="handleSearch"
              />
            </div>
          </div>
          <div class="w-[150px]">
            <Label>연도</Label>
            <Select v-model="selectedYear" @update:modelValue="handleYearChange">
              <SelectTrigger>
                <SelectValue placeholder="연도 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">전체</SelectItem>
                <SelectItem v-for="y in years" :key="y" :value="y.toString()">
                  {{ y }}년
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 테이블 -->
    <Card>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[150px]">대학명</TableHead>
              <TableHead class="w-[120px]">전형</TableHead>
              <TableHead>반영 교과</TableHead>
              <TableHead>학년 비율</TableHead>
              <TableHead>요소 비율</TableHead>
              <TableHead class="w-[80px]">연도</TableHead>
              <TableHead class="w-[100px] text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <template v-if="loading">
              <TableRow v-for="i in 5" :key="i">
                <TableCell v-for="j in 7" :key="j">
                  <Skeleton class="h-4 w-full" />
                </TableCell>
              </TableRow>
            </template>
            <template v-else-if="items.length === 0">
              <TableRow>
                <TableCell colspan="7" class="text-center py-8 text-muted-foreground">
                  데이터가 없습니다.
                </TableCell>
              </TableRow>
            </template>
            <template v-else>
              <TableRow v-for="item in items" :key="item.id">
                <TableCell class="font-medium">{{ item.universityName }}</TableCell>
                <TableCell>
                  <Badge variant="outline">{{ item.admissionType || '-' }}</Badge>
                </TableCell>
                <TableCell>{{ truncate(item.reflectionMethod, 25) }}</TableCell>
                <TableCell>{{ item.gradeYearRatio || '-' }}</TableCell>
                <TableCell>{{ truncate(item.elementRatio, 20) }}</TableCell>
                <TableCell>{{ item.year }}</TableCell>
                <TableCell class="text-right">
                  <div class="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" @click="openEditModal(item)">
                      <Pencil class="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" @click="confirmDelete(item)">
                      <Trash2 class="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </template>
          </TableBody>
        </Table>
      </CardContent>

      <!-- 페이지네이션 -->
      <div class="flex items-center justify-between p-4 border-t">
        <div class="text-sm text-muted-foreground">
          총 {{ pagination.total.toLocaleString() }}개
        </div>
        <div class="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            :disabled="pagination.page <= 1"
            @click="changePage(pagination.page - 1)"
          >
            <ChevronLeft class="h-4 w-4" />
          </Button>
          <span class="text-sm">
            {{ pagination.page }} / {{ pagination.totalPages || 1 }}
          </span>
          <Button
            variant="outline"
            size="icon"
            :disabled="pagination.page >= pagination.totalPages"
            @click="changePage(pagination.page + 1)"
          >
            <ChevronRight class="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>

    <!-- 생성/수정 모달 -->
    <Dialog v-model:open="showModal">
      <DialogContent class="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ isEditing ? '성적 반영 설정 수정' : '새 성적 반영 설정' }}</DialogTitle>
          <DialogDescription>
            대학별 학생부 교과 반영 방법을 설정합니다.
          </DialogDescription>
        </DialogHeader>

        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>대학명 *</Label>
              <Input v-model="form.universityName" placeholder="예: 홍익대학교" />
            </div>
            <div class="space-y-2">
              <Label>연도</Label>
              <Input v-model.number="form.year" type="number" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>전형 유형</Label>
              <Input v-model="form.admissionType" placeholder="예: 학생부교과, 학생부종합" />
            </div>
            <div class="space-y-2">
              <Label>전형명</Label>
              <Input v-model="form.admissionTypeName" placeholder="예: 교과성적우수자전형" />
            </div>
          </div>

          <div class="space-y-2">
            <Label>학과명</Label>
            <Input v-model="form.departmentName" placeholder="예: 미술대학 전체 (비워두면 대학 전체 적용)" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>반영 비율</Label>
              <Input v-model="form.reflectionRatio" placeholder="예: 100%" />
            </div>
            <div class="space-y-2">
              <Label>학년별 반영 비율</Label>
              <Input v-model="form.gradeYearRatio" placeholder="예: 1:1:1, 2:3:5" />
            </div>
          </div>

          <div class="space-y-2">
            <Label>요소별 비율 (교과/출결/봉사)</Label>
            <Input v-model="form.elementRatio" placeholder="예: 100/-/-, 90/5/5" />
          </div>

          <div class="space-y-2">
            <Label>반영 교과/방법</Label>
            <Textarea
              v-model="form.reflectionMethod"
              placeholder="예: 국어, 영어, 수학, 사회, 과학 전과목 반영"
              rows="2"
            />
          </div>

          <div class="space-y-2">
            <Label>활용 지표</Label>
            <Input v-model="form.usedIndicator" placeholder="예: 석차등급, 성취도" />
          </div>

          <div class="space-y-2">
            <Label>등급별 환산점수 (JSON)</Label>
            <Textarea
              v-model="form.gradeScores"
              placeholder='{"1": 100, "2": 99, "3": 97, ...}'
              rows="2"
              class="font-mono text-sm"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showModal = false">취소</Button>
          <Button @click="handleSubmit" :disabled="submitting">
            <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
            {{ isEditing ? '수정' : '생성' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 삭제 확인 모달 -->
    <AlertDialog v-model:open="showDeleteModal">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>삭제 확인</AlertDialogTitle>
          <AlertDialogDescription>
            {{ deleteTarget?.universityName }}의 성적 반영 설정을 삭제하시겠습니까?
            이 작업은 되돌릴 수 없습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction @click="handleDelete">삭제</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
