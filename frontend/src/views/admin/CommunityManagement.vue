<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
  MessageSquare,
  Search,
  Pin,
  Eye,
  EyeOff,
  Heart,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  FileText,
  AlertCircle,
  CheckCircle,
  MessageCircle,
  Tag,
  Plus,
  X,
  Save
} from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

// 탭 관리
const activeTab = ref('posts')
const tabs = [
  { key: 'posts', label: '게시글' },
  { key: 'comments', label: '댓글' },
  { key: 'reports', label: '신고' },
  { key: 'popularTags', label: '인기태그' }
]

// 데이터
const posts = ref<any[]>([])
const comments = ref<any[]>([])
const reports = ref<any[]>([])
const loading = ref(false)
const submitting = ref(false)

// 통계
const stats = ref({
  totalPosts: 0,
  hiddenPosts: 0,
  totalComments: 0,
  pendingReports: 0
})

// 모달
const showDeleteModal = ref(false)
const showDetailModal = ref(false)
const deleteTarget = ref<any>(null)
const selectedItem = ref<any>(null)

// 검색 및 필터
const searchQuery = ref('')
const filters = reactive({
  boardSlug: 'all',
  isHidden: 'all',
  reportStatus: 'all'
})
let searchTimeout: ReturnType<typeof setTimeout> | null = null

// 페이지네이션
const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

// 게시판 목록
const boards = ref<any[]>([])

// 인기태그 관리
const popularTagsData = ref<Record<string, string[]>>({})
const newTagInput = ref<Record<string, string>>({})
const savingTags = ref<Record<string, boolean>>({})

// 게시판 목록 조회
const fetchBoards = async () => {
  try {
    const response = await adminApi.get('/admin/community/boards')
    if (response.data.success) {
      boards.value = response.data.data
    }
  } catch (error) {
    console.error('Fetch boards error:', error)
  }
}

// 인기태그 데이터 조회
const fetchPopularTags = async () => {
  loading.value = true
  try {
    const response = await adminApi.get('/admin/community/popular-tags')
    if (response.data.success) {
      // API에서 반환된 배열을 slug 기반 객체로 변환 (공지사항, 합격후기 제외)
      const tagsObj: Record<string, string[]> = {}
      response.data.data
        .filter((board: any) => !['notice', 'success-stories'].includes(board.slug))
        .forEach((board: any) => {
          tagsObj[board.slug] = board.popularTags || []
          newTagInput.value[board.slug] = ''
          savingTags.value[board.slug] = false
        })
      popularTagsData.value = tagsObj
    }
  } catch (error) {
    console.error('Fetch popular tags error:', error)
  } finally {
    loading.value = false
  }
}

// 인기태그 추가
const addPopularTag = (boardSlug: string) => {
  const tag = newTagInput.value[boardSlug]?.trim()
  if (!tag) return

  if (!popularTagsData.value[boardSlug]) {
    popularTagsData.value[boardSlug] = []
  }

  // 중복 체크
  if (popularTagsData.value[boardSlug].includes(tag)) {
    alert('이미 존재하는 태그입니다.')
    return
  }

  popularTagsData.value[boardSlug].push(tag)
  newTagInput.value[boardSlug] = ''
}

// 인기태그 삭제
const removePopularTag = (boardSlug: string, index: number) => {
  popularTagsData.value[boardSlug].splice(index, 1)
}

// 인기태그 저장
const savePopularTags = async (boardSlug: string) => {
  savingTags.value[boardSlug] = true
  try {
    const tags = popularTagsData.value[boardSlug] || []
    await adminApi.put(`/admin/community/boards/${boardSlug}/popular-tags`, { tags })
    alert('인기태그가 저장되었습니다.')
  } catch (error: any) {
    alert(error.response?.data?.message || '저장 중 오류가 발생했습니다.')
  } finally {
    savingTags.value[boardSlug] = false
  }
}

// 게시판 이름 가져오기
const getBoardName = (slug: string) => {
  const board = boards.value.find(b => b.slug === slug)
  return board?.name || slug
}

// 날짜 포맷
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 통계 로드
const fetchStats = async () => {
  try {
    const [allRes, hiddenRes, reportsRes] = await Promise.all([
      adminApi.get('/admin/community/posts', { params: { limit: 1 } }),
      adminApi.get('/admin/community/posts', { params: { limit: 1, isHidden: 'true' } }),
      adminApi.get('/admin/reports', { params: { limit: 1, status: 'pending' } })
    ])
    stats.value.totalPosts = allRes.data.pagination?.total || 0
    stats.value.hiddenPosts = hiddenRes.data.pagination?.total || 0
    stats.value.pendingReports = reportsRes.data.data?.stats?.pendingCount || 0
  } catch (error) {
    console.error('Stats fetch error:', error)
  }
}

