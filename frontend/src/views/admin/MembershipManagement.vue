<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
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
  CreditCard,
  Plus,
  Package,
  CheckCircle,
  Users,
  Building,
  Pencil,
  Trash2,
  Star,
  ChevronUp,
  ChevronDown,
  X,
  Loader2
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const plans = ref<any[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<any>(null)
const filterTarget = ref('')
const filterActive = ref('')

const stats = computed(() => {
  const all = plans.value
  return {
    total: all.length,
    active: all.filter(p => p.isActive).length,
    studentPlans: all.filter(p => p.target === 'student').length,
    academyPlans: all.filter(p => p.target === 'academy').length
  }
})

// 이용권 타입별 필터링
const unlimitedPlans = computed(() => {
  return plans.value.filter(p => p.target === 'student' && p.ticketType === 'unlimited')
})

const singlePlans = computed(() => {
  return plans.value.filter(p => p.target === 'student' && p.ticketType === 'single')
})

const academyPlans = computed(() => {
  return plans.value.filter(p => p.target === 'academy')
})

const form = reactive({
  name: '',
  description: '',
  target: '',
  ticketType: 'single' as 'single' | 'unlimited',
  admissionType: '' as string,
  category: '' as string,
  originalPrice: null as number | null,
  discountRate: null as number | null,
  currentPrice: null as number | null,
  creditCount: null as number | null,
  features: [] as string[],
  isFeatured: false,
  isPopular: false,
  isActive: true
})

const resetForm = () => {
  form.name = ''
  form.description = ''
  form.target = ''
  form.ticketType = 'single'
  form.admissionType = ''
  form.category = ''
  form.originalPrice = null
  form.discountRate = null
  form.currentPrice = null
  form.creditCount = null
  form.features = []
  form.isFeatured = false
  form.isPopular = false
  form.isActive = true
}

// 할인율 입력 시 할인가 자동 계산
watch(
  () => [form.originalPrice, form.discountRate],
  ([originalPrice, discountRate]) => {
    if (originalPrice !== null && discountRate !== null && discountRate > 0) {
      form.currentPrice = Math.round(originalPrice * (1 - discountRate / 100))
    } else if (originalPrice !== null && (discountRate === null || discountRate === 0)) {
      form.currentPrice = originalPrice
    }
  }
)

// 학원 선택 시 이용권 유형, 입시 유형, 카테고리 초기화
watch(
  () => form.target,
  (target) => {
    if (target === 'academy') {
      form.ticketType = 'single'
      form.admissionType = ''
      form.category = ''
    }
  }
)

const fetchPlans = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (filterTarget.value) params.append('target', filterTarget.value)
    if (filterActive.value) params.append('isActive', filterActive.value)

    const response = await adminApi.get(`/admin/membership/plans?${params}`)

    if (response.data.success) {
      plans.value = response.data.data
    }
  } catch (error) {
    console.error('Fetch plans error:', error)
  } finally {
    loading.value = false
  }
}

const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

