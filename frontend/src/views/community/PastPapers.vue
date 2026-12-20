<template>
  <PageTitle
    title="실기 기출문제"
    subtitle="설명을 입력해 주세요."
  />

  <div class="past-papers-content">
    <!-- Category Title -->
      <div class="category-section">
      <div class="category-title-wrapper">
        <h2 class="category-title">{{ categoryTitle }}</h2>
      </div>
    </div>

    <!-- Filter Section -->
    <FilterSection
      v-model:sortValue="sortBy"
      v-model:dateValue="dateFilter"
      v-model:searchValue="searchQuery"
      searchPlaceholder="검색"
      class="filter-section--papers"
      @update:sortValue="handleFilterChange"
      @update:dateValue="handleFilterChange"
      @update:searchValue="handleSearch"
    />

    <!-- Popular Tags -->
    <div class="tags-section">
      <p class="tags-title">인기태그</p>
    </div>

    <!-- Popular Posts Section -->
    <div class="popular-section">
      <div class="popular-header">
        <h3 class="popular-title">인기 게시물</h3>
        <div v-if="popularKeywords.length > 0" class="popular-keywords">
          <p class="keywords-label">오늘의 인기 키워드</p>
          <button
            v-for="(keyword, index) in popularKeywords"
            :key="index"
            class="keyword-tag"
            @click="searchByKeyword(keyword)"
          >
            #{{ keyword }}
          </button>
        </div>
      </div>

      <!-- Popular Carousel -->
      <div class="popular-carousel">
        <button
          class="carousel-btn carousel-btn--prev"
          @click="prevSlide"
          :disabled="currentSlide === 0"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 18L9 12L15 6" stroke="#B1B5BE" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <div
          v-for="post in visiblePosts"
          :key="post.id"
          class="popular-card"
          @click="goToPost(post.id)"
        >
          <div class="popular-card__image">
            <img :src="post.image" alt="기출문제 썸네일" />
          </div>
          <div class="popular-card__content">
            <p class="popular-card__title">{{ post.title }}</p>
            <div class="popular-card__meta">
              <p class="popular-card__date">{{ post.date }}</p>
              <p class="popular-card__views">조회수 {{ post.views }}</p>
            </div>
          </div>
        </div>

        <button
          class="carousel-btn carousel-btn--next"
          @click="nextSlide"
          :disabled="currentSlide >= popularPosts.length - visibleCount"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 18L15 12L9 6" stroke="#B1B5BE" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Past Papers Grid Section -->
    <div class="papers-section">
      <div class="papers-header">
        <h3 class="papers-title">기출문제</h3>
        <div class="papers-actions">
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
            :padding="'10px 23px'"
            :fontSize="18"
            backgroundColor="#1144FF"
            :textColor="'#FFFFFF'"
            borderRadius="6px"
            @click="handleWrite"
          >
            글쓰기
          </Button>
        </div>
      </div>

      <!-- Papers Grid -->
      <div class="papers-grid">
        <div
          v-for="paper in papers"
          :key="paper.id"
          class="paper-card"
          @click="goToPost(paper.id)"
        >
          <div class="paper-card__image">
            <img :src="paper.image" alt="기출문제 썸네일" />
          </div>
          <div class="paper-card__content">
            <p class="paper-card__title">{{ paper.title }}</p>
            <div class="paper-card__meta">
              <p class="paper-card__date">{{ paper.date }}</p>
              <p class="paper-card__views">조회수 {{ paper.views }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <Pagination
      v-model:currentPage="currentPage"
      :totalPages="totalPages"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import api from '@/utils/api'
import Button from '@/components/common/Button.vue'
import FilterSection from '@/components/community/FilterSection.vue'
import Pagination from '@/components/common/Pagination.vue'
import hongikThumb from '@/assets/placeholder.svg'
import PageTitle from '@/components/common/PageTitle.vue'
import kookminThumb from '@/assets/placeholder.svg'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// 수시/정시 타입 (query parameter에서 가져옴)
const admissionType = computed(() => route.query.type || 'early')

// 날짜 포맷
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 기본 이미지 맵핑 (대학별)
const defaultImages = {
  '홍익대학교': hongikThumb,
  '국민대학교': kookminThumb
}

const getDefaultImage = (universityName) => {
  return defaultImages[universityName] || hongikThumb
}

// State
const loading = ref(false)
const sortBy = ref('latest')
const dateFilter = ref('all')
const searchQuery = ref('')
let searchTimeout = null

// 카테고리 타이틀
const categoryTitle = computed(() => {
  return admissionType.value === 'regular' ? '정시 실기 기출문제' : '수시 실기 기출문제'
})

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1
})

