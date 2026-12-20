<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminFilter from '@/components/admin/AdminFilter.vue'
import AdminTable from '@/components/admin/AdminTable.vue'
import StatCard from '@/components/admin/StatCard.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { BookOpen, Eye, EyeOff, School, Plus, X } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'
import ImageUpload from '@/components/admin/ImageUpload.vue'
import SearchableMultiSelect from '@/components/admin/SearchableMultiSelect.vue'
import Editor from '@tinymce/tinymce-vue'
import { formatNumberInput, parseNumber } from '@/utils/format'

const tinymceInit = {
  height: 300,
  menubar: false,
  plugins: 'table lists link code fullscreen',
  toolbar: 'undo redo | blocks | bold italic underline | forecolor backcolor | alignleft aligncenter alignright | bullist numlist | table | link | code fullscreen',
  content_style: 'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 14px; line-height: 1.6; margin: 0; padding: 8px; }',
  branding: false,
  promotion: false,
  license_key: 'gpl'
}

const searchValue = ref('')
const filterValues = ref({})
const currentPage = ref(1)
const pageSize = 20
const total = ref(0)
const classes = ref<any[]>([])
const instructors = ref<any[]>([])
const categories = ref<any[]>([])
const loading = ref(false)
const showModal = ref(false)
const editingClass = ref<any>(null)

// 대학교 목록 (복수 선택용)
const universityOptions = ['서울대학교', '홍익대학교', '고려대학교', '이화여자대학교', '경희대학교']

// 대학교 선택 토글
const toggleUniversity = (university: string) => {
  const index = formData.value.targetUniversities.indexOf(university)
  if (index > -1) {
    formData.value.targetUniversities.splice(index, 1)
  } else {
    formData.value.targetUniversities.push(university)
  }
}

const formData = ref({
  title: '',
  description: '',
  categoryIds: [] as number[],
  instructorIds: [] as number[],
  thumbnailUrl: '',
  detailImageUrl: '',
  detailImageMobileUrl: '',
  usageGuideImageUrl: '',
  usageGuideImageMobileUrl: '',
  totalSessions: null as number | null,
  durationMinutes: null as number | null,
  price: null as number | null,
  maxStudents: null as number | null,
  // 상세 페이지 추가 정보
  applicationPeriod: '',
  educationLocation: '',
  targetAudience: '',
  contactPerson: '',
  vatIncluded: true,
  targetUniversities: [] as string[],
  // 노출 설정
  isActive: true,
  displayOnMain: false,
  mainDisplayOrder: 0,
  tags: [] as string[]
})

// 가격 포맷팅 (표시용)
const priceDisplay = computed(() => formatNumberInput(formData.value.price))

// 가격 입력 핸들러
const handlePriceInput = (event: Event) => {
  const value = (event.target as HTMLInputElement).value
  formData.value.price = parseNumber(value)
}

// 검색 컴포넌트 refs
const categorySelectRef = ref<InstanceType<typeof SearchableMultiSelect> | null>(null)
const instructorSelectRef = ref<InstanceType<typeof SearchableMultiSelect> | null>(null)

// 강사 목록을 SearchableMultiSelect 형식으로 변환
const instructorItems = computed(() => {
  return instructors.value.map(inst => ({
    id: inst.id,
    name: inst.displayName || inst.user?.name || ''
  }))
})

const filters = computed(() => [
  {
    key: 'categoryId',
    label: '카테고리',
    options: categories.value.map(c => ({ value: String(c.id), label: c.name }))
  },
  {
    key: 'instructorId',
    label: '강사',
    options: instructors.value.map(i => ({ value: String(i.id), label: i.displayName || i.user?.name }))
  }
])

const columns = [
  { key: 'title', label: '클래스명', width: '250px' },
  { key: 'category', label: '카테고리', width: '120px' },
  { key: 'instructors', label: '강사', width: '150px' },
  { key: 'price', label: '가격', width: '100px' },
  { key: 'isActive', label: '상태', width: '80px' },
  { key: 'displayOnMain', label: '메인노출', width: '80px' }
]

const stats = computed(() => ({
  total: total.value,
  active: classes.value.filter(c => c.isActive).length,
  inactive: classes.value.filter(c => !c.isActive).length,
  mainDisplay: classes.value.filter(c => c.displayOnMain).length
}))

// 메인 노출 최대 개수
const MAX_MAIN_DISPLAY = 3

// 현재 메인 노출 중인 클래스 수 (수정 중인 클래스 제외)
const currentMainDisplayCount = computed(() => {
  return classes.value.filter(c => {
    if (editingClass.value && c.id === editingClass.value.id) return false
    return c.displayOnMain
  }).length
})

