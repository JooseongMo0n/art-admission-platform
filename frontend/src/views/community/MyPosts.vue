<template>
  <PageTitle
    title="내가 작성한 글"
    subtitle="설명을 입력해 주세요."
  />

  <div class="my-posts-content">
    <!-- Tab Navigation -->
      <div class="tab-navigation">
        <button
          class="tab-navigation__item"
          :class="{ 'tab-navigation__item--active': activeTab === 'freeBoard' }"
          @click="activeTab = 'freeBoard'"
        >
          자유게시판
        </button>
        <button
          class="tab-navigation__item"
          :class="{ 'tab-navigation__item--active': activeTab === 'successStory' }"
          @click="activeTab = 'successStory'"
        >
          합격후기
        </button>
        <button
          class="tab-navigation__item"
          :class="{ 'tab-navigation__item--active': activeTab === 'pastPapers' }"
          @click="activeTab = 'pastPapers'"
        >
          실기 기출
        </button>
        <button
          class="tab-navigation__item"
          :class="{ 'tab-navigation__item--active': activeTab === 'pastPapers2' }"
          @click="activeTab = 'pastPapers2'"
        >
          면접 기출
        </button>
        <button
          class="tab-navigation__item"
          :class="{ 'tab-navigation__item--active': activeTab === 'inquiry' }"
          @click="activeTab = 'inquiry'"
        >
          문의하기
        </button>
      </div>

      <!-- 자유게시판 Tab Content -->
      <div v-if="activeTab === 'freeBoard'" class="content-wrapper">
        <!-- Empty State -->
        <div v-if="!loading && freeBoardPosts.length === 0" class="empty-state">
          <p class="empty-state__text">작성한 글이 없습니다.</p>
          <router-link to="/community/free-board" class="empty-state__link">
            자유게시판 바로가기
          </router-link>
        </div>

        <div v-else class="post-list">
          <PostItem
            v-for="post in freeBoardPosts"
            :key="post.id"
            :post="post"
            :show-thumbnail="true"
            @click="handlePostClick(post.id, 'freeBoard')"
            @toggle-like="toggleLike(post.id, 'freeBoard')"
          />
        </div>

        <!-- Pagination -->
        <Pagination
          v-if="freeBoardPosts.length > 0"
          :currentPage="currentPage"
          :totalPages="totalPages"
          @update:currentPage="currentPage = $event"
        />
      </div>

      <!-- 문의하기 Tab Content -->
      <div v-if="activeTab === 'inquiry'" class="content-wrapper">
        <!-- Empty State -->
        <div v-if="!loading && inquiryPosts.length === 0" class="empty-state">
          <p class="empty-state__text">작성한 문의가 없습니다.</p>
          <router-link to="/support/inquiry" class="empty-state__link">
            문의하기 바로가기
          </router-link>
        </div>

        <!-- Inquiry List -->
        <div v-else class="inquiry-list">
          <div
            v-for="post in inquiryPosts"
            :key="post.id"
            class="inquiry-item"
          >
            <!-- Collapsed View -->
            <div 
              class="inquiry-item__header"
              @click="toggleInquiry(post.id)"
            >
              <div class="inquiry-item__left">
                <div class="inquiry-item__category">{{ post.category }}</div>
                <div class="inquiry-item__title-wrapper">
                  <p class="inquiry-item__title">{{ post.title }}</p>
                </div>
              </div>
              <div class="inquiry-item__right">
                <p class="inquiry-item__author">{{ post.author }}</p>
                <p class="inquiry-item__date">{{ post.date }}</p>
              </div>
            </div>

            <!-- Expanded View -->
            <transition name="inquiry-expand">
              <div v-if="post.isOpen" class="inquiry-item__content">
                <div class="inquiry-item__content-header">
                  <div class="inquiry-item__content-title-wrapper">
                    <p class="inquiry-item__content-label">제목</p>
                    <p class="inquiry-item__content-title">{{ post.title }}</p>
                  </div>
                </div>
                <p class="inquiry-item__content-body">{{ post.content }}</p>
                <div v-if="post.answer" class="inquiry-item__answer">
                  <p class="inquiry-item__answer-text">{{ post.answer }}</p>
                </div>
              </div>
            </transition>
          </div>
        </div>

        <!-- Pagination -->
        <Pagination
          v-if="inquiryPosts.length > 0"
          :currentPage="currentPage"
          :totalPages="totalPages"
          @update:currentPage="currentPage = $event"
        />
      </div>

      <!-- 합격후기 Tab Content -->
      <div v-if="activeTab === 'successStory'" class="content-wrapper">
        <!-- Empty State -->
        <div v-if="!loading && successStoryPosts.length === 0" class="empty-state">
          <p class="empty-state__text">작성한 합격후기가 없습니다.</p>
          <router-link to="/community/success-stories" class="empty-state__link">
            합격후기 바로가기
          </router-link>
        </div>

        <div v-else class="post-list">
          <PostItem
            v-for="post in successStoryPosts"
            :key="post.id"
            :post="post"
            :show-thumbnail="false"
            @click="handlePostClick(post.id, 'successStory')"
            @toggle-like="toggleLike(post.id, 'successStory')"
          />
        </div>

        <!-- Pagination -->
        <Pagination
          v-if="successStoryPosts.length > 0"
          :currentPage="currentPage"
          :totalPages="totalPages"
          @update:currentPage="currentPage = $event"
        />
      </div>

      <!-- 실기 기출 Tab Content -->
      <div v-if="activeTab === 'pastPapers'" class="content-wrapper">
        <!-- Empty State -->
        <div v-if="!loading && pastPapersPosts.length === 0" class="empty-state">
          <p class="empty-state__text">작성한 실기 기출문제가 없습니다.</p>
          <router-link to="/community/past-papers" class="empty-state__link">
            실기 기출 바로가기
          </router-link>
        </div>

        <div v-else class="post-list">
          <PostItem
            v-for="post in pastPapersPosts"
            :key="post.id"
            :post="post"
            :show-thumbnail="true"
            @click="handlePostClick(post.id, 'pastPapers')"
            @toggle-like="toggleLike(post.id, 'pastPapers')"
          />
        </div>

        <!-- Pagination -->
        <Pagination
          v-if="pastPapersPosts.length > 0"
          :currentPage="currentPage"
          :totalPages="totalPages"
          @update:currentPage="currentPage = $event"
        />
      </div>

      <!-- 면접 기출 Tab Content -->
      <div v-if="activeTab === 'pastPapers2'" class="content-wrapper">
        <!-- Empty State -->
        <div v-if="!loading && pastPapers2Posts.length === 0" class="empty-state">
          <p class="empty-state__text">작성한 면접 기출문제가 없습니다.</p>
          <router-link to="/community/past-papers-2" class="empty-state__link">
            면접 기출 바로가기
          </router-link>
        </div>

        <div v-else class="post-list">
          <PostItem
            v-for="post in pastPapers2Posts"
            :key="post.id"
            :post="post"
            :show-thumbnail="true"
            @click="handlePostClick(post.id, 'pastPapers2')"
            @toggle-like="toggleLike(post.id, 'pastPapers2')"
          />
        </div>

        <!-- Pagination -->
        <Pagination
          v-if="pastPapers2Posts.length > 0"
          :currentPage="currentPage"
          :totalPages="totalPages"
          @update:currentPage="currentPage = $event"
        />
      </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import Pagination from '@/components/common/Pagination.vue'
