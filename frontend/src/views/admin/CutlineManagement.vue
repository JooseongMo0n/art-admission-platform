<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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
  Upload,
  FileText,
  FileSpreadsheet,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Files
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

// 상태
const cutlines = ref<any[]>([])
const stats = ref<any>(null)
const loading = ref(false)
const uploading = ref(false)
const submitting = ref(false)
const showUploadModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const showResultsModal = ref(false)
const editingItem = ref<any>(null)
const deleteTarget = ref<any>(null)
const searchQuery = ref('')

// 대학 목록
const universities = ref<any[]>([])
const selectedUniversityId = ref<string>('')
const loadingUniversities = ref(false)

// 업로드 관련 (다중 파일 지원)
const uploadFiles = ref<File[]>([])
const uploadFile = ref<File | null>(null)
const universityHint = ref('')
const extractedResults = ref<any[]>([])
const extractedAdmissionCategory = ref('') // 수시/정시
const extractError = ref('')

// 업로드 필수 선택 항목
const uploadYear = ref<string>(new Date().getFullYear().toString())
const uploadAdmissionType = ref<string>('') // 수시/정시

// 일괄 처리 관련
const isBatchMode = ref(false)
const batchProcessing = ref(false)
const batchProgress = ref(0)
const batchResults = ref<any[]>([])

// 필터
const filters = reactive({
  universityId: '',
  year: '',
  admissionCategory: '' // 수시/정시
})

// 페이지네이션
const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

// 수정 폼
const editForm = reactive({
  admissionType: '',
  admissionQuota: null as number | null,
  competitionRatio: null as number | null,
  minScore: null as number | null,
  avgScore: null as number | null,
  maxScore: null as number | null,
  region: '',
  admissionRound: '',
  selectionRatio: '',
  practicalSubject: '',
  remarks: '',
  // 전형 단계 유형 (허수 판정용)
  selectionStageType: '' as string,  // SINGLE_STAGE, MULTI_STAGE_SCORE, 또는 '' (자동 감지)
  stageMultiplier: null as number | null,  // 배수 (예: 4배수 → 4)
  isAutoDetected: true as boolean  // 자동 감지 여부
})

// 대학 목록 조회 (public API 사용 - 전체 목록)
const fetchUniversities = async () => {
  loadingUniversities.value = true
  try {
    // public API는 전체 대학 목록을 페이지네이션 없이 반환
    const response = await adminApi.get('/universities')
    console.log('Universities API response:', response.data)
    universities.value = response.data.data || []
    console.log('Universities loaded:', universities.value.length)
  } catch (error) {
    console.error('대학 목록 조회 실패:', error)
  } finally {
    loadingUniversities.value = false
  }
}

// 업로드 모달 열기
const openUploadModal = async () => {
  showUploadModal.value = true
  // 대학 목록이 비어있으면 다시 로드
  if (universities.value.length === 0) {
    await fetchUniversities()
  }
}

// 통계 조회
const fetchStats = async () => {
  try {
    const response = await adminApi.get('/admin/cutlines/stats')
    stats.value = response.data.data
  } catch (error) {
    console.error('통계 조회 실패:', error)
  }
}

// 목록 조회
const fetchCutlines = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (filters.universityId) params.append('universityId', filters.universityId)
    if (filters.year) params.append('year', filters.year)
    if (filters.admissionCategory) params.append('admissionCategory', filters.admissionCategory)

    const response = await adminApi.get(`/admin/cutlines?${params.toString()}`)
    const data = response.data.data

    cutlines.value = data.cutlines
    pagination.total = data.pagination.total
    pagination.totalPages = data.pagination.totalPages
  } catch (error) {
    console.error('목록 조회 실패:', error)
  } finally {
    loading.value = false
  }
}

// 파일 선택 (단일)
const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    uploadFile.value = target.files[0]
    extractError.value = ''
    extractedResults.value = []
  }
}

// 파일 선택 (다중)
const handleMultiFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    uploadFiles.value = Array.from(target.files)
    extractError.value = ''
    batchResults.value = []
  }
}

// 파일 아이콘 반환
const getFileIcon = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase()
  return ext === 'pdf' ? FileText : FileSpreadsheet
}

