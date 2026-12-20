<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
  Building2,
  Plus,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  Loader2
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

interface AboutImage {
  id: number
  title: string | null
  imageUrl: string
  order: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

const images = ref<AboutImage[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<AboutImage | null>(null)

const form = reactive({
  title: '',
  imageUrl: '',
  order: 0,
  isActive: true
})

const resetForm = () => {
  form.title = ''
  form.imageUrl = ''
  form.order = 0
  form.isActive = true
}

const fetchImages = async () => {
  loading.value = true
  try {
    const response = await adminApi.get('/admin/about/images')
    if (response.data.success) {
      images.value = response.data.data
    }
  } catch (error) {
    console.error('Fetch images error:', error)
  } finally {
    loading.value = false
  }
}

const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  form.order = images.value.length > 0 ? Math.max(...images.value.map(i => i.order)) + 1 : 0
  showModal.value = true
}

const openEditModal = (image: AboutImage) => {
  isEditing.value = true
  editingId.value = image.id
  form.title = image.title || ''
  form.imageUrl = image.imageUrl
  form.order = image.order
  form.isActive = image.isActive
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (!form.imageUrl.trim()) {
    alert('이미지 URL은 필수입니다.')
    return
  }

  submitting.value = true
  try {
    const payload = {
      title: form.title.trim() || null,
      imageUrl: form.imageUrl.trim(),
      order: form.order,
      isActive: form.isActive
    }

    if (isEditing.value) {
      await adminApi.put(`/admin/about/images/${editingId.value}`, payload)
    } else {
      await adminApi.post('/admin/about/images', payload)
    }

    closeModal()
    fetchImages()
  } catch (error: any) {
    console.error('Submit error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (image: AboutImage) => {
  deleteTarget.value = image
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
    await adminApi.delete(`/admin/about/images/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchImages()
  } catch (error: any) {
    console.error('Delete error:', error)
    alert(error.response?.data?.message || '삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const toggleImage = async (image: AboutImage) => {
  try {
    await adminApi.put(`/admin/about/images/${image.id}/toggle`)
    fetchImages()
  } catch (error) {
    console.error('Toggle error:', error)
  }
}

const moveUp = async (image: AboutImage) => {
  const currentIndex = images.value.findIndex(i => i.id === image.id)
  if (currentIndex <= 0) return

  const prevImage = images.value[currentIndex - 1]
  await updateOrder([
    { id: image.id, order: prevImage.order },
    { id: prevImage.id, order: image.order }
  ])
}

const moveDown = async (image: AboutImage) => {
  const currentIndex = images.value.findIndex(i => i.id === image.id)
  if (currentIndex >= images.value.length - 1) return

  const nextImage = images.value[currentIndex + 1]
  await updateOrder([
    { id: image.id, order: nextImage.order },
    { id: nextImage.id, order: image.order }
  ])
}

const updateOrder = async (orders: { id: number; order: number }[]) => {
  try {
    await adminApi.put('/admin/about/images/reorder', { orders })
    fetchImages()
  } catch (error) {
    console.error('Reorder error:', error)
  }
}

onMounted(() => {
  fetchImages()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Building2 class="h-6 w-6 text-primary" />
        <h1 class="text-3xl font-bold text-foreground">회사소개 페이지 관리</h1>
      </div>
      <Button @click="openCreateModal">
        <Plus class="h-4 w-4 mr-2" />
        이미지 추가
      </Button>
    </div>

    <!-- Table Card -->
    <Card>
      <CardHeader class="pb-4">
        <p class="text-sm text-muted-foreground">
          회사소개 페이지(/about)에 표시되는 이미지를 관리합니다. 이미지는 순서대로 세로로 나열됩니다.
        </p>
      </CardHeader>

      <CardContent class="p-0">
        <!-- Loading -->
        <div v-if="loading" class="p-6 space-y-4">
          <Skeleton class="h-20 w-full" />
          <Skeleton class="h-20 w-full" />
          <Skeleton class="h-20 w-full" />
        </div>

        <!-- Table -->
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">순서</TableHead>
              <TableHead class="w-32">미리보기</TableHead>
              <TableHead>제목</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-28">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="image in images" :key="image.id">
              <TableCell>
                <div class="flex flex-col items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    class="h-6 w-6"
                    :disabled="image.order === 0"
                    @click="moveUp(image)"
                  >
                    <ChevronUp class="h-3 w-3" />
                  </Button>
                  <span class="text-xs text-muted-foreground">{{ image.order }}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    class="h-6 w-6"
                    @click="moveDown(image)"
                  >
                    <ChevronDown class="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <img
                  :src="image.imageUrl"
                  :alt="image.title || '회사소개 이미지'"
                  class="w-28 h-16 object-cover rounded border"
                />
              </TableCell>
              <TableCell>
                <span v-if="image.title" class="font-medium text-foreground">{{ image.title }}</span>
                <span v-else class="text-muted-foreground">제목 없음</span>
              </TableCell>
              <TableCell>
                <Switch
                  :checked="image.isActive"
                  @update:checked="toggleImage(image)"
                />
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(image)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(image)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="images.length === 0">
              <TableCell colspan="5" class="h-24 text-center text-muted-foreground">
                등록된 이미지가 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <!-- Create/Edit Dialog -->
    <Dialog v-model:open="showModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>{{ isEditing ? '이미지 수정' : '이미지 추가' }}</DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <Label for="title">제목 (관리용)</Label>
            <Input
              id="title"
              v-model="form.title"
              type="text"
              placeholder="이미지를 구분하기 위한 제목 (선택사항)"
            />
          </div>

          <div class="space-y-2">
            <Label for="imageUrl">이미지 URL *</Label>
            <Input
              id="imageUrl"
              v-model="form.imageUrl"
              type="text"
              required
              placeholder="https://example.com/image.jpg"
            />
            <div v-if="form.imageUrl" class="mt-2">
              <img
                :src="form.imageUrl"
                alt="미리보기"
                class="w-full max-h-48 object-contain rounded border"
                @error="(e: any) => e.target.style.display = 'none'"
              />
            </div>
          </div>

          <div class="flex gap-4 items-end">
            <div class="space-y-2 flex-1">
              <Label for="order">표시 순서</Label>
              <Input
                id="order"
                v-model.number="form.order"
                type="number"
                min="0"
              />
            </div>
            <div class="flex items-center gap-2 pb-2">
              <Checkbox
                id="isActive"
                :checked="form.isActive"
                @update:checked="(val: boolean) => form.isActive = val"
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
          <AlertDialogTitle>이미지 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 이미지를 삭제하시겠습니까?
            <span v-if="deleteTarget?.title" class="block text-destructive font-medium mt-2">
              "{{ deleteTarget.title }}"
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