// 메인 노출 토글 핸들러
const handleDisplayOnMainToggle = (value: boolean) => {
  if (value && currentMainDisplayCount.value >= MAX_MAIN_DISPLAY) {
    alert(`메인 페이지 노출은 최대 ${MAX_MAIN_DISPLAY}개까지만 가능합니다.`)
    return
  }
  formData.value.displayOnMain = value
}

const fetchClasses = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      limit: pageSize
    }
    if (searchValue.value) params.search = searchValue.value
    if (filterValues.value.categoryId) params.categoryId = filterValues.value.categoryId
    if (filterValues.value.instructorId) params.instructorId = filterValues.value.instructorId

    const response = await adminApi.get('/admin/classes', { params })
    classes.value = response.data.data?.classes || []
    total.value = response.data.data?.pagination?.total || 0
  } catch (err) {
    console.error('클래스 목록 로딩 실패:', err)
  } finally {
    loading.value = false
  }
}


const fetchInstructors = async () => {
  try {
    const response = await adminApi.get('/admin/instructors')
    instructors.value = response.data.data?.instructors || []
  } catch (err) {
    console.error('강사 목록 로딩 실패:', err)
  }
}

const fetchCategories = async () => {
  try {
    const response = await adminApi.get('/admin/class-categories')
    categories.value = response.data.data?.categories || []
  } catch (err) {
    console.error('카테고리 목록 로딩 실패:', err)
  }
}

const formatPrice = (price: number) => {
  if (!price) return '-'
  return new Intl.NumberFormat('ko-KR').format(price) + '원'
}

// 태그 관련
const newTag = ref('')

const addTag = () => {
  const tag = newTag.value.trim()
  if (tag && !formData.value.tags.includes(tag)) {
    formData.value.tags.push(tag)
  }
  newTag.value = ''
}

const removeTag = (tag: string) => {
  const idx = formData.value.tags.indexOf(tag)
  if (idx > -1) {
    formData.value.tags.splice(idx, 1)
  }
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchClasses()
}

const openCreateModal = () => {
  editingClass.value = null
  categorySelectRef.value?.clearSearch()
  instructorSelectRef.value?.clearSearch()
  formData.value = {
    title: '',
    description: '',
    categoryIds: [],
    instructorIds: [],
    thumbnailUrl: '',
    detailImageUrl: '',
    detailImageMobileUrl: '',
    usageGuideImageUrl: '',
    usageGuideImageMobileUrl: '',
    totalSessions: null,
    durationMinutes: null,
    price: null,
    maxStudents: null,
    applicationPeriod: '',
    educationLocation: '',
    targetAudience: '',
    contactPerson: '',
    vatIncluded: true,
    targetUniversities: [],
    isActive: true,
    displayOnMain: false,
    mainDisplayOrder: 0,
    tags: []
  }
  showModal.value = true
}

const openEditModal = (cls: any) => {
  editingClass.value = cls
  categorySelectRef.value?.clearSearch()
  instructorSelectRef.value?.clearSearch()
  formData.value = {
    title: cls.title || '',
    description: cls.description || '',
    categoryIds: cls.categories?.map((c: any) => c.id) || [],
    instructorIds: cls.instructors?.map((i: any) => i.id) || [],
    thumbnailUrl: cls.thumbnailUrl || '',
    detailImageUrl: cls.detailImageUrl || '',
    detailImageMobileUrl: cls.detailImageMobileUrl || '',
    usageGuideImageUrl: cls.usageGuideImageUrl || '',
    usageGuideImageMobileUrl: cls.usageGuideImageMobileUrl || '',
    totalSessions: cls.totalSessions,
    durationMinutes: cls.durationMinutes,
    price: cls.price,
    maxStudents: cls.maxStudents,
    applicationPeriod: cls.applicationPeriod || '',
    educationLocation: cls.educationLocation || '',
    targetAudience: cls.targetAudience || '',
    contactPerson: cls.contactPerson || '',
    vatIncluded: cls.vatIncluded ?? true,
    targetUniversities: cls.targetUniversities || [],
    isActive: cls.isActive,
    displayOnMain: cls.displayOnMain || false,
    mainDisplayOrder: cls.mainDisplayOrder || 0,
    tags: cls.tags || []
  }
  showModal.value = true
}

const saveClass = async () => {
  try {
    if (editingClass.value) {
      await adminApi.put(`/admin/classes/${editingClass.value.id}`, formData.value)
    } else {
      await adminApi.post('/admin/classes', formData.value)
    }
    showModal.value = false
    fetchClasses()
  } catch (err) {
    console.error('클래스 저장 실패:', err)
    alert('저장에 실패했습니다.')
  }
}