// 게시글 목록
const fetchPosts = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (searchQuery.value) params.append('search', searchQuery.value)
    if (filters.boardSlug && filters.boardSlug !== 'all') params.append('boardSlug', filters.boardSlug)
    if (filters.isHidden && filters.isHidden !== 'all') params.append('isHidden', filters.isHidden)

    const response = await adminApi.get(`/admin/community/posts?${params}`)

    if (response.data.success) {
      posts.value = response.data.data
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
    await fetchStats()
  } catch (error) {
    console.error('Fetch posts error:', error)
  } finally {
    loading.value = false
  }
}

// 댓글 목록
const fetchComments = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (searchQuery.value) params.append('search', searchQuery.value)
    if (filters.boardSlug && filters.boardSlug !== 'all') params.append('boardSlug', filters.boardSlug)
    if (filters.isHidden && filters.isHidden !== 'all') params.append('isHidden', filters.isHidden)

    const response = await adminApi.get(`/admin/community/comments?${params}`)

    if (response.data.success) {
      comments.value = response.data.data
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch comments error:', error)
    comments.value = []
  } finally {
    loading.value = false
  }
}

// 신고 목록
const fetchReports = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: String(pagination.page),
      limit: String(pagination.limit)
    })
    if (filters.boardSlug && filters.boardSlug !== 'all') params.append('boardSlug', filters.boardSlug)
    if (filters.reportStatus && filters.reportStatus !== 'all') params.append('status', filters.reportStatus)

    const response = await adminApi.get(`/admin/reports?${params}`)

    if (response.data.success) {
      reports.value = response.data.data.reports || []
      pagination.total = response.data.data.pagination?.total || 0
      pagination.totalPages = response.data.data.pagination?.totalPages || 0
      stats.value.pendingReports = response.data.data.stats?.pendingCount || 0
    }
  } catch (error) {
    console.error('Fetch reports error:', error)
    reports.value = []
  } finally {
    loading.value = false
  }
}

// 데이터 로드
const loadData = () => {
  pagination.page = 1
  if (activeTab.value === 'posts') fetchPosts()
  else if (activeTab.value === 'comments') fetchComments()
  else if (activeTab.value === 'reports') fetchReports()
  else if (activeTab.value === 'popularTags') fetchPopularTags()
}

const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(loadData, 300)
}

const changePage = (page: number) => {
  pagination.page = page
  if (activeTab.value === 'posts') fetchPosts()
  else if (activeTab.value === 'comments') fetchComments()
  else fetchReports()
}

// 게시글 액션
const togglePin = async (post: any) => {
  try {
    await adminApi.put(`/admin/community/posts/${post.id}/toggle-pin`)
    post.isPinned = !post.isPinned
  } catch (error: any) {
    alert(error.response?.data?.message || '고정 상태 변경 중 오류가 발생했습니다.')
  }
}

const toggleHide = async (item: any, type: 'post' | 'comment' = 'post') => {
  try {
    const endpoint = type === 'post'
      ? `/admin/community/posts/${item.id}/toggle-hide`
      : `/admin/community/comments/${item.id}/toggle-hide`
    await adminApi.put(endpoint)
    item.isHidden = !item.isHidden
  } catch (error: any) {
    alert(error.response?.data?.message || '숨김 상태 변경 중 오류가 발생했습니다.')
  }
}

const confirmDelete = (item: any) => {
  deleteTarget.value = item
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
    const endpoint = activeTab.value === 'posts'
      ? `/admin/community/posts/${deleteTarget.value.id}`
      : `/admin/community/comments/${deleteTarget.value.id}`
    await adminApi.delete(endpoint)
    closeDeleteModal()
    loadData()
  } catch (error: any) {
    alert(error.response?.data?.message || '삭제 중 오류가 발생했습니다.')
  } finally {
    submitting.value = false
  }
}

// 상세 보기
const viewDetail = (item: any) => {
  selectedItem.value = item
  showDetailModal.value = true
}