// Popular posts (for carousel)
const popularPosts = ref([])
const currentSlide = ref(0)
const visibleCount = ref(3)

// Check if mobile
const checkMobile = () => {
  visibleCount.value = window.innerWidth <= 768 ? 2 : 3
}

// Visible posts for carousel
const visiblePosts = computed(() => {
  const start = currentSlide.value
  return popularPosts.value.slice(start, start + visibleCount.value)
})

// Popular keywords (from admin settings)
const popularKeywords = ref([])

// All papers (for grid)
const papers = ref([])

// Fetch popular posts
const fetchPopularPosts = async () => {
  try {
    const response = await api.get(`/community/past-papers?sort=popular&limit=5&admissionType=${admissionType.value}`)
    if (response.data.success) {
      popularPosts.value = response.data.data.map(post => ({
        id: post.id,
        title: post.title,
        image: post.thumbnail || getDefaultImage(post.title),
        date: formatDate(post.date),
        views: post.views || 0
      }))
    }
  } catch (error) {
    console.error('fetchPopularPosts error:', error)
  }
}

// Fetch popular keywords (admin-managed)
const fetchPopularKeywords = async () => {
  try {
    const response = await api.get('/site-settings/search-keywords?filter=기출문제')
    if (response.data.success) {
      popularKeywords.value = response.data.data || []
    }
  } catch (error) {
    console.error('fetchPopularKeywords error:', error)
    // 에러 시 기본값
    popularKeywords.value = []
  }
}

// Fetch papers
const fetchPapers = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page,
      limit: pagination.limit,
      sort: sortBy.value,
      admissionType: admissionType.value
    })

    if (dateFilter.value && dateFilter.value !== 'all') {
      params.append('dateFilter', dateFilter.value)
    }

    if (searchQuery.value.trim()) {
      params.append('search', searchQuery.value.trim())
    }

    const response = await api.get(`/community/past-papers?${params}`)

    if (response.data.success) {
      papers.value = response.data.data.map(paper => ({
        id: paper.id,
        title: paper.title,
        image: paper.thumbnail || getDefaultImage(paper.title),
        date: formatDate(paper.date),
        views: paper.views || 0
      }))
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('fetchPapers error:', error)
    papers.value = []
  } finally {
    loading.value = false
  }
}

// Event handlers
const handleFilterChange = () => {
  pagination.page = 1
  fetchPapers()
}

const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchPapers()
  }, 300)
}

// 키워드 클릭 시 검색
const searchByKeyword = (keyword) => {
  searchQuery.value = keyword
  pagination.page = 1
  fetchPapers()
}

const prevSlide = () => {
  if (currentSlide.value > 0) {
    currentSlide.value--
  }
}

const nextSlide = () => {
  if (currentSlide.value < popularPosts.value.length - visibleCount.value) {
    currentSlide.value++
  }
}

const goToPost = (id) => {
  router.push(`/community/past-papers/${id}`)
}

const handleWrite = () => {
  router.push(`/community/past-papers/write?type=${admissionType.value}`)
}

// Pagination
const currentPage = ref(1)
const totalPages = ref(1)

// Watch currentPage changes from Pagination component
watch(currentPage, (newVal) => {
  if (pagination.page !== newVal) {
    pagination.page = newVal
    fetchPapers()
  }
})

// Sync totalPages from pagination
watch(() => pagination.totalPages, (newVal) => {
  totalPages.value = newVal
})

// Watch admissionType changes (when switching between 수시/정시)
watch(admissionType, () => {
  pagination.page = 1
  fetchPopularPosts()
  fetchPapers()
})

