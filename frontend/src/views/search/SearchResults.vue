<template>
  <div class="search-results-page">
    <div class="search-results-container">
      <!-- 제목 영역 -->
      <div class="results-header">
        <h1 class="results-title">검색결과</h1>
        <p class="results-query">"{{ searchQuery || '' }}" {{ searchFilter ? `(${searchFilter})` : '' }}</p>
      </div>

      <!-- 로딩 상태 -->
      <div v-if="loading" class="loading-state">
        <p>검색 중...</p>
      </div>

      <!-- 결과 없음 -->
      <div v-else-if="!hasResults" class="empty-state">
        <p>검색 결과가 없습니다.</p>
        <p class="empty-state__sub">다른 검색어로 시도해보세요.</p>
      </div>

      <!-- 컨설팅 클래스 -->
      <div v-if="classResults.length > 0" class="results-section">
        <div class="section-header">
          <span class="section-title">컨설팅 클래스</span>
          <span class="section-count">{{ classResults.length }}건</span>
        </div>
        <div class="results-list">
          <div
            v-for="item in classResults"
            :key="item.id"
            class="result-item"
            @click="handleItemClick(item)"
          >
            <div class="item-left">
              <img :src="likeIcon" alt="like" class="like-icon" />
              <div class="item-content">
                <p class="item-title">{{ item.title }}</p>
                <p class="item-description">{{ item.description }}</p>
              </div>
            </div>
            <div class="item-right">
              <span class="item-author">{{ item.instructor }}</span>
              <span class="item-views">{{ item.price }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 자유게시판 -->
      <div v-if="freeBoardResults.length > 0" class="results-section">
        <div class="section-header">
          <span class="section-title">자유게시판</span>
          <span class="section-count">{{ freeBoardResults.length }}건</span>
        </div>
        <div class="results-list">
          <div 
            v-for="item in freeBoardResults" 
            :key="item.id"
            class="result-item"
            @click="handleItemClick(item)"
          >
            <div class="item-left">
              <img :src="likeIcon" alt="like" class="like-icon" />
              <div class="item-content">
                <p class="item-title">{{ item.title }}</p>
                <p class="item-description">{{ item.description }}</p>
              </div>
            </div>
            <div class="item-right">
              <span class="item-author">{{ item.author }}</span>
              <span class="item-views">조회수 {{ item.views }}</span>
              <span class="item-date">{{ item.date }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 기출문제 수시 -->
      <div v-if="pastPapersSusiResults.length > 0" class="results-section">
        <div class="section-header">
          <span class="section-title">기출문제 수시</span>
          <span class="section-count">{{ pastPapersSusiResults.length }}건</span>
        </div>
        <div class="results-list">
          <div 
            v-for="item in pastPapersSusiResults" 
            :key="item.id"
            class="result-item"
            @click="handleItemClick(item)"
          >
            <div class="item-left">
              <img :src="likeIcon" alt="like" class="like-icon" />
              <div class="item-content">
                <p class="item-title">{{ item.title }}</p>
                <p class="item-description">{{ item.description }}</p>
              </div>
            </div>
            <div class="item-right">
              <span class="item-author">{{ item.author }}</span>
              <span class="item-views">조회수 {{ item.views }}</span>
              <span class="item-date">{{ item.date }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 기출문제 정시 -->
      <div v-if="pastPapersJungsiResults.length > 0" class="results-section">
        <div class="section-header">
          <span class="section-title">기출문제 정시</span>
          <span class="section-count">{{ pastPapersJungsiResults.length }}건</span>
        </div>
        <div class="results-list">
          <div 
            v-for="item in pastPapersJungsiResults" 
            :key="item.id"
            class="result-item"
            @click="handleItemClick(item)"
          >
            <div class="item-left">
              <img :src="likeIcon" alt="like" class="like-icon" />
              <div class="item-content">
                <p class="item-title">{{ item.title }}</p>
                <p class="item-description">{{ item.description }}</p>
              </div>
            </div>
            <div class="item-right">
              <span class="item-author">{{ item.author }}</span>
              <span class="item-views">조회수 {{ item.views }}</span>
              <span class="item-date">{{ item.date }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 기출 면접 아카이빙 -->
      <div v-if="interviewResults.length > 0" class="results-section">
        <div class="section-header">
          <span class="section-title">기출 면접 아카이빙</span>
          <span class="section-count">{{ interviewResults.length }}건</span>
        </div>
        <div class="results-list">
          <div 
            v-for="item in interviewResults" 
            :key="item.id"
            class="result-item"
            @click="handleItemClick(item)"
          >
            <div class="item-left">
              <img :src="likeIcon" alt="like" class="like-icon" />
              <div class="item-content-with-tags">
                <span v-if="item.isHot" class="hot-badge">HOT</span>
                <p class="item-title">{{ item.title }}</p>
                <p class="item-description">{{ item.description }}</p>
                <div class="item-tags">
                  <span v-for="(tag, index) in item.tags" :key="index" class="tag">
                    {{ tag }}
                  </span>
                </div>
              </div>
            </div>
            <div class="item-right">
              <span class="item-author">{{ item.author }}</span>
              <span class="item-views">조회수 {{ item.views }}</span>
              <span class="item-likes">좋아요 {{ item.likes }}</span>
              <span class="item-date">{{ item.date }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 합격 후기 -->
      <div v-if="successStoryResults.length > 0" class="results-section">
        <div class="section-header">
          <span class="section-title">합격 후기</span>
          <span class="section-count">{{ successStoryResults.length }}건</span>
        </div>
        <div class="results-list success-story-list">
          <div 
            v-for="item in successStoryResults" 
            :key="item.id"
            class="result-item"
            @click="handleItemClick(item)"
          >
            <div class="item-left">
              <img :src="likeIcon" alt="like" class="like-icon" />
              <div class="item-content-with-tags">
                <span v-if="item.isHot" class="hot-badge">HOT</span>
                <p class="item-title">{{ item.title }}</p>
                <p class="item-description long">{{ item.description }}</p>
                <div class="item-tags">
                  <span v-for="(tag, index) in item.tags" :key="index" class="tag">
                    {{ tag }}
                  </span>
                </div>
              </div>
            </div>
            <div class="item-right">
              <span class="item-author">{{ item.author }}</span>
              <span class="item-likes">좋아요 {{ item.likes }}</span>
              <span class="item-date">{{ item.date }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/utils/api'

const route = useRoute()
const router = useRouter()

// 아이콘
const likeIcon = new URL('@/assets/icons/like-blue.svg', import.meta.url).href

// 검색어 및 필터
const searchQuery = ref('')
const searchFilter = ref('')
const loading = ref(false)

// 검색 결과 데이터
const freeBoardResults = ref([])
const pastPapersSusiResults = ref([])
const pastPapersJungsiResults = ref([])
const interviewResults = ref([])
const successStoryResults = ref([])
const classResults = ref([])

// 결과 유무 확인
const hasResults = computed(() => {
  return freeBoardResults.value.length > 0 ||
    pastPapersSusiResults.value.length > 0 ||
    pastPapersJungsiResults.value.length > 0 ||
    interviewResults.value.length > 0 ||
    successStoryResults.value.length > 0 ||
    classResults.value.length > 0
})

// 날짜 포맷
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\. /g, '. ')
}

// 모집요강 검색 (실기 기출문제)
const searchPracticalExams = async (query) => {
  try {
    // 수시 기출문제
    const susiResponse = await api.get(`/practical-exams?search=${encodeURIComponent(query)}&admissionType=수시&limit=5`)
    if (susiResponse.data.success) {
      pastPapersSusiResults.value = susiResponse.data.data.map(item => ({
        id: item.id,
        title: item.title,
        description: `${item.university} ${item.department || ''} - ${item.year}학년도`,
        author: '관리자',
        views: item.views || 0,
        date: formatDate(item.date),
        type: 'practical-exam'
      }))
    }

    // 정시 기출문제
    const jungsiResponse = await api.get(`/practical-exams?search=${encodeURIComponent(query)}&admissionType=정시&limit=5`)
    if (jungsiResponse.data.success) {
      pastPapersJungsiResults.value = jungsiResponse.data.data.map(item => ({
        id: item.id,
        title: item.title,
        description: `${item.university} ${item.department || ''} - ${item.year}학년도`,
        author: '관리자',
        views: item.views || 0,
        date: formatDate(item.date),
        type: 'practical-exam'
      }))
    }
  } catch (error) {
    console.error('Practical exams search error:', error)
  }
}

// 컨설팅 클래스 검색
const searchClasses = async (query) => {
  try {
    const response = await api.get(`/classes?search=${encodeURIComponent(query)}&limit=10`)
    if (response.data.success) {
      classResults.value = response.data.data.classes.map(item => ({
        id: item.id,
        title: item.title,
        description: item.description || '',
        instructor: item.instructor?.displayName || '',
        price: item.price ? `${item.price.toLocaleString()}원` : '문의',
        thumbnail: item.thumbnail,
        type: 'class'
      }))
    }
  } catch (error) {
    console.error('Classes search error:', error)
  }
}

// 커뮤니티 검색
const searchCommunity = async (query) => {
  try {
    // 자유게시판
    const freeBoardResponse = await api.get(`/community/free-board?search=${encodeURIComponent(query)}&limit=5`)
    if (freeBoardResponse.data.success) {
      freeBoardResults.value = freeBoardResponse.data.data.map(item => ({
        id: item.id,
        title: item.title,
        description: item.description || '',
        author: item.author || '익명',
        views: item.views || 0,
        date: formatDate(item.date),
        type: 'free-board'
      }))
    }

    // 합격 후기
    const successResponse = await api.get(`/community/success-stories?search=${encodeURIComponent(query)}&limit=5`)
    if (successResponse.data.success) {
      successStoryResults.value = successResponse.data.data.map(item => ({
        id: item.id,
        title: item.title,
        description: item.description || '',
        author: item.author || '익명',
        likes: item.likes || 0,
        date: formatDate(item.date),
        isHot: item.isHot,
        tags: item.tags || [],
        type: 'success-stories'
      }))
    }

    // 면접 아카이빙
    const interviewResponse = await api.get(`/community/interview?search=${encodeURIComponent(query)}&limit=5`)
    if (interviewResponse.data.success) {
      interviewResults.value = interviewResponse.data.data.map(item => ({
        id: item.id,
        title: item.title,
        description: item.description || '',
        author: item.author || '익명',
        views: item.views || 0,
        likes: item.likes || 0,
        date: formatDate(item.date),
        isHot: item.isHot,
        tags: item.tags || [],
        type: 'interview'
      }))
    }
  } catch (error) {
    console.error('Community search error:', error)
  }
}

// 검색 실행
const performSearch = async () => {
  const query = route.query.q || ''
  const filter = route.query.filter || ''
  searchQuery.value = query
  searchFilter.value = filter

  if (!query.trim()) return

  loading.value = true

  // 결과 초기화
  freeBoardResults.value = []
  pastPapersSusiResults.value = []
  pastPapersJungsiResults.value = []
  interviewResults.value = []
  successStoryResults.value = []
  classResults.value = []

  try {
    if (filter === '모집요강') {
      // 모집요강 필터: 실기 기출문제만 검색
      await searchPracticalExams(query)
    } else if (filter === '컨설팅 클래스') {
      // 컨설팅 클래스 필터: 클래스만 검색
      await searchClasses(query)
    } else if (filter === '커뮤니티') {
      // 커뮤니티 필터: 커뮤니티 게시판만 검색
      await searchCommunity(query)
    } else {
      // 필터 없음: 전체 검색
      await Promise.all([
        searchPracticalExams(query),
        searchClasses(query),
        searchCommunity(query)
      ])
    }
  } catch (error) {
    console.error('Search error:', error)
  } finally {
    loading.value = false
  }
}

// 아이템 클릭
const handleItemClick = (item) => {
  if (item.type === 'practical-exam') {
    router.push(`/community/past-papers/${item.id}`)
  } else if (item.type === 'class') {
    router.push(`/consulting/${item.id}`)
  } else if (item.type === 'free-board') {
    router.push(`/community/free-board/${item.id}`)
  } else if (item.type === 'success-stories') {
    router.push(`/community/success-stories/${item.id}`)
  } else if (item.type === 'interview') {
    router.push(`/community/interview/${item.id}`)
  }
}

// 라우트 쿼리 변경 감지
watch(() => route.query, () => {
  performSearch()
}, { deep: true })

onMounted(() => {
  performSearch()
})
</script>

<style scoped>
.search-results-page {
  background-color: #ffffff;
  min-height: calc(100vh - 130px);
  padding: 0 0 120px 0;
}

.search-results-container {
  max-width: 1728px;
  margin: 0 auto;
}

/* 제목 영역 */
.results-header {
  padding: 72px 0 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.results-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 56px;
  line-height: 1.3;
  letter-spacing: -2.24px;
  color: #0f0f0f;
  margin: 0;
}

.results-query {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

/* 결과 섹션 */
.results-section {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-header {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -0.96px;
  color: #1e2124;
}

.section-title {
  white-space: nowrap;
}

.section-count {
  white-space: nowrap;
}

/* 결과 리스트 */
.results-list {
  border-top: 2px solid #b1b5be;
  display: flex;
  flex-direction: column;
}

.success-story-list {
  border-top: 2px solid #585858;
}

.result-item {
  border-bottom: 1px solid #e8e8e8;
  padding: 24px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  cursor: pointer;
  transition: background-color 0.2s;
}

.result-item:hover {
  background-color: #f9f9f9;
}

/* 아이템 좌측 */
.item-left {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  flex: 1;
}

.like-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  margin-top: 0;
}

.item-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
  justify-content: center;
}

.item-content-with-tags {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
  justify-content: center;
  margin-left: 50px;
}

.hot-badge {
  background-color: #e85555;
  border-radius: 99px;
  padding: 4px 10px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #ffffff;
}

.item-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #8a8a8a;
  margin: 0;
  width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-description.long {
  width: 1246px;
  line-height: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-tags {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.tag {
  background-color: #e6ebff;
  border-radius: 26px;
  padding: 5px 14px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #5f7beb;
  white-space: nowrap;
}

/* 아이템 우측 */
.item-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 30px;
  width: 360px;
  flex-shrink: 0;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
}

.item-author,
.item-views,
.item-likes,
.item-date {
  white-space: nowrap;
}

/* Loading & Empty States */
.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
}

.loading-state p,
.empty-state p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  color: #8a8a8a;
  margin: 0;
}

.empty-state__sub {
  margin-top: 8px;
  font-size: 14px;
  color: #c2c2c2;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .search-results-page {
    padding: 0 0 120px 0;
  }

  .search-results-container {
    max-width: 100%;
  }

  .results-header {
    padding: 0;
    gap: 10px;
    margin-top: 40px;
  }

  .results-title {
    font-size: 32px;
    letter-spacing: -1.28px;
  }

  .results-query {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  .results-section {
    margin-top: 20px;
    gap: 10px;
  }

  .section-header {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  /* 자유게시판 스타일 */
  .results-section:first-of-type .result-item {
    flex-direction: column;
    gap: 20px;
    padding: 24px 0;
  }

  .results-section:first-of-type .item-left {
    flex-direction: row;
    gap: 10px;
    width: 100%;
  }

  .results-section:first-of-type .like-icon {
    display: none;
  }

  .results-section:first-of-type .item-content {
    width: 100%;
  }

  .results-section:first-of-type .item-title {
    width: 100%;
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .results-section:first-of-type .item-description {
    display: none;
  }

  .results-section:first-of-type .item-right {
    width: 100%;
    justify-content: flex-end;
    gap: 30px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .results-section:first-of-type .item-author {
    display: none;
  }

  /* 기출문제 카드 스타일 */
  .result-item {
    flex-direction: column;
    gap: 24px;
    padding: 20px;
  }

  .item-left {
    flex-direction: column;
    gap: 10px;
    width: 100%;
  }

  .like-icon {
    width: 24px;
    height: 24px;
  }

  .item-content {
    width: 100%;
    gap: 16px;
  }

  .item-content-with-tags {
    margin-left: 0;
    width: 100%;
    gap: 16px;
  }

  .hot-badge {
    font-size: 13px;
    padding: 4px 10px;
    letter-spacing: -0.52px;
  }

  .item-title {
    width: 100%;
    font-size: 18px;
    letter-spacing: -0.72px;
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
  }

  .item-description {
    width: 100%;
    font-size: 14px;
    letter-spacing: -0.56px;
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
  }

  .item-description.long {
    width: 100%;
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
  }

  .item-tags {
    gap: 10px;
    flex-wrap: wrap;
  }

  .tag {
    font-size: 13px;
    padding: 5px 14px;
    letter-spacing: -0.52px;
  }

  .item-right {
    width: 100%;
    justify-content: flex-end;
    gap: 30px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }
}
</style>

