<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Loader2, Plus, Pencil, Trash2, GripVertical, Tags } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

interface Category {
  id: number
  name: string
  description: string | null
  displayOrder: number
  isActive: boolean
  _count?: {
    classes: number
  }
}

const loading = ref(false)
const saving = ref(false)
const categories = ref<Category[]>([])
const showModal = ref(false)
const editingCategory = ref<Category | null>(null)

const formData = ref({
  name: '',
  description: '',
  isActive: true
})

const stats = computed(() => ({
  total: categories.value.length,
  active: categories.value.filter(c => c.isActive).length,
  totalClasses: categories.value.reduce((sum, c) => sum + (c._count?.classes || 0), 0)
}))

const fetchCategories = async () => {
  loading.value = true
  try {
    const res = await adminApi.get('/admin/class-categories')
    categories.value = res.data.data?.categories || []
  } catch (error) {
    console.error('카테고리 목록 로드 실패:', error)
  } finally {
    loading.value = false
  }
}

const openCreateModal = () => {
  editingCategory.value = null
  formData.value = {
    name: '',
    description: '',
    isActive: true
  }
  showModal.value = true
}

const openEditModal = (category: Category) => {
  editingCategory.value = category
  formData.value = {
    name: category.name,
    description: category.description || '',
    isActive: category.isActive
  }
  showModal.value = true
}

const saveCategory = async () => {
  if (!formData.value.name.trim()) {
    alert('카테고리 이름을 입력하세요.')
    return
  }

  saving.value = true
  try {
    if (editingCategory.value) {
      await adminApi.put(`/admin/class-categories/${editingCategory.value.id}`, formData.value)
    } else {
      await adminApi.post('/admin/class-categories', formData.value)
    }
    showModal.value = false
    fetchCategories()
  } catch (error: any) {
    console.error('카테고리 저장 실패:', error)
    alert(error.response?.data?.message || '저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

const deleteCategory = async (category: Category) => {
  if (category._count?.classes && category._count.classes > 0) {
    alert(`이 카테고리에 ${category._count.classes}개의 클래스가 연결되어 있어 삭제할 수 없습니다.`)
    return
  }

  if (!confirm(`"${category.name}" 카테고리를 삭제하시겠습니까?`)) return

  try {
    await adminApi.delete(`/admin/class-categories/${category.id}`)
    fetchCategories()
  } catch (error: any) {
    console.error('카테고리 삭제 실패:', error)
    alert(error.response?.data?.message || '삭제에 실패했습니다.')
  }
}

const toggleActive = async (category: Category) => {
  try {
    await adminApi.put(`/admin/class-categories/${category.id}`, {
      isActive: !category.isActive
    })
    fetchCategories()
  } catch (error) {
    console.error('상태 변경 실패:', error)
  }
}

onMounted(() => {
  fetchCategories()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-bold text-foreground">카테고리 관리</h1>
        <p class="text-muted-foreground mt-1">클래스 카테고리를 등록하고 관리합니다.</p>
      </div>
      <Button @click="openCreateModal">
        <Plus :size="18" class="mr-2" />
        카테고리 추가
      </Button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-3 gap-4">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-lg bg-blue-100">
              <Tags class="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ stats.total }}</p>
              <p class="text-sm text-muted-foreground">전체 카테고리</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-lg bg-green-100">
              <Tags class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ stats.active }}</p>
              <p class="text-sm text-muted-foreground">활성 카테고리</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-lg bg-purple-100">
              <Tags class="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ stats.totalClasses }}</p>
              <p class="text-sm text-muted-foreground">연결된 클래스</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Category List -->
    <Card>
      <CardHeader>
        <CardTitle>카테고리 목록</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex items-center justify-center py-10">
          <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
        </div>

        <div v-else-if="categories.length === 0" class="text-center py-10 text-gray-500">
          등록된 카테고리가 없습니다.
        </div>

        <div v-else class="space-y-2">
          <div
            v-for="category in categories"
            :key="category.id"
            class="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
          >
            <div class="flex items-center gap-4">
              <GripVertical class="w-5 h-5 text-gray-400 cursor-move" />
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-medium">{{ category.name }}</span>
                  <Badge :variant="category.isActive ? 'default' : 'secondary'">
                    {{ category.isActive ? '활성' : '비활성' }}
                  </Badge>
                  <Badge variant="outline">
                    클래스 {{ category._count?.classes || 0 }}개
                  </Badge>
                </div>
                <p v-if="category.description" class="text-sm text-gray-500 mt-1">
                  {{ category.description }}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <Button
                size="sm"
                @click="toggleActive(category)"
                :class="category.isActive ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-black text-white hover:bg-gray-800'"
              >
                {{ category.isActive ? '비활성화' : '활성화' }}
              </Button>
              <Button variant="ghost" size="sm" @click="openEditModal(category)">
                <Pencil class="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                class="text-red-500 hover:text-red-600"
                @click="deleteCategory(category)"
                :disabled="category._count?.classes && category._count.classes > 0"
              >
                <Trash2 class="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Create/Edit Modal -->
    <Dialog v-model:open="showModal">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>{{ editingCategory ? '카테고리 수정' : '카테고리 추가' }}</DialogTitle>
        </DialogHeader>

        <div class="grid gap-4 py-4">
          <div class="space-y-2">
            <Label>카테고리 이름 *</Label>
            <Input v-model="formData.name" placeholder="예: 입시컨설팅" />
          </div>
          <div class="space-y-2">
            <Label>설명</Label>
            <Textarea v-model="formData.description" placeholder="카테고리에 대한 설명" rows="3" />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showModal = false">취소</Button>
          <Button @click="saveCategory" :disabled="saving">
            <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
            저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