// PDF/XLSX 추출
const extractFromFile = async () => {
  if (!uploadFile.value || !selectedUniversityId.value || !uploadYear.value || !uploadAdmissionType.value) return

  uploading.value = true
  extractError.value = ''

  try {
    const formData = new FormData()
    formData.append('file', uploadFile.value)
    formData.append('universityId', selectedUniversityId.value)
    formData.append('year', uploadYear.value)
    formData.append('admissionCategory', uploadAdmissionType.value)

    const response = await adminApi.post('/admin/cutlines/extract', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    const data = response.data.data
    extractedResults.value = data.results || []

    // 추출된 대학명 업데이트
    if (data.universityName) {
      universityHint.value = data.universityName
    }
    if (data.universityId) {
      selectedUniversityId.value = String(data.universityId)
    }
    // 추출된 수시/정시 구분
    if (data.admissionCategory) {
      extractedAdmissionCategory.value = data.admissionCategory
    }

    if (extractedResults.value.length > 0) {
      showResultsModal.value = true
    } else {
      extractError.value = '파일에서 입시결과를 추출할 수 없습니다.'
    }
  } catch (error: any) {
    extractError.value = error.response?.data?.message || '파일 처리 중 오류가 발생했습니다.'
  } finally {
    uploading.value = false
  }
}

// 일괄 처리
const processBatchFiles = async () => {
  if (uploadFiles.value.length === 0 || !selectedUniversityId.value) return

  batchProcessing.value = true
  batchProgress.value = 0
  batchResults.value = []

  for (let i = 0; i < uploadFiles.value.length; i++) {
    const file = uploadFiles.value[i]
    batchProgress.value = Math.round(((i + 1) / uploadFiles.value.length) * 100)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('universityId', selectedUniversityId.value)

      const response = await adminApi.post('/admin/cutlines/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      batchResults.value.push({
        fileName: file.name,
        success: true,
        count: response.data.data?.resultsCount || 0,
        message: response.data.message
      })
    } catch (error: any) {
      batchResults.value.push({
        fileName: file.name,
        success: false,
        error: error.response?.data?.message || '처리 실패'
      })
    }
  }

  batchProcessing.value = false
  await fetchCutlines()
  await fetchStats()
}

// 대학 선택 시 힌트 업데이트 (shortName 사용)
const onUniversitySelect = (univId: string) => {
  selectedUniversityId.value = univId
  const univ = universities.value.find(u => String(u.id) === univId)
  if (univ) {
    universityHint.value = univ.shortName || univ.name
  }
}

// 추출 결과 저장
const saveExtractedResults = async () => {
  if (!extractedResults.value.length) return

  submitting.value = true
  try {
    await adminApi.post('/admin/cutlines/save', {
      universityId: selectedUniversityId.value,
      universityName: universityHint.value,
      year: uploadYear.value,
      admissionCategory: uploadAdmissionType.value || extractedAdmissionCategory.value || null,
      results: extractedResults.value
    })

    showResultsModal.value = false
    showUploadModal.value = false
    resetUpload()
    await fetchCutlines()
    await fetchStats()
  } catch (error: any) {
    extractError.value = error.response?.data?.message || '저장 중 오류가 발생했습니다.'
  } finally {
    submitting.value = false
  }
}

// 업로드 초기화
const resetUpload = () => {
  uploadFile.value = null
  uploadFiles.value = []
  universityHint.value = ''
  selectedUniversityId.value = ''
  extractedResults.value = []
  extractedAdmissionCategory.value = ''
  extractError.value = ''
  isBatchMode.value = false
  batchResults.value = []
  batchProgress.value = 0
  uploadYear.value = new Date().getFullYear().toString()
  uploadAdmissionType.value = ''
}

