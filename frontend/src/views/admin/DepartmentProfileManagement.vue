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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
  Search,
  Pencil,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Loader2,
  GraduationCap,
  BookOpen,
  Target,
  Briefcase
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

// 상태
const profiles = ref<any[]>([])
const universities = ref<any[]>([])
const stats = ref<any>(null)
const loading = ref(false)
const submitting = ref(false)
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const showCreateModal = ref(false)
const editingItem = ref<any>(null)
const deleteTarget = ref<any>(null)

// 필터
const filters = reactive({
  search: '',
  universityId: ''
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
  universityId: '',
  departmentName: '',
  collegeName: '',
  departmentIntro: '',
  idealCandidates: [] as any[],
  curriculum: {
    basic: '',
    advanced: '',
    relatedModules: ''
  },
  studyConnectionTips: {
    setak: '',
    clubActivity: '',
    autonomous: '',
    projectCollaboration: '',
    selfStudy: ''
  },
  careerPaths: [] as any[],
  evaluationPoints: {
    mainFocus: '',
    admittedPattern: '',
    professorView: '',
    growthPotential: ''
  },
  recommendedKeywords: '',
  bonusFactors: '',
  source: ''
})

// 통계 조회
const fetchStats = async () => {
  try {
    const response = await adminApi.get('/admin/department-profiles/stats')
    stats.value = response.data.data
  } catch (error) {
    console.error('통계 조회 실패:', error)
  }
}

// 대학 목록 조회
const fetchUniversities = async () => {
  try {
    const response = await adminApi.get('/admin/department-profiles/universities')
    universities.value = response.data.data
  } catch (error) {
    console.error('대학 목록 조회 실패:', error)
  }
}

// 목록 조회
const fetchProfiles = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      limit: pagination.limit
    }
    if (filters.search) params.search = filters.search
    if (filters.universityId) params.universityId = filters.universityId

    const response = await adminApi.get('/admin/department-profiles', { params })
    profiles.value = response.data.data.profiles
    Object.assign(pagination, response.data.data.pagination)
  } catch (error) {
    console.error('목록 조회 실패:', error)
  } finally {
    loading.value = false
  }
}

// 검색
const handleSearch = () => {
  pagination.page = 1
  fetchProfiles()
}

// 필터 초기화
const resetFilters = () => {
  filters.search = ''
  filters.universityId = ''
  pagination.page = 1
  fetchProfiles()
}

// 페이지 변경
const goToPage = (page: number) => {
  pagination.page = page
  fetchProfiles()
}

// 생성 모달 열기
const openCreateModal = () => {
  resetForm()
  showCreateModal.value = true
}

// 수정 모달 열기
const openEditModal = async (item: any) => {
  editingItem.value = item

  // 폼에 데이터 채우기
  editForm.universityId = String(item.universityId)
  editForm.departmentName = item.departmentName || ''
  editForm.collegeName = item.collegeName || ''
  editForm.departmentIntro = item.departmentIntro || ''
  editForm.idealCandidates = item.idealCandidates || []
  editForm.curriculum = item.curriculum || { basic: '', advanced: '', relatedModules: '' }
  editForm.studyConnectionTips = item.studyConnectionTips || {
    setak: '', clubActivity: '', autonomous: '', projectCollaboration: '', selfStudy: ''
  }
  editForm.careerPaths = item.careerPaths || []
  editForm.evaluationPoints = item.evaluationPoints || {
    mainFocus: '', admittedPattern: '', professorView: '', growthPotential: ''
  }
  editForm.recommendedKeywords = (item.recommendedKeywords || []).join(', ')
  editForm.bonusFactors = (item.bonusFactors || []).join(', ')
  editForm.source = item.source || ''

  showEditModal.value = true
}

// 삭제 확인 모달 열기
const openDeleteModal = (item: any) => {
  deleteTarget.value = item
  showDeleteModal.value = true
}

// 폼 초기화
const resetForm = () => {
  editForm.universityId = ''
  editForm.departmentName = ''
  editForm.collegeName = ''
  editForm.departmentIntro = ''
  editForm.idealCandidates = []
  editForm.curriculum = { basic: '', advanced: '', relatedModules: '' }
  editForm.studyConnectionTips = {
    setak: '', clubActivity: '', autonomous: '', projectCollaboration: '', selfStudy: ''
  }
  editForm.careerPaths = []
  editForm.evaluationPoints = {
    mainFocus: '', admittedPattern: '', professorView: '', growthPotential: ''
  }
  editForm.recommendedKeywords = ''
  editForm.bonusFactors = ''
  editForm.source = ''
}

