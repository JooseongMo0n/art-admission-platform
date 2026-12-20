<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { Skeleton } from '@/components/ui/skeleton'
import {
  Upload,
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  BookOpen,
  GraduationCap,
  Eye,
  RefreshCw
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

// 상태
const universities = ref<any[]>([])
const stats = ref<any>(null)
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')

// 상세 보기
const showDetailModal = ref(false)
const selectedUniversity = ref<any>(null)
const detailLoading = ref(false)
const universityDetail = ref<any>(null)

// 입시요강 업로드
const showGuidelineUploadModal = ref(false)
const guidelineUploading = ref(false)
const guidelineFile = ref<File | null>(null)
const guidelineExtractedData = ref<any>(null)
const guidelineError = ref('')
const showGuidelineResultModal = ref(false)
const guidelineSaving = ref(false)

// 전공가이드북 업로드
const showMajorGuideUploadModal = ref(false)
const majorGuideUploading = ref(false)
const majorGuideFile = ref<File | null>(null)
const majorGuideExtractedData = ref<any>(null)
const majorGuideError = ref('')
const showMajorGuideResultModal = ref(false)
const majorGuideSaving = ref(false)

// 페이지네이션
const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

// 통계 조회
const fetchStats = async () => {
  try {
    const response = await adminApi.get('/admin/university-data/stats')
    stats.value = response.data.data
  } catch (error) {
    console.error('통계 조회 실패:', error)
  }
}

// 목록 조회
const fetchUniversities = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (searchQuery.value) params.append('search', searchQuery.value)
    if (statusFilter.value) params.append('status', statusFilter.value)

    const response = await adminApi.get(`/admin/university-data?${params.toString()}`)
    const data = response.data.data

    universities.value = data.universities
    pagination.total = data.pagination.total
    pagination.totalPages = data.pagination.totalPages
  } catch (error) {
    console.error('목록 조회 실패:', error)
  } finally {
    loading.value = false
  }
}

// 상세 조회
const openDetail = async (univ: any) => {
  selectedUniversity.value = univ
  showDetailModal.value = true
  detailLoading.value = true

  try {
    const response = await adminApi.get(`/admin/university-data/${univ.id}`)
    universityDetail.value = response.data.data
  } catch (error) {
    console.error('상세 조회 실패:', error)
  } finally {
    detailLoading.value = false
  }
}

// 입시요강 업로드 모달 열기
const openGuidelineUpload = (univ: any) => {
  selectedUniversity.value = univ
  guidelineFile.value = null
  guidelineExtractedData.value = null
  guidelineError.value = ''
  showGuidelineUploadModal.value = true
}

// 입시요강 파일 선택
const handleGuidelineFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    guidelineFile.value = target.files[0]
    guidelineError.value = ''
    guidelineExtractedData.value = null
  }
}

// 입시요강 AI 추출
const extractGuideline = async () => {
  if (!guidelineFile.value || !selectedUniversity.value) return

  guidelineUploading.value = true
  guidelineError.value = ''

  try {
    const formData = new FormData()
    formData.append('file', guidelineFile.value)
    formData.append('universityName', selectedUniversity.value.name)

    const response = await adminApi.post('/admin/university-profiles/extract', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    guidelineExtractedData.value = response.data.data
    showGuidelineUploadModal.value = false
    showGuidelineResultModal.value = true
  } catch (error: any) {
    guidelineError.value = error.response?.data?.message || '추출 중 오류가 발생했습니다.'
  } finally {
    guidelineUploading.value = false
  }
}

// 입시요강 저장
const saveGuideline = async () => {
  if (!guidelineExtractedData.value) return

  guidelineSaving.value = true
  try {
    await adminApi.post('/admin/university-profiles/save-extracted', {
      universityName: selectedUniversity.value.name,
      idealCandidate: guidelineExtractedData.value.idealCandidate,
      evaluationCriteria: guidelineExtractedData.value.evaluationCriteria
    })

    showGuidelineResultModal.value = false
    guidelineExtractedData.value = null
    await fetchUniversities()
    await fetchStats()
  } catch (error: any) {
    guidelineError.value = error.response?.data?.message || '저장 중 오류가 발생했습니다.'
  } finally {
    guidelineSaving.value = false
  }
}

// 전공가이드북 업로드 모달 열기
const openMajorGuideUpload = (univ: any) => {
  selectedUniversity.value = univ
  majorGuideFile.value = null
  majorGuideExtractedData.value = null
  majorGuideError.value = ''
  showMajorGuideUploadModal.value = true
}

// 전공가이드북 파일 선택
const handleMajorGuideFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    majorGuideFile.value = target.files[0]
    majorGuideError.value = ''
    majorGuideExtractedData.value = null
  }
}

