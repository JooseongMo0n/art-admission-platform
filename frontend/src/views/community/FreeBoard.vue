<template>
  <PageTitle
    title="자유게시판"
    subtitle="설명을 입력해 주세요."
  />

  <div class="free-board-content">
    <div class="content-section">
        <!-- Filter and Search Section -->
        <FilterSection
          v-model:sortValue="sortBy"
          v-model:dateValue="dateFilter"
          v-model:searchValue="searchQuery"
          @update:sortValue="handleFilterChange"
          @update:dateValue="handleFilterChange"
          @search="handleSearch"
        />

        <!-- Popular Tags Section -->
        <div class="tags-section">
          <p class="tags-title">인기태그</p>
        </div>

        <!-- Tag Buttons -->
        <div class="tag-buttons">
          <Button
            v-for="(tag, index) in popularTags"
            :key="index"
            :padding="'7px 18px'"
            :fontSize="16"
            :backgroundColor="selectedTag === tag ? '#1144FF' : '#FFFFFF'"
            :textColor="selectedTag === tag ? '#FFFFFF' : '#1144FF'"
            borderStyle="solid"
            borderWidth="1px"
            borderColor="#1144FF"
            borderRadius="6px"
            @click="handleTagClick(tag)"
          >
            {{ tag }}
          </Button>
        </div>

        <!-- Action Buttons -->
        <div class="action-buttons">
          <Button
            :padding="'10px 22px'"
            :fontSize="18"
            backgroundColor="#FFFFFF"
            :textColor="'#3A3A3A'"
            borderStyle="solid"
            borderWidth="1px"
            borderColor="#C2C2C2"
            borderRadius="6px"
            @click="router.push('/community/my-posts')"
          >
            내가 작성한 글 보기
          </Button>
          <Button
            :padding="'10px 22px'"
            :fontSize="18"
            backgroundColor="#1144FF"
            :textColor="'#FFFFFF'"
            borderRadius="6px"
            @click="handleWrite"
          >
            글쓰기
          </Button>
        </div>

        <!-- Post List -->
        <div class="post-list">
        <!-- Loading State -->
        <div v-if="loading" class="post-loading">
          <p>로딩 중...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="posts.length === 0" class="post-empty">
          <p>등록된 게시글이 없습니다.</p>
        </div>

        <PostItem
          v-else
          v-for="post in posts"
          :key="post.id"
          :post="post"
          :showThumbnail="true"
          @click="goToPost(post.id)"
          @toggle-like="toggleLike(post.id)"
        />
      </div>
      </div>

      <!-- Pagination -->
      <Pagination
        v-model:currentPage="pagination.page"
        :totalPages="pagination.totalPages"
        @update:currentPage="handlePageChange"
      />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '@/utils/api'
import Button from '@/components/common/Button.vue'
import Pagination from '@/components/common/Pagination.vue'
import PostItem from '@/components/community/PostItem.vue'
import FilterSection from '@/components/community/FilterSection.vue'
import { useRouter } from 'vue-router'
import PageTitle from '@/components/common/PageTitle.vue'

const BOARD_SLUG = 'free-board'

const router = useRouter()

// State
const posts = ref([])
const loading = ref(false)
const searchQuery = ref('')
const sortBy = ref('latest')
const dateFilter = ref('all')
const selectedTag = ref(null)

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

const popularTags = ref([])

// 인기 태그 조회 (게시글 태그 기반 자동 집계)
const fetchPopularTags = async () => {
  try {
    const response = await api.get(`/community/${BOARD_SLUG}/popular-tags?limit=10`)
    if (response.data.success) {
      popularTags.value = response.data.data || []
    }
  } catch (error) {
    console.error('Fetch popular tags error:', error)
    popularTags.value = []
  }
}

// Fetch posts from API
const fetchPosts = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page,
      limit: pagination.limit,
      sort: sortBy.value
    })

    if (dateFilter.value && dateFilter.value !== 'all') {
      params.append('dateFilter', dateFilter.value)
    }

    if (searchQuery.value.trim()) {
      params.append('search', searchQuery.value.trim())
    }

    if (selectedTag.value) {
      params.append('tag', selectedTag.value)
    }

    const response = await api.get(`/community/${BOARD_SLUG}?${params}`)

    if (response.data.success) {
      posts.value = response.data.data
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch posts error:', error)
    posts.value = []
  } finally {
    loading.value = false
  }
}

// Event handlers
const handleSearch = () => {
  pagination.page = 1
  fetchPosts()
}

const handleFilterChange = () => {
  pagination.page = 1
  fetchPosts()
}

const handleTagClick = (tag) => {
  // 같은 태그 클릭 시 선택 해제
  if (selectedTag.value === tag) {
    selectedTag.value = null
  } else {
    selectedTag.value = tag
  }
  pagination.page = 1
  fetchPosts()
}

const handlePageChange = (newPage) => {
  pagination.page = newPage
  fetchPosts()
}

const goToPost = (id) => {
  router.push(`/community/free-board/${id}`)
}

const handleWrite = () => {
  router.push('/community/free-board/write')
}

const likingPostIds = ref(new Set())

const toggleLike = async (id) => {
  // 이미 처리 중이면 무시
  if (likingPostIds.value.has(id)) return

  const post = posts.value.find(p => p.id === id)
  if (!post) return

  // 처리 중 표시
  likingPostIds.value.add(id)

  // 낙관적 업데이트
  const prevIsLiked = post.isLiked
  const prevLikes = post.likes
  post.isLiked = !prevIsLiked
  post.likes = prevIsLiked ? prevLikes - 1 : prevLikes + 1

  try {
    const response = await api.post(`/community/${BOARD_SLUG}/${id}/like`)
    if (response.data.success) {
      // 서버 응답으로 확정
      post.isLiked = response.data.data.isLiked
      post.likes = response.data.data.likeCount
    } else {
      // 실패 시 롤백
      post.isLiked = prevIsLiked
      post.likes = prevLikes
    }
  } catch (error) {
    // 에러 시 롤백
    post.isLiked = prevIsLiked
    post.likes = prevLikes
    console.error('Toggle like error:', error)
  } finally {
    likingPostIds.value.delete(id)
  }
}

// Format date
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\. /g, '.').replace(/\.$/, '')
}

onMounted(() => {
  fetchPosts()
  fetchPopularTags()
})
</script>

<style scoped>
.free-board-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.content-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Tags Section */
.tags-section {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  margin-bottom: 10px;
  border-bottom: 1px solid #e8e8e8;
}

.tags-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.tag-buttons {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  flex-wrap: wrap;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: flex-end;
}

/* Post List */
.post-list {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #b1b5be;
}

/* Loading State */
.post-loading,
.post-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.post-loading p,
.post-empty p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .free-board-content {
    margin-top: 40px;
    gap: 40px;
  }

  /* Tags Section */
  .tags-section {
    height: 50px;
    padding: 10px 0;
    margin-bottom: 0;
  }

  .tags-title {
    font-size: 24px;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  .tag-buttons {
    gap: 10px;
  }

  /* Action Buttons */
  .action-buttons {
    gap: 10px;
  }

  .content-section {
    gap: 20px;
  }

  /* Post List */
  .post-list {
    border-top: 2px solid #b1b5be;
  }
}
</style>