import PageTitle from '@/components/common/PageTitle.vue'
import PostItem from '@/components/community/PostItem.vue'

const router = useRouter()

const activeTab = ref('freeBoard') // 'freeBoard', 'successStory', 'pastPapers', 'pastPapers2', 'inquiry'
const currentPage = ref(1)
const totalPages = ref(1)
const loading = ref(false)

// 게시글 데이터
const freeBoardPosts = ref([])
const inquiryPosts = ref([])
const successStoryPosts = ref([])
const pastPapersPosts = ref([])
const pastPapers2Posts = ref([])

// API 호출 함수들
const fetchFreeBoardPosts = async () => {
  loading.value = true
  try {
    const response = await api.get('/auth/me/posts', {
      params: { page: currentPage.value, limit: 10 }
    })
    if (response.data.success) {
      freeBoardPosts.value = response.data.data.posts
      totalPages.value = response.data.data.pagination.totalPages || 1
    }
  } catch (error) {
    console.error('자유게시판 글 로딩 실패:', error)
    freeBoardPosts.value = []
  } finally {
    loading.value = false
  }
}

const fetchInquiryPosts = async () => {
  loading.value = true
  try {
    const response = await api.get('/auth/me/inquiries', {
      params: { page: currentPage.value, limit: 10 }
    })
    if (response.data.success) {
      inquiryPosts.value = response.data.data.posts
      totalPages.value = response.data.data.pagination.totalPages || 1
    }
  } catch (error) {
    console.error('문의하기 글 로딩 실패:', error)
    inquiryPosts.value = []
  } finally {
    loading.value = false
  }
}