// 수정 모달 열기
const openEditModal = (item: any) => {
  editingItem.value = item
  editForm.admissionType = item.admissionType || ''
  editForm.admissionQuota = item.admissionQuota
  editForm.competitionRatio = item.competitionRatio ? parseFloat(item.competitionRatio) : null
  editForm.minScore = item.minScore ? parseFloat(item.minScore) : null
  editForm.avgScore = item.avgScore ? parseFloat(item.avgScore) : null
  editForm.maxScore = item.maxScore ? parseFloat(item.maxScore) : null
  editForm.region = item.region || ''
  editForm.admissionRound = item.admissionRound || ''
  editForm.selectionRatio = item.selectionRatio || ''
  editForm.practicalSubject = item.practicalSubject || ''
  editForm.remarks = item.remarks || ''
  // 전형 단계 유형
  editForm.selectionStageType = item.selectionStageType || ''
  editForm.stageMultiplier = item.stageMultiplier ? parseFloat(item.stageMultiplier) : null
  editForm.isAutoDetected = item.isAutoDetected !== false  // 기본값 true
  showEditModal.value = true
}

// 수정 저장
const saveEdit = async () => {
  if (!editingItem.value) return

  submitting.value = true
  try {
    await adminApi.put(`/admin/cutlines/${editingItem.value.id}`, editForm)
    showEditModal.value = false
    await fetchCutlines()
  } catch (error) {
    console.error('수정 실패:', error)
  } finally {
    submitting.value = false
  }
}

// 삭제
const confirmDelete = (item: any) => {
  deleteTarget.value = item
  showDeleteModal.value = true
}

const deleteItem = async () => {
  if (!deleteTarget.value) return

  try {
    await adminApi.delete(`/admin/cutlines/${deleteTarget.value.id}`)
    showDeleteModal.value = false
    deleteTarget.value = null
    await fetchCutlines()
    await fetchStats()
  } catch (error) {
    console.error('삭제 실패:', error)
  }
}

// 페이지 변경
const changePage = (delta: number) => {
  const newPage = pagination.page + delta
  if (newPage >= 1 && newPage <= pagination.totalPages) {
    pagination.page = newPage
    fetchCutlines()
  }
}

// 점수 포맷팅
const formatScore = (score: any) => {
  if (!score) return '-'
  return parseFloat(score).toFixed(2)
}

// 매칭 통계 요약
const matchingSummary = computed(() => {
  if (!extractedResults.value.length || !selectedUniversityId.value) return null

  const summary = { exact: 0, partial: 0, none: 0 }
  extractedResults.value.forEach(item => {
    const matchType = item.matchInfo?.matchType
    if (matchType === 'exact') {
      summary.exact++
    } else if (matchType === 'normalized' || matchType === 'partial' || matchType === 'fuzzy') {
      summary.partial++
    } else {
      summary.none++
    }
  })
  return summary
})

// 매칭 뱃지 색상
const getMatchBadgeVariant = (matchType: string | undefined) => {
  if (!matchType) return 'destructive'
  switch (matchType) {
    case 'exact':
      return 'default'
    case 'normalized':
    case 'partial':
    case 'fuzzy':
      return 'secondary'
    default:
      return 'destructive'
  }
}

// 매칭 라벨
const getMatchLabel = (matchType: string | undefined) => {
  if (!matchType) return '미매칭'
  switch (matchType) {
    case 'exact':
      return '정확'
    case 'normalized':
      return '유사'
    case 'partial':
      return '부분'
    case 'fuzzy':
      return '추정'
    default:
      return '미매칭'
  }
}

// 연도 옵션 (현재 연도 기준 ±2년)
const yearOptions = computed(() => {
  const currentYear = new Date().getFullYear()
  return [currentYear + 1, currentYear, currentYear - 1, currentYear - 2].map(y => String(y))
})

// 권장 파일명
const suggestedFileName = computed(() => {
  if (!universityHint.value || !uploadYear.value || !uploadAdmissionType.value) return ''
  return `${universityHint.value}_${uploadYear.value}_${uploadAdmissionType.value}_입시결과`
})

// 업로드 가능 여부 (필수값 체크)
const canUpload = computed(() => {
  return selectedUniversityId.value && uploadYear.value && uploadAdmissionType.value && uploadFile.value
})

// shortName이 있는 대학만 필터링 (정렬)
const universitiesWithShortName = computed(() => {
  return universities.value
    .filter(u => u.shortName)
    .sort((a, b) => (a.shortName || a.name).localeCompare(b.shortName || b.name, 'ko'))
})