const openEditModal = (plan: any) => {
  isEditing.value = true
  editingId.value = plan.id
  form.name = plan.name
  form.description = plan.description || ''
  form.target = plan.target
  form.ticketType = plan.ticketType || 'single'
  form.admissionType = plan.admissionTypes?.[0] || ''
  form.category = plan.categories?.[0] || ''
  form.originalPrice = plan.originalPrice
  form.discountRate = plan.discountRate
  form.currentPrice = plan.currentPrice
  form.creditCount = plan.creditCount
  form.features = plan.features || []
  form.isFeatured = Boolean(plan.isFeatured)
  form.isPopular = Boolean(plan.isPopular)
  form.isActive = Boolean(plan.isActive)
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const addFeature = () => {
  form.features.push('')
}

const removeFeature = (index: number) => {
  form.features.splice(index, 1)
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    // 학생용: ticketType에 따라 creditCount 자동 설정 (무제한=999, 1회권=1)
    // 학원용: 폼에 입력된 값 사용
    let creditCount: number
    if (form.target === 'academy') {
      creditCount = form.creditCount || 30
    } else {
      creditCount = form.ticketType === 'unlimited' ? 999 : 1
    }

    const payload = {
      name: form.name,
      description: form.description || null,
      target: form.target,
      ticketType: form.ticketType,
      admissionTypes: form.admissionType ? [form.admissionType] : [],
      categories: form.category ? [form.category] : [],
      originalPrice: form.originalPrice,
      discountRate: form.discountRate || null,
      currentPrice: form.currentPrice,
      creditCount,
      validDays: null, // 유효기간은 프론트에서 계산
      features: form.features.filter(f => f.trim()),
      isFeatured: form.isFeatured,
      isPopular: form.isPopular,
      isActive: form.isActive
    }

    if (isEditing.value) {
      await adminApi.put(`/admin/membership/plans/${editingId.value}`, payload)
    } else {
      await adminApi.post(`/admin/membership/plans`, payload)
    }

    closeModal()
    fetchPlans()
  } catch (error: any) {
    console.error('Submit error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const togglePlan = async (plan: any) => {
  try {
    await adminApi.put(`/admin/membership/plans/${plan.id}/toggle`, {})
    fetchPlans()
  } catch (error) {
    console.error('Toggle error:', error)
    alert('상태 변경 중 오류가 발생했습니다.')
  }
}

const moveUp = async (plan: any) => {
  const index = plans.value.findIndex(p => p.id === plan.id)
  if (index <= 0) return

  const orders = plans.value.map((p, i) => {
    if (i === index - 1) return { id: p.id, displayOrder: i + 1 }
    if (i === index) return { id: p.id, displayOrder: i - 1 }
    return { id: p.id, displayOrder: i }
  })

  try {
    await adminApi.put(`/admin/membership/plans/reorder`, { orders })
    fetchPlans()
  } catch (error) {
    console.error('Reorder error:', error)
  }
}

const moveDown = async (plan: any) => {
  const index = plans.value.findIndex(p => p.id === plan.id)
  if (index >= plans.value.length - 1) return

  const orders = plans.value.map((p, i) => {
    if (i === index) return { id: p.id, displayOrder: i + 1 }
    if (i === index + 1) return { id: p.id, displayOrder: i - 1 }
    return { id: p.id, displayOrder: i }
  })

  try {
    await adminApi.put(`/admin/membership/plans/reorder`, { orders })
    fetchPlans()
  } catch (error) {
    console.error('Reorder error:', error)
  }
}

const confirmDelete = (plan: any) => {
  deleteTarget.value = plan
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
    await adminApi.delete(`/admin/membership/plans/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchPlans()
  } catch (error: any) {
    console.error('Delete error:', error)
    alert(error.response?.data?.message || '삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchPlans()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <CreditCard class="h-6 w-6 text-primary" />
        <h1 class="text-3xl font-bold text-foreground">이용권 관리</h1>
      </div>
      <Button @click="openCreateModal">
        <Plus class="h-4 w-4 mr-2" />
        새 이용권
      </Button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="stats.total" label="전체 상품" color="blue">
        <template #icon><Package :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.active" label="활성 상품" color="green">
        <template #icon><CheckCircle :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.studentPlans" label="학생용" color="purple">
        <template #icon><Users :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.academyPlans" label="학원용" color="yellow">
        <template #icon><Building :size="24" /></template>
      </StatCard>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <Skeleton class="h-12 w-full" />
      <Skeleton class="h-12 w-full" />
      <Skeleton class="h-12 w-full" />
    </div>

    <!-- 무제한권 섹션 -->
    <Card v-if="!loading">
      <CardHeader class="pb-4">
        <div class="flex items-center gap-2">
          <Badge variant="default" class="text-sm px-3 py-1">학생용</Badge>
          <h2 class="text-lg font-semibold">무제한 패스 이용권</h2>
          <span class="text-muted-foreground text-sm">({{ unlimitedPlans.length }}개)</span>
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">순서</TableHead>
              <TableHead>이용권명</TableHead>
              <TableHead class="w-20">입시</TableHead>
              <TableHead class="w-20">분류</TableHead>
              <TableHead class="w-32">가격</TableHead>
              <TableHead class="w-20">판매</TableHead>
              <TableHead class="w-20">이용</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="plan in unlimitedPlans" :key="plan.id">
              <TableCell>
                <div class="flex flex-col items-center gap-1">
                  <Button variant="ghost" size="icon" class="h-6 w-6" @click="moveUp(plan)">
                    <ChevronUp class="h-3 w-3" />
                  </Button>
                  <span class="text-xs text-muted-foreground">{{ (plan.displayOrder || 0) + 1 }}</span>
                  <Button variant="ghost" size="icon" class="h-6 w-6" @click="moveDown(plan)">
                    <ChevronDown class="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Star v-if="plan.isFeatured" class="h-4 w-4 text-warning fill-warning" />
                  <span class="font-medium">{{ plan.name }}</span>
                  <Badge v-if="plan.isPopular" variant="destructive" class="text-xs">인기</Badge>
                </div>
              </TableCell>
              <TableCell>
                <Badge v-if="plan.admissionTypes?.[0]" variant="secondary" class="text-xs">
                  {{ plan.admissionTypes[0] }}
                </Badge>
                <span v-else class="text-muted-foreground">-</span>
              </TableCell>
              <TableCell>
                <Badge v-if="plan.categories?.[0]" variant="outline" class="text-xs">
                  {{ plan.categories[0] }}
                </Badge>
                <span v-else class="text-muted-foreground">-</span>
              </TableCell>
              <TableCell>
                <div class="flex flex-col">
                  <span v-if="plan.discountRate" class="text-xs text-muted-foreground line-through">
                    ₩{{ plan.originalPrice?.toLocaleString() }}
                  </span>
                  <span class="font-medium">₩{{ plan.currentPrice?.toLocaleString() }}</span>
                  <span v-if="plan.discountRate" class="text-xs text-destructive">{{ plan.discountRate }}%</span>
                </div>
              </TableCell>
              <TableCell>
                <span class="font-medium">{{ plan.salesCount || 0 }}건</span>
              </TableCell>
              <TableCell>{{ plan.ticketType === 'unlimited' ? '무제한' : '1회권' }}</TableCell>
              <TableCell>
                <Button :variant="plan.isActive ? 'default' : 'outline'" size="sm" class="h-7 text-xs" @click="togglePlan(plan)">
                  {{ plan.isActive ? '활성' : '비활성' }}
                </Button>
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(plan)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(plan)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="unlimitedPlans.length === 0">
              <TableCell colspan="9" class="h-16 text-center text-muted-foreground">
                등록된 무제한 패스 이용권이 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <!-- 1건 분석 이용권 섹션 -->
    <Card v-if="!loading">
      <CardHeader class="pb-4">
        <div class="flex items-center gap-2">
          <Badge variant="default" class="text-sm px-3 py-1">학생용</Badge>
          <h2 class="text-lg font-semibold">1건 분석 이용권</h2>
          <span class="text-muted-foreground text-sm">({{ singlePlans.length }}개)</span>
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">순서</TableHead>
              <TableHead>이용권명</TableHead>
              <TableHead class="w-20">입시</TableHead>
              <TableHead class="w-20">분류</TableHead>
              <TableHead class="w-32">가격</TableHead>
              <TableHead class="w-20">판매</TableHead>
              <TableHead class="w-20">이용</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="plan in singlePlans" :key="plan.id">
              <TableCell>
                <div class="flex flex-col items-center gap-1">
                  <Button variant="ghost" size="icon" class="h-6 w-6" @click="moveUp(plan)">
                    <ChevronUp class="h-3 w-3" />
                  </Button>
                  <span class="text-xs text-muted-foreground">{{ (plan.displayOrder || 0) + 1 }}</span>
                  <Button variant="ghost" size="icon" class="h-6 w-6" @click="moveDown(plan)">
                    <ChevronDown class="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Star v-if="plan.isFeatured" class="h-4 w-4 text-warning fill-warning" />
                  <span class="font-medium">{{ plan.name }}</span>
                  <Badge v-if="plan.isPopular" variant="destructive" class="text-xs">인기</Badge>
                </div>
              </TableCell>
              <TableCell>
                <Badge v-if="plan.admissionTypes?.[0]" variant="secondary" class="text-xs">
                  {{ plan.admissionTypes[0] }}
                </Badge>
                <span v-else class="text-muted-foreground">-</span>
              </TableCell>
              <TableCell>
                <Badge v-if="plan.categories?.[0]" variant="outline" class="text-xs">
                  {{ plan.categories[0] }}
                </Badge>
                <span v-else class="text-muted-foreground">-</span>
              </TableCell>
              <TableCell>
                <div class="flex flex-col">
                  <span v-if="plan.discountRate" class="text-xs text-muted-foreground line-through">
                    ₩{{ plan.originalPrice?.toLocaleString() }}
                  </span>
                  <span class="font-medium">₩{{ plan.currentPrice?.toLocaleString() }}</span>
                  <span v-if="plan.discountRate" class="text-xs text-destructive">{{ plan.discountRate }}%</span>
                </div>
              </TableCell>
              <TableCell>
                <span class="font-medium">{{ plan.salesCount || 0 }}건</span>
              </TableCell>
              <TableCell>{{ plan.ticketType === 'unlimited' ? '무제한' : '1회권' }}</TableCell>
              <TableCell>
                <Button :variant="plan.isActive ? 'default' : 'outline'" size="sm" class="h-7 text-xs" @click="togglePlan(plan)">
                  {{ plan.isActive ? '활성' : '비활성' }}
                </Button>
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(plan)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(plan)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="singlePlans.length === 0">
              <TableCell colspan="9" class="h-16 text-center text-muted-foreground">
                등록된 1건 분석 이용권이 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <!-- 학원용 이용권 섹션 -->
    <Card v-if="!loading">
      <CardHeader class="pb-4">
        <div class="flex items-center gap-2">
          <Badge variant="warning" class="text-sm px-3 py-1">학원용</Badge>
          <h2 class="text-lg font-semibold">학원 프리패스 이용권</h2>
          <span class="text-muted-foreground text-sm">({{ academyPlans.length }}개)</span>
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">순서</TableHead>
              <TableHead>이용권명</TableHead>
              <TableHead class="w-32">가격</TableHead>
              <TableHead class="w-20">판매</TableHead>
              <TableHead class="w-20">이용</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="plan in academyPlans" :key="plan.id">
              <TableCell>
                <div class="flex flex-col items-center gap-1">
                  <Button variant="ghost" size="icon" class="h-6 w-6" @click="moveUp(plan)">
                    <ChevronUp class="h-3 w-3" />
                  </Button>
                  <span class="text-xs text-muted-foreground">{{ (plan.displayOrder || 0) + 1 }}</span>
                  <Button variant="ghost" size="icon" class="h-6 w-6" @click="moveDown(plan)">
                    <ChevronDown class="h-3 w-3" />
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Star v-if="plan.isFeatured" class="h-4 w-4 text-warning fill-warning" />
                  <span class="font-medium">{{ plan.name }}</span>
                  <Badge v-if="plan.isPopular" variant="destructive" class="text-xs">인기</Badge>
                </div>
              </TableCell>
              <TableCell>
                <div class="flex flex-col">
                  <span v-if="plan.discountRate" class="text-xs text-muted-foreground line-through">
                    ₩{{ plan.originalPrice?.toLocaleString() }}
                  </span>
                  <span class="font-medium">₩{{ plan.currentPrice?.toLocaleString() }}</span>
                  <span v-if="plan.discountRate" class="text-xs text-destructive">{{ plan.discountRate }}%</span>
                </div>
              </TableCell>
              <TableCell>
                <span class="font-medium">{{ plan.salesCount || 0 }}건</span>
              </TableCell>
              <TableCell>{{ plan.creditCount }}건</TableCell>
              <TableCell>
                <Button :variant="plan.isActive ? 'default' : 'outline'" size="sm" class="h-7 text-xs" @click="togglePlan(plan)">
                  {{ plan.isActive ? '활성' : '비활성' }}
                </Button>
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(plan)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(plan)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="academyPlans.length === 0">
              <TableCell colspan="7" class="h-16 text-center text-muted-foreground">
                등록된 학원용 이용권이 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <!-- Create/Edit Dialog -->
    <Dialog v-model:open="showModal">
      <DialogContent class="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ isEditing ? '이용권 수정' : '새 이용권' }}</DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="name">이용권명 *</Label>
              <Input
                id="name"
                v-model="form.name"
                type="text"
                required
                placeholder="예: 실기전형 무제한"
              />
            </div>
            <div class="space-y-2">
              <Label for="target">대상 *</Label>
              <Select v-model="form.target">
                <SelectTrigger>
                  <SelectValue placeholder="선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">학생</SelectItem>
                  <SelectItem value="academy">학원</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-4">
            <div class="space-y-2">
              <Label for="ticketType">이용권 유형 *</Label>
              <Select v-model="form.ticketType" :disabled="form.target === 'academy'">
                <SelectTrigger>
                  <SelectValue placeholder="선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unlimited">무제한 패스</SelectItem>
                  <SelectItem value="single">1건 분석</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label for="admissionType">입시 유형</Label>
              <Select v-model="form.admissionType" :disabled="form.target === 'academy'">
                <SelectTrigger>
                  <SelectValue placeholder="선택 안함" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="수시">수시</SelectItem>
                  <SelectItem value="정시">정시</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label for="category">카테고리</Label>
              <Select v-model="form.category" :disabled="form.target === 'academy'">
                <SelectTrigger>
                  <SelectValue placeholder="선택 안함" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="실기">실기</SelectItem>
                  <SelectItem value="생기부">생기부</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2" v-if="form.target === 'academy'">
              <Label for="creditCount">분석 횟수 *</Label>
              <Input
                id="creditCount"
                v-model.number="form.creditCount"
                type="number"
                min="1"
                placeholder="30"
              />
            </div>
            <div v-else></div>
          </div>

          <div class="space-y-2">
            <Label for="description">설명</Label>
            <Textarea
              id="description"
              v-model="form.description"
              rows="2"
              placeholder="이용권에 대한 설명을 입력하세요"
            />
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-2">
              <Label for="originalPrice">정가 *</Label>
              <Input
                id="originalPrice"
                v-model.number="form.originalPrice"
                type="number"
                required
                placeholder="100000"
              />
            </div>
            <div class="space-y-2">
              <Label for="discountRate">할인율 (%)</Label>
              <Input
                id="discountRate"
                v-model.number="form.discountRate"
                type="number"
                min="0"
                max="100"
                placeholder="20"
              />
            </div>
            <div class="space-y-2">
              <Label for="currentPrice">할인가 *</Label>
              <Input
                id="currentPrice"
                v-model.number="form.currentPrice"
                type="number"
                required
                placeholder="80000"
              />
            </div>
          </div>

          <div class="space-y-2">
            <Label>포함 기능</Label>
            <div class="space-y-2">
              <div v-for="(_, index) in form.features" :key="index" class="flex gap-2">
                <Input
                  v-model="form.features[index]"
                  type="text"
                  placeholder="기능 설명"
                  class="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  @click="removeFeature(index)"
                >
                  <X class="h-4 w-4 text-destructive" />
                </Button>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                @click="addFeature"
              >
                <Plus class="h-4 w-4 mr-1" />
                기능 추가
              </Button>
            </div>
          </div>

          <div class="flex gap-6">
            <div class="flex items-center gap-2">
              <Checkbox
                id="isFeatured"
                v-model:checked="form.isFeatured"
              />
              <Label for="isFeatured" class="mb-0">추천 상품</Label>
            </div>
            <div class="flex items-center gap-2">
              <Checkbox
                id="isPopular"
                v-model:checked="form.isPopular"
              />
              <Label for="isPopular" class="mb-0">인기 상품 뱃지</Label>
            </div>
            <div class="flex items-center gap-2">
              <Checkbox
                id="isActive"
                v-model:checked="form.isActive"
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
          <AlertDialogTitle>이용권 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 이용권을 삭제하시겠습니까?
            <br />
            <span class="text-destructive font-medium">"{{ deleteTarget?.name }}"</span>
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
