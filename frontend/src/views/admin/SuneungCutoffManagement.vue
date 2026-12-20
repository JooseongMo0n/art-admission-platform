<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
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
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const cutoffs = ref<any[]>([])
const years = ref<number[]>([])
const subjects = ref<string[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<any>(null)
const selectedYear = ref<string>('')
const selectedSubject = ref<string>('')

const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

const form = reactive({
  year: new Date().getFullYear(),
  subject: 'korean',
  subjectDetail: '',
  grade1Min: null as number | null,
  grade2Min: null as number | null,
  grade3Min: null as number | null,
  grade4Min: null as number | null,
  grade5Min: null as number | null,
  grade6Min: null as number | null,
  grade7Min: null as number | null,
  grade8Min: null as number | null,
  grade9Min: null as number | null,
  maxStandardScore: null as number | null
})

const subjectOptions = [
  { value: 'korean', label: '국어' },
  { value: 'math', label: '수학' },
  { value: 'english', label: '영어' },
  { value: 'inquiry', label: '탐구' }
]

const getSubjectLabel = (subject: string) => {
  const found = subjectOptions.find(s => s.value === subject)
  return found?.label || subject
}

const resetForm = () => {
  form.year = new Date().getFullYear()
  form.subject = 'korean'
  form.subjectDetail = ''
  form.grade1Min = null
  form.grade2Min = null
  form.grade3Min = null
  form.grade4Min = null
  form.grade5Min = null
  form.grade6Min = null
  form.grade7Min = null
  form.grade8Min = null
  form.grade9Min = null
  form.maxStandardScore = null
}

const fetchCutoffs = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (selectedYear.value) {
      params.append('year', selectedYear.value)
    }
    if (selectedSubject.value) {
      params.append('subject', selectedSubject.value)
    }

    const response = await adminApi.get(`/admin/suneung-cutoffs?${params}`)

    if (response.data.success) {
      cutoffs.value = response.data.data
      years.value = response.data.years || []
      subjects.value = response.data.subjects || []
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch cutoffs error:', error)
  } finally {
    loading.value = false
  }
}

const changePage = (page: number) => {
  pagination.page = page
  fetchCutoffs()
}

const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