// 신고 처리
const getReasonLabel = (reason: string) => {
  const labels: Record<string, string> = {
    spam: '스팸/광고',
    abuse: '욕설/비방',
    inappropriate: '부적절한 내용',
    copyright: '저작권 침해',
    other: '기타'
  }
  return labels[reason] || reason
}

const getReportStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '대기중',
    reviewed: '검토완료',
    dismissed: '기각',
    actioned: '조치완료'
  }
  return labels[status] || status
}

const getReportStatusVariant = (status: string) => {
  const variants: Record<string, string> = {
    pending: 'warning',
    reviewed: 'neutral',
    dismissed: 'neutral',
    actioned: 'success'
  }
  return variants[status] || 'neutral'
}

const reviewReport = async (report: any, status: string, hideContent = false) => {
  try {
    await adminApi.put(`/admin/reports/${report.id}/review`, { status, hideContent })
    loadData()
    showDetailModal.value = false
  } catch (error: any) {
    alert(error.response?.data?.message || '신고 처리 중 오류가 발생했습니다.')
  }
}

// 탭 변경시 데이터 로드
watch(activeTab, () => {
  searchQuery.value = ''
  filters.boardSlug = 'all'
  filters.isHidden = 'all'
  filters.reportStatus = 'all'
  loadData()
})

