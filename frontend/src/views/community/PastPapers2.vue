<template>
  <PageTitle
    title="면접 기출 아카이빙"
    subtitle="면접 기출문제를 공유합니다"
  />

  <div class="past-papers2-content">
    <div class="content-section">
        <!-- Filter and Search Section -->
        <FilterSection
          v-model:sortValue="filters.sort"
          v-model:dateValue="filters.dateFilter"
          v-model:searchValue="filters.search"
          :sortOptions="[
            { value: 'latest', label: '최신순' },
            { value: 'popular', label: '인기순' },
            { value: 'views', label: '조회순' }
          ]"
          searchPlaceholder="검색"
          class="filter-section--papers2"
          @update:sortValue="handleSortChange"
          @update:dateValue="handleSortChange"
          @search="handleSearch"
        />

        <!-- Popular Tags -->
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

        <!-- Interview List -->
        <div class="interview-list">
          <!-- Loading State -->
          <div v-if="loading" class="interview-loading">
            <p>로딩 중...</p>
          </div>

          <!-- Empty State -->
          <div v-else-if="posts.length === 0" class="interview-empty">
            <p>등록된 면접 기출이 없습니다.</p>
          </div>

          <PostItem
            v-else
            v-for="item in posts"
            :key="item.id"
            :post="item"
            :showThumbnail="true"
            @click="goToDetail(item.id)"
            @toggle-like="toggleLike(item.id)"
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
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import Button from '@/components/common/Button.vue'
import Pagination from '@/components/common/Pagination.vue'
import FilterSection from '@/components/community/FilterSection.vue'
import PostItem from '@/components/community/PostItem.vue'
import PageTitle from '@/components/common/PageTitle.vue'

const router = useRouter()

// Constants
const BOARD_SLUG = 'past-papers-2'

// State
const posts = ref([])
const popularTags = ref([])
const loading = ref(false)
const selectedTag = ref(null)

const filters = reactive({
  sort: 'latest',
  dateFilter: 'all',
  search: ''
})

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

// Fetch posts from API
const fetchPosts = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page,
      limit: pagination.limit,
      sort: filters.sort
    })

    if (filters.dateFilter && filters.dateFilter !== 'all') {
      params.append('dateFilter', filters.dateFilter)
    }

    if (filters.search.trim()) {
      params.append('search', filters.search.trim())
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

// Fetch popular tags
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

// Event handlers
const handleSearch = () => {
  pagination.page = 1
  fetchPosts()
}

const handleSortChange = () => {
  pagination.page = 1
  fetchPosts()
}

const handleTagClick = (tag) => {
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

const goToDetail = (id) => {
  router.push(`/community/${BOARD_SLUG}/${id}`)
}

const handleWrite = () => {
  router.push(`/community/${BOARD_SLUG}/write`)
}

const likingPostIds = ref(new Set())

const toggleLike = async (id) => {
  if (likingPostIds.value.has(id)) return

  const post = posts.value.find(p => p.id === id)
  if (!post) return

  likingPostIds.value.add(id)

  try {
    const response = await api.post(`/community/${BOARD_SLUG}/${id}/like`)
    if (response.data.success) {
      post.isLiked = response.data.data.isLiked
      post.likes = response.data.data.likeCount
    }
  } catch (error) {
    console.error('Toggle like error:', error)
  } finally {
    likingPostIds.value.delete(id)
  }
}

onMounted(() => {
  fetchPosts()
  fetchPopularTags()
})
</script>

<style scoped>
.past-papers2-content {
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
  height: 50px;
  box-sizing: border-box;
}

.tags-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

/* Tag Buttons */
.tag-buttons {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* Interview List */
.interview-list {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #b1b5be;
}

/* Loading & Empty States */
.interview-loading,
.interview-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.interview-loading p,
.interview-empty p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .past-papers2-content {
    margin-top: 40px;
    gap: 40px;
  }

  /* Tags Section - Hide on mobile */
  .tags-section {
    display: none;
  }

  /* Tag Buttons - Hide on mobile */
  .tag-buttons {
    display: none;
  }

  /* Action Buttons - Hide on mobile */
  .action-buttons {
    display: none;
  }

  /* Interview List */
  .interview-list {
    border-top: 2px solid #b1b5be;
  }
}
</style>

