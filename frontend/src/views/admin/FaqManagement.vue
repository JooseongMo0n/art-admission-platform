<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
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
  HelpCircle,
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const faqs = ref<any[]>([])
const categories = ref(['전체'])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<any>(null)
const searchQuery = ref('')
const selectedCategory = ref('전체')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

const form = reactive({
  category: '',
  newCategory: '',
  question: '',
  answer: '',
  displayOrder: 0,
  isActive: true
})

const existingCategories = computed(() =>
  categories.value.filter(c => c !== '전체')
)

const resetForm = () => {
  form.category = ''
  form.newCategory = ''
  form.question = ''
  form.answer = ''
  form.displayOrder = 0
  form.isActive = true
}

const truncate = (text: string, length: number) => {
  if (!text) return ''
  return text.length > length ? text.substring(0, length) + '...' : text
}

const fetchFaqs = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (searchQuery.value) {
      params.append('search', searchQuery.value)
    }
    if (selectedCategory.value && selectedCategory.value !== '전체') {
      params.append('category', selectedCategory.value)
    }

    const response = await adminApi.get(`/admin/faqs?${params}`)

    if (response.data.success) {
      faqs.value = response.data.data
      categories.value = response.data.categories || ['전체']
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch faqs error:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchFaqs()
  }, 300)
}

const changePage = (page: number) => {
  pagination.page = page
  fetchFaqs()
}

const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

const openEditModal = (faq: any) => {
  isEditing.value = true
  editingId.value = faq.id
  form.category = faq.category || ''
  form.newCategory = ''
  form.question = faq.question
  form.answer = faq.answer
  form.displayOrder = faq.displayOrder
  form.isActive = faq.isActive
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const categoryValue = form.category === 'none' ? null : form.category
    const payload = {
      category: form.newCategory.trim() || categoryValue || null,
      question: form.question,
      answer: form.answer,
      displayOrder: form.displayOrder,
      isActive: form.isActive
    }

    if (isEditing.value) {
      await adminApi.put(`/admin/faqs/${editingId.value}`, payload)
    } else {
      await adminApi.post(`/admin/faqs`, payload)
    }

    closeModal()
    fetchFaqs()
  } catch (error: any) {
    console.error('Submit error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (faq: any) => {
  deleteTarget.value = faq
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
    await adminApi.delete(`/admin/faqs/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchFaqs()
  } catch (error: any) {
    console.error('Delete error:', error)
    alert(error.response?.data?.message || '삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const moveUp = async (faq: any) => {
  const currentIndex = faqs.value.findIndex(f => f.id === faq.id)
  if (currentIndex <= 0) return

  const prevFaq = faqs.value[currentIndex - 1]
  await updateOrder([
    { id: faq.id, displayOrder: prevFaq.displayOrder },
    { id: prevFaq.id, displayOrder: faq.displayOrder }
  ])
}

const moveDown = async (faq: any) => {
  const currentIndex = faqs.value.findIndex(f => f.id === faq.id)
  if (currentIndex >= faqs.value.length - 1) return

  const nextFaq = faqs.value[currentIndex + 1]
  await updateOrder([
    { id: faq.id, displayOrder: nextFaq.displayOrder },
    { id: nextFaq.id, displayOrder: faq.displayOrder }
  ])
}

const updateOrder = async (orders: { id: number; displayOrder: number }[]) => {
  try {
    await adminApi.put(`/admin/faqs/reorder`, { orders })
    fetchFaqs()
  } catch (error) {
    console.error('Reorder error:', error)
  }
}

onMounted(() => {
  fetchFaqs()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <HelpCircle class="h-6 w-6 text-primary" />
        <h1 class="text-3xl font-bold text-foreground">FAQ 관리</h1>
      </div>
      <Button @click="openCreateModal">
        <Plus class="h-4 w-4 mr-2" />
        새 FAQ
      </Button>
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
              placeholder="질문 또는 답변으로 검색..."
              class="pl-9"
              @input="handleSearch"
            />
          </div>
          <Select v-model="selectedCategory" @update:model-value="fetchFaqs">
            <SelectTrigger class="w-40">
              <SelectValue placeholder="카테고리" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="cat in categories" :key="cat" :value="cat">
                {{ cat }}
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
              <TableHead class="w-16">순서</TableHead>
              <TableHead class="w-24">카테고리</TableHead>
              <TableHead>질문</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="faq in faqs" :key="faq.id">
              <TableCell>
                <div class="flex flex-col items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    class="h-6 w-6"
                    :disabled="faq.displayOrder === 0"
                    @click="moveUp(faq)"
                  >
                    <ChevronUp class="h-3 w-3" />
                  </Button>
                  <span class="text-xs text-muted-foreground">{{ faq.displayOrder }}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    class="h-6 w-6"
                    @click="moveDown(faq)"
                  >
                    <ChevronDown class="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <Badge v-if="faq.category" variant="secondary">
                  {{ faq.category }}
                </Badge>
                <span v-else class="text-muted-foreground">-</span>
              </TableCell>
              <TableCell>
                <div class="flex flex-col gap-1">
                  <span class="font-medium text-foreground">Q. {{ faq.question }}</span>
                  <span class="text-sm text-muted-foreground">A. {{ truncate(faq.answer, 80) }}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge :variant="faq.isActive ? 'success' : 'destructive'">
                  {{ faq.isActive ? '활성' : '비활성' }}
                </Badge>
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(faq)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(faq)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="faqs.length === 0">
              <TableCell colspan="5" class="h-24 text-center text-muted-foreground">
                등록된 FAQ가 없습니다.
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
          <DialogTitle>{{ isEditing ? 'FAQ 수정' : '새 FAQ' }}</DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <Label>카테고리</Label>
            <div class="flex gap-2 items-center">
              <Select v-model="form.category">
                <SelectTrigger class="flex-1">
                  <SelectValue placeholder="선택 안함" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">선택 안함</SelectItem>
                  <SelectItem v-for="cat in existingCategories" :key="cat" :value="cat">
                    {{ cat }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <span class="text-muted-foreground text-sm">또는</span>
              <Input
                v-model="form.newCategory"
                type="text"
                placeholder="새 카테고리"
                class="flex-1"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label for="question">질문 *</Label>
            <Input
              id="question"
              v-model="form.question"
              type="text"
              required
              placeholder="자주 묻는 질문을 입력하세요"
            />
          </div>

          <div class="space-y-2">
            <Label for="answer">답변 *</Label>
            <Textarea
              id="answer"
              v-model="form.answer"
              rows="6"
              required
              placeholder="답변을 입력하세요"
            />
          </div>

          <div class="flex gap-4 items-end">
            <div class="space-y-2 flex-1">
              <Label for="displayOrder">표시 순서</Label>
              <Input
                id="displayOrder"
                v-model.number="form.displayOrder"
                type="number"
                min="0"
              />
            </div>
            <div class="flex items-center gap-2 pb-2">
              <Checkbox
                id="isActive"
                :checked="form.isActive"
                @update:checked="form.isActive = $event"
              />
              <Label for="isActive" class="mb-0">활성화</Label>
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
          <AlertDialogTitle>FAQ 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 FAQ를 삭제하시겠습니까?
            <br />
            <span class="text-destructive font-medium">"{{ deleteTarget?.question }}"</span>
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