// 전공가이드북 AI 추출
const extractMajorGuide = async () => {
  if (!majorGuideFile.value || !selectedUniversity.value) return

  majorGuideUploading.value = true
  majorGuideError.value = ''

  try {
    const formData = new FormData()
    formData.append('file', majorGuideFile.value)
    formData.append('universityId', selectedUniversity.value.id)

    const response = await adminApi.post('/admin/department-profiles/extract', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    majorGuideExtractedData.value = response.data.data
    showMajorGuideUploadModal.value = false
    showMajorGuideResultModal.value = true
  } catch (error: any) {
    majorGuideError.value = error.response?.data?.message || '추출 중 오류가 발생했습니다.'
  } finally {
    majorGuideUploading.value = false
  }
}

// 전공가이드북 저장
const saveMajorGuide = async () => {
  if (!majorGuideExtractedData.value) return

  majorGuideSaving.value = true
  try {
    await adminApi.post('/admin/department-profiles/save-extracted', {
      universityId: selectedUniversity.value.id,
      departments: majorGuideExtractedData.value.departments
    })

    showMajorGuideResultModal.value = false
    majorGuideExtractedData.value = null
    await fetchUniversities()
    await fetchStats()
  } catch (error: any) {
    majorGuideError.value = error.response?.data?.message || '저장 중 오류가 발생했습니다.'
  } finally {
    majorGuideSaving.value = false
  }
}

// 항목 제외 토글
const toggleExclude = (dept: any) => {
  dept.excluded = !dept.excluded
}

// 상태 뱃지
const getStatusBadge = (status: string) => {
  switch (status) {
    case 'complete':
      return { variant: 'default' as const, label: '완료', class: 'bg-green-500' }
    case 'partial':
      return { variant: 'secondary' as const, label: '일부 완료', class: 'bg-yellow-500' }
    default:
      return { variant: 'outline' as const, label: '미등록', class: 'bg-gray-300' }
  }
}

// 매칭 뱃지
const getMatchBadge = (matchType: string) => {
  switch (matchType) {
    case 'exact':
      return { variant: 'default' as const, label: '정확', class: 'bg-green-500' }
    case 'partial':
      return { variant: 'secondary' as const, label: '부분', class: 'bg-yellow-500' }
    default:
      return { variant: 'destructive' as const, label: '미매칭', class: '' }
  }
}

// 페이지 변경
const changePage = (newPage: number) => {
  if (newPage >= 1 && newPage <= pagination.totalPages) {
    pagination.page = newPage
    fetchUniversities()
  }
}

// 검색
const handleSearch = () => {
  pagination.page = 1
  fetchUniversities()
}

// 필터 변경
const handleFilterChange = () => {
  pagination.page = 1
  fetchUniversities()
}

onMounted(() => {
  fetchStats()
  fetchUniversities()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <!-- 헤더 -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold">대학 프로필 통합 관리</h1>
        <p class="text-gray-500 text-sm mt-1">입시요강과 전공가이드북을 통합 관리합니다</p>
      </div>
      <Button variant="outline" @click="fetchStats(); fetchUniversities()">
        <RefreshCw class="w-4 h-4 mr-2" />
        새로고침
      </Button>
    </div>

    <!-- 통계 카드 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-gray-500">전체 대학</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats?.totalUniversities || 0 }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-gray-500">입시요강 등록</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-blue-600">{{ stats?.withUniversityProfile || 0 }}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-gray-500">전공가이드북 등록</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-purple-600">{{ stats?.withDepartmentProfile || 0 }}</div>
          <p class="text-xs text-gray-500">{{ stats?.totalDepartmentProfiles || 0 }}개 학과</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-gray-500">완료율</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold text-green-600">{{ stats?.completionRate || 0 }}%</div>
          <Progress :model-value="stats?.completionRate || 0" class="h-2 mt-2" />
        </CardContent>
      </Card>
    </div>

    <!-- 검색 및 필터 -->
    <div class="flex gap-4">
      <div class="flex-1 relative">
        <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          v-model="searchQuery"
          placeholder="대학명 검색..."
          class="pl-10"
          @keyup.enter="handleSearch"
        />
      </div>
      <Select v-model="statusFilter" @update:model-value="handleFilterChange">
        <SelectTrigger class="w-40">
          <SelectValue placeholder="상태 필터" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">전체</SelectItem>
          <SelectItem value="complete">완료</SelectItem>
          <SelectItem value="partial">일부 완료</SelectItem>
          <SelectItem value="none">미등록</SelectItem>
        </SelectContent>
      </Select>
      <Button @click="handleSearch">검색</Button>
    </div>

    <!-- 테이블 -->
    <Card>
      <CardContent class="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>대학명</TableHead>
              <TableHead class="text-center">입시요강</TableHead>
              <TableHead class="text-center">전공가이드북</TableHead>
              <TableHead class="text-center">상태</TableHead>
              <TableHead class="text-center">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <template v-if="loading">
              <TableRow v-for="i in 5" :key="i">
                <TableCell><Skeleton class="h-4 w-32" /></TableCell>
                <TableCell><Skeleton class="h-4 w-20 mx-auto" /></TableCell>
                <TableCell><Skeleton class="h-4 w-24 mx-auto" /></TableCell>
                <TableCell><Skeleton class="h-4 w-16 mx-auto" /></TableCell>
                <TableCell><Skeleton class="h-8 w-24 mx-auto" /></TableCell>
              </TableRow>
            </template>
            <template v-else-if="universities.length === 0">
              <TableRow>
                <TableCell colspan="5" class="text-center py-8 text-gray-500">
                  대학 데이터가 없습니다
                </TableCell>
              </TableRow>
            </template>
            <template v-else>
              <TableRow v-for="univ in universities" :key="univ.id">
                <TableCell>
                  <div class="font-medium">{{ univ.name }}</div>
                  <div class="text-xs text-gray-500">{{ univ.totalDepartments }}개 학과</div>
                </TableCell>
                <TableCell class="text-center">
                  <div class="flex flex-col items-center gap-1">
                    <template v-if="univ.universityProfile.exists">
                      <Badge variant="default" class="bg-blue-500">
                        <CheckCircle2 class="w-3 h-3 mr-1" />
                        등록됨
                      </Badge>
                      <div class="flex gap-1 text-xs">
                        <span v-if="univ.universityProfile.hasIdealCandidate" class="text-green-600">인재상</span>
                        <span v-if="univ.universityProfile.hasEvaluationCriteria" class="text-green-600">평가기준</span>
                      </div>
                    </template>
                    <template v-else>
                      <Badge variant="outline">미등록</Badge>
                    </template>
                  </div>
                </TableCell>
                <TableCell class="text-center">
                  <div class="flex flex-col items-center gap-1">
                    <template v-if="univ.departmentProfile.count > 0">
                      <Badge variant="default" class="bg-purple-500">
                        {{ univ.departmentProfile.count }}/{{ univ.departmentProfile.total }}
                      </Badge>
                      <Progress :model-value="univ.departmentProfile.percentage" class="h-1 w-16" />
                    </template>
                    <template v-else>
                      <Badge variant="outline">미등록</Badge>
                    </template>
                  </div>
                </TableCell>
                <TableCell class="text-center">
                  <Badge :variant="getStatusBadge(univ.status).variant" :class="getStatusBadge(univ.status).class">
                    {{ getStatusBadge(univ.status).label }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div class="flex justify-center gap-2">
                    <Button size="sm" variant="outline" @click="openDetail(univ)">
                      <Eye class="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" @click="openGuidelineUpload(univ)">
                      <FileText class="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" @click="openMajorGuideUpload(univ)">
                      <BookOpen class="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </template>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <!-- 페이지네이션 -->
    <div class="flex justify-between items-center">
      <p class="text-sm text-gray-500">
        총 {{ pagination.total }}개 중 {{ (pagination.page - 1) * pagination.limit + 1 }}-{{ Math.min(pagination.page * pagination.limit, pagination.total) }}
      </p>
      <div class="flex gap-2">
        <Button variant="outline" size="sm" :disabled="pagination.page <= 1" @click="changePage(pagination.page - 1)">
          <ChevronLeft class="w-4 h-4" />
        </Button>
        <span class="px-3 py-1 text-sm">{{ pagination.page }} / {{ pagination.totalPages }}</span>
        <Button variant="outline" size="sm" :disabled="pagination.page >= pagination.totalPages" @click="changePage(pagination.page + 1)">
          <ChevronRight class="w-4 h-4" />
        </Button>
      </div>
    </div>

    <!-- 상세 보기 모달 -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ selectedUniversity?.name }} 상세 정보</DialogTitle>
        </DialogHeader>

        <template v-if="detailLoading">
          <div class="py-8 text-center">
            <Loader2 class="w-8 h-8 animate-spin mx-auto text-gray-400" />
          </div>
        </template>
        <template v-else-if="universityDetail">
          <div class="space-y-6">
            <!-- 입시요강 -->
            <div class="border rounded-lg p-4">
              <div class="flex justify-between items-center mb-3">
                <h3 class="font-semibold flex items-center gap-2">
                  <FileText class="w-4 h-4" />
                  입시요강
                </h3>
                <Badge v-if="universityDetail.universityProfile" variant="default" class="bg-blue-500">등록됨</Badge>
                <Badge v-else variant="outline">미등록</Badge>
              </div>
              <template v-if="universityDetail.universityProfile">
                <div class="space-y-2 text-sm">
                  <div>
                    <span class="font-medium">인재상:</span>
                    <p class="text-gray-600 mt-1">{{ universityDetail.universityProfile.idealCandidate || '미등록' }}</p>
                  </div>
                  <div>
                    <span class="font-medium">평가기준:</span>
                    <p class="text-gray-600 mt-1">{{ universityDetail.universityProfile.evaluationCriteria || '미등록' }}</p>
                  </div>
                </div>
              </template>
              <template v-else>
                <p class="text-gray-500 text-sm">입시요강이 등록되지 않았습니다.</p>
              </template>
            </div>

            <!-- 전공가이드북 -->
            <div class="border rounded-lg p-4">
              <div class="flex justify-between items-center mb-3">
                <h3 class="font-semibold flex items-center gap-2">
                  <BookOpen class="w-4 h-4" />
                  전공가이드북
                  <span class="text-sm font-normal text-gray-500">
                    ({{ universityDetail.summary.departmentProfilesRegistered }}/{{ universityDetail.summary.departmentProfilesTotal }})
                  </span>
                </h3>
                <Progress :model-value="universityDetail.summary.completionPercentage" class="h-2 w-24" />
              </div>

              <div v-if="universityDetail.departmentProfiles.length > 0" class="space-y-2">
                <div
                  v-for="dept in universityDetail.departmentProfiles"
                  :key="dept.id"
                  class="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
                >
                  <span>{{ dept.departmentName }}</span>
                  <div class="flex gap-1">
                    <Badge v-if="dept.hasIdealCandidates" variant="outline" class="text-xs">인재상</Badge>
                    <Badge v-if="dept.hasCurriculum" variant="outline" class="text-xs">교육과정</Badge>
                    <Badge v-if="dept.hasCareerPaths" variant="outline" class="text-xs">진로</Badge>
                  </div>
                </div>
              </div>

              <div v-if="universityDetail.unregisteredDepartments.length > 0" class="mt-4">
                <p class="text-sm text-gray-500 mb-2">미등록 학과:</p>
                <div class="flex flex-wrap gap-1">
                  <Badge
                    v-for="dept in universityDetail.unregisteredDepartments"
                    :key="dept.id"
                    variant="outline"
                    class="text-xs"
                  >
                    {{ dept.name }}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </template>

        <DialogFooter>
          <Button variant="outline" @click="showDetailModal = false">닫기</Button>
          <Button @click="openGuidelineUpload(selectedUniversity); showDetailModal = false">
            <FileText class="w-4 h-4 mr-2" />
            입시요강 업로드
          </Button>
          <Button @click="openMajorGuideUpload(selectedUniversity); showDetailModal = false">
            <BookOpen class="w-4 h-4 mr-2" />
            전공가이드북 업로드
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 입시요강 업로드 모달 -->
    <Dialog v-model:open="showGuidelineUploadModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>입시요강 업로드</DialogTitle>
          <DialogDescription>
            {{ selectedUniversity?.name }}의 입시요강 PDF를 업로드하세요
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div
            class="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
            @click="($refs.guidelineFileInput as HTMLInputElement)?.click()"
          >
            <input
              ref="guidelineFileInput"
              type="file"
              accept=".pdf"
              class="hidden"
              @change="handleGuidelineFileSelect"
            />
            <Upload class="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p class="text-sm text-gray-500">PDF 파일을 업로드하세요</p>
          </div>

          <div v-if="guidelineFile" class="flex items-center gap-2 p-3 bg-gray-50 rounded">
            <FileText class="w-4 h-4 text-blue-500" />
            <span class="flex-1 text-sm">{{ guidelineFile.name }}</span>
            <CheckCircle2 class="w-4 h-4 text-green-500" />
          </div>

          <div v-if="guidelineError" class="flex items-center gap-2 text-red-600 text-sm">
            <XCircle class="w-4 h-4" />
            {{ guidelineError }}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showGuidelineUploadModal = false">취소</Button>
          <Button :disabled="!guidelineFile || guidelineUploading" @click="extractGuideline">
            <Loader2 v-if="guidelineUploading" class="w-4 h-4 mr-2 animate-spin" />
            {{ guidelineUploading ? '추출 중...' : 'AI 추출' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 입시요강 추출 결과 모달 -->
    <Dialog v-model:open="showGuidelineResultModal">
      <DialogContent class="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>입시요강 추출 결과</DialogTitle>
          <DialogDescription>
            {{ selectedUniversity?.name }}에서 추출된 데이터를 확인하세요
          </DialogDescription>
        </DialogHeader>

        <div v-if="guidelineExtractedData" class="space-y-4 py-4">
          <div class="border rounded-lg p-4">
            <h4 class="font-medium mb-2 flex items-center gap-2">
              <template v-if="guidelineExtractedData.idealCandidate">
                <CheckCircle2 class="w-4 h-4 text-green-500" />
              </template>
              <template v-else>
                <XCircle class="w-4 h-4 text-red-500" />
              </template>
              인재상
            </h4>
            <p class="text-sm text-gray-600">{{ guidelineExtractedData.idealCandidate || '추출되지 않음' }}</p>
          </div>

          <div class="border rounded-lg p-4">
            <h4 class="font-medium mb-2 flex items-center gap-2">
              <template v-if="guidelineExtractedData.evaluationCriteria">
                <CheckCircle2 class="w-4 h-4 text-green-500" />
              </template>
              <template v-else>
                <XCircle class="w-4 h-4 text-red-500" />
              </template>
              평가기준
            </h4>
            <p class="text-sm text-gray-600">{{ guidelineExtractedData.evaluationCriteria || '추출되지 않음' }}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showGuidelineResultModal = false">취소</Button>
          <Button :disabled="guidelineSaving" @click="saveGuideline">
            <Loader2 v-if="guidelineSaving" class="w-4 h-4 mr-2 animate-spin" />
            <CheckCircle2 v-else class="w-4 h-4 mr-2" />
            {{ guidelineSaving ? '저장 중...' : '저장하기' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 전공가이드북 업로드 모달 -->
    <Dialog v-model:open="showMajorGuideUploadModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>전공가이드북 업로드</DialogTitle>
          <DialogDescription>
            {{ selectedUniversity?.name }}의 전공가이드북 PDF를 업로드하세요
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div
            class="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
            @click="($refs.majorGuideFileInput as HTMLInputElement)?.click()"
          >
            <input
              ref="majorGuideFileInput"
              type="file"
              accept=".pdf"
              class="hidden"
              @change="handleMajorGuideFileSelect"
            />
            <Upload class="w-8 h-8 mx-auto text-gray-400 mb-2" />
            <p class="text-sm text-gray-500">PDF 파일을 업로드하세요</p>
          </div>

          <div v-if="majorGuideFile" class="flex items-center gap-2 p-3 bg-gray-50 rounded">
            <FileText class="w-4 h-4 text-purple-500" />
            <span class="flex-1 text-sm">{{ majorGuideFile.name }}</span>
            <CheckCircle2 class="w-4 h-4 text-green-500" />
          </div>

          <div v-if="majorGuideError" class="flex items-center gap-2 text-red-600 text-sm">
            <XCircle class="w-4 h-4" />
            {{ majorGuideError }}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showMajorGuideUploadModal = false">취소</Button>
          <Button :disabled="!majorGuideFile || majorGuideUploading" @click="extractMajorGuide">
            <Loader2 v-if="majorGuideUploading" class="w-4 h-4 mr-2 animate-spin" />
            {{ majorGuideUploading ? '추출 중...' : 'AI 추출' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 전공가이드북 추출 결과 모달 -->
    <Dialog v-model:open="showMajorGuideResultModal">
      <DialogContent class="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>전공가이드북 추출 결과</DialogTitle>
          <DialogDescription class="flex items-center gap-2">
            {{ selectedUniversity?.name }} - {{ majorGuideExtractedData?.departments?.length || 0 }}개 학과 추출됨
          </DialogDescription>
        </DialogHeader>

        <div v-if="majorGuideExtractedData" class="py-4">
          <!-- 매칭 통계 -->
          <div class="flex gap-4 mb-4 text-sm">
            <span class="flex items-center gap-1">
              <CheckCircle2 class="w-4 h-4 text-green-600" />
              정확 매칭: {{ majorGuideExtractedData.matchSummary?.exact || 0 }}
            </span>
            <span class="flex items-center gap-1">
              <AlertCircle class="w-4 h-4 text-yellow-600" />
              부분 매칭: {{ majorGuideExtractedData.matchSummary?.partial || 0 }}
            </span>
            <span class="flex items-center gap-1">
              <XCircle class="w-4 h-4 text-red-600" />
              미매칭: {{ majorGuideExtractedData.matchSummary?.none || 0 }}
            </span>
          </div>

          <!-- 학과 목록 -->
          <div class="space-y-3 max-h-96 overflow-y-auto">
            <div
              v-for="(dept, index) in majorGuideExtractedData.departments"
              :key="index"
              class="border rounded-lg p-4"
              :class="{ 'opacity-50': dept.excluded }"
            >
              <div class="flex justify-between items-start mb-2">
                <div>
                  <span class="font-medium">{{ dept.departmentName }}</span>
                  <Badge
                    :variant="getMatchBadge(dept.matchInfo?.matchType).variant"
                    class="ml-2 text-xs"
                  >
                    {{ getMatchBadge(dept.matchInfo?.matchType).label }}
                  </Badge>
                </div>
                <Button
                  size="sm"
                  :variant="dept.excluded ? 'default' : 'outline'"
                  @click="toggleExclude(dept)"
                >
                  {{ dept.excluded ? '포함' : '제외' }}
                </Button>
              </div>

              <div class="grid grid-cols-2 gap-2 text-sm text-gray-600">
                <div v-if="dept.collegeName">단과대: {{ dept.collegeName }}</div>
                <div v-if="dept.idealCandidates?.length">인재상: {{ dept.idealCandidates.length }}개</div>
                <div v-if="dept.careerPaths?.length">진로: {{ dept.careerPaths.length }}개</div>
                <div v-if="dept.recommendedKeywords?.length">키워드: {{ dept.recommendedKeywords.length }}개</div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showMajorGuideResultModal = false">취소</Button>
          <Button :disabled="majorGuideSaving" @click="saveMajorGuide">
            <Loader2 v-if="majorGuideSaving" class="w-4 h-4 mr-2 animate-spin" />
            <CheckCircle2 v-else class="w-4 h-4 mr-2" />
            {{ majorGuideSaving ? '저장 중...' : '저장하기' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