const deleteClass = async (cls: any) => {
  if (!confirm(`"${cls.title}" 클래스를 삭제하시겠습니까?`)) return
  try {
    await adminApi.delete(`/admin/classes/${cls.id}`)
    fetchClasses()
  } catch (err) {
    console.error('클래스 삭제 실패:', err)
    alert('삭제에 실패했습니다.')
  }
}

const toggleActive = async (cls: any) => {
  try {
    await adminApi.put(`/admin/classes/${cls.id}`, { isActive: !cls.isActive })
    fetchClasses()
  } catch (err) {
    console.error('상태 변경 실패:', err)
  }
}

onMounted(() => {
  fetchClasses()
  fetchInstructors()
  fetchCategories()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-bold text-foreground">클래스 관리</h1>
        <p class="text-muted-foreground mt-1">컨설팅 클래스 등록 및 수정을 관리합니다.</p>
      </div>
      <Button @click="openCreateModal">
        <Plus :size="18" class="mr-2" />
        클래스 등록
      </Button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <StatCard :value="stats.total" label="전체 클래스" color="blue">
        <template #icon><BookOpen :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.active" label="활성 클래스" color="green">
        <template #icon><Eye :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.inactive" label="비활성 클래스" color="gray">
        <template #icon><EyeOff :size="24" /></template>
      </StatCard>
      <StatCard :value="stats.mainDisplay" label="메인 노출" color="yellow">
        <template #icon><School :size="24" /></template>
      </StatCard>
    </div>

    <AdminFilter
      v-model:searchValue="searchValue"
      searchPlaceholder="클래스명으로 검색"
      :filters="filters"
      v-model:filterValues="filterValues"
      @search="fetchClasses"
    />

    <AdminTable
      title="클래스 목록"
      :columns="columns"
      :data="classes"
      :currentPage="currentPage"
      :pageSize="pageSize"
      :total="total"
      :loading="loading"
      @page-change="handlePageChange"
    >
      <template #cell-title="{ row }">
        <div class="flex flex-col">
          <span class="font-medium text-foreground">{{ row.title }}</span>
          <span v-if="row.tags?.length" class="text-xs text-muted-foreground">
            {{ row.tags.join(', ') }}
          </span>
        </div>
      </template>

      <template #cell-instructors="{ row }">
        <div v-if="row.instructors?.length" class="flex flex-wrap gap-1">
          <Badge v-for="inst in row.instructors" :key="inst.id" variant="secondary" class="text-xs">
            {{ inst.displayName || inst.user?.name }}
          </Badge>
        </div>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #cell-category="{ row }">
        <div v-if="row.categories?.length" class="flex flex-wrap gap-1">
          <Badge v-for="cat in row.categories" :key="cat.id" variant="outline" class="text-xs">
            {{ cat.name }}
          </Badge>
        </div>
        <span v-else-if="row.category" class="text-sm text-muted-foreground">{{ row.category }}</span>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #cell-price="{ row }">
        {{ formatPrice(row.price) }}
      </template>

      <template #cell-isActive="{ row }">
        <Badge :variant="row.isActive ? 'success' : 'secondary'">
          {{ row.isActive ? '활성' : '비활성' }}
        </Badge>
      </template>

      <template #cell-displayOnMain="{ row }">
        <Badge v-if="row.displayOnMain" variant="warning">노출</Badge>
        <span v-else class="text-muted-foreground">-</span>
      </template>

      <template #rowActions="{ row }">
        <div class="flex gap-2">
          <Button variant="outline" size="sm" @click="openEditModal(row)">
            수정
          </Button>
          <Button
            :variant="row.isActive ? 'secondary' : 'default'"
            size="sm"
            @click="toggleActive(row)"
          >
            {{ row.isActive ? '비활성화' : '활성화' }}
          </Button>
          <Button variant="destructive" size="sm" @click="deleteClass(row)">
            삭제
          </Button>
        </div>
      </template>
    </AdminTable>

    <!-- Create/Edit Sheet -->
    <Sheet v-model:open="showModal">
      <SheetContent side="right" class="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{{ editingClass ? '클래스 수정' : '클래스 등록' }}</SheetTitle>
        </SheetHeader>

        <div class="grid gap-4 py-4">
          <div class="space-y-2">
            <Label>제목 *</Label>
            <Input v-model="formData.title" placeholder="" />
          </div>

          <SearchableMultiSelect
            ref="categorySelectRef"
            v-model="formData.categoryIds"
            :items="categories"
            label="카테고리 (복수 선택 가능)"
            placeholder="카테고리 검색..."
            empty-text="등록된 카테고리가 없습니다"
            max-height="8rem"
          />

          <div class="space-y-2">
            <Label>설명</Label>
            <Textarea v-model="formData.description" rows="3" placeholder="" />
          </div>

          <SearchableMultiSelect
            ref="instructorSelectRef"
            v-model="formData.instructorIds"
            :items="instructorItems"
            label="담당 강사 (복수 선택 가능)"
            placeholder="강사 검색..."
            empty-text="등록된 강사가 없습니다"
            max-height="10rem"
          />

          <div class="grid grid-cols-4 gap-4">
            <div class="space-y-2">
              <Label>가격 (원)</Label>
              <Input
                :model-value="priceDisplay"
                @input="handlePriceInput"
                type="text"
                inputmode="numeric"
                placeholder="100,000"
              />
            </div>
            <div class="space-y-2">
              <Label>총 회차</Label>
              <Input v-model.number="formData.totalSessions" type="number" placeholder="" />
            </div>
            <div class="space-y-2">
              <Label>회당 시간 (분)</Label>
              <Input v-model.number="formData.durationMinutes" type="number" placeholder="" />
            </div>
            <div class="space-y-2">
              <Label>최대 인원</Label>
              <Input v-model.number="formData.maxStudents" type="number" placeholder="" />
            </div>
          </div>

          <!-- 상세 페이지 추가 정보 -->
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>신청 기간</Label>
              <Input v-model="formData.applicationPeriod" placeholder="예: 상시 접수" />
            </div>
            <div class="space-y-2">
              <Label>교육 장소</Label>
              <Input v-model="formData.educationLocation" placeholder="예: 온라인 (Discord)" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>교육 대상</Label>
              <Input v-model="formData.targetAudience" placeholder="예: 고등학생, N수생" />
            </div>
            <div class="space-y-2">
              <Label>담당자</Label>
              <Input v-model="formData.contactPerson" placeholder="예: 교육지원부서" />
            </div>
          </div>

          <div class="space-y-2">
            <Label>관련 대학교 (복수 선택 가능)</Label>
            <div class="flex flex-wrap gap-3 p-3 border rounded-md">
              <label
                v-for="uni in universityOptions"
                :key="uni"
                class="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  :checked="formData.targetUniversities.includes(uni)"
                  @change="toggleUniversity(uni)"
                  class="rounded border-gray-300"
                />
                <span class="text-sm">{{ uni }}</span>
              </label>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Switch v-model:checked="formData.vatIncluded" />
            <Label>VAT 포함</Label>
          </div>

          <div class="space-y-2">
            <Label>태그</Label>
            <div class="flex flex-wrap gap-2 p-3 border rounded-md min-h-[60px]">
              <Badge
                v-for="tag in formData.tags"
                :key="tag"
                variant="secondary"
                class="flex items-center gap-1 text-sm"
              >
                {{ tag }}
                <button
                  type="button"
                  @click="removeTag(tag)"
                  class="ml-1 hover:text-destructive"
                >
                  <X :size="14" />
                </button>
              </Badge>
              <div class="flex gap-2">
                <Input
                  v-model="newTag"
                  placeholder="태그 입력"
                  class="w-32 h-8"
                  @keyup.enter="addTag"
                />
                <Button type="button" size="sm" variant="outline" @click="addTag">
                  추가
                </Button>
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <ImageUpload
              v-model="formData.thumbnailUrl"
              label="썸네일 이미지"
            />
            <div class="grid grid-cols-2 gap-4">
              <ImageUpload
                v-model="formData.detailImageUrl"
                label="상세 이미지 (데스크탑)"
              />
              <ImageUpload
                v-model="formData.detailImageMobileUrl"
                label="상세 이미지 (모바일)"
              />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <ImageUpload
                v-model="formData.usageGuideImageUrl"
                label="이용안내 (데스크탑)"
              />
              <ImageUpload
                v-model="formData.usageGuideImageMobileUrl"
                label="이용안내 (모바일)"
              />
            </div>
          </div>

          <div class="flex items-center gap-6">
            <div class="flex items-center gap-2">
              <Switch v-model:checked="formData.isActive" />
              <Label>활성화</Label>
            </div>
            <div class="flex items-center gap-2">
              <Switch :checked="formData.displayOnMain" @update:checked="handleDisplayOnMainToggle" />
              <Label>메인 페이지 노출 ({{ currentMainDisplayCount }}/{{ MAX_MAIN_DISPLAY }})</Label>
            </div>
            <div class="flex items-center gap-2">
              <Label>노출 순서</Label>
              <Input v-model.number="formData.mainDisplayOrder" type="number" class="w-20" />
            </div>
          </div>
        </div>

        <SheetFooter class="mt-6">
          <Button variant="outline" @click="showModal = false">취소</Button>
          <Button @click="saveClass">저장</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  </div>
</template>
