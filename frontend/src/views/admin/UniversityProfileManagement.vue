<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  Search,
  Pencil,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  XCircle,
  GraduationCap,
  Target
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

// 상태
const profiles = ref<any[]>([])
const stats = ref<any>(null)
const loading = ref(false)
const uploading = ref(false)
const submitting = ref(false)
const showUploadModal = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const showResultsModal = ref(false)
const showCreateModal = ref(false)
const editingItem = ref<any>(null)
const deleteTarget = ref<any>(null)
const searchQuery = ref('')

// 업로드 관련
const uploadFile = ref<File | null>(null)
const universityName = ref('')
const extractedResult = ref<any>(null)
const extractError = ref('')

// 필터
const filters = reactive({
  search: ''
})

// 페이지네이션
const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
})

// 편집/생성 폼
const editForm = reactive({
  universityName: '',
  idealCandidate: '',
  evaluationCriteria: ''
})

// 통계 조회
const fetchStats = async () => {
  try {
    const response = await adminApi.get('/admin/university-profiles/stats')
    stats.value = response.data.data
  } catch (error) {
    console.error('통계 조회 실패:', error)
  }
}

// 목록 조회
const fetchProfiles = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (filters.search) params.append('search', filters.search)

    const response = await adminApi.get(`/admin/university-profiles?${params.toString()}`)
    const data = response.data.data

    profiles.value = data.profiles
    pagination.total = data.pagination.total
    pagination.totalPages = data.pagination.totalPages
  } catch (error) {
    console.error('목록 조회 실패:', error)
  } finally {
    loading.value = false
  }
}

// 파일 선택
const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    uploadFile.value = target.files[0]
    extractError.value = ''
    extractedResult.value = null
  }
}

