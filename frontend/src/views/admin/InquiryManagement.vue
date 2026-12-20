<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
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
import { Separator } from '@/components/ui/separator'
import {
  HelpCircle,
  Search,
  Lock,
  MessageCircle,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const inquiries = ref<any[]>([])
const loading = ref(false)
const submitting = ref(false)
const showDetailModal = ref(false)
const showDeleteModal = ref(false)
const selectedInquiry = ref<any>(null)
const deleteTarget = ref<any>(null)
const searchQuery = ref('')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const filters = reactive({
  status: ''
})

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

const answerForm = reactive({
  answer: ''
})

const fetchInquiries = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (searchQuery.value) {
      params.append('search', searchQuery.value)
    }
    if (filters.status) {
      params.append('status', filters.status)
    }

    const response = await adminApi.get(`/admin/inquiries?${params}`)

    if (response.data.success) {
      inquiries.value = response.data.data
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch inquiries error:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchInquiries()
  }, 300)
}

const changePage = (page: number) => {
  pagination.page = page
  fetchInquiries()
}

const openDetailModal = async (inquiry: any) => {
  try {
    const response = await adminApi.get(`/admin/inquiries/${inquiry.id}`)
    if (response.data.success) {
      selectedInquiry.value = response.data.data
      answerForm.answer = response.data.data.answer || ''
      showDetailModal.value = true
    }
  } catch (error) {
    console.error('Fetch inquiry detail error:', error)
    alert('문의 상세 조회 중 오류가 발생했습니다.')
  }
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedInquiry.value = null
  answerForm.answer = ''
}

const handleAnswer = async () => {
  if (!selectedInquiry.value) return

  submitting.value = true
  try {
    await adminApi.put(`/admin/inquiries/${selectedInquiry.value.id}/answer`, {
      answer: answerForm.answer
    })

    closeDetailModal()
    fetchInquiries()
  } catch (error: any) {
    console.error('Answer error:', error)
    alert(error.response?.data?.message || '답변 저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (inquiry: any) => {
  deleteTarget.value = inquiry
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
    await adminApi.delete(`/admin/inquiries/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchInquiries()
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
  fetchInquiries()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center gap-3">
      <HelpCircle class="h-6 w-6 text-primary" />
      <h1 class="text-3xl font-bold text-foreground">문의 관리</h1>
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
              placeholder="제목 또는 내용으로 검색..."
              class="pl-9"
              @input="handleSearch"
            />
          </div>
          <Select v-model="filters.status" @update:model-value="fetchInquiries">
            <SelectTrigger class="w-40">
              <SelectValue placeholder="전체 상태" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체 상태</SelectItem>
              <SelectItem value="pending">답변 대기</SelectItem>
              <SelectItem value="answered">답변 완료</SelectItem>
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
              <TableHead class="w-24">카테고리</TableHead>
              <TableHead>제목</TableHead>
              <TableHead class="w-24">작성자</TableHead>
              <TableHead class="w-20">비밀글</TableHead>
              <TableHead class="w-24">상태</TableHead>
              <TableHead class="w-28">작성일</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="inquiry in inquiries" :key="inquiry.id">
              <TableCell>{{ inquiry.id }}</TableCell>
              <TableCell>
                <Badge variant="secondary">{{ inquiry.category || '일반' }}</Badge>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Lock v-if="inquiry.isSecret" class="h-4 w-4 text-warning flex-shrink-0" />
                  <span class="truncate">{{ inquiry.title }}</span>
                </div>
              </TableCell>
              <TableCell>{{ inquiry.author?.nickname || inquiry.author?.name || '-' }}</TableCell>
              <TableCell>
                <Badge :variant="inquiry.isSecret ? 'warning' : 'neutral'">
                  {{ inquiry.isSecret ? '비밀글' : '공개' }}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge :variant="inquiry.answer ? 'success' : 'warning'">
                  {{ inquiry.answer ? '답변완료' : '대기중' }}
                </Badge>
              </TableCell>
              <TableCell class="text-muted-foreground text-sm">
                {{ formatDate(inquiry.createdAt) }}
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openDetailModal(inquiry)">
                    <MessageCircle class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(inquiry)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="inquiries.length === 0">
              <TableCell colspan="8" class="h-24 text-center text-muted-foreground">
                등록된 문의가 없습니다.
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

    <!-- Detail/Answer Dialog -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>문의 상세</DialogTitle>
        </DialogHeader>

        <div class="space-y-4">
          <!-- Inquiry Details -->
          <div class="space-y-3">
            <div class="flex items-center gap-4">
              <span class="text-sm text-muted-foreground w-20">카테고리</span>
              <Badge variant="secondary">{{ selectedInquiry?.category || '일반' }}</Badge>
            </div>
            <div class="flex items-center gap-4">
              <span class="text-sm text-muted-foreground w-20">제목</span>
              <span class="text-foreground">{{ selectedInquiry?.title }}</span>
            </div>
            <div class="flex items-center gap-4">
              <span class="text-sm text-muted-foreground w-20">작성자</span>
              <span class="text-foreground">{{ selectedInquiry?.author?.nickname || selectedInquiry?.author?.name || '-' }}</span>
            </div>
            <div class="flex items-center gap-4">
              <span class="text-sm text-muted-foreground w-20">작성일</span>
              <span class="text-foreground">{{ formatDate(selectedInquiry?.createdAt) }}</span>
            </div>
            <div class="space-y-2">
              <span class="text-sm text-muted-foreground">내용</span>
              <div class="bg-muted p-4 rounded-lg text-sm text-foreground whitespace-pre-wrap">
                {{ selectedInquiry?.content }}
              </div>
            </div>
          </div>

          <Separator />

          <!-- Answer Section -->
          <div class="space-y-2">
            <Label for="answer">답변</Label>
            <Textarea
              id="answer"
              v-model="answerForm.answer"
              rows="6"
              placeholder="답변을 입력하세요..."
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="closeDetailModal">
            취소
          </Button>
          <Button :disabled="submitting" @click="handleAnswer">
            <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
            답변 저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Delete Confirmation -->
    <AlertDialog v-model:open="showDeleteModal">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>문의 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 문의를 삭제하시겠습니까?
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