onMounted(() => {
  fetchUniversities()
  fetchStats()
  fetchCutlines()
})
</script>

<template>
  <div class="space-y-6">
    <!-- 헤더 -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold">입시결과 관리</h1>
        <p class="text-gray-500">PDF/Excel 업로드로 합격선 데이터를 자동 추출합니다</p>
      </div>
      <Button @click="openUploadModal">
        <Upload class="w-4 h-4 mr-2" />
        파일 업로드
      </Button>
    </div>

    <!-- 통계 카드 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4" v-if="stats">
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>전체 입시결과</CardDescription>
          <CardTitle class="text-2xl">{{ stats.totalCutlines?.toLocaleString() }}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>점수 데이터 있음</CardDescription>
          <CardTitle class="text-2xl text-green-600">{{ stats.withScores?.toLocaleString() }}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>점수 데이터 없음</CardDescription>
          <CardTitle class="text-2xl text-orange-600">{{ stats.withoutScores?.toLocaleString() }}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>연도별 분포</CardDescription>
          <CardTitle class="text-sm">
            <div v-for="y in stats.byYear?.slice(0, 3)" :key="y.year" class="flex justify-between">
              <span>{{ y.year }}년</span>
              <span>{{ y.count }}개</span>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>
    </div>

    <!-- 필터 -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex gap-4">
          <div class="flex-1">
            <Input
              v-model="searchQuery"
              placeholder="대학명, 학과명 검색..."
              @keyup.enter="fetchCutlines"
            >
              <template #prefix>
                <Search class="w-4 h-4 text-gray-400" />
              </template>
            </Input>
          </div>
          <Select v-model="filters.admissionCategory" @update:model-value="fetchCutlines">
            <SelectTrigger class="w-28">
              <SelectValue placeholder="전형" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체</SelectItem>
              <SelectItem value="수시">수시</SelectItem>
              <SelectItem value="정시">정시</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="filters.year" @update:model-value="fetchCutlines">
            <SelectTrigger class="w-28">
              <SelectValue placeholder="연도" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체</SelectItem>
              <SelectItem value="2026">2026</SelectItem>
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2024">2024</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" @click="fetchCutlines">
            <Search class="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- 테이블 -->
    <Card>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>지역</TableHead>
              <TableHead>대학</TableHead>
              <TableHead>학과</TableHead>
              <TableHead>수시/정시</TableHead>
              <TableHead>군</TableHead>
              <TableHead>전형</TableHead>
              <TableHead>연도</TableHead>
              <TableHead class="text-center">경쟁률</TableHead>
              <TableHead class="text-center">반영비율</TableHead>
              <TableHead class="text-center">단계유형</TableHead>
              <TableHead class="text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <template v-if="loading">
              <TableRow v-for="i in 5" :key="i">
                <TableCell v-for="j in 11" :key="j">
                  <Skeleton class="h-4 w-full" />
                </TableCell>
              </TableRow>
            </template>
            <template v-else-if="cutlines.length === 0">
              <TableRow>
                <TableCell colspan="11" class="text-center py-8 text-gray-500">
                  데이터가 없습니다. PDF 또는 Excel 파일을 업로드하여 입시결과를 추가하세요.
                </TableCell>
              </TableRow>
            </template>
            <template v-else>
              <TableRow v-for="item in cutlines" :key="item.id">
                <TableCell class="text-sm text-gray-500">{{ item.region || '-' }}</TableCell>
                <TableCell class="font-medium">{{ item.university?.name }}</TableCell>
                <TableCell>{{ item.department?.name }}</TableCell>
                <TableCell>
                  <Badge :variant="item.admissionCategory === '수시' ? 'default' : 'secondary'">
                    {{ item.admissionCategory || '-' }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge v-if="item.admissionRound" variant="outline">{{ item.admissionRound }}</Badge>
                  <span v-else class="text-gray-400">-</span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{{ item.admissionType || '-' }}</Badge>
                </TableCell>
                <TableCell>{{ item.year }}</TableCell>
                <TableCell class="text-center">
                  {{ item.competitionRatio ? `${formatScore(item.competitionRatio)}:1` : '-' }}
                </TableCell>
                <TableCell class="text-center text-sm">
                  {{ item.selectionRatio || '-' }}
                </TableCell>
                <TableCell class="text-center">
                  <Badge
                    v-if="item.selectionStageType"
                    :variant="item.selectionStageType === 'MULTI_STAGE_SCORE' ? 'secondary' : 'outline'"
                    class="text-xs"
                  >
                    {{ item.selectionStageType === 'MULTI_STAGE_SCORE' ? `단계별${item.stageMultiplier ? ` (${item.stageMultiplier}배)` : ''}` : '일괄' }}
                  </Badge>
                  <span v-else class="text-gray-400 text-xs">
                    {{ item.isAutoDetected !== false ? '자동' : '-' }}
                  </span>
                </TableCell>
                <TableCell class="text-right">
                  <div class="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" @click="openEditModal(item)">
                      <Pencil class="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" @click="confirmDelete(item)">
                      <Trash2 class="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </template>
          </TableBody>
        </Table>

        <!-- 페이지네이션 -->
        <div class="flex items-center justify-between px-4 py-3 border-t">
          <span class="text-sm text-gray-500">
            총 {{ pagination.total }}개 중 {{ (pagination.page - 1) * pagination.limit + 1 }} - {{ Math.min(pagination.page * pagination.limit, pagination.total) }}
          </span>
          <div class="flex gap-2">
            <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="changePage(-1)">
              <ChevronLeft class="w-4 h-4" />
            </Button>
            <span class="flex items-center px-3 text-sm">{{ pagination.page }} / {{ pagination.totalPages }}</span>
            <Button variant="outline" size="sm" :disabled="pagination.page >= pagination.totalPages" @click="changePage(1)">
              <ChevronRight class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 파일 업로드 모달 -->
    <Dialog v-model:open="showUploadModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>입시결과 파일 업로드</DialogTitle>
          <DialogDescription>
            대학 입학처에서 발표한 입시결과 PDF 또는 Excel을 업로드하면 AI가 자동으로 데이터를 추출합니다.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <!-- 모드 선택 -->
          <div class="flex gap-2">
            <Button
              :variant="!isBatchMode ? 'default' : 'outline'"
              size="sm"
              @click="isBatchMode = false"
            >
              <FileText class="w-4 h-4 mr-1" />
              단일 파일
            </Button>
            <Button
              :variant="isBatchMode ? 'default' : 'outline'"
              size="sm"
              @click="isBatchMode = true"
            >
              <Files class="w-4 h-4 mr-1" />
              일괄 처리
            </Button>
          </div>

          <!-- 대학 선택 (필수) -->
          <div class="space-y-2">
            <Label>대학 선택 <span class="text-red-500">*</span></Label>
            <Select :model-value="selectedUniversityId" @update:model-value="onUniversitySelect">
              <SelectTrigger>
                <SelectValue :placeholder="loadingUniversities ? '불러오는 중...' : '대학을 선택하세요'" />
              </SelectTrigger>
              <SelectContent class="max-h-60">
                <SelectItem v-if="loadingUniversities" value="" disabled>
                  <Loader2 class="w-4 h-4 mr-2 animate-spin inline" />
                  불러오는 중...
                </SelectItem>
                <template v-else-if="universitiesWithShortName.length === 0">
                  <SelectItem value="" disabled>대학 데이터가 없습니다</SelectItem>
                </template>
                <template v-else>
                  <SelectItem
                    v-for="univ in universitiesWithShortName"
                    :key="univ.id"
                    :value="String(univ.id)"
                  >
                    {{ univ.shortName || univ.name }}
                  </SelectItem>
                </template>
              </SelectContent>
            </Select>
          </div>

          <!-- 연도 & 수시/정시 선택 (필수) -->
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>연도 <span class="text-red-500">*</span></Label>
              <Select v-model="uploadYear">
                <SelectTrigger>
                  <SelectValue placeholder="연도 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="year in yearOptions" :key="year" :value="year">
                    {{ year }}년
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>전형 구분 <span class="text-red-500">*</span></Label>
              <Select v-model="uploadAdmissionType">
                <SelectTrigger>
                  <SelectValue placeholder="수시/정시" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="수시">수시</SelectItem>
                  <SelectItem value="정시">정시</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <!-- 권장 파일명 안내 -->
          <div v-if="suggestedFileName" class="p-3 bg-blue-50 rounded-lg">
            <p class="text-xs text-blue-600 font-medium">권장 파일명</p>
            <p class="text-sm text-blue-800 font-mono">{{ suggestedFileName }}.pdf</p>
          </div>

          <!-- 단일 파일 모드 -->
          <div v-if="!isBatchMode" class="space-y-2">
            <Label>파일 선택</Label>
            <div class="border-2 border-dashed rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".pdf,.xlsx,.xls"
                class="hidden"
                id="file-upload"
                @change="handleFileSelect"
              />
              <label for="file-upload" class="cursor-pointer">
                <component
                  :is="uploadFile ? getFileIcon(uploadFile.name) : FileText"
                  class="w-10 h-10 mx-auto text-gray-400 mb-2"
                />
                <p class="text-sm text-gray-600">
                  {{ uploadFile ? uploadFile.name : 'PDF 또는 Excel 파일을 선택하세요' }}
                </p>
                <p class="text-xs text-gray-400 mt-1">PDF, XLSX, XLS (최대 10MB)</p>
              </label>
            </div>
          </div>

          <!-- 일괄 처리 모드 -->
          <div v-else class="space-y-2">
            <Label>파일 선택 (다중)</Label>
            <div class="border-2 border-dashed rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".pdf,.xlsx,.xls"
                class="hidden"
                id="batch-file-upload"
                multiple
                @change="handleMultiFileSelect"
              />
              <label for="batch-file-upload" class="cursor-pointer">
                <Files class="w-10 h-10 mx-auto text-gray-400 mb-2" />
                <p class="text-sm text-gray-600">
                  {{ uploadFiles.length > 0 ? `${uploadFiles.length}개 파일 선택됨` : '여러 파일을 선택하세요' }}
                </p>
                <p class="text-xs text-gray-400 mt-1">PDF, XLSX, XLS (각 최대 10MB)</p>
              </label>
            </div>

            <!-- 선택된 파일 목록 -->
            <div v-if="uploadFiles.length > 0" class="max-h-32 overflow-y-auto space-y-1">
              <div
                v-for="(file, idx) in uploadFiles"
                :key="idx"
                class="flex items-center gap-2 text-sm text-gray-600 p-2 bg-gray-50 rounded"
              >
                <component :is="getFileIcon(file.name)" class="w-4 h-4" />
                <span class="flex-1 truncate">{{ file.name }}</span>
                <span class="text-gray-400">{{ (file.size / 1024).toFixed(0) }}KB</span>
              </div>
            </div>

            <!-- 일괄 처리 진행 상태 -->
            <div v-if="batchProcessing" class="space-y-2">
              <Progress :model-value="batchProgress" class="h-2" />
              <p class="text-sm text-gray-500 text-center">처리 중... {{ batchProgress }}%</p>
            </div>

            <!-- 일괄 처리 결과 -->
            <div v-if="batchResults.length > 0" class="max-h-40 overflow-y-auto space-y-1">
              <div
                v-for="(result, idx) in batchResults"
                :key="idx"
                :class="[
                  'flex items-center gap-2 text-sm p-2 rounded',
                  result.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                ]"
              >
                <CheckCircle2 v-if="result.success" class="w-4 h-4" />
                <XCircle v-else class="w-4 h-4" />
                <span class="flex-1 truncate">{{ result.fileName }}</span>
                <span v-if="result.success">{{ result.count }}건</span>
                <span v-else class="text-xs">{{ result.error }}</span>
              </div>
            </div>
          </div>

          <div v-if="extractError" class="flex items-center gap-2 text-red-600 text-sm">
            <XCircle class="w-4 h-4" />
            {{ extractError }}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showUploadModal = false; resetUpload()">취소</Button>
          <template v-if="!isBatchMode">
            <Button :disabled="!canUpload || uploading" @click="extractFromFile">
              <Loader2 v-if="uploading" class="w-4 h-4 mr-2 animate-spin" />
              {{ uploading ? '추출 중...' : 'AI 추출' }}
            </Button>
          </template>
          <template v-else>
            <Button
              :disabled="uploadFiles.length === 0 || !selectedUniversityId || batchProcessing"
              @click="processBatchFiles"
            >
              <Loader2 v-if="batchProcessing" class="w-4 h-4 mr-2 animate-spin" />
              {{ batchProcessing ? '처리 중...' : `일괄 처리 (${uploadFiles.length}개)` }}
            </Button>
          </template>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 추출 결과 모달 -->
    <Dialog v-model:open="showResultsModal">
      <DialogContent class="max-w-5xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>추출 결과 확인</DialogTitle>
          <DialogDescription class="flex items-center gap-2">
            {{ universityHint }} {{ uploadYear }}년 - {{ extractedResults.length }}개 항목이 추출되었습니다
            <Badge v-if="uploadAdmissionType" :variant="uploadAdmissionType === '수시' ? 'default' : 'secondary'">
              {{ uploadAdmissionType }}
            </Badge>
          </DialogDescription>
        </DialogHeader>

        <!-- 매칭 통계 요약 -->
        <div v-if="matchingSummary" class="flex gap-4 py-2 text-sm">
          <span class="flex items-center gap-1">
            <CheckCircle2 class="w-4 h-4 text-green-600" />
            정확 매칭: {{ matchingSummary.exact }}
          </span>
          <span class="flex items-center gap-1">
            <AlertCircle class="w-4 h-4 text-yellow-600" />
            부분 매칭: {{ matchingSummary.partial }}
          </span>
          <span class="flex items-center gap-1">
            <XCircle class="w-4 h-4 text-red-600" />
            미매칭: {{ matchingSummary.none }}
          </span>
        </div>

        <div class="py-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>지역</TableHead>
                <TableHead>학과</TableHead>
                <TableHead v-if="selectedUniversityId">매칭</TableHead>
                <TableHead>전형</TableHead>
                <TableHead v-if="uploadAdmissionType === '정시'">군</TableHead>
                <TableHead>경쟁률</TableHead>
                <TableHead>반영비율</TableHead>
                <TableHead>실기과목</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="(item, index) in extractedResults" :key="index">
                <TableCell class="text-sm text-gray-500">{{ item.region || '-' }}</TableCell>
                <TableCell>
                  <div class="flex flex-col">
                    <span>{{ item.department }}</span>
                    <span v-if="item.matchInfo?.matchedDepartment && item.matchInfo.matchedDepartment !== item.department" class="text-xs text-gray-500">
                      → {{ item.matchInfo.matchedDepartment }}
                    </span>
                  </div>
                </TableCell>
                <TableCell v-if="selectedUniversityId">
                  <Badge
                    :variant="getMatchBadgeVariant(item.matchInfo?.matchType)"
                    class="text-xs"
                  >
                    <CheckCircle2 v-if="item.matchInfo?.matchType === 'exact'" class="w-3 h-3 mr-1" />
                    <AlertCircle v-else-if="item.matchInfo?.matchType === 'normalized' || item.matchInfo?.matchType === 'partial' || item.matchInfo?.matchType === 'fuzzy'" class="w-3 h-3 mr-1" />
                    <XCircle v-else class="w-3 h-3 mr-1" />
                    {{ getMatchLabel(item.matchInfo?.matchType) }}
                  </Badge>
                </TableCell>
                <TableCell>{{ item.admissionType || '-' }}</TableCell>
                <TableCell v-if="uploadAdmissionType === '정시'">{{ item.admissionRound || '-' }}</TableCell>
                <TableCell>{{ item.competitionRatio ? `${item.competitionRatio}:1` : '-' }}</TableCell>
                <TableCell class="text-sm">{{ item.selectionRatio || '-' }}</TableCell>
                <TableCell class="text-sm">{{ item.practicalSubject || '-' }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showResultsModal = false">취소</Button>
          <Button :disabled="submitting" @click="saveExtractedResults">
            <Loader2 v-if="submitting" class="w-4 h-4 mr-2 animate-spin" />
            <CheckCircle2 v-else class="w-4 h-4 mr-2" />
            {{ submitting ? '저장 중...' : '저장하기' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 수정 모달 -->
    <Dialog v-model:open="showEditModal">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>입시결과 수정</DialogTitle>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-2">
              <Label>지역</Label>
              <Input v-model="editForm.region" placeholder="서울, 경기 등" />
            </div>
            <div class="space-y-2">
              <Label>전형명</Label>
              <Input v-model="editForm.admissionType" />
            </div>
            <div class="space-y-2">
              <Label>군 (정시)</Label>
              <Input v-model="editForm.admissionRound" placeholder="가군/나군/다군" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>모집인원</Label>
              <Input v-model.number="editForm.admissionQuota" type="number" />
            </div>
            <div class="space-y-2">
              <Label>경쟁률</Label>
              <Input v-model.number="editForm.competitionRatio" type="number" step="0.01" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>반영비율</Label>
              <Input v-model="editForm.selectionRatio" placeholder="실기60%/학생부40%" />
            </div>
            <div class="space-y-2">
              <Label>실기과목</Label>
              <Input v-model="editForm.practicalSubject" placeholder="기초소양실기, 발상과표현" />
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div class="space-y-2">
              <Label>최저 점수/등급</Label>
              <Input v-model.number="editForm.minScore" type="number" step="0.01" />
            </div>
            <div class="space-y-2">
              <Label>평균 점수/등급</Label>
              <Input v-model.number="editForm.avgScore" type="number" step="0.01" />
            </div>
            <div class="space-y-2">
              <Label>최고 점수/등급</Label>
              <Input v-model.number="editForm.maxScore" type="number" step="0.01" />
            </div>
          </div>

          <div class="space-y-2">
            <Label>비고</Label>
            <Input v-model="editForm.remarks" />
          </div>

          <!-- 전형 단계 유형 (허수 판정용) -->
          <div class="border-t pt-4 mt-4">
            <Label class="text-sm font-medium text-gray-700 mb-3 block">전형 단계 유형 (허수 판정용)</Label>
            <div class="grid grid-cols-3 gap-4">
              <div class="space-y-2">
                <Label>단계 유형</Label>
                <Select v-model="editForm.selectionStageType" @update:model-value="(v) => { if (v) editForm.isAutoDetected = false }">
                  <SelectTrigger>
                    <SelectValue placeholder="자동 감지" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">자동 감지</SelectItem>
                    <SelectItem value="SINGLE_STAGE">일괄합산 (성적+실기 동시)</SelectItem>
                    <SelectItem value="MULTI_STAGE_SCORE">단계별 (1차 성적 → 2차 실기)</SelectItem>
                  </SelectContent>
                </Select>
                <p class="text-xs text-gray-500">
                  {{ editForm.isAutoDetected ? '반영비율에서 자동 감지' : '관리자 수동 설정' }}
                </p>
              </div>
              <div class="space-y-2">
                <Label>배수 (단계별 전형 시)</Label>
                <Input
                  v-model.number="editForm.stageMultiplier"
                  type="number"
                  step="0.5"
                  placeholder="예: 4 (4배수)"
                  :disabled="editForm.selectionStageType !== 'MULTI_STAGE_SCORE'"
                />
                <p class="text-xs text-gray-500">1차 통과 인원 배수</p>
              </div>
              <div class="space-y-2 flex items-end">
                <Button
                  variant="outline"
                  size="sm"
                  @click="editForm.selectionStageType = ''; editForm.stageMultiplier = null; editForm.isAutoDetected = true"
                >
                  자동 감지로 초기화
                </Button>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showEditModal = false">취소</Button>
          <Button :disabled="submitting" @click="saveEdit">
            <Loader2 v-if="submitting" class="w-4 h-4 mr-2 animate-spin" />
            저장
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 삭제 확인 모달 -->
    <AlertDialog v-model:open="showDeleteModal">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>삭제 확인</AlertDialogTitle>
          <AlertDialogDescription>
            이 입시결과를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction class="bg-red-600 hover:bg-red-700" @click="deleteItem">
            삭제
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
