<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
  Image,
  Plus,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  Loader2
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

interface Banner {
  id: number
  title: string
  imageUrl: string
  link: string | null
  buttonText: string | null
  order: number
  isActive: boolean
  startDate: string | null
  endDate: string | null
  createdAt: string
  updatedAt: string
}

const banners = ref<Banner[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<Banner | null>(null)

const form = reactive({
  title: '',
  imageUrl: '',
  link: '',
  buttonText: '',
  order: 0,
  isActive: true,
  startDate: '',
  endDate: ''
})

const resetForm = () => {
  form.title = ''
  form.imageUrl = ''
  form.link = ''
  form.buttonText = ''
  form.order = 0
  form.isActive = true
  form.startDate = ''
  form.endDate = ''
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('ko-KR')
}

const fetchBanners = async () => {
  loading.value = true
  try {
    const response = await adminApi.get('/admin/ads/banners')
    if (response.data.success) {
      banners.value = response.data.data
    }
  } catch (error) {
    console.error('Fetch banners error:', error)
  } finally {
    loading.value = false
  }
}

const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  // 새 배너는 마지막 순서로 설정
  form.order = banners.value.length > 0 ? Math.max(...banners.value.map(b => b.order)) + 1 : 0
  showModal.value = true
}

const openEditModal = (banner: Banner) => {
  isEditing.value = true
  editingId.value = banner.id
  form.title = banner.title
  form.imageUrl = banner.imageUrl
  form.link = banner.link || ''
  form.buttonText = banner.buttonText || ''
  form.order = banner.order
  form.isActive = banner.isActive
  form.startDate = banner.startDate ? banner.startDate.substring(0, 10) : ''
  form.endDate = banner.endDate ? banner.endDate.substring(0, 10) : ''
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (!form.title.trim() || !form.imageUrl.trim()) {
    alert('제목과 이미지 URL은 필수입니다.')
    return
  }

  submitting.value = true
  try {
    const payload = {
      title: form.title.trim(),
      imageUrl: form.imageUrl.trim(),
      link: form.link.trim() || null,
      buttonText: form.buttonText.trim() || null,
      order: form.order,
      isActive: form.isActive,
      startDate: form.startDate || null,
      endDate: form.endDate || null
    }

    if (isEditing.value) {
      await adminApi.put(`/admin/ads/banners/${editingId.value}`, payload)
    } else {
      await adminApi.post('/admin/ads/banners', payload)
    }

    closeModal()
    fetchBanners()
  } catch (error: any) {
    console.error('Submit error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (banner: Banner) => {
  deleteTarget.value = banner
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
    await adminApi.delete(`/admin/ads/banners/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchBanners()
  } catch (error: any) {
    console.error('Delete error:', error)
    alert(error.response?.data?.message || '삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const toggleBanner = async (banner: Banner) => {
  try {
    await adminApi.put(`/admin/ads/banners/${banner.id}/toggle`)
    fetchBanners()
  } catch (error) {
    console.error('Toggle error:', error)
  }
}

const moveUp = async (banner: Banner) => {
  const currentIndex = banners.value.findIndex(b => b.id === banner.id)
  if (currentIndex <= 0) return

  const prevBanner = banners.value[currentIndex - 1]
  await updateOrder([
    { id: banner.id, order: prevBanner.order },
    { id: prevBanner.id, order: banner.order }
  ])
}

const moveDown = async (banner: Banner) => {
  const currentIndex = banners.value.findIndex(b => b.id === banner.id)
  if (currentIndex >= banners.value.length - 1) return

  const nextBanner = banners.value[currentIndex + 1]
  await updateOrder([
    { id: banner.id, order: nextBanner.order },
    { id: nextBanner.id, order: banner.order }
  ])
}

const updateOrder = async (orders: { id: number; order: number }[]) => {
  try {
    await adminApi.put('/admin/ads/banners/reorder', { orders })
    fetchBanners()
  } catch (error) {
    console.error('Reorder error:', error)
  }
}

onMounted(() => {
  fetchBanners()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Image class="h-6 w-6 text-primary" />
        <h1 class="text-3xl font-bold text-foreground">광고 배너 관리</h1>
      </div>
      <Button @click="openCreateModal">
        <Plus class="h-4 w-4 mr-2" />
        새 배너
      </Button>
    </div>

    <!-- Table Card -->
    <Card>
      <CardHeader class="pb-4">
        <p class="text-sm text-muted-foreground">
          홈페이지 하단에 표시되는 광고 배너를 관리합니다. 순서를 조정하면 캐러셀 순서가 변경됩니다.
        </p>
      </CardHeader>

      <CardContent class="p-0">
        <!-- Loading -->
        <div v-if="loading" class="p-6 space-y-4">
          <Skeleton class="h-16 w-full" />
          <Skeleton class="h-16 w-full" />
          <Skeleton class="h-16 w-full" />
        </div>

        <!-- Table -->
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">순서</TableHead>
              <TableHead class="w-24">미리보기</TableHead>
              <TableHead>제목</TableHead>
              <TableHead class="w-40">노출 기간</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-28">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="banner in banners" :key="banner.id">
              <TableCell>
                <div class="flex flex-col items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    class="h-6 w-6"
                    :disabled="banner.order === 0"
                    @click="moveUp(banner)"
                  >
                    <ChevronUp class="h-3 w-3" />
                  </Button>
                  <span class="text-xs text-muted-foreground">{{ banner.order }}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    class="h-6 w-6"
                    @click="moveDown(banner)"
                  >
                    <ChevronDown class="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <img
                  :src="banner.imageUrl"
                  :alt="banner.title"
                  class="w-20 h-12 object-cover rounded border"
                />
              </TableCell>
              <TableCell>
                <div class="flex flex-col gap-1">
                  <span class="font-medium text-foreground">{{ banner.title }}</span>
                  <div v-if="banner.link" class="flex items-center gap-1 text-sm text-muted-foreground">
                    <ExternalLink class="h-3 w-3" />
                    <span class="truncate max-w-[200px]">{{ banner.link }}</span>
                  </div>
                  <span v-if="banner.buttonText" class="text-xs text-muted-foreground">
                    버튼: {{ banner.buttonText }}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div class="text-sm">
                  <div v-if="banner.startDate || banner.endDate">
                    {{ formatDate(banner.startDate) }} ~ {{ formatDate(banner.endDate) }}
                  </div>
                  <span v-else class="text-muted-foreground">항상 노출</span>
                </div>
              </TableCell>
              <TableCell>
                <Switch
                  :checked="banner.isActive"
                  @update:checked="toggleBanner(banner)"
                />
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(banner)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(banner)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="banners.length === 0">
              <TableCell colspan="6" class="h-24 text-center text-muted-foreground">
                등록된 광고 배너가 없습니다.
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
          <DialogTitle>{{ isEditing ? '배너 수정' : '새 배너' }}</DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <Label for="title">제목 *</Label>
            <Input
              id="title"
              v-model="form.title"
              type="text"
              required
              placeholder="배너 제목을 입력하세요"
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
                class="w-full h-32 object-cover rounded border"
                @error="(e: any) => e.target.style.display = 'none'"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label for="link">링크 URL</Label>
            <Input
              id="link"
              v-model="form.link"
              type="text"
              placeholder="https://example.com 또는 /internal-path"
            />
            <p class="text-xs text-muted-foreground">
              내부 경로(/로 시작)는 사이트 내 이동, 외부 URL(http로 시작)은 새 탭에서 열립니다.
            </p>
          </div>

          <div class="space-y-2">
            <Label for="buttonText">버튼 텍스트</Label>
            <Input
              id="buttonText"
              v-model="form.buttonText"
              type="text"
              placeholder="바로 시작하기"
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="startDate">노출 시작일</Label>
              <Input
                id="startDate"
                v-model="form.startDate"
                type="date"
              />
            </div>
            <div class="space-y-2">
              <Label for="endDate">노출 종료일</Label>
              <Input
                id="endDate"
                v-model="form.endDate"
                type="date"
              />
            </div>
          </div>
          <p class="text-xs text-muted-foreground">
            날짜를 비워두면 항상 노출됩니다.
          </p>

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
          <AlertDialogTitle>배너 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 광고 배너를 삭제하시겠습니까?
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