onMounted(() => {
  fetchPopularKeywords()
  checkMobile()
  window.addEventListener('resize', checkMobile)
  fetchPopularPosts()
  fetchPapers()
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<style scoped>
.past-papers-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* Category Section */
.category-section {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.category-title-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.category-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 40px;
  line-height: 1.3;
  letter-spacing: -1.6px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

/* Filter Section Override for Papers */
.filter-section--papers {
  border-bottom: 1px solid #e8e8e8;
  height: 78px;
  box-sizing: border-box;
}

/* Tags Section */
.tags-section {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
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

/* Popular Section */
.popular-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.popular-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
  height: 50px;
  box-sizing: border-box;
}

.popular-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

.popular-keywords {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.keywords-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #585858;
  margin: 0;
}

.keyword-tag {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 8px;
  background-color: #e6ebff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #1144ff;
  transition: background-color 0.2s;
}

.keyword-tag:hover {
  background-color: #d0daff;
}

/* Popular Carousel */
.popular-carousel {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.carousel-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background-color: #ffffff;
  border: 1px solid #efeff4;
  border-radius: 50%;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.2s;
}

.carousel-btn:hover:not(:disabled) {
  background-color: #f7f8fb;
}

.carousel-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.carousel-btn--next {
  margin-left: auto;
}

.popular-card {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  max-width: calc((100% - 112px) / 3);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
}

.popular-card:hover {
  transform: translateY(-4px);
}

.popular-card__image {
  width: 100%;
  height: 300px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
}

.popular-card__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.popular-card__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 0;
}

.popular-card__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.popular-card__meta {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.popular-card__date,
.popular-card__views {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #585858;
  margin: 0;
  white-space: nowrap;
}

/* Papers Section */
.papers-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.papers-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
  height: 50px;
  box-sizing: border-box;
}

.papers-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

.papers-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  justify-content: flex-end;
}

/* Papers Grid */
.papers-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0px 30px;
  width: 100%;
}

.paper-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
}

.paper-card:hover {
  transform: translateY(-4px);
}

.paper-card__image {
  width: 100%;
  height: 170px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
}

.paper-card__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.paper-card__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 0;
}

.paper-card__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.paper-card__meta {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.paper-card__date,
.paper-card__views {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #585858;
  margin: 0;
  white-space: nowrap;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .past-papers-content {
    margin-top: 40px;
    gap: 40px;
  }

  /* Category Section */
  .category-title {
    font-size: 24px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  /* Filter Section - Hide on mobile */
  .filter-section--papers {
    display: none;
  }

  /* Tags Section - Hide on mobile */
  .tags-section {
    display: none;
  }

  /* Popular Section */
  .popular-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    height: auto;
    padding: 10px 0;
  }

  .popular-title {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .popular-keywords {
    width: 100%;
    justify-content: flex-start;
  }

  .keywords-label {
    font-size: 14px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .keyword-tag {
    padding: 4px 8px;
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  /* Popular Carousel */
  .popular-carousel {
    gap: 10px;
  }

  .carousel-btn {
    width: 36px;
    height: 36px;
  }

  .popular-card {
    flex: 1;
    min-width: 0;
    max-width: calc((100% - 102px) / 2);
  }

  .popular-card__image {
    height: 91px;
    border-radius: 10px;
  }

  .popular-card__content {
    gap: 10px;
    padding: 10px 0;
  }

  .popular-card__title {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.64px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    width: 100%;
  }

  .popular-card__meta {
    justify-content: space-between;
  }

  .popular-card__date,
  .popular-card__views {
    font-size: 14px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  /* Papers Section */
  .papers-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    height: auto;
    padding: 10px 0;
  }

  .papers-title {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  /* Papers Grid */
  .papers-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px 10px;
  }

  .paper-card {
    width: 100%;
  }

  .paper-card__image {
    height: 110px;
    border-radius: 10px;
  }

  .paper-card__content {
    gap: 10px;
    padding: 10px 0;
  }

  .paper-card__title {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.64px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .paper-card__meta {
    justify-content: space-between;
  }

  .paper-card__date,
  .paper-card__views {
    font-size: 14px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.56px;
  }
}
</style>