// 저장 (생성/수정)
const handleSave = async (isCreate: boolean) => {
  submitting.value = true
  try {
    const data = {
      ...editForm,
      universityId: parseInt(editForm.universityId),
      recommendedKeywords: editForm.recommendedKeywords
        .split(',')
        .map(s => s.trim())
        .filter(s => s),
      bonusFactors: editForm.bonusFactors
        .split(',')
        .map(s => s.trim())
        .filter(s => s)
    }

    if (isCreate) {
      await adminApi.post('/admin/department-profiles', data)
    } else {
      await adminApi.put(`/admin/department-profiles/${editingItem.value.id}`, data)
    }

    showCreateModal.value = false
    showEditModal.value = false
    fetchProfiles()
    fetchStats()
  } catch (error: any) {
    console.error('저장 실패:', error)
    alert(error.response?.data?.message || '저장 실패')
  } finally {
    submitting.value = false
  }
}

// 삭제
const handleDelete = async () => {
  if (!deleteTarget.value) return

  submitting.value = true
  try {
    await adminApi.delete(`/admin/department-profiles/${deleteTarget.value.id}`)
    showDeleteModal.value = false
    deleteTarget.value = null
    fetchProfiles()
    fetchStats()
  } catch (error) {
    console.error('삭제 실패:', error)
    alert('삭제 실패')
  } finally {
    submitting.value = false
  }
}

// 인재상 추가
const addIdealCandidate = () => {
  editForm.idealCandidates.push({ title: '', description: '' })
}

// 인재상 삭제
const removeIdealCandidate = (index: number) => {
  editForm.idealCandidates.splice(index, 1)
}

// 진로 추가
const addCareerPath = () => {
  editForm.careerPaths.push({ title: '', setakTip: '', activityTip: '' })
}

// 진로 삭제
const removeCareerPath = (index: number) => {
  editForm.careerPaths.splice(index, 1)
}

onMounted(() => {
  fetchStats()
  fetchUniversities()
  fetchProfiles()
})
</script>

