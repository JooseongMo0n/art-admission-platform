<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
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
  FileText,
  Plus,
  Search,
  Pencil,
  Trash2,
  Pin,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const notices = ref<any[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<any>(null)
const searchQuery = ref('')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

const form = reactive({
  title: '',
  content: '',
  category: ''
})

const isPinnedChecked = ref(false)

const resetForm = () => {
  form.title = ''
  form.content = ''
  form.category = ''
  isPinnedChecked.value = false
}

const fetchNotices = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (searchQuery.value) {
      params.append('search', searchQuery.value)
    }

    const response = await adminApi.get(`/admin/notices?${params}`)

    if (response.data.success) {
      notices.value = response.data.data
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch notices error:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchNotices()
  }, 300)
}

const changePage = (page: number) => {
  pagination.page = page
  fetchNotices()
}

const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

const openEditModal = (notice: any) => {
  isEditing.value = true
  editingId.value = notice.id
  form.title = notice.title
  form.content = notice.content
  // tags에서 '공지사항'을 제외한 첫 번째 값을 카테고리로 사용
  const categoryFromTags = notice.tags?.filter((t: string) => t !== '공지사항')[0]
  form.category = categoryFromTags || ''
  isPinnedChecked.value = notice.isPinned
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
      title: form.title,
      content: form.content,
      category: form.category && form.category !== 'none' ? form.category : null,
      isPinned: isPinnedChecked.value
    }

    console.log('Submit payload:', payload)

    if (isEditing.value) {
      await adminApi.put(`/admin/notices/${editingId.value}`, payload)
    } else {
      await adminApi.post(`/admin/notices`, payload)
    }

    submitting.value = false
    closeModal()
    await fetchNotices()
  } catch (error: any) {
    console.error('Submit error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
    submitting.value = false
  }
}

const confirmDelete = (notice: any) => {
  deleteTarget.value = notice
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
    await adminApi.delete(`/admin/notices/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchNotices()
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
  fetchNotices()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <FileText class="h-6 w-6 text-primary" />
        <h1 class="text-3xl font-bold text-foreground">공지사항 관리</h1>
      </div>
      <Button @click="openCreateModal">
        <Plus class="h-4 w-4 mr-2" />
        새 공지사항
      </Button>
    </div>

    <!-- Table Card -->
    <Card>
      <CardHeader class="pb-4">
        <div class="relative max-w-sm">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            v-model="searchQuery"
            type="text"
            placeholder="제목 또는 내용으로 검색..."
            class="pl-9"
            @input="handleSearch"
          />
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
              <TableHead>제목</TableHead>
              <TableHead class="w-24">카테고리</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-20">조회수</TableHead>
              <TableHead class="w-28">작성일</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="notice in notices" :key="notice.id">
              <TableCell>{{ notice.id }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Pin v-if="notice.isPinned" class="h-4 w-4 text-primary flex-shrink-0" />
                  <span class="truncate">{{ notice.title }}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge v-if="notice.tags?.filter((t: string) => t !== '공지사항')[0]" variant="secondary">
                  {{ notice.tags?.filter((t: string) => t !== '공지사항')[0] }}
                </Badge>
                <span v-else class="text-muted-foreground">-</span>
              </TableCell>
              <TableCell>
                <Badge :variant="notice.isPinned ? 'default' : 'outline'">
                  {{ notice.isPinned ? '고정됨' : '일반' }}
                </Badge>
              </TableCell>
              <TableCell>{{ notice.viewCount?.toLocaleString() || 0 }}</TableCell>
              <TableCell class="text-muted-foreground text-sm">
                {{ formatDate(notice.createdAt) }}
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(notice)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(notice)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="notices.length === 0">
              <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
                등록된 공지사항이 없습니다.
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
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ isEditing ? '공지사항 수정' : '새 공지사항' }}</DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <Label for="title">제목 *</Label>
            <Input
              id="title"
              v-model="form.title"
              type="text"
              required
              placeholder="공지사항 제목을 입력하세요"
            />
          </div>

          <div class="space-y-2">
            <Label for="category">카테고리</Label>
            <Select v-model="form.category">
              <SelectTrigger>
                <SelectValue placeholder="선택 안함" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">선택 안함</SelectItem>
                <SelectItem value="서비스">서비스</SelectItem>
                <SelectItem value="업데이트">업데이트</SelectItem>
                <SelectItem value="이벤트">이벤트</SelectItem>
                <SelectItem value="점검">점검</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label for="content">내용 *</Label>
            <Textarea
              id="content"
              v-model="form.content"
              rows="8"
              required
              placeholder="공지사항 내용을 입력하세요"
            />
          </div>

          <div class="flex items-center gap-2" @click="isPinnedChecked = !isPinnedChecked">
            <Checkbox
              id="isPinned"
              :checked="isPinnedChecked"
            />
            <Label for="isPinned" class="cursor-pointer">상단 고정</Label>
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
          <AlertDialogTitle>공지사항 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 공지사항을 삭제하시겠습니까?
            <br />
            <span class="text-destructive font-medium">"{{ deleteTarget?.title }}"</span>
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