const openEditModal = (cutoff: any) => {
  isEditing.value = true
  editingId.value = cutoff.id
  form.year = cutoff.year
  form.subject = cutoff.subject
  form.subjectDetail = cutoff.subjectDetail || ''
  form.grade1Min = cutoff.grade1Min
  form.grade2Min = cutoff.grade2Min
  form.grade3Min = cutoff.grade3Min
  form.grade4Min = cutoff.grade4Min
  form.grade5Min = cutoff.grade5Min
  form.grade6Min = cutoff.grade6Min
  form.grade7Min = cutoff.grade7Min
  form.grade8Min = cutoff.grade8Min
  form.grade9Min = cutoff.grade9Min
  form.maxStandardScore = cutoff.maxStandardScore
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const payload = {
      year: form.year,
      subject: form.subject,
      subjectDetail: form.subjectDetail || null,
      grade1Min: form.grade1Min,
      grade2Min: form.grade2Min,
      grade3Min: form.grade3Min,
      grade4Min: form.grade4Min,
      grade5Min: form.grade5Min,
      grade6Min: form.grade6Min,
      grade7Min: form.grade7Min,
      grade8Min: form.grade8Min,
      grade9Min: form.grade9Min,
      maxStandardScore: form.maxStandardScore
    }

    if (isEditing.value) {
      await adminApi.put(`/admin/suneung-cutoffs/${editingId.value}`, payload)
    } else {
      await adminApi.post(`/admin/suneung-cutoffs`, payload)
    }

    closeModal()
    fetchCutoffs()
  } catch (error: any) {
    console.error('Submit error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (cutoff: any) => {
  deleteTarget.value = cutoff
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
    await adminApi.delete(`/admin/suneung-cutoffs/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchCutoffs()
  } catch (error: any) {
    console.error('Delete error:', error)
    alert(error.response?.data?.message || '삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchCutoffs()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <GraduationCap class="h-6 w-6 text-primary" />
        <h1 class="text-3xl font-bold text-foreground">수능 등급컷 관리</h1>
      </div>
      <Button @click="openCreateModal">
        <Plus class="h-4 w-4 mr-2" />
        새 등급컷
      </Button>
    </div>

    <!-- Table Card -->
    <Card>
      <CardHeader class="pb-4">
        <div class="flex gap-4 items-center flex-wrap">
          <Select v-model="selectedYear" @update:model-value="fetchCutoffs">
            <SelectTrigger class="w-32">
              <SelectValue placeholder="연도" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체</SelectItem>
              <SelectItem v-for="y in years" :key="y" :value="String(y)">
                {{ y }}년
              </SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="selectedSubject" @update:model-value="fetchCutoffs">
            <SelectTrigger class="w-32">
              <SelectValue placeholder="과목" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체</SelectItem>
              <SelectItem v-for="opt in subjectOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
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
              <TableHead class="w-20">연도</TableHead>
              <TableHead class="w-20">과목</TableHead>
              <TableHead class="w-24">세부과목</TableHead>
              <TableHead class="w-16 text-center">1등급</TableHead>
              <TableHead class="w-16 text-center">2등급</TableHead>
              <TableHead class="w-16 text-center">3등급</TableHead>
              <TableHead class="w-16 text-center">4등급</TableHead>
              <TableHead class="w-16 text-center">5등급</TableHead>
              <TableHead class="w-20 text-center">최고점</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="cutoff in cutoffs" :key="cutoff.id">
              <TableCell>
                <Badge variant="secondary">{{ cutoff.year }}</Badge>
              </TableCell>
              <TableCell>{{ getSubjectLabel(cutoff.subject) }}</TableCell>
              <TableCell>
                <span v-if="cutoff.subjectDetail" class="text-sm">{{ cutoff.subjectDetail }}</span>
                <span v-else class="text-muted-foreground">-</span>
              </TableCell>
              <TableCell class="text-center font-medium">{{ cutoff.grade1Min ?? '-' }}</TableCell>
              <TableCell class="text-center">{{ cutoff.grade2Min ?? '-' }}</TableCell>
              <TableCell class="text-center">{{ cutoff.grade3Min ?? '-' }}</TableCell>
              <TableCell class="text-center">{{ cutoff.grade4Min ?? '-' }}</TableCell>
              <TableCell class="text-center">{{ cutoff.grade5Min ?? '-' }}</TableCell>
              <TableCell class="text-center text-primary font-medium">{{ cutoff.maxStandardScore ?? '-' }}</TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(cutoff)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(cutoff)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="cutoffs.length === 0">
              <TableCell colspan="10" class="h-24 text-center text-muted-foreground">
                등록된 등급컷이 없습니다.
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

    <!-- Create/Edit Dialog -->
    <Dialog v-model:open="showModal">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ isEditing ? '등급컷 수정' : '새 등급컷' }}</DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-2">
              <Label>연도 *</Label>
              <Input
                v-model.number="form.year"
                type="number"
                :min="2020"
                :max="2030"
                required
                :disabled="isEditing"
              />
            </div>
            <div class="space-y-2">
              <Label>과목 *</Label>
              <Select v-model="form.subject" :disabled="isEditing">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in subjectOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>세부과목</Label>
              <Input
                v-model="form.subjectDetail"
                type="text"
                placeholder="탐구과목명 (예: 화학)"
                :disabled="isEditing"
              />
            </div>
          </div>

          <div class="grid grid-cols-5 gap-3">
            <div class="space-y-2">
              <Label>1등급 최소</Label>
              <Input v-model.number="form.grade1Min" type="number" placeholder="131" />
            </div>
            <div class="space-y-2">
              <Label>2등급 최소</Label>
              <Input v-model.number="form.grade2Min" type="number" placeholder="124" />
            </div>
            <div class="space-y-2">
              <Label>3등급 최소</Label>
              <Input v-model.number="form.grade3Min" type="number" placeholder="116" />
            </div>
            <div class="space-y-2">
              <Label>4등급 최소</Label>
              <Input v-model.number="form.grade4Min" type="number" placeholder="105" />
            </div>
            <div class="space-y-2">
              <Label>5등급 최소</Label>
              <Input v-model.number="form.grade5Min" type="number" placeholder="92" />
            </div>
          </div>

          <div class="grid grid-cols-5 gap-3">
            <div class="space-y-2">
              <Label>6등급 최소</Label>
              <Input v-model.number="form.grade6Min" type="number" placeholder="78" />
            </div>
            <div class="space-y-2">
              <Label>7등급 최소</Label>
              <Input v-model.number="form.grade7Min" type="number" placeholder="64" />
            </div>
            <div class="space-y-2">
              <Label>8등급 최소</Label>
              <Input v-model.number="form.grade8Min" type="number" placeholder="50" />
            </div>
            <div class="space-y-2">
              <Label>9등급 최소</Label>
              <Input v-model.number="form.grade9Min" type="number" placeholder="0" />
            </div>
            <div class="space-y-2">
              <Label>표준점수 최고점</Label>
              <Input v-model.number="form.maxStandardScore" type="number" placeholder="145" />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" @click="closeModal">
              취소
            </Button>
            <Button type="submit" :disabled="submitting">
              <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
              {{ isEditing ? '수정' : '등록' }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <!-- Delete Confirmation -->
    <AlertDialog v-model:open="showDeleteModal">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>등급컷 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 등급컷을 삭제하시겠습니까?
            <br />
            <span class="text-destructive font-medium">
              {{ deleteTarget?.year }}년 {{ getSubjectLabel(deleteTarget?.subject) }}
              {{ deleteTarget?.subjectDetail ? `(${deleteTarget.subjectDetail})` : '' }}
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
