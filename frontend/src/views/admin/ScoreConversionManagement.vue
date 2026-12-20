<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  DialogDescription,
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
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Sparkles,
  Upload,
  FileText
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const conversions = ref<any[]>([])
const universities = ref<any[]>([])
const years = ref<number[]>([])
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const showInitModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)
const deleteTarget = ref<any>(null)
const selectedYear = ref<string>('')
const selectedType = ref<string>('')
const searchQuery = ref('')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

const form = reactive({
  universityId: null as number | null,
  year: new Date().getFullYear(),
  conversionType: 'STANDARD_RAW',
  koreanMaxScore: null as number | null,
  mathMaxScore: null as number | null,
  inquiryMaxScore: null as number | null,
  inquiryConversionTable: '',
  englishBonusTable: '{"1": 5, "2": 5, "3": 5, "4": 4, "5": 4, "6": 3, "7": 2, "8": 1, "9": 0}',
  historyPenaltyTable: '{"1": 0, "2": 0, "3": 0, "4": -0.4, "5": -0.8, "6": -1.2, "7": -1.6, "8": -2.0, "9": -2.4}'
})

const initYear = ref(new Date().getFullYear())

// AI 추출 관련 상태
const showExtractModal = ref(false)
const showExtractResultModal = ref(false)
const extracting = ref(false)
const extractFile = ref<File | null>(null)
const extractUniversityId = ref<number | null>(null)
const extractYear = ref(new Date().getFullYear())
const extractResult = ref<any>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const conversionTypeOptions = [
  { value: 'STANDARD_RAW', label: '표준점수 사용', desc: '표준점수 그대로 반영' },
  { value: 'CONVERTED_STANDARD', label: '변환표준점수', desc: '대학 자체 변환공식 적용' },
  { value: 'STANDARD_MAX', label: '최고점 비율', desc: '최고점 대비 비율 환산' }
]

const getTypeLabel = (type: string) => {
  const found = conversionTypeOptions.find(t => t.value === type)
  return found?.label || type
}

const getTypeBadgeVariant = (type: string) => {
  switch (type) {
    case 'CONVERTED_STANDARD': return 'default'
    case 'STANDARD_MAX': return 'secondary'
    default: return 'outline'
  }
}

const resetForm = () => {
  form.universityId = null
  form.year = new Date().getFullYear()
  form.conversionType = 'STANDARD_RAW'
  form.koreanMaxScore = null
  form.mathMaxScore = null
  form.inquiryMaxScore = null
  form.inquiryConversionTable = ''
  form.englishBonusTable = '{"1": 5, "2": 5, "3": 5, "4": 4, "5": 4, "6": 3, "7": 2, "8": 1, "9": 0}'
  form.historyPenaltyTable = '{"1": 0, "2": 0, "3": 0, "4": -0.4, "5": -0.8, "6": -1.2, "7": -1.6, "8": -2.0, "9": -2.4}'
}

const fetchConversions = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (selectedYear.value) {
      params.append('year', selectedYear.value)
    }
    if (selectedType.value) {
      params.append('conversionType', selectedType.value)
    }
    if (searchQuery.value) {
      params.append('universityName', searchQuery.value)
    }

    const response = await adminApi.get(`/admin/score-conversions?${params}`)

    if (response.data.success) {
      conversions.value = response.data.data
      years.value = response.data.years || []
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch conversions error:', error)
  } finally {
    loading.value = false
  }
}

const fetchUniversities = async () => {
  try {
    const response = await adminApi.get('/universities?limit=500')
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
    fetchConversions()
  }, 300)
}

const changePage = (page: number) => {
  pagination.page = page
  fetchConversions()
}

