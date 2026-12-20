<template>
    <PageTitle
        title="컨설팅클래스"
        subtitle="설명을 입력해 주세요."
    />

    <div class="consulting-class-content">
        <!-- Content Section -->
        <section class="content-section">
            <div class="content-container">
                <!-- Section Header -->
                <div class="section-header">
                    <h2 class="section-title">전체 강의</h2>
                    <div class="search-bar">
                        <input
                            type="text"
                            class="search-input"
                            placeholder=""
                            v-model="searchQuery"
                            @keyup.enter="handleSearch"
                        />
                        <Button
                            padding="16px 24px"
                            background-color="#345EF8"
                            text-color="#FFFFFF"
                            :font-size="20"
                            :font-weight="600"
                            border-radius="6px"
                            @click="handleSearch"
                        >
                            검색
                        </Button>
                    </div>
                </div>

                <!-- Filter Tabs -->
                <div class="filter-tabs">
                    <button
                        class="filter-tab"
                        :class="{ 'filter-tab--active': !selectedCategory }"
                        @click="handleCategoryFilter('')"
                    >
                        전체
                    </button>
                    <button
                        v-for="cat in categories"
                        :key="cat.name"
                        class="filter-tab"
                        :class="{ 'filter-tab--active': selectedCategory === cat.name }"
                        @click="handleCategoryFilter(cat.name)"
                    >
                        {{ cat.name }}
                    </button>
                </div>

                <!-- Class Cards Grid -->
                <div class="class-cards-grid">
                    <!-- Loading State -->
                    <div v-if="loading" class="loading-state">
                        로딩 중...
                    </div>

                    <!-- Empty State -->
                    <div v-else-if="classes.length === 0" class="empty-state">
                        등록된 클래스가 없습니다.
                    </div>

                    <!-- Dynamic Cards -->
                    <template v-else>
                        <ClassCard
                            v-for="classItem in classes"
                            :key="classItem.id"
                            :id="classItem.id"
                            :thumbnail="classItem.thumbnail || '/src/assets/placeholder.svg'"
                            :categories="classItem.categories || []"
                            :title="classItem.title"
                            :tags="classItem.tags || []"
                            :price="classItem.price"
                            :liked="classItem.liked"
                            @like="handleLike(classItem)"
                        />
                    </template>
                </div>
                <!-- Pagination -->
                <Pagination
                    v-model:currentPage="currentPage"
                    :totalPages="totalPages"
                    :maxVisible="10"
                />
            </div>
        </section>
    </div>

    <!-- 찜하기 완료 모달 -->
    <Modal
        :show="showLikeModal"
        variant="centered"
        :show-cancel="false"
        :show-header="false"
        confirm-text="확인"
        @close="showLikeModal = false"
        @confirm="showLikeModal = false"
    >
        <p class="like-modal-message">마이페이지 수강목록 찜한 목록에서<br>확인 가능합니다.</p>
    </Modal>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Pagination from '@/components/common/Pagination.vue'
import Button from '@/components/common/Button.vue'
import ClassCard from '@/components/common/ClassCard.vue'
import Modal from '@/components/common/Modal.vue'
import api from '@/utils/api'
import PageTitle from '@/components/common/PageTitle.vue'

const router = useRouter()
const route = useRoute()
const currentPage = ref(1)
const showLikeModal = ref(false)
const totalPages = ref(1)
const classes = ref([])
const categories = ref([])
const loading = ref(false)
const searchQuery = ref('')
const selectedCategory = ref('')
const selectedUniversity = ref('')

// 카테고리 가져오기
const fetchCategories = async () => {
  try {
    const response = await api.get('/classes/categories')
    categories.value = response.data.data || []
  } catch (error) {
    console.error('카테고리 로딩 실패:', error)
  }
}

// 클래스 목록 가져오기
const fetchClasses = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      limit: 8,
      status: 'active'
    }
    if (searchQuery.value) params.search = searchQuery.value
    if (selectedCategory.value) params.category = selectedCategory.value
    if (selectedUniversity.value) params.targetUniversity = selectedUniversity.value

    const response = await api.get('/classes', { params })
    classes.value = response.data.data?.classes || []
    totalPages.value = response.data.data?.pagination?.totalPages || 1
  } catch (error) {
    console.error('클래스 로딩 실패:', error)
    classes.value = []
  } finally {
    loading.value = false
  }
}