const fetchSuccessStoryPosts = async () => {
  loading.value = true
  try {
    const response = await api.get('/auth/me/success-stories', {
      params: { page: currentPage.value, limit: 10 }
    })
    if (response.data.success) {
      successStoryPosts.value = response.data.data.posts
      totalPages.value = response.data.data.pagination.totalPages || 1
    }
  } catch (error) {
    console.error('합격후기 글 로딩 실패:', error)
    successStoryPosts.value = []
  } finally {
    loading.value = false
  }
}

const fetchPastPapersPosts = async () => {
  loading.value = true
  try {
    const response = await api.get('/auth/me/posts', {
      params: { page: currentPage.value, limit: 10, board: 'past-papers' }
    })
    if (response.data.success) {
      pastPapersPosts.value = response.data.data.posts
      totalPages.value = response.data.data.pagination.totalPages || 1
    }
  } catch (error) {
    console.error('실기 기출 글 로딩 실패:', error)
    pastPapersPosts.value = []
  } finally {
    loading.value = false
  }
}

const fetchPastPapers2Posts = async () => {
  loading.value = true
  try {
    const response = await api.get('/auth/me/posts', {
      params: { page: currentPage.value, limit: 10, board: 'past-papers-2' }
    })
    if (response.data.success) {
      pastPapers2Posts.value = response.data.data.posts
      totalPages.value = response.data.data.pagination.totalPages || 1
    }
  } catch (error) {
    console.error('면접 기출 글 로딩 실패:', error)
    pastPapers2Posts.value = []
  } finally {
    loading.value = false
  }
}

// 탭에 따른 데이터 로딩
const loadData = () => {
  switch (activeTab.value) {
    case 'freeBoard':
      fetchFreeBoardPosts()
      break
    case 'inquiry':
      fetchInquiryPosts()
      break
    case 'successStory':
      fetchSuccessStoryPosts()
      break
    case 'pastPapers':
      fetchPastPapersPosts()
      break
    case 'pastPapers2':
      fetchPastPapers2Posts()
      break
  }
}

// 탭 변경 시 페이지 초기화 및 데이터 로딩
watch(activeTab, () => {
  currentPage.value = 1
  loadData()
})

// 페이지 변경 시 데이터 로딩
watch(currentPage, () => {
  loadData()
})

// 초기 로딩
onMounted(() => {
  loadData()
})

const handlePostClick = (postId, type) => {
  if (type === 'freeBoard') {
    router.push(`/community/free-board/${postId}`)
  } else if (type === 'successStory') {
    router.push(`/community/success-stories/${postId}`)
  } else if (type === 'pastPapers') {
    router.push(`/community/past-papers/${postId}`)
  } else if (type === 'pastPapers2') {
    router.push(`/community/past-papers-2/${postId}`)
  }
}

