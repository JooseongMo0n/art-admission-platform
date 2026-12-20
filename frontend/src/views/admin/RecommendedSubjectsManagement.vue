<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  DialogDescription,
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
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Upload
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

interface RecommendedSubject {
  id: number
  universityId: number
  departmentName: string
  collegeName: string | null
  year: number
  coreSubjects: string[]
  recommendedSubjects: string[]
  source: string | null
  university: {
    id: number
    name: string
    code: string
  }
}

interface University {
  id: number
  name: string
  code: string
}

const items = ref<RecommendedSubject[]>([])
const universities = ref<University[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const showBulkModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<RecommendedSubject | null>(null)
const searchQuery = ref('')
const selectedYear = ref('2026')
const selectedUniversity = ref('')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

const form = reactive({
  universityId: '',
  departmentName: '',
  collegeName: '',
  year: '2026',
  coreSubjects: '',
  recommendedSubjects: '',
  source: '직접입력'
})

const bulkForm = reactive({
  year: '2026',
  source: '일괄업로드',
  jsonData: ''
})

const yearOptions = ['2024', '2025', '2026', '2027']
const sourceOptions = ['모집요강', '가이드북', '어디가', '직접입력', '일괄업로드']

const resetForm = () => {
  form.universityId = ''
  form.departmentName = ''
  form.collegeName = ''
  form.year = '2026'
  form.coreSubjects = ''
  form.recommendedSubjects = ''
  form.source = '직접입력'
}

const fetchItems = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (selectedYear.value) {
      params.append('year', selectedYear.value)
    }
    if (selectedUniversity.value) {
      params.append('universityId', selectedUniversity.value)
    }
    if (searchQuery.value) {
      params.append('departmentName', searchQuery.value)
    }

    const response = await adminApi.get(`/recommended-subjects?${params}`)

    if (response.data.success) {
      items.value = response.data.data
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch error:', error)
  } finally {
    loading.value = false
  }
}

const fetchUniversities = async () => {
  try {
    const response = await adminApi.get('/universities')
    if (response.data.success) {
      universities.value = response.data.data
    }
  } catch (error) {
    console.error('Fetch universities error:', error)
  }
}

const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchItems()
  }, 300)
}

const changePage = (page: number) => {
  pagination.page = page
  fetchItems()
}

const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

const openEditModal = (item: RecommendedSubject) => {
  isEditing.value = true
  editingId.value = item.id
  form.universityId = String(item.universityId)
  form.departmentName = item.departmentName
  form.collegeName = item.collegeName || ''
  form.year = String(item.year)
  form.coreSubjects = item.coreSubjects?.join(', ') || ''
  form.recommendedSubjects = item.recommendedSubjects?.join(', ') || ''
  form.source = item.source || '직접입력'
  showModal.value = true
}

const openDeleteModal = (item: RecommendedSubject) => {
  deleteTarget.value = item
  showDeleteModal.value = true
}