const openCreateModal = () => {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

const openEditModal = (conversion: any) => {
  isEditing.value = true
  editingId.value = conversion.id
  form.universityId = conversion.universityId
  form.year = conversion.year
  form.conversionType = conversion.conversionType
  form.koreanMaxScore = conversion.koreanMaxScore
  form.mathMaxScore = conversion.mathMaxScore
  form.inquiryMaxScore = conversion.inquiryMaxScore
  form.inquiryConversionTable = conversion.inquiryConversionTable
    ? JSON.stringify(conversion.inquiryConversionTable, null, 2)
    : ''
  form.englishBonusTable = conversion.englishBonusTable
    ? JSON.stringify(conversion.englishBonusTable, null, 2)
    : ''
  form.historyPenaltyTable = conversion.historyPenaltyTable
    ? JSON.stringify(conversion.historyPenaltyTable, null, 2)
    : ''
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const parseJson = (str: string) => {
  if (!str || !str.trim()) return null
  try {
    return JSON.parse(str)
  } catch {
    return null
  }
}

const handleSubmit = async () => {
  submitting.value = true
  try {
    const payload = {
      universityId: form.universityId,
      year: form.year,
      conversionType: form.conversionType,
      koreanMaxScore: form.koreanMaxScore,
      mathMaxScore: form.mathMaxScore,
      inquiryMaxScore: form.inquiryMaxScore,
      inquiryConversionTable: parseJson(form.inquiryConversionTable),
      englishBonusTable: parseJson(form.englishBonusTable),
      historyPenaltyTable: parseJson(form.historyPenaltyTable)
    }

    if (isEditing.value) {
      await adminApi.put(`/admin/score-conversions/${editingId.value}`, payload)
    } else {
      await adminApi.post(`/admin/score-conversions`, payload)
    }

    closeModal()
    fetchConversions()
  } catch (error: any) {
    console.error('Submit error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const confirmDelete = (conversion: any) => {
  deleteTarget.value = conversion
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
    await adminApi.delete(`/admin/score-conversions/${deleteTarget.value.id}`)
    closeDeleteModal()
    fetchConversions()
  } catch (error: any) {
    console.error('Delete error:', error)
    alert(error.response?.data?.message || '삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const handleInitConversionTypes = async () => {
  submitting.value = true
  try {
    const response = await adminApi.post('/admin/score-conversions/init', {
      year: initYear.value
    })
    alert(response.data.message)
    showInitModal.value = false
    fetchConversions()
  } catch (error: any) {
    console.error('Init error:', error)
    alert(error.response?.data?.message || '초기화 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

// AI 추출 관련 함수
const openExtractModal = () => {
  extractFile.value = null
  extractUniversityId.value = null
  extractYear.value = new Date().getFullYear()
  extractResult.value = null
  showExtractModal.value = true
}

const closeExtractModal = () => {
  showExtractModal.value = false
  extractFile.value = null
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    extractFile.value = target.files[0]
  }
}

const handleExtract = async () => {
  if (!extractFile.value || !extractUniversityId.value) {
    alert('대학과 파일을 선택해주세요.')
    return
  }

  extracting.value = true
  try {
    const formData = new FormData()
    formData.append('file', extractFile.value)
    formData.append('universityId', String(extractUniversityId.value))
    formData.append('year', String(extractYear.value))

    const response = await adminApi.post('/admin/score-conversions/extract', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    if (response.data.success) {
      extractResult.value = response.data.data
      showExtractModal.value = false
      showExtractResultModal.value = true
    } else {
      alert(response.data.message || '추출 실패')
    }
  } catch (error: any) {
    console.error('Extract error:', error)
    alert(error.response?.data?.message || '추출 중 오류가 발생했습니다.')
  } finally {
    extracting.value = false
  }
}

const closeExtractResultModal = () => {
  showExtractResultModal.value = false
  extractResult.value = null
}

const handleSaveExtracted = async () => {
  if (!extractResult.value) return

  submitting.value = true
  try {
    const payload = {
      universityId: extractResult.value.universityId,
      year: extractResult.value.year,
      conversionType: extractResult.value.conversionType || 'STANDARD_RAW',
      suneungRatio: extractResult.value.suneungRatio,
      practicalRatio: extractResult.value.practicalRatio,
      koreanWeight: extractResult.value.koreanWeight,
      mathWeight: extractResult.value.mathWeight,
      englishWeight: extractResult.value.englishWeight,
      inquiryWeight: extractResult.value.inquiryWeight,
      koreanMaxScore: extractResult.value.koreanMaxScore,
      mathMaxScore: extractResult.value.mathMaxScore,
      inquiryMaxScore: extractResult.value.inquiryMaxScore,
      englishBonusTable: extractResult.value.englishBonusTable,
      historyPenaltyTable: extractResult.value.historyPenaltyTable,
      inquiryConversionTable: extractResult.value.inquiryConversionTable,
      conversionFormula: extractResult.value.conversionFormula,
      sourceDocument: extractFile.value?.name || null
    }

    const response = await adminApi.post('/admin/score-conversions/save-extracted', payload)

    if (response.data.success) {
      alert('환산설정이 저장되었습니다.')
      closeExtractResultModal()
      fetchConversions()
    } else {
      alert(response.data.message || '저장 실패')
    }
  } catch (error: any) {
    console.error('Save extracted error:', error)
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

const formatJsonPreview = (obj: any) => {
  if (!obj) return '-'
  try {
    return JSON.stringify(obj, null, 2)
  } catch {
    return String(obj)
  }
}

onMounted(() => {
  fetchConversions()
  fetchUniversities()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <Building2 class="h-6 w-6 text-primary" />
        <h1 class="text-3xl font-bold text-foreground">대학별 환산설정 관리</h1>
      </div>
      <div class="flex gap-2">
        <Button variant="outline" @click="showInitModal = true">
          <RefreshCw class="h-4 w-4 mr-2" />
          대학 초기화
        </Button>
        <Button variant="outline" @click="openExtractModal">
          <Sparkles class="h-4 w-4 mr-2" />
          AI 추출
        </Button>
        <Button @click="openCreateModal">
          <Plus class="h-4 w-4 mr-2" />
          새 환산설정
        </Button>
      </div>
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
              placeholder="대학명 검색..."
              class="pl-9"
              @input="handleSearch"
            />
          </div>
          <Select v-model="selectedYear" @update:model-value="fetchConversions">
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
          <Select v-model="selectedType" @update:model-value="fetchConversions">
            <SelectTrigger class="w-40">
              <SelectValue placeholder="환산유형" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체</SelectItem>
              <SelectItem v-for="opt in conversionTypeOptions" :key="opt.value" :value="opt.value">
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
              <TableHead>대학명</TableHead>
              <TableHead class="w-32">환산유형</TableHead>
              <TableHead class="w-24 text-center">국어 최고점</TableHead>
              <TableHead class="w-24 text-center">수학 최고점</TableHead>
              <TableHead class="w-24 text-center">탐구 최고점</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="conv in conversions" :key="conv.id">
              <TableCell>
                <Badge variant="secondary">{{ conv.year }}</Badge>
              </TableCell>
              <TableCell>
                <div class="flex flex-col">
                  <span class="font-medium">{{ conv.university?.name }}</span>
                  <span v-if="conv.university?.shortName" class="text-xs text-muted-foreground">
                    {{ conv.university.shortName }}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <Badge :variant="getTypeBadgeVariant(conv.conversionType)">
                  {{ getTypeLabel(conv.conversionType) }}
                </Badge>
              </TableCell>
              <TableCell class="text-center">{{ conv.koreanMaxScore ?? '-' }}</TableCell>
              <TableCell class="text-center">{{ conv.mathMaxScore ?? '-' }}</TableCell>
              <TableCell class="text-center">{{ conv.inquiryMaxScore ?? '-' }}</TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" @click="openEditModal(conv)">
                    <Pencil class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(conv)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="conversions.length === 0">
              <TableCell colspan="7" class="h-24 text-center text-muted-foreground">
                등록된 환산설정이 없습니다.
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
      <DialogContent class="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ isEditing ? '환산설정 수정' : '새 환산설정' }}</DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-2">
              <Label>대학 *</Label>
              <Select v-model="form.universityId" :disabled="isEditing">
                <SelectTrigger>
                  <SelectValue placeholder="대학 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="uni in universities" :key="uni.id" :value="uni.id">
                    {{ uni.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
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
              <Label>환산유형 *</Label>
              <Select v-model="form.conversionType">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in conversionTypeOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-2">
              <Label>국어 최고점</Label>
              <Input v-model.number="form.koreanMaxScore" type="number" placeholder="145" />
            </div>
            <div class="space-y-2">
              <Label>수학 최고점</Label>
              <Input v-model.number="form.mathMaxScore" type="number" placeholder="150" />
            </div>
            <div class="space-y-2">
              <Label>탐구 최고점</Label>
              <Input v-model.number="form.inquiryMaxScore" type="number" placeholder="70" />
            </div>
          </div>

          <div class="space-y-2">
            <Label>영어 가산점 테이블 (JSON)</Label>
            <Textarea
              v-model="form.englishBonusTable"
              rows="2"
              placeholder='{"1": 5, "2": 5, "3": 5, "4": 4, ...}'
            />
          </div>

          <div class="space-y-2">
            <Label>한국사 감점 테이블 (JSON)</Label>
            <Textarea
              v-model="form.historyPenaltyTable"
              rows="2"
              placeholder='{"1": 0, "2": 0, "3": 0, "4": -0.4, ...}'
            />
          </div>

          <div class="space-y-2">
            <Label>탐구 변환표준점수표 (JSON, 선택)</Label>
            <Textarea
              v-model="form.inquiryConversionTable"
              rows="4"
              placeholder='{"화학": {"50": 68, "49": 67, ...}, "물리": {...}}'
            />
            <p class="text-xs text-muted-foreground">
              CONVERTED_STANDARD 유형에서 사용. 과목별 원점수→변환점수 매핑
            </p>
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

    <!-- Init Conversion Types Dialog -->
    <Dialog v-model:open="showInitModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>변환표준점수 대학 초기화</DialogTitle>
          <DialogDescription>
            변환표준점수/최고점비율 대학들의 환산유형을 일괄 등록합니다.
            <br />
            (CONVERTED_STANDARD 18개, STANDARD_MAX 11개)
          </DialogDescription>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>연도</Label>
            <Input v-model.number="initYear" type="number" :min="2020" :max="2030" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showInitModal = false">취소</Button>
          <Button :disabled="submitting" @click="handleInitConversionTypes">
            <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
            초기화
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Delete Confirmation -->
    <AlertDialog v-model:open="showDeleteModal">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>환산설정 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 이 환산설정을 삭제하시겠습니까?
            <br />
            <span class="text-destructive font-medium">
              {{ deleteTarget?.year }}년 {{ deleteTarget?.university?.name }}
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

    <!-- AI 추출 모달 -->
    <Dialog v-model:open="showExtractModal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle class="flex items-center gap-2">
            <Sparkles class="h-5 w-5 text-primary" />
            AI 환산식 추출
          </DialogTitle>
          <DialogDescription>
            PDF 또는 이미지 파일에서 환산식 정보를 자동 추출합니다.
          </DialogDescription>
        </DialogHeader>
        <div class="space-y-4">
          <div class="space-y-2">
            <Label>대학 선택 *</Label>
            <Select v-model="extractUniversityId">
              <SelectTrigger>
                <SelectValue placeholder="대학을 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="uni in universities" :key="uni.id" :value="uni.id">
                  {{ uni.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>연도</Label>
            <Input v-model.number="extractYear" type="number" :min="2020" :max="2030" />
          </div>
          <div class="space-y-2">
            <Label>파일 선택 *</Label>
            <div
              class="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors"
              @click="fileInputRef?.click()"
            >
              <input
                ref="fileInputRef"
                type="file"
                accept=".pdf,image/*"
                class="hidden"
                @change="handleFileSelect"
              />
              <Upload class="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p v-if="extractFile" class="font-medium">{{ extractFile.name }}</p>
              <p v-else class="text-muted-foreground">PDF 또는 이미지 파일을 선택하세요</p>
              <p class="text-xs text-muted-foreground mt-1">최대 12MB</p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeExtractModal">취소</Button>
          <Button :disabled="extracting || !extractFile || !extractUniversityId" @click="handleExtract">
            <Loader2 v-if="extracting" class="h-4 w-4 mr-2 animate-spin" />
            <Sparkles v-else class="h-4 w-4 mr-2" />
            AI 추출
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- AI 추출 결과 미리보기 모달 -->
    <Dialog v-model:open="showExtractResultModal">
      <DialogContent class="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle class="flex items-center gap-2">
            <FileText class="h-5 w-5 text-primary" />
            추출 결과 미리보기
          </DialogTitle>
          <DialogDescription>
            {{ extractResult?.universityName }} ({{ extractResult?.year }}년)
          </DialogDescription>
        </DialogHeader>
        <div v-if="extractResult" class="space-y-4">
          <!-- 기본 정보 -->
          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-1">
              <Label class="text-xs text-muted-foreground">환산유형</Label>
              <p class="font-medium">{{ getTypeLabel(extractResult.conversionType) || '-' }}</p>
            </div>
            <div class="space-y-1">
              <Label class="text-xs text-muted-foreground">수능 반영비율</Label>
              <p class="font-medium">{{ extractResult.suneungRatio ?? '-' }}%</p>
            </div>
            <div class="space-y-1">
              <Label class="text-xs text-muted-foreground">실기 반영비율</Label>
              <p class="font-medium">{{ extractResult.practicalRatio ?? '-' }}%</p>
            </div>
          </div>

          <!-- 영역별 가중치 -->
          <div class="space-y-2">
            <Label class="text-sm font-medium">영역별 가중치</Label>
            <div class="grid grid-cols-4 gap-2 p-3 bg-muted/50 rounded-lg">
              <div class="text-center">
                <p class="text-xs text-muted-foreground">국어</p>
                <p class="font-medium">{{ extractResult.koreanWeight ?? '-' }}%</p>
              </div>
              <div class="text-center">
                <p class="text-xs text-muted-foreground">수학</p>
                <p class="font-medium">{{ extractResult.mathWeight ?? '-' }}%</p>
              </div>
              <div class="text-center">
                <p class="text-xs text-muted-foreground">영어</p>
                <p class="font-medium">{{ extractResult.englishWeight ?? '-' }}%</p>
              </div>
              <div class="text-center">
                <p class="text-xs text-muted-foreground">탐구</p>
                <p class="font-medium">{{ extractResult.inquiryWeight ?? '-' }}%</p>
              </div>
            </div>
          </div>

          <!-- 영역별 최고점 -->
          <div class="space-y-2">
            <Label class="text-sm font-medium">영역별 최고점</Label>
            <div class="grid grid-cols-3 gap-2 p-3 bg-muted/50 rounded-lg">
              <div class="text-center">
                <p class="text-xs text-muted-foreground">국어</p>
                <p class="font-medium">{{ extractResult.koreanMaxScore ?? '-' }}</p>
              </div>
              <div class="text-center">
                <p class="text-xs text-muted-foreground">수학</p>
                <p class="font-medium">{{ extractResult.mathMaxScore ?? '-' }}</p>
              </div>
              <div class="text-center">
                <p class="text-xs text-muted-foreground">탐구</p>
                <p class="font-medium">{{ extractResult.inquiryMaxScore ?? '-' }}</p>
              </div>
            </div>
          </div>

          <!-- 영어 가산점 테이블 -->
          <div v-if="extractResult.englishBonusTable" class="space-y-2">
            <Label class="text-sm font-medium">영어 등급별 환산점수</Label>
            <div class="p-3 bg-muted/50 rounded-lg">
              <div class="grid grid-cols-9 gap-1 text-center text-sm">
                <div v-for="grade in 9" :key="grade">
                  <p class="text-xs text-muted-foreground">{{ grade }}등급</p>
                  <p class="font-medium">{{ extractResult.englishBonusTable[String(grade)] ?? '-' }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 한국사 감점 테이블 -->
          <div v-if="extractResult.historyPenaltyTable" class="space-y-2">
            <Label class="text-sm font-medium">한국사 등급별 감점</Label>
            <div class="p-3 bg-muted/50 rounded-lg">
              <div class="grid grid-cols-9 gap-1 text-center text-sm">
                <div v-for="grade in 9" :key="grade">
                  <p class="text-xs text-muted-foreground">{{ grade }}등급</p>
                  <p class="font-medium">{{ extractResult.historyPenaltyTable[String(grade)] ?? '-' }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 환산 공식 원문 -->
          <div v-if="extractResult.conversionFormula" class="space-y-2">
            <Label class="text-sm font-medium">환산 공식 원문</Label>
            <div class="p-3 bg-muted/50 rounded-lg">
              <p class="text-sm whitespace-pre-wrap">{{ extractResult.conversionFormula }}</p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeExtractResultModal">취소</Button>
          <Button :disabled="submitting" @click="handleSaveExtracted">
            <Loader2 v-if="submitting" class="h-4 w-4 mr-2 animate-spin" />
            저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
