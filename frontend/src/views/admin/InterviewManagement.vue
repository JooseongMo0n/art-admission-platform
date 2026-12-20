<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
  FileQuestion,
  Search,
  Pencil,
  Trash2,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const interviews = ref<any[]>([])
const availableYears = ref<number[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<any>(null)
const searchQuery = ref('')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const filters = reactive({
  year: ''
})

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

const form = reactive({
  universityName: '',
  department: '',
  year: new Date().getFullYear(),
  questions: ['']
})

const resetForm = () => {
  form.universityName = ''
  form.department = ''
  form.year = new Date().getFullYear()
  form.questions = ['']
}

const fetchInterviews = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (searchQuery.value) {
      params.append('search', searchQuery.value)
    }
    if (filters.year) {
      params.append('year', filters.year)
    }

    const response = await adminApi.get(`/admin/interviews?${params}`)

    if (response.data.success) {
      interviews.value = response.data.data
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch interviews error:', error)
  } finally {
    loading.value = false
  }
}

const fetchYears = async () => {
  try {
    const response = await adminApi.get(`/interviews/years`)
    if (response.data.success) {
      availableYears.value = response.data.data
    }
  } catch (error) {
    console.error('Fetch years error:', error)
  }
}

const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchInterviews()
  }, 300)
}

const changePage = (page: number) => {
  pagination.page = page
  fetchInterviews()
}

const openEditModal = (interview: any) => {
  editingId.value = interview.id
  form.universityName = interview.universityName
  form.department = interview.department || ''
  form.year = interview.year
  form.questions = Array.isArray(interview.questions) && interview.questions.length > 0
    ? [...interview.questions]
    : ['']
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingId.value = null
  resetForm()
}

const addQuestion = () => {
  form.questions.push('')
}

const removeQuestion = (index: number) => {
  form.questions.splice(index, 1)
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const payload = {
      universityName: form.universityName,
      department: form.department || null,
      year: form.year,
      questions: form.questions.filter(q => q.trim())
    }

    await adminApi.put(`/admin/interviews/${editingId.value}`, payload)

    closeModal()
    fetchInterviews()
  } catch (error: any) {
    console.error('Submit error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (interview: any) => {
  deleteTarget.value = interview
  showDeleteModal.value = true
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  deleteTarget.value = null
}

const handleDelete = async () => {
  if (!deleteTarget.value) return

  submitting.value = true
  try {
    await adminApi.delete(`/admin/interviews/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchInterviews()
  } catch (error: any) {
    console.error('Delete error:', error)
    alert(error.response?.data?.message || '삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

onMounted(() => {
  fetchInterviews()
  fetchYears()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center gap-3">
      <FileQuestion class="h-6 w-6 text-primary" />
      <h1 class="text-3xl font-bold text-foreground">면접 기출 관리</h1>
    </div>

    <!-- Table Card -->
    <Card>
      <CardHeader class="pb-4">
        <div class="flex gap-4 items-center flex-wrap">
          <div class="relative flex-1 max-w-sm">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              v-model="searchQuery"
              type="text"
              placeholder="대학명 또는 학과로 검색..."
              class="pl-9"
              @input="handleSearch"
            />
          </div>
          <Select v-model="filters.year" @update:model-value="fetchInterviews">
            <SelectTrigger class="w-32">
              <SelectValue placeholder="전체 연도" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체 연도</SelectItem>
              <SelectItem v-for="year in availableYears" :key="year" :value="String(year)">
                {{ year }}년
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent class="p-0">
        <!-- Loading -->
        <div v-if="loading" class="p-6 space-y-4">
          <Skeleton class="h-12 w-full" />
          <Skeleton class="h-12 w-full" />
          <Skeleton class="h-12 w-full" />
        </div>

        <!-- Table -->
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">ID</TableHead>
              <TableHead>대학명</TableHead>
              <TableHead class="w-32">학과</TableHead>
              <TableHead class="w-20">연도</TableHead>
              <TableHead class="w-20">질문 수</TableHead>
              <TableHead class="w-24">조회수</TableHead>
              <TableHead class="w-28">등록일</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="interview in interviews" :key="interview.id">
              <TableCell>{{ interview.id }}</TableCell>
              <TableCell class="font-medium">{{ interview.universityName }}</TableCell>
              <TableCell>{{ interview.department || '-' }}</TableCell>
              <TableCell>
                <Badge variant="secondary">{{ interview.year }}년</Badge>
              </TableCell>
              <TableCell>{{ Array.isArray(interview.questions) ? interview.questions.length : 0 }}개</TableCell>
              <TableCell>{{ interview.viewCount?.toLocaleString() || 0 }}</TableCell>
              <TableCell class="text-muted-foreground text-sm">
                {{ formatDate(interview.createdAt) }}
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(interview)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(interview)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="interviews.length === 0">
              <TableCell colspan="8" class="h-24 text-center text-muted-foreground">
                등록된 면접 기출이 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <!-- Pagination -->
        <div v-if="pagination.totalPages > 1" class="flex items-center justify-center gap-4 p-4 border-t">
          <Button
            variant="outline"
            size="sm"
            :disabled="pagination.page <= 1"
            @click="changePage(pagination.page - 1)"
          >
            <ChevronLeft class="h-4 w-4" />
          </Button>
          <span class="text-sm text-muted-foreground">
            {{ pagination.page }} / {{ pagination.totalPages }}
          </span>
          <Button
            variant="outline"
            size="sm"
            :disabled="pagination.page >= pagination.totalPages"
            @click="changePage(pagination.page + 1)"
          >
            <ChevronRight class="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Edit Dialog -->
    <Dialog v-model:open="showModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>면접 기출 수정</DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <Label for="universityName">대학명 *</Label>
            <Input
              id="universityName"
              v-model="form.universityName"
              type="text"
              required
              placeholder="대학명을 입력하세요"
            />
          </div>

          <div class="space-y-2">
            <Label for="department">학과</Label>
            <Input
              id="department"
              v-model="form.department"
              type="text"
              placeholder="학과를 입력하세요"
            />
          </div>

          <div class="space-y-2">
            <Label for="year">연도 *</Label>
            <Input
              id="year"
              v-model.number="form.year"
              type="number"
              required
              min="2000"
              max="2030"
              placeholder="연도를 입력하세요"
            />
          </div>

          <div class="space-y-2">
            <Label>면접 질문</Label>
            <div class="space-y-2">
              <div v-for="(_, index) in form.questions" :key="index" class="flex gap-2">
                <Input
                  v-model="form.questions[index]"
                  type="text"
                  placeholder="면접 질문을 입력하세요"
                  class="flex-1"
                />
                <Button
                  v-if="form.questions.length > 1"
                  type="button"
                  variant="ghost"
                  size="icon"
                  @click="removeQuestion(index)"
                >
                  <Minus class="h-4 w-4 text-destructive" />
                </Button>
              </div>
              <Button
                type="button"
                variant="outline"
                class="w-full border-dashed"
                @click="addQuestion"
              >
                <Plus class="h-4 w-4 mr-2" />
                질문 추가
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" @click="closeModal">
              취소
            </Button>
            <Button type="submit" :disabled="submitting">
              <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
              저장
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <!-- Delete Confirmation -->
    <AlertDialog v-model:open="showDeleteModal">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>면접 기출 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 면접 기출을 삭제하시겠습니까?
            <br />
            <span class="text-destructive font-medium">
              "{{ deleteTarget?.universityName }} - {{ deleteTarget?.year }}년"
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="closeDeleteModal">취소</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive hover:bg-destructive/90"
            :disabled="submitting"
            @click="handleDelete"
          >
            <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
            삭제
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