const parseSubjects = (str: string): string[] => {
  if (!str.trim()) return []
  return str.split(',').map(s => s.trim()).filter(Boolean)
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const payload = {
      universityId: parseInt(form.universityId),
      departmentName: form.departmentName,
      collegeName: form.collegeName || null,
      year: parseInt(form.year),
      coreSubjects: parseSubjects(form.coreSubjects),
      recommendedSubjects: parseSubjects(form.recommendedSubjects),
      source: form.source
    }

    if (isEditing.value && editingId.value) {
      await adminApi.put(`/recommended-subjects/${editingId.value}`, payload)
    } else {
      await adminApi.post('/recommended-subjects', payload)
    }

    showModal.value = false
    fetchItems()
  } catch (error) {
    console.error('Submit error:', error)
    alert('저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const handleDelete = async () => {
  if (!deleteTarget.value) return

  submitting.value = true
  try {
    await adminApi.delete(`/recommended-subjects/${deleteTarget.value.id}`)
    showDeleteModal.value = false
    deleteTarget.value = null
    fetchItems()
  } catch (error) {
    console.error('Delete error:', error)
    alert('삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const handleBulkUpload = async () => {
  submitting.value = true
  try {
    const items = JSON.parse(bulkForm.jsonData)
    const response = await adminApi.post('/recommended-subjects/bulk', {
      items,
      year: parseInt(bulkForm.year),
      source: bulkForm.source
    })

    if (response.data.success) {
      alert(`업로드 완료: ${response.data.stats.created}개 생성, ${response.data.stats.skipped}개 스킵`)
      showBulkModal.value = false
      bulkForm.jsonData = ''
      fetchItems()
    }
  } catch (error: any) {
    console.error('Bulk upload error:', error)
    alert('JSON 형식을 확인해주세요.')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchItems()
  fetchUniversities()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <BookOpen class="h-6 w-6" />
        <h1 class="text-2xl font-bold">전공연계 권장과목 관리</h1>
      </div>
      <div class="flex gap-2">
        <Button variant="outline" @click="showBulkModal = true">
          <Upload class="h-4 w-4 mr-2" />
          일괄 업로드
        </Button>
        <Button @click="openCreateModal">
          <Plus class="h-4 w-4 mr-2" />
          권장과목 추가
        </Button>
      </div>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>권장과목 목록</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-6">
          <div class="relative flex-1 min-w-[200px]">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              v-model="searchQuery"
              placeholder="학과명 검색..."
              class="pl-10"
              @input="handleSearch"
            />
          </div>
          <Select v-model="selectedYear" @update:model-value="() => { pagination.page = 1; fetchItems() }">
            <SelectTrigger class="w-[120px]">
              <SelectValue placeholder="연도" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체</SelectItem>
              <SelectItem v-for="year in yearOptions" :key="year" :value="year">
                {{ year }}년
              </SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="selectedUniversity" @update:model-value="() => { pagination.page = 1; fetchItems() }">
            <SelectTrigger class="w-[200px]">
              <SelectValue placeholder="대학 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체 대학</SelectItem>
              <SelectItem v-for="univ in universities" :key="univ.id" :value="String(univ.id)">
                {{ univ.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div v-if="loading" class="space-y-3">
          <Skeleton v-for="i in 5" :key="i" class="h-12 w-full" />
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[180px]">대학</TableHead>
              <TableHead class="w-[150px]">학과</TableHead>
              <TableHead>핵심과목</TableHead>
              <TableHead>권장과목</TableHead>
              <TableHead class="w-[80px]">연도</TableHead>
              <TableHead class="w-[80px]">출처</TableHead>
              <TableHead class="w-[100px]">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="item in items" :key="item.id">
              <TableCell class="font-medium">{{ item.university?.name }}</TableCell>
              <TableCell>
                <div>{{ item.departmentName }}</div>
                <div v-if="item.collegeName" class="text-xs text-muted-foreground">{{ item.collegeName }}</div>
              </TableCell>
              <TableCell>
                <div class="flex flex-wrap gap-1">
                  <Badge v-for="(subj, idx) in item.coreSubjects?.slice(0, 3)" :key="idx" variant="default" class="text-xs">
                    {{ subj }}
                  </Badge>
                  <Badge v-if="item.coreSubjects?.length > 3" variant="secondary" class="text-xs">
                    +{{ item.coreSubjects.length - 3 }}
                  </Badge>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex flex-wrap gap-1">
                  <Badge v-for="(subj, idx) in item.recommendedSubjects?.slice(0, 3)" :key="idx" variant="outline" class="text-xs">
                    {{ subj }}
                  </Badge>
                  <Badge v-if="item.recommendedSubjects?.length > 3" variant="secondary" class="text-xs">
                    +{{ item.recommendedSubjects.length - 3 }}
                  </Badge>
                </div>
              </TableCell>
              <TableCell>{{ item.year }}</TableCell>
              <TableCell>
                <Badge variant="secondary" class="text-xs">{{ item.source || '-' }}</Badge>
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="sm" @click="openEditModal(item)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" @click="openDeleteModal(item)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="items.length === 0">
              <TableCell colspan="7" class="text-center py-8 text-muted-foreground">
                등록된 권장과목이 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div v-if="pagination.totalPages > 1" class="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            :disabled="pagination.page === 1"
            @click="changePage(pagination.page - 1)"
          >
            <ChevronLeft class="h-4 w-4" />
          </Button>
          <span class="text-sm text-muted-foreground">
            {{ pagination.page }} / {{ pagination.totalPages }} 페이지
          </span>
          <Button
            variant="outline"
            size="sm"
            :disabled="pagination.page === pagination.totalPages"
            @click="changePage(pagination.page + 1)"
          >
            <ChevronRight class="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- 생성/수정 모달 -->
    <Dialog v-model:open="showModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ isEditing ? '권장과목 수정' : '권장과목 추가' }}</DialogTitle>
          <DialogDescription>학과별 핵심과목 및 권장과목을 관리합니다.</DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>대학</Label>
              <Select v-model="form.universityId">
                <SelectTrigger>
                  <SelectValue placeholder="대학 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="univ in universities" :key="univ.id" :value="String(univ.id)">
                    {{ univ.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>연도</Label>
              <Select v-model="form.year">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="year in yearOptions" :key="year" :value="year">
                    {{ year }}년
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>학과명</Label>
              <Input v-model="form.departmentName" placeholder="예: 디자인학부" />
            </div>
            <div class="space-y-2">
              <Label>단과대학 (선택)</Label>
              <Input v-model="form.collegeName" placeholder="예: 미술대학" />
            </div>
          </div>

          <div class="space-y-2">
            <Label>핵심 권장과목</Label>
            <Input v-model="form.coreSubjects" placeholder="쉼표로 구분 (예: 미술, 미술 창작)" />
            <p class="text-xs text-muted-foreground">필수적으로 이수를 권장하는 과목</p>
          </div>

          <div class="space-y-2">
            <Label>권장과목</Label>
            <Input v-model="form.recommendedSubjects" placeholder="쉼표로 구분 (예: 미술 감상과 비평, 매체 미술)" />
            <p class="text-xs text-muted-foreground">이수를 권장하는 과목</p>
          </div>

          <div class="space-y-2">
            <Label>출처</Label>
            <Select v-model="form.source">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="src in sourceOptions" :key="src" :value="src">
                  {{ src }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showModal = false">취소</Button>
          <Button @click="handleSubmit" :disabled="submitting">
            <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
            {{ isEditing ? '수정' : '추가' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 삭제 확인 모달 -->
    <AlertDialog v-model:open="showDeleteModal">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>권장과목 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            <span v-if="deleteTarget">
              {{ deleteTarget.university?.name }} - {{ deleteTarget.departmentName }} ({{ deleteTarget.year }}년)
            </span>
            을(를) 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction @click="handleDelete" :disabled="submitting">
            <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
            삭제
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <!-- 일괄 업로드 모달 -->
    <Dialog v-model:open="showBulkModal">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>JSON 일괄 업로드</DialogTitle>
          <DialogDescription>
            어디가 등에서 추출한 JSON 데이터를 붙여넣어 일괄 등록합니다.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>연도</Label>
              <Select v-model="bulkForm.year">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="year in yearOptions" :key="year" :value="year">
                    {{ year }}년
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>출처</Label>
              <Select v-model="bulkForm.source">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="src in sourceOptions" :key="src" :value="src">
                    {{ src }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="space-y-2">
            <Label>JSON 데이터</Label>
            <textarea
              v-model="bulkForm.jsonData"
              class="w-full h-64 p-3 border rounded-md font-mono text-sm"
              placeholder='[
  {
    "university": "서울대학교",
    "department": "디자인학부",
    "college": "미술대학",
    "coreSubjects": ["미술", "미술 창작"],
    "recommendedSubjects": ["미술 감상과 비평"]
  }
]'
            ></textarea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showBulkModal = false">취소</Button>
          <Button @click="handleBulkUpload" :disabled="submitting || !bulkForm.jsonData.trim()">
            <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
            업로드
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