// AI 추출
const extractFromFile = async () => {
  if (!uploadFile.value || !universityName.value) return

  uploading.value = true
  extractError.value = ''

  try {
    const formData = new FormData()
    formData.append('file', uploadFile.value)
    formData.append('universityName', universityName.value)

    const response = await adminApi.post('/admin/university-profiles/extract', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    extractedResult.value = response.data.data
    showResultsModal.value = true
  } catch (error: any) {
    extractError.value = error.response?.data?.message || '파일 처리 중 오류가 발생했습니다.'
  } finally {
    uploading.value = false
  }
}

// 추출 결과 저장
const saveExtractedResult = async () => {
  if (!extractedResult.value?.data) return

  submitting.value = true
  try {
    await adminApi.post('/admin/university-profiles/save-extracted', {
      universityName: extractedResult.value.data.universityName,
      idealCandidate: extractedResult.value.data.idealCandidate,
      evaluationCriteria: extractedResult.value.data.evaluationCriteria
    })

    showResultsModal.value = false
    showUploadModal.value = false
    resetUpload()
    await fetchProfiles()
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
  universityName.value = ''
  extractedResult.value = null
  extractError.value = ''
}

// 생성 모달 열기
const openCreateModal = () => {
  editForm.universityName = ''
  editForm.idealCandidate = ''
  editForm.evaluationCriteria = ''
  showCreateModal.value = true
}

// 생성
const createProfile = async () => {
  if (!editForm.universityName) return

  submitting.value = true
  try {
    await adminApi.post('/admin/university-profiles', editForm)
    showCreateModal.value = false
    await fetchProfiles()
    await fetchStats()
  } catch (error: any) {
    alert(error.response?.data?.message || '생성 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

// 수정 모달 열기
const openEditModal = (item: any) => {
  editingItem.value = item
  editForm.universityName = item.universityName || ''
  editForm.idealCandidate = item.idealCandidate || ''
  editForm.evaluationCriteria = item.evaluationCriteria || ''
  showEditModal.value = true
}

// 수정 저장
const saveEdit = async () => {
  if (!editingItem.value) return

  submitting.value = true
  try {
    await adminApi.put(`/admin/university-profiles/${editingItem.value.id}`, editForm)
    showEditModal.value = false
    await fetchProfiles()
  } catch (error: any) {
    alert(error.response?.data?.message || '수정 중 오류가 발생했습니다.')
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
    await adminApi.delete(`/admin/university-profiles/${deleteTarget.value.id}`)
    showDeleteModal.value = false
    deleteTarget.value = null
    await fetchProfiles()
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
    fetchProfiles()
  }
}

// 검색
const handleSearch = () => {
  filters.search = searchQuery.value
  pagination.page = 1
  fetchProfiles()
}

// 텍스트 요약 (긴 텍스트를 짧게)
const summarizeText = (text: string | null, maxLength: number = 50) => {
  if (!text) return '-'
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// 날짜 포맷
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('ko-KR')
}

// 업로드 가능 여부
const canUpload = computed(() => {
  return universityName.value && uploadFile.value
})

onMounted(() => {
  fetchStats()
  fetchProfiles()
})
</script>

<template>
  <div class="space-y-6">
    <!-- 헤더 -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold">대학 인재상/평가요소 관리</h1>
        <p class="text-gray-500">PDF 업로드로 대학 인재상과 평가요소를 자동 추출합니다</p>
      </div>
      <div class="flex gap-2">
        <Button variant="outline" @click="openCreateModal">
          <Plus class="w-4 h-4 mr-2" />
          직접 추가
        </Button>
        <Button @click="showUploadModal = true">
          <Upload class="w-4 h-4 mr-2" />
          PDF 업로드
        </Button>
      </div>
    </div>

    <!-- 통계 카드 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4" v-if="stats">
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>전체 대학</CardDescription>
          <CardTitle class="text-2xl">{{ stats.totalCount?.toLocaleString() }}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>인재상 등록됨</CardDescription>
          <CardTitle class="text-2xl text-green-600">{{ stats.withIdealCandidate?.toLocaleString() }}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>평가요소 등록됨</CardDescription>
          <CardTitle class="text-2xl text-blue-600">{{ stats.withEvaluationCriteria?.toLocaleString() }}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardDescription>둘 다 등록됨</CardDescription>
          <CardTitle class="text-2xl text-purple-600">{{ stats.withBoth?.toLocaleString() }}</CardTitle>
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
              placeholder="대학명 검색..."
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <Search class="w-4 h-4 text-gray-400" />
              </template>
            </Input>
          </div>
          <Button variant="outline" @click="handleSearch">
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
              <TableHead class="w-40">대학명</TableHead>
              <TableHead>인재상</TableHead>
              <TableHead>평가요소</TableHead>
              <TableHead class="w-28">수정일</TableHead>
              <TableHead class="w-24 text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <template v-if="loading">
              <TableRow v-for="i in 5" :key="i">
                <TableCell v-for="j in 5" :key="j">
                  <Skeleton class="h-4 w-full" />
                </TableCell>
              </TableRow>
            </template>
            <template v-else-if="profiles.length === 0">
              <TableRow>
                <TableCell colspan="5" class="text-center py-8 text-gray-500">
                  데이터가 없습니다. PDF를 업로드하거나 직접 추가해주세요.
                </TableCell>
              </TableRow>
            </template>
            <template v-else>
              <TableRow v-for="item in profiles" :key="item.id">
                <TableCell class="font-medium">{{ item.universityName }}</TableCell>
                <TableCell class="text-sm text-gray-600">
                  <div class="flex items-center gap-1">
                    <GraduationCap v-if="item.idealCandidate" class="w-4 h-4 text-green-600 flex-shrink-0" />
                    <XCircle v-else class="w-4 h-4 text-gray-300 flex-shrink-0" />
                    <span class="truncate max-w-xs" :title="item.idealCandidate">
                      {{ summarizeText(item.idealCandidate, 40) }}
                    </span>
                  </div>
                </TableCell>
                <TableCell class="text-sm text-gray-600">
                  <div class="flex items-center gap-1">
                    <Target v-if="item.evaluationCriteria" class="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <XCircle v-else class="w-4 h-4 text-gray-300 flex-shrink-0" />
                    <span class="truncate max-w-xs" :title="item.evaluationCriteria">
                      {{ summarizeText(item.evaluationCriteria, 40) }}
                    </span>
                  </div>
                </TableCell>
                <TableCell class="text-sm text-gray-500">{{ formatDate(item.updatedAt) }}</TableCell>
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
            <span class="flex items-center px-3 text-sm">{{ pagination.page }} / {{ pagination.totalPages || 1 }}</span>
            <Button variant="outline" size="sm" :disabled="pagination.page >= pagination.totalPages" @click="changePage(1)">
              <ChevronRight class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- PDF 업로드 모달 -->
    <Dialog v-model:open="showUploadModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>PDF 업로드로 인재상/평가요소 추출</DialogTitle>
          <DialogDescription>
            대학 입학처 자료(모집요강, 입학안내 등)를 업로드하면 AI가 인재상과 평가요소를 자동 추출합니다.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <!-- 대학명 입력 -->
          <div class="space-y-2">
            <Label>대학명 <span class="text-red-500">*</span></Label>
            <Input v-model="universityName" placeholder="예: 홍익대학교" />
          </div>

          <!-- 파일 선택 -->
          <div class="space-y-2">
            <Label>파일 선택</Label>
            <div class="border-2 border-dashed rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".pdf,image/*"
                class="hidden"
                id="profile-file-upload"
                @change="handleFileSelect"
              />
              <label for="profile-file-upload" class="cursor-pointer">
                <FileText class="w-10 h-10 mx-auto text-gray-400 mb-2" />
                <p class="text-sm text-gray-600">
                  {{ uploadFile ? uploadFile.name : 'PDF 또는 이미지 파일을 선택하세요' }}
                </p>
                <p class="text-xs text-gray-400 mt-1">PDF, JPG, PNG (최대 12MB)</p>
              </label>
            </div>
          </div>

          <div v-if="extractError" class="flex items-center gap-2 text-red-600 text-sm">
            <XCircle class="w-4 h-4" />
            {{ extractError }}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showUploadModal = false; resetUpload()">취소</Button>
          <Button :disabled="!canUpload || uploading" @click="extractFromFile">
            <Loader2 v-if="uploading" class="w-4 h-4 mr-2 animate-spin" />
            {{ uploading ? '추출 중...' : 'AI 추출' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 추출 결과 모달 -->
    <Dialog v-model:open="showResultsModal">
      <DialogContent class="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>추출 결과 확인</DialogTitle>
          <DialogDescription>
            {{ extractedResult?.data?.universityName }} - AI가 추출한 내용을 확인하고 저장하세요.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4" v-if="extractedResult?.data">
          <div class="space-y-2">
            <Label class="flex items-center gap-2">
              <GraduationCap class="w-4 h-4 text-green-600" />
              인재상
            </Label>
            <Textarea
              v-model="extractedResult.data.idealCandidate"
              rows="4"
              placeholder="추출된 인재상이 없습니다"
            />
          </div>

          <div class="space-y-2">
            <Label class="flex items-center gap-2">
              <Target class="w-4 h-4 text-blue-600" />
              평가요소
            </Label>
            <Textarea
              v-model="extractedResult.data.evaluationCriteria"
              rows="6"
              placeholder="추출된 평가요소가 없습니다"
            />
          </div>

          <div class="text-xs text-gray-500 text-right">
            토큰 사용: {{ extractedResult?.tokensUsed?.total?.toLocaleString() || '-' }}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showResultsModal = false">취소</Button>
          <Button :disabled="submitting" @click="saveExtractedResult">
            <Loader2 v-if="submitting" class="w-4 h-4 mr-2 animate-spin" />
            <CheckCircle2 v-else class="w-4 h-4 mr-2" />
            {{ submitting ? '저장 중...' : '저장하기' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 직접 추가 모달 -->
    <Dialog v-model:open="showCreateModal">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>대학 프로필 추가</DialogTitle>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>대학명 <span class="text-red-500">*</span></Label>
            <Input v-model="editForm.universityName" placeholder="예: 홍익대학교" />
          </div>

          <div class="space-y-2">
            <Label class="flex items-center gap-2">
              <GraduationCap class="w-4 h-4 text-green-600" />
              인재상
            </Label>
            <Textarea
              v-model="editForm.idealCandidate"
              rows="4"
              placeholder="대학 인재상을 입력하세요"
            />
          </div>

          <div class="space-y-2">
            <Label class="flex items-center gap-2">
              <Target class="w-4 h-4 text-blue-600" />
              평가요소
            </Label>
            <Textarea
              v-model="editForm.evaluationCriteria"
              rows="6"
              placeholder="학생부종합전형 평가요소를 입력하세요"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showCreateModal = false">취소</Button>
          <Button :disabled="!editForm.universityName || submitting" @click="createProfile">
            <Loader2 v-if="submitting" class="w-4 h-4 mr-2 animate-spin" />
            추가
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 수정 모달 -->
    <Dialog v-model:open="showEditModal">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>대학 프로필 수정</DialogTitle>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>대학명</Label>
            <Input v-model="editForm.universityName" />
          </div>

          <div class="space-y-2">
            <Label class="flex items-center gap-2">
              <GraduationCap class="w-4 h-4 text-green-600" />
              인재상
            </Label>
            <Textarea
              v-model="editForm.idealCandidate"
              rows="4"
              placeholder="대학 인재상을 입력하세요"
            />
          </div>

          <div class="space-y-2">
            <Label class="flex items-center gap-2">
              <Target class="w-4 h-4 text-blue-600" />
              평가요소
            </Label>
            <Textarea
              v-model="editForm.evaluationCriteria"
              rows="6"
              placeholder="학생부종합전형 평가요소를 입력하세요"
            />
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
            {{ deleteTarget?.universityName }}의 프로필을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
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