const toggleLike = async (postId, type) => {
  let post = null
  let boardSlug = ''

  if (type === 'freeBoard') {
    post = freeBoardPosts.value.find(p => p.id === postId)
    boardSlug = 'free-board'
  } else if (type === 'pastPapers') {
    post = pastPapersPosts.value.find(p => p.id === postId)
    boardSlug = 'past-papers'
  } else if (type === 'pastPapers2') {
    post = pastPapers2Posts.value.find(p => p.id === postId)
    boardSlug = 'past-papers-2'
  }

  if (!post || !boardSlug) return

  try {
    const response = await api.post(`/community/${boardSlug}/${postId}/like`)
    if (response.data.success) {
      post.isLiked = response.data.data.isLiked
      post.likes = response.data.data.likeCount
    }
  } catch (error) {
    console.error('좋아요 토글 실패:', error)
  }
}

const toggleInquiry = (postId) => {
  const post = inquiryPosts.value.find(p => p.id === postId)
  if (post) {
    post.isOpen = !post.isOpen
  }
}
</script>

<style scoped>
.my-posts-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* Tab Navigation */
.tab-navigation {
  display: flex;
  justify-content: center;
  gap: 48px;
  border-bottom: 1px solid #E8E8E8;
}

.tab-navigation__item {
  padding: 0 0 20px 0;
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #8A8A8A;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  width: 240px;
  text-align: center;
  transition: all 0.3s ease;
}

.tab-navigation__item--active {
  color: #1144FF;
  border-bottom-color: #345EF8;
}

/* Content Wrapper */
.content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* ========== Post List ========== */
.post-list {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #b1b5be;
}

/* ========== 문의하기 스타일 (Inquiry) ========== */
/* Inquiry List */
.inquiry-list {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #585858;
}

.inquiry-item {
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid #e8e8e8;
}

.inquiry-item__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30px 40px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.inquiry-item__header:hover {
  background-color: #f7f8fb;
}

.inquiry-item__left {
  display: flex;
  align-items: center;
  gap: 50px;
}

.inquiry-item__category {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 14px;
  background-color: #e3e9ff;
  border-radius: 26px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #1144ff;
  flex-shrink: 0;
}

.inquiry-item__title-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.inquiry-item__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  width: 420px;
  margin: 0;
}

.inquiry-item__right {
  display: flex;
  align-items: center;
  gap: 30px;
}

.inquiry-item__author {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
}

.inquiry-item__date {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
}

/* Inquiry Content (expanded) */
.inquiry-item__content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 30px 40px;
  border-top: 1px solid #E8E8E8;
}

.inquiry-item__content-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.inquiry-item__content-title-wrapper {
  display: flex;
  align-items: center;
  gap: 50px;
  flex: 1;
}

.inquiry-item__content-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.inquiry-item__content-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

.inquiry-item__content-body {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #0f0f0f;
  margin: 0;
}

.inquiry-item__answer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 12px;
}

.inquiry-item__answer-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

/* Transition */
.inquiry-expand-enter-active,
.inquiry-expand-leave-active {
  transition: all 0.3s ease;
  max-height: 500px;
  overflow: hidden;
}

.inquiry-expand-enter-from,
.inquiry-expand-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

/* ========== Empty State ========== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 20px;
  border-top: 2px solid #b1b5be;
  border-bottom: 1px solid #e8e8e8;
}

.empty-state__text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.5;
  color: #8a8a8a;
  margin: 0;
}

.empty-state__link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  background-color: #1144ff;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  color: #ffffff;
  text-decoration: none;
  transition: background-color 0.2s;
}

.empty-state__link:hover {
  background-color: #0033dd;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .tab-navigation {
    gap: 24px;
  }

  .my-posts-content{
    margin-top: 40px;
  }
}
</style>