<template>
  <div class="space-y-6">
    <!-- 헤더 -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold">학과 프로필 관리</h1>
        <p class="text-sm text-muted-foreground">전공가이드북에서 추출한 학과별 상세 정보 관리</p>
      </div>
      <Button @click="openCreateModal">
        <Plus class="w-4 h-4 mr-2" />
        학과 추가
      </Button>
    </div>

    <!-- 통계 카드 -->
    <div class="grid grid-cols-3 gap-4" v-if="stats">
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">전체 학과</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats.totalProfiles }}개</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">등록 대학</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats.totalUniversities }}개</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-2">
          <CardTitle class="text-sm font-medium text-muted-foreground">대학당 평균 학과</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ stats.avgDepartmentsPerUniversity }}개</div>
        </CardContent>
      </Card>
    </div>

    <!-- 검색/필터 -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex gap-4">
          <div class="flex-1">
            <Input
              v-model="filters.search"
              placeholder="학과명 검색..."
              @keyup.enter="handleSearch"
            />
          </div>
          <Select v-model="filters.universityId" @update:model-value="handleSearch">
            <SelectTrigger class="w-[200px]">
              <SelectValue placeholder="대학 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">전체</SelectItem>
              <SelectItem v-for="univ in universities" :key="univ.id" :value="String(univ.id)">
                {{ univ.name }}
              </SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" @click="handleSearch">
            <Search class="w-4 h-4" />
          </Button>
          <Button variant="ghost" @click="resetFilters">초기화</Button>
        </div>
      </CardContent>
    </Card>

    <!-- 테이블 -->
    <Card>
      <CardContent class="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>대학</TableHead>
              <TableHead>학과</TableHead>
              <TableHead>단과대</TableHead>
              <TableHead>인재상</TableHead>
              <TableHead>진로</TableHead>
              <TableHead>출처</TableHead>
              <TableHead class="w-[100px]">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <template v-if="loading">
              <TableRow v-for="i in 5" :key="i">
                <TableCell v-for="j in 7" :key="j">
                  <Skeleton class="h-4 w-full" />
                </TableCell>
              </TableRow>
            </template>
            <template v-else-if="profiles.length === 0">
              <TableRow>
                <TableCell colspan="7" class="text-center py-8 text-muted-foreground">
                  등록된 학과 프로필이 없습니다
                </TableCell>
              </TableRow>
            </template>
            <template v-else>
              <TableRow v-for="item in profiles" :key="item.id">
                <TableCell>{{ item.university?.name || '-' }}</TableCell>
                <TableCell class="font-medium">{{ item.departmentName }}</TableCell>
                <TableCell>{{ item.collegeName || '-' }}</TableCell>
                <TableCell>
                  <Badge v-if="item.idealCandidates?.length" variant="secondary">
                    {{ item.idealCandidates.length }}개
                  </Badge>
                  <span v-else class="text-muted-foreground">-</span>
                </TableCell>
                <TableCell>
                  <Badge v-if="item.careerPaths?.length" variant="outline">
                    {{ item.careerPaths.length }}개
                  </Badge>
                  <span v-else class="text-muted-foreground">-</span>
                </TableCell>
                <TableCell>{{ item.source || '-' }}</TableCell>
                <TableCell>
                  <div class="flex gap-1">
                    <Button variant="ghost" size="icon" @click="openEditModal(item)">
                      <Pencil class="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" @click="openDeleteModal(item)">
                      <Trash2 class="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </template>
          </TableBody>
        </Table>

        <!-- 페이지네이션 -->
        <div class="flex justify-between items-center mt-4" v-if="pagination.totalPages > 1">
          <span class="text-sm text-muted-foreground">
            총 {{ pagination.total }}개 중 {{ (pagination.page - 1) * pagination.limit + 1 }}-{{ Math.min(pagination.page * pagination.limit, pagination.total) }}
          </span>
          <div class="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="goToPage(pagination.page - 1)"
            >
              <ChevronLeft class="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === pagination.totalPages"
              @click="goToPage(pagination.page + 1)"
            >
              <ChevronRight class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 생성/수정 모달 -->
    <Dialog :open="showCreateModal || showEditModal" @update:open="(v) => { showCreateModal = v; showEditModal = v; }">
      <DialogContent class="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ showCreateModal ? '학과 프로필 추가' : '학과 프로필 수정' }}</DialogTitle>
          <DialogDescription>전공가이드북 기반 학과 상세 정보를 입력합니다.</DialogDescription>
        </DialogHeader>

        <div class="space-y-6 py-4">
          <!-- 기본 정보 -->
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>대학 *</Label>
              <Select v-model="editForm.universityId">
                <SelectTrigger>
                  <SelectValue placeholder="대학 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="univ in universities" :key="univ.id" :value="String(univ.id)">
                    {{ univ.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>학과명 *</Label>
              <Input v-model="editForm.departmentName" placeholder="예: 시각디자인학과" />
            </div>
            <div class="space-y-2">
              <Label>단과대</Label>
              <Input v-model="editForm.collegeName" placeholder="예: 미술대학" />
            </div>
            <div class="space-y-2">
              <Label>출처</Label>
              <Input v-model="editForm.source" placeholder="예: 전공가이드북" />
            </div>
          </div>

          <!-- 학과 소개 -->
          <div class="space-y-2">
            <Label>학과 소개</Label>
            <Textarea v-model="editForm.departmentIntro" placeholder="학과 개요 1-2문장" rows="2" />
          </div>

          <!-- 인재상 -->
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <Label class="flex items-center gap-2">
                <Target class="w-4 h-4" />
                인재상
              </Label>
              <Button variant="outline" size="sm" @click="addIdealCandidate">
                <Plus class="w-4 h-4 mr-1" /> 추가
              </Button>
            </div>
            <div v-for="(item, idx) in editForm.idealCandidates" :key="idx" class="flex gap-2 items-start">
              <Input v-model="item.title" placeholder="제목" class="w-40" />
              <Textarea v-model="item.description" placeholder="설명" rows="1" class="flex-1" />
              <Button variant="ghost" size="icon" @click="removeIdealCandidate(idx)">
                <Trash2 class="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </div>

          <!-- 교육과정 -->
          <div class="space-y-3">
            <Label class="flex items-center gap-2">
              <BookOpen class="w-4 h-4" />
              교육과정
            </Label>
            <div class="grid grid-cols-3 gap-4">
              <div class="space-y-2">
                <Label class="text-xs">기초 교과</Label>
                <Textarea v-model="editForm.curriculum.basic" placeholder="드로잉, 색채학..." rows="2" />
              </div>
              <div class="space-y-2">
                <Label class="text-xs">심화 교과</Label>
                <Textarea v-model="editForm.curriculum.advanced" placeholder="UX/UI, 브랜딩..." rows="2" />
              </div>
              <div class="space-y-2">
                <Label class="text-xs">연계 모듈</Label>
                <Textarea v-model="editForm.curriculum.relatedModules" placeholder="디지털 미디어..." rows="2" />
              </div>
            </div>
          </div>

          <!-- 학생부 연결 팁 -->
          <div class="space-y-3">
            <Label class="flex items-center gap-2">
              <GraduationCap class="w-4 h-4" />
              학생부 연결 팁
            </Label>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label class="text-xs">세특</Label>
                <Textarea v-model="editForm.studyConnectionTips.setak" rows="2" />
              </div>
              <div class="space-y-2">
                <Label class="text-xs">동아리</Label>
                <Textarea v-model="editForm.studyConnectionTips.clubActivity" rows="2" />
              </div>
              <div class="space-y-2">
                <Label class="text-xs">자율활동</Label>
                <Textarea v-model="editForm.studyConnectionTips.autonomous" rows="2" />
              </div>
              <div class="space-y-2">
                <Label class="text-xs">자율탐구</Label>
                <Textarea v-model="editForm.studyConnectionTips.selfStudy" rows="2" />
              </div>
            </div>
          </div>

          <!-- 진로 방향 -->
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <Label class="flex items-center gap-2">
                <Briefcase class="w-4 h-4" />
                진로 방향
              </Label>
              <Button variant="outline" size="sm" @click="addCareerPath">
                <Plus class="w-4 h-4 mr-1" /> 추가
              </Button>
            </div>
            <div v-for="(item, idx) in editForm.careerPaths" :key="idx" class="flex gap-2 items-start border p-3 rounded">
              <div class="flex-1 space-y-2">
                <Input v-model="item.title" placeholder="진로명 (예: 브랜드 디자이너)" />
                <Input v-model="item.setakTip" placeholder="세특 팁" />
                <Input v-model="item.activityTip" placeholder="활동 팁" />
              </div>
              <Button variant="ghost" size="icon" @click="removeCareerPath(idx)">
                <Trash2 class="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </div>

          <!-- 평가 포인트 -->
          <div class="space-y-3">
            <Label>평가 포인트</Label>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label class="text-xs">핵심 평가 요소</Label>
                <Input v-model="editForm.evaluationPoints.mainFocus" placeholder="예: 전공역량 40%" />
              </div>
              <div class="space-y-2">
                <Label class="text-xs">합격생 공통 패턴</Label>
                <Input v-model="editForm.evaluationPoints.admittedPattern" />
              </div>
              <div class="space-y-2">
                <Label class="text-xs">교수진 관점</Label>
                <Input v-model="editForm.evaluationPoints.professorView" />
              </div>
              <div class="space-y-2">
                <Label class="text-xs">발전가능성</Label>
                <Input v-model="editForm.evaluationPoints.growthPotential" />
              </div>
            </div>
          </div>

          <!-- 추천 키워드 & 가점 요소 -->
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>추천 탐구 키워드 (쉼표로 구분)</Label>
              <Textarea v-model="editForm.recommendedKeywords" placeholder="브랜딩, UX/UI, 색채 심리" rows="2" />
            </div>
            <div class="space-y-2">
              <Label>가점 요소 (쉼표로 구분)</Label>
              <Textarea v-model="editForm.bonusFactors" placeholder="디자인 교과 이수, 탐구 산출물" rows="2" />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="showCreateModal = false; showEditModal = false;">취소</Button>
          <Button @click="handleSave(showCreateModal)" :disabled="submitting">
            <Loader2 v-if="submitting" class="w-4 h-4 mr-2 animate-spin" />
            {{ showCreateModal ? '생성' : '저장' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 삭제 확인 모달 -->
    <AlertDialog :open="showDeleteModal" @update:open="showDeleteModal = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>학과 프로필 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            "{{ deleteTarget?.departmentName }}" 학과 프로필을 삭제하시겠습니까?
            이 작업은 되돌릴 수 없습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction @click="handleDelete" :disabled="submitting">
            <Loader2 v-if="submitting" class="w-4 h-4 mr-2 animate-spin" />
            삭제
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
