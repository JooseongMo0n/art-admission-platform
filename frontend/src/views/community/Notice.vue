<template>
  <PageTitle
    title="공지사항"
    subtitle="설명을 입력해 주세요."
  />

  <div class="notice-content">
    <div class="content-section">
        <!-- Filter Section -->
        <FilterSection
          v-model:sortValue="sortBy"
          v-model:dateValue="dateFilter"
          v-model:searchValue="searchQuery"
          class="filter-section--notice"
          @update:sortValue="handleFilterChange"
          @update:dateValue="handleFilterChange"
          @search="handleSearch"
        />

        <!-- Notice List -->
        <div class="notice-list">
          <!-- Table Header -->
          <div class="notice-list__header">
            <div class="notice-list__header-cell notice-list__header-cell--number">
              <p>번호</p>
            </div>
            <p class="notice-list__header-cell notice-list__header-cell--title">제목</p>
            <div class="notice-list__header-cell notice-list__header-cell--meta">
              <p>조회수</p>
              <p class="notice-list__header-date">작성일</p>
            </div>
          </div>

          <!-- Loading State -->
          <div v-if="loading" class="notice-loading">
            <p>로딩 중...</p>
          </div>

          <!-- Empty State -->
          <div v-else-if="notices.length === 0" class="notice-empty">
            <p>등록된 공지사항이 없습니다.</p>
          </div>

          <!-- Notice Items -->
          <div
            v-else
            v-for="notice in notices"
            :key="notice.id"
            class="notice-item"
            @click="goToPost(notice.id)"
          >
            <div class="notice-item__left">
              <!-- Label or Number -->
              <div v-if="notice.label" class="notice-item__label-wrapper">
                <div class="notice-item__label">
                  <p>{{ notice.label }}</p>
                </div>
              </div>
              <div v-else class="notice-item__number">
                <p>{{ notice.number }}</p>
              </div>

              <!-- Title -->
              <p class="notice-item__title">{{ notice.title }}</p>
            </div>

            <!-- Right Meta Info -->
            <div class="notice-item__meta">
              <p class="notice-item__meta-text">{{ notice.views }}</p>
              <p class="notice-item__meta-text">{{ notice.date }}</p>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <Pagination
          v-if="pagination.totalPages > 1"
          :currentPage="pagination.page"
          :totalPages="pagination.totalPages"
          @update:currentPage="handlePageChange"
          style="margin-top: 40px;"
        />
      </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import PageTitle from '@/components/common/PageTitle.vue'
import FilterSection from '@/components/community/FilterSection.vue'
import Pagination from '@/components/common/Pagination.vue'

const router = useRouter()

const notices = ref([])
const loading = ref(false)
const searchQuery = ref('')
const sortBy = ref('latest')
const dateFilter = ref('all')
let searchTimeout = null

const handleFilterChange = () => {
  pagination.page = 1
  fetchNotices()
}

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

const fetchNotices = async () => {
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

    const response = await api.get(`/notices?${params}`)

    if (response.data.success) {
      notices.value = response.data.data
      pagination.total = response.data.pagination.total
      pagination.totalPages = response.data.pagination.totalPages
    }
  } catch (error) {
    console.error('Fetch notices error:', error)
    // 에러 시 빈 배열 유지
    notices.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchNotices()
  }, 300)
}

const handlePageChange = (page) => {
  pagination.page = page
  fetchNotices()
}

const goToPost = (id) => {
  router.push(`/community/notice/${id}`)
}

onMounted(() => {
  fetchNotices()
})
</script>

<style scoped>
.notice-content {
  display: flex;
  flex-direction: column;
  gap: 80px;
}

/* Content Section */
.content-section {
  display: flex;
  flex-direction: column;
  width: 100%;
}

/* Filter Section Override for Notice */
.filter-section--notice {
  padding-bottom: 30px;
  border-bottom: 3px solid #8a8a8a;
}

/* Notice List */
.notice-list {
  display: flex;
  flex-direction: column;
}

.notice-list__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  background-color: #f7f7f7;
  border-bottom: 1px solid #e8e8e8;
}

.notice-list__header-cell {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
}

.notice-list__header-cell--number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
}

.notice-list__header-cell--title {
  white-space: nowrap;
}

.notice-list__header-cell--meta {
  display: flex;
  align-items: center;
  gap: 20px;
  white-space: nowrap;
}

.notice-list__header-date {
  width: 87px;
  text-align: center;
}

/* Notice Item */
.notice-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 36px 0;
  border-bottom: 1px solid #e8e8e8;
}

.notice-item__left {
  display: flex;
  align-items: center;
  gap: 50px;
}

.notice-item__label-wrapper {
  display: flex;
  align-items: center;
  width: 50px;
  justify-content: center;
}

.notice-item__label {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0px 14px;
  background-color: #e3e9ff;
  border-radius: 26px;
}

.notice-item__label p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 23px;
  letter-spacing: -0.52px;
  color: #1144ff;
  margin: 0;
  white-space: nowrap;
}

.notice-item__number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
}

.notice-item__number p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
  margin: 0;
}

.notice-item__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  width: 420px;
  margin: 0;
}

.notice-item__meta {
  display: flex;
  gap: 30px;
  align-items: center;
}

.notice-item__meta-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
  white-space: nowrap;
}

/* Clickable Notice Item */
.notice-item {
  cursor: pointer;
  transition: background-color 0.2s;
}

.notice-item:hover {
  background-color: #f9f9f9;
}

/* Loading State */
.notice-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.notice-loading p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Empty State */
.notice-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.notice-empty p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}


/* Mobile Responsive */
@media (max-width: 768px) {
  .notice-content {
    margin-top: 40px;
    gap: 51px;
  }

  /* Notice List */
  .notice-list__header {
    display: none;
  }

  .notice-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 24px 0;
  }

  .notice-item__left {
    gap: 10px;
    width: 100%;
  }

  .notice-item__label-wrapper {
    width: auto;
  }

  .notice-item__label {
    padding: 5px 14px;
  }

  .notice-item__label p {
    font-size: 13px;
    line-height: 1;
    letter-spacing: -0.52px;
  }

  .notice-item__number {
    width: 50px;
  }

  .notice-item__number p {
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
  }

  .notice-item__title {
    font-size: 18px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.72px;
    width: 100%;
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .notice-item__meta {
    width: 100%;
    gap: 30px;
    justify-content: flex-end;
  }

  .notice-item__meta-text {
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
  }

  .notice-item__meta-text:first-child::before {
    content: '조회수 ';
  }
}
</style>