onMounted(() => {
  fetchBoards()
  fetchPosts()
  fetchStats()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center gap-3">
      <MessageSquare class="h-6 w-6 text-primary" />
      <h1 class="text-3xl font-bold text-foreground">커뮤니티 관리</h1>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4">
      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="p-2 bg-blue-100 rounded-lg">
            <FileText class="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p class="text-2xl font-bold">{{ stats.totalPosts }}</p>
            <p class="text-sm text-muted-foreground">전체 게시글</p>
          </div>
        </div>
      </Card>
      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="p-2 bg-green-100 rounded-lg">
            <CheckCircle class="h-5 w-5 text-green-600" />
          </div>
          <div>
            <p class="text-2xl font-bold">{{ stats.totalPosts - stats.hiddenPosts }}</p>
            <p class="text-sm text-muted-foreground">공개 게시글</p>
          </div>
        </div>
      </Card>
      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="p-2 bg-yellow-100 rounded-lg">
            <EyeOff class="h-5 w-5 text-yellow-600" />
          </div>
          <div>
            <p class="text-2xl font-bold">{{ stats.hiddenPosts }}</p>
            <p class="text-sm text-muted-foreground">숨김 게시글</p>
          </div>
        </div>
      </Card>
      <Card class="p-4">
        <div class="flex items-center gap-3">
          <div class="p-2 bg-red-100 rounded-lg">
            <AlertCircle class="h-5 w-5 text-red-600" />
          </div>
          <div>
            <p class="text-2xl font-bold">{{ stats.pendingReports }}</p>
            <p class="text-sm text-muted-foreground">신고 대기</p>
          </div>
        </div>
      </Card>
    </div>

    <!-- Tabs -->
    <div class="flex gap-2">
      <Button
        v-for="tab in tabs"
        :key="tab.key"
        :variant="activeTab === tab.key ? 'default' : 'outline'"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </Button>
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
              placeholder="검색..."
              class="pl-9"
              @input="handleSearch"
            />
          </div>
          <!-- 게시글 필터 -->
          <template v-if="activeTab === 'posts'">
            <Select v-model="filters.boardSlug" @update:model-value="loadData">
              <SelectTrigger class="w-44">
                <SelectValue placeholder="전체 게시판" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 게시판</SelectItem>
                <SelectItem v-for="board in boards" :key="board.id" :value="board.slug || String(board.id)">
                  {{ board.name }}
                </SelectItem>
              </SelectContent>
            </Select>
            <Select v-model="filters.isHidden" @update:model-value="loadData">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="전체 상태" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 상태</SelectItem>
                <SelectItem value="false">공개</SelectItem>
                <SelectItem value="true">숨김</SelectItem>
              </SelectContent>
            </Select>
          </template>
          <!-- 댓글 필터 -->
          <template v-if="activeTab === 'comments'">
            <Select v-model="filters.boardSlug" @update:model-value="loadData">
              <SelectTrigger class="w-44">
                <SelectValue placeholder="전체 게시판" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 게시판</SelectItem>
                <SelectItem v-for="board in boards" :key="board.id" :value="board.slug || String(board.id)">
                  {{ board.name }}
                </SelectItem>
              </SelectContent>
            </Select>
            <Select v-model="filters.isHidden" @update:model-value="loadData">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="전체 상태" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 상태</SelectItem>
                <SelectItem value="false">공개</SelectItem>
                <SelectItem value="true">숨김</SelectItem>
              </SelectContent>
            </Select>
          </template>
          <!-- 신고 필터 -->
          <template v-if="activeTab === 'reports'">
            <Select v-model="filters.boardSlug" @update:model-value="loadData">
              <SelectTrigger class="w-44">
                <SelectValue placeholder="전체 게시판" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 게시판</SelectItem>
                <SelectItem v-for="board in boards" :key="board.id" :value="board.slug || String(board.id)">
                  {{ board.name }}
                </SelectItem>
              </SelectContent>
            </Select>
            <Select v-model="filters.reportStatus" @update:model-value="loadData">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="전체 상태" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 상태</SelectItem>
                <SelectItem value="pending">대기중</SelectItem>
                <SelectItem value="actioned">조치완료</SelectItem>
                <SelectItem value="dismissed">기각</SelectItem>
              </SelectContent>
            </Select>
          </template>
        </div>
      </CardHeader>

      <CardContent class="p-0">
        <!-- Loading -->
        <div v-if="loading" class="p-6 space-y-4">
          <Skeleton class="h-12 w-full" />
          <Skeleton class="h-12 w-full" />
          <Skeleton class="h-12 w-full" />
        </div>

        <!-- 게시글 테이블 -->
        <Table v-else-if="activeTab === 'posts'">
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">ID</TableHead>
              <TableHead class="w-24">게시판</TableHead>
              <TableHead>제목</TableHead>
              <TableHead class="w-24">작성자</TableHead>
              <TableHead class="w-28">조회/좋아요</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-28">작성일</TableHead>
              <TableHead class="w-28">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="post in posts"
              :key="post.id"
              :class="{ 'opacity-50': post.isHidden }"
            >
              <TableCell>{{ post.id }}</TableCell>
              <TableCell>
                <Badge variant="secondary">{{ post.board?.name || '-' }}</Badge>
              </TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Pin v-if="post.isPinned" class="h-4 w-4 text-primary flex-shrink-0" />
                  <span class="truncate max-w-[300px]">{{ post.title }}</span>
                </div>
              </TableCell>
              <TableCell>{{ post.author?.nickname || post.author?.name || '익명' }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-3 text-sm text-muted-foreground">
                  <span class="flex items-center gap-1">
                    <Eye class="h-3 w-3" /> {{ post.viewCount || 0 }}
                  </span>
                  <span class="flex items-center gap-1">
                    <Heart class="h-3 w-3" /> {{ post.likeCount || 0 }}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <Badge :variant="post.isHidden ? 'destructive' : (post.isPinned ? 'default' : 'neutral')">
                  {{ post.isHidden ? '숨김' : (post.isPinned ? '고정' : '일반') }}
                </Badge>
              </TableCell>
              <TableCell class="text-muted-foreground text-sm">
                {{ formatDate(post.createdAt) }}
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" :title="post.isPinned ? '고정 해제' : '고정'" @click="togglePin(post)">
                    <Pin class="h-4 w-4" :class="{ 'fill-primary text-primary': post.isPinned }" />
                  </Button>
                  <Button variant="ghost" size="icon" :title="post.isHidden ? '숨김 해제' : '숨김'" @click="toggleHide(post, 'post')">
                    <EyeOff v-if="post.isHidden" class="h-4 w-4" />
                    <Eye v-else class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(post)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="posts.length === 0">
              <TableCell colspan="8" class="h-24 text-center text-muted-foreground">
                등록된 게시글이 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <!-- 댓글 테이블 -->
        <Table v-else-if="activeTab === 'comments'">
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">ID</TableHead>
              <TableHead class="w-24">게시판</TableHead>
              <TableHead>댓글 내용</TableHead>
              <TableHead class="w-44">게시글</TableHead>
              <TableHead class="w-24">작성자</TableHead>
              <TableHead class="w-20">상태</TableHead>
              <TableHead class="w-28">작성일</TableHead>
              <TableHead class="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="comment in comments"
              :key="comment.id"
              :class="{ 'opacity-50': comment.isHidden }"
            >
              <TableCell>{{ comment.id }}</TableCell>
              <TableCell>
                <Badge variant="secondary">{{ comment.post?.board?.name || '-' }}</Badge>
              </TableCell>
              <TableCell>
                <span class="truncate max-w-[250px] block">{{ comment.content }}</span>
              </TableCell>
              <TableCell>
                <span class="truncate max-w-[160px] block text-muted-foreground">{{ comment.post?.title || '-' }}</span>
              </TableCell>
              <TableCell>{{ comment.author?.nickname || comment.author?.name || '익명' }}</TableCell>
              <TableCell>
                <Badge :variant="comment.isHidden ? 'destructive' : 'neutral'">
                  {{ comment.isHidden ? '숨김' : '공개' }}
                </Badge>
              </TableCell>
              <TableCell class="text-muted-foreground text-sm">
                {{ formatDate(comment.createdAt) }}
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="ghost" size="icon" :title="comment.isHidden ? '숨김 해제' : '숨김'" @click="toggleHide(comment, 'comment')">
                    <EyeOff v-if="comment.isHidden" class="h-4 w-4" />
                    <Eye v-else class="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" @click="confirmDelete(comment)">
                    <Trash2 class="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="comments.length === 0">
              <TableCell colspan="8" class="h-24 text-center text-muted-foreground">
                등록된 댓글이 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <!-- 신고 테이블 -->
        <Table v-else-if="activeTab === 'reports'">
          <TableHeader>
            <TableRow>
              <TableHead class="w-16">ID</TableHead>
              <TableHead class="w-24">게시판</TableHead>
              <TableHead>신고 대상</TableHead>
              <TableHead class="w-28">신고 사유</TableHead>
              <TableHead class="w-24">신고자</TableHead>
              <TableHead class="w-24">처리 상태</TableHead>
              <TableHead class="w-28">신고일</TableHead>
              <TableHead class="w-32">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="report in reports" :key="report.id">
              <TableCell>{{ report.id }}</TableCell>
              <TableCell>
                <Badge variant="secondary">{{ report.content?.board?.name || '-' }}</Badge>
              </TableCell>
              <TableCell>
                <div class="flex flex-col gap-1">
                  <div class="flex items-center gap-2">
                    <Badge variant="outline" class="text-xs">
                      {{ report.contentType === 'post' ? '게시글' : '댓글' }}
                    </Badge>
                    <span class="truncate max-w-[220px]">{{ report.content?.title || report.content?.preview?.substring(0, 30) || '-' }}</span>
                  </div>
                  <span class="text-xs text-muted-foreground">작성자: {{ report.contentAuthor?.nickname || report.contentAuthor?.name || '-' }}</span>
                </div>
              </TableCell>
              <TableCell>{{ getReasonLabel(report.reason) }}</TableCell>
              <TableCell>{{ report.reporter?.nickname || report.reporter?.name || '익명' }}</TableCell>
              <TableCell>
                <Badge :variant="getReportStatusVariant(report.status)">
                  {{ getReportStatusLabel(report.status) }}
                </Badge>
              </TableCell>
              <TableCell class="text-muted-foreground text-sm">
                {{ formatDate(report.createdAt) }}
              </TableCell>
              <TableCell>
                <div class="flex gap-1">
                  <Button variant="outline" size="sm" @click="viewDetail(report)">상세</Button>
                  <template v-if="report.status === 'pending'">
                    <Button variant="destructive" size="sm" @click="reviewReport(report, 'actioned', true)">
                      숨김
                    </Button>
                  </template>
                </div>
              </TableCell>
            </TableRow>
            <TableRow v-if="reports.length === 0">
              <TableCell colspan="8" class="h-24 text-center text-muted-foreground">
                등록된 신고가 없습니다.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <!-- 인기태그 관리 -->
        <div v-else-if="activeTab === 'popularTags'" class="p-6 space-y-6">
          <div v-if="loading" class="space-y-4">
            <Skeleton class="h-32 w-full" />
            <Skeleton class="h-32 w-full" />
            <Skeleton class="h-32 w-full" />
          </div>
          <div v-else class="space-y-6">
            <div
              v-for="boardSlug in Object.keys(popularTagsData)"
              :key="boardSlug"
              class="border rounded-lg p-4"
            >
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                  <Tag class="h-5 w-5 text-primary" />
                  <h3 class="font-semibold text-lg">{{ getBoardName(boardSlug) }}</h3>
                </div>
                <Button
                  size="sm"
                  :disabled="savingTags[boardSlug]"
                  @click="savePopularTags(boardSlug)"
                >
                  <Loader2 v-if="savingTags[boardSlug]" class="h-4 w-4 mr-2 animate-spin" />
                  <Save v-else class="h-4 w-4 mr-2" />
                  저장
                </Button>
              </div>

              <!-- 태그 목록 -->
              <div class="flex flex-wrap gap-2 mb-4 min-h-[40px]">
                <Badge
                  v-for="(tag, index) in popularTagsData[boardSlug]"
                  :key="index"
                  variant="secondary"
                  class="text-sm py-1 px-3 flex items-center gap-1"
                >
                  {{ tag }}
                  <button
                    class="ml-1 hover:text-destructive"
                    @click="removePopularTag(boardSlug, index)"
                  >
                    <X class="h-3 w-3" />
                  </button>
                </Badge>
                <span
                  v-if="!popularTagsData[boardSlug]?.length"
                  class="text-sm text-muted-foreground"
                >
                  등록된 인기태그가 없습니다.
                </span>
              </div>

              <!-- 태그 추가 -->
              <div class="flex gap-2">
                <Input
                  v-model="newTagInput[boardSlug]"
                  type="text"
                  placeholder="새 태그 입력"
                  class="max-w-xs"
                  @keyup.enter="addPopularTag(boardSlug)"
                />
                <Button
                  variant="outline"
                  size="icon"
                  @click="addPopularTag(boardSlug)"
                >
                  <Plus class="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div v-if="Object.keys(popularTagsData).length === 0" class="text-center py-8 text-muted-foreground">
              게시판 데이터를 불러오는 중...
            </div>
          </div>
        </div>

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

    <!-- Delete Confirmation -->
    <AlertDialog v-model:open="showDeleteModal">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{{ activeTab === 'posts' ? '게시글' : '댓글' }} 삭제</AlertDialogTitle>
          <AlertDialogDescription>
            정말로 삭제하시겠습니까?
            <br />
            <span class="text-destructive font-medium">"{{ deleteTarget?.title || deleteTarget?.content?.substring(0, 50) }}"</span>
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

    <!-- Report Detail Modal -->
    <Dialog v-model:open="showDetailModal">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <DialogTitle>신고 상세</DialogTitle>
          <DialogDescription>
            {{ selectedItem?.contentType === 'post' ? '게시글' : '댓글' }} 신고
          </DialogDescription>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="flex gap-2">
            <Badge :variant="getReportStatusVariant(selectedItem?.status)">
              {{ getReportStatusLabel(selectedItem?.status) }}
            </Badge>
            <Badge v-if="selectedItem?.content?.isHidden" variant="destructive">콘텐츠 숨김</Badge>
          </div>

          <div class="border rounded-lg p-4 bg-muted/30 space-y-2">
            <div class="flex justify-between">
              <span class="text-sm text-muted-foreground">신고 사유</span>
              <span class="text-sm font-medium">{{ getReasonLabel(selectedItem?.reason) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-muted-foreground">신고자</span>
              <span class="text-sm">{{ selectedItem?.reporter?.nickname || selectedItem?.reporter?.name }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-muted-foreground">신고일</span>
              <span class="text-sm">{{ formatDate(selectedItem?.createdAt) }}</span>
            </div>
            <div v-if="selectedItem?.description" class="pt-2 border-t">
              <span class="text-sm text-muted-foreground">상세 설명</span>
              <p class="text-sm mt-1">{{ selectedItem?.description }}</p>
            </div>
          </div>

          <div>
            <h4 class="text-sm font-medium mb-2">신고 대상 콘텐츠</h4>
            <div class="border rounded-lg p-4 bg-muted/30">
              <p class="text-sm font-medium">{{ selectedItem?.content?.title || '(제목 없음)' }}</p>
              <p class="text-sm text-muted-foreground mt-1">{{ selectedItem?.content?.preview || selectedItem?.content?.content }}</p>
              <p class="text-xs text-muted-foreground mt-2">작성자: {{ selectedItem?.contentAuthor?.nickname || selectedItem?.contentAuthor?.name }}</p>
            </div>
          </div>
        </div>
        <DialogFooter v-if="selectedItem?.status === 'pending'" class="gap-2">
          <Button variant="outline" @click="reviewReport(selectedItem, 'dismissed')">
            기각
          </Button>
          <Button variant="secondary" @click="reviewReport(selectedItem, 'reviewed')">
            검토완료
          </Button>
          <Button variant="destructive" @click="reviewReport(selectedItem, 'actioned', true)">
            콘텐츠 숨김
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