// 검색
const handleSearch = () => {
  currentPage.value = 1
  fetchClasses()
}

// 카테고리 필터
const handleCategoryFilter = (category) => {
  selectedCategory.value = selectedCategory.value === category ? '' : category
  currentPage.value = 1
  fetchClasses()
}

// 클래스 상세로 이동
const goToDetail = (classId) => {
  router.push(`/consulting/${classId}`)
}

// 찜하기 토글
const handleLike = async (classItem) => {
  const token = localStorage.getItem('accessToken')
  if (!token) {
    alert('로그인이 필요합니다.')
    router.push('/login')
    return
  }

  try {
    if (classItem.liked) {
      await api.delete(`/classes/${classItem.id}/like`)
      classItem.liked = false
    } else {
      await api.post(`/classes/${classItem.id}/like`)
      classItem.liked = true
      // 찜하기 성공 시 모달 표시
      showLikeModal.value = true
    }
  } catch (error) {
    console.error('찜하기 실패:', error)
    alert('찜하기에 실패했습니다.')
  }
}

// 가격 포맷
const formatPrice = (price) => {
  return new Intl.NumberFormat('ko-KR').format(price) + '원'
}

// 페이지 변경 감시
watch(currentPage, () => {
  fetchClasses()
})

// URL 쿼리 파라미터 변경 감시
watch(() => route.query.university, (newUniversity) => {
  selectedUniversity.value = newUniversity || ''
  currentPage.value = 1
  fetchClasses()
})

onMounted(() => {
  // URL 쿼리 파라미터에서 대학 필터 읽기
  selectedUniversity.value = route.query.university || ''
  fetchCategories()
  fetchClasses()
})
</script>

<style scoped>
.consulting-class-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
}

/* Content Section */
.content-section {
    width: 100%;
    display: flex;
    justify-content: center;
    padding: 40px 0 120px 0;
}

.content-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

/* Section Header */
.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.section-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 40px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -1.6px;
    color: #0F0F0F;
    text-transform: uppercase;
    margin: 0;
}

/* Search Bar */
.search-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 52px;
}

.search-input {
    width: 436px;
    height: 100%;
    border: 1px solid #C2C2C2;
    border-radius: 6px;
    background-color: #FFFFFF;
    padding: 0 20px;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 400;
    letter-spacing: -0.64px;
    color: #0F0F0F;
}

.search-input::placeholder {
    color: #C2C2C2;
}

/* Filter Tabs */
.filter-tabs {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 52px;
    overflow: hidden;
    width: 100%;
}

.filter-tab {
    height: 40px;
    padding: 0 24px;
    border: none;
    border-radius: 99px;
    background-color: #F7F8FB;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 500;
    letter-spacing: -0.64px;
    color: #1E2124;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.filter-tab--active {
    background-color: #1144FF;
    color: #FFFFFF;
    font-weight: 600;
}

/* Class Cards Grid */
.class-cards-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 40px;
    width: 100%;
    padding-bottom: 40px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .content-section {
        padding: 40px 0 120px 0;
    }

    .content-container {
        gap: 10px;
    }

    .section-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 20px;
    }

    .section-title {
        font-size: 24px;
        letter-spacing: -0.96px;
    }

    .search-bar {
        width: 100%;
        height: 52px;
        gap: 10px;
    }

    .search-input {
        width: 100%;
        height: 100%;
    }

    .filter-tabs {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        height: 52px;
        gap: 8px;
        margin-bottom: 30px;
    }

    .filter-tabs::-webkit-scrollbar {
        display: none;
    }

    .filter-tab {
        height: 40px;
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    .class-cards-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 40px 10px;
        margin-bottom: 0;
    }
}

/* Loading & Empty States */
.loading-state,
.empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 60px 20px;
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    color: #8A8A8A;
}

/* 찜하기 모달 메시지 */
.like-modal-message {
    font-size: 16px;
    font-weight: 500;
    line-height: 1.5;
    color: #0F0F0F;
    margin: 0;
    text-align: center;
}
</style>

