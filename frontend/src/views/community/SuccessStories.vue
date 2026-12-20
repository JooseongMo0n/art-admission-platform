<template>
  <PageTitle
    title="커뮤니티"
    subtitle="설명을 입력해 주세요."
  />

  <div class="success-stories-content">
    <!-- Title and Search Section -->
      <div class="title-search-section">
        <div class="title-wrapper">
          <h2 class="section-title">합격후기</h2>
        </div>
        <div class="search-section">
          <input 
            type="text" 
            class="search-input" 
            v-model="searchQuery"
            placeholder="검색하기"
          />
          <Button
            :padding="'16px 24px'"
            :fontSize="20"
            :backgroundColor="'#345EF8'"
            :textColor="'#FFFFFF'"
            @click="handleSearch"
          >
            검색
          </Button>
        </div>
      </div>

      <!--
        ============================================================
        Success Stories Cards Section
        ⚠️ 주의: 이 섹션은 API 연동이 아닌 고정 데이터(하드코딩)입니다.
        수정이 필요한 경우 아래 카드들의 내용을 직접 변경해야 합니다.
        (서울대, 국민대, 이화여대, 고려대, 홍익대 디자인학부, 홍익대 조형예술학부 합격 후기 카드 6개)
        Swiper로 3개씩 표시, 화살표로 다음 슬라이드 이동
        ============================================================
      -->
      <div class="stories-cards-section">
        <div class="stories-intro">
          <p class="stories-intro__text">✨미대입시 플랫폼 선생님들과의 컨설팅으로 이뤄낸</p>
          <p class="stories-intro__text">합격생들의 리얼 후기</p>
        </div>

        <!-- Cards Container with Swiper -->
        <div class="stories-cards-wrapper">
          <Swiper
            :modules="[Navigation]"
            :slides-per-view="1.2"
            :space-between="16"
            :navigation="{
              nextEl: '.swiper-button-next-custom',
              prevEl: '.swiper-button-prev-custom'
            }"
            :breakpoints="{
              768: {
                slidesPerView: 3,
                spaceBetween: 30,
                loop: true
              }
            }"
            class="stories-swiper"
          >
            <!-- [고정 데이터] Card 1 - 서울대 -->
            <SwiperSlide>
              <div class="story-card story-card--blue">
                <div class="story-card__header">
                  <div class="story-card__stars">
                    <img
                      v-for="i in 5"
                      :key="i"
                      src="@/assets/icons/icon-star.svg"
                      alt="icon-star"
                      class="star-icon"
                    />
                  </div>
                  <p class="story-card__username">snu****</p>
                </div>
                <div class="story-card__content">
                  <p class="story-card__university">서울대학교 디자인학부</p>
                  <div class="story-card__title">
                    <p>1차 서류합격 후</p>
                    <p>면접 준비까지 완벽하게</p>
                    <p>대비할 수 있었어요!</p>
                  </div>
                </div>
                <p class="story-card__text">
                  오프라인 학원에서 멀리 다니며 준비했던 게 쉽진 않았지만, 생기부 관리부터 서류 첨삭, 면접 시뮬레이션까지 꼼꼼하게 지도받은 덕분에 합격했고 후기로 은혜갚으러 왔습니다!! 지금은 온라인에서 실시간으로 컨설팅을 받을 수 있다고 하니, 당시보다 훨씬 효율적일 것 같아요. 특히 서류 보완은 온라인으로 문장을 수정하고 바로 피드백을 받는 방식이 더 체계적이고 집중도 잘 될 거라 생각합니다. 저 때는 개인적으로 찾아다니면서 컨설팅을 들어야 했는데, 지금은 미대 비실기 입시 쪽에서 유명한 선생님들이 한곳에 모여 계신다니 정말 대박이에요. 후배들은 집에서 편하게, 검증된 쌤들께 바로 지도를 받을 수 있다니 부럽습니다. 쌤 진짜 대박나세요!!
                </p>
              </div>
            </SwiperSlide>

            <!-- [고정 데이터] Card 2 - 국민대 -->
            <SwiperSlide>
              <div class="story-card story-card--cyan">
                <div class="story-card__header">
                  <div class="story-card__stars">
                    <img
                      v-for="i in 5"
                      :key="i"
                      src="@/assets/icons/icon-star.svg"
                      alt="icon-star"
                      class="star-icon"
                    />
                  </div>
                  <p class="story-card__username">fbs****</p>
                </div>
                <div class="story-card__content-full">
                  <div class="story-card__content">
                    <p class="story-card__university">국민대학교 시각디자인학과 – 학생부종합(국민프런티어)</p>
                    <div class="story-card__title">
                      <p>실기시험 없이</p>
                      <p>생기부와 서류 평가만으로 합격했어요!</p>
                    </div>
                  </div>
                  <div class="story-card__info-box">
                    <p><strong>입시 경력  3년</strong> (재수생)</p>
                    <p><strong>합격 대학/학과</strong>  국민대학교 시각디자인학과</p>
                    <p><strong>전형명</strong>  학생부종합전형(국민프런티어)</p>
                  </div>
                  <p class="story-card__text">
                    이○○ 선생님의 컨설팅을 받으면서 생기부 관리와 탐구 키워드를 정리한 게 큰 도움이 됐습니다. 그때도 온라인 화상채팅으로 수업을 했었는데 , 지금처럼 사이트에서 출석관리부터 입시요강 까지 있는 사이트가 생기니 넘 좋은거같네요~ 또 제 생기부를 그 누구보다 객관적인 AI분석으로 한번 컨펌받고 그걸 토대로 제 생기부에대한 강점,약점을 알고서 '이ㅇㅇ 쌤' 의 실시간 피드백을 받을 수 있다면 훨씬 효율적일거같아요.
                    제 경험상 서류·생기부 작업은 누구랑 같이 있으면 글이 잘 안써져서 온라인에서 글을 쓰고 컨펌받는 방식이 오히려 더 집중이 잘 됩니다.
                  </p>
                </div>
              </div>
            </SwiperSlide>

            <!-- [고정 데이터] Card 3 - 이화여대 -->
            <SwiperSlide>
              <div class="story-card story-card--purple">
                <div class="story-card__header">
                  <div class="story-card__stars">
                    <img
                      v-for="i in 5"
                      :key="i"
                      src="@/assets/icons/icon-star.svg"
                      alt="icon-star"
                      class="star-icon"
                    />
                  </div>
                  <p class="story-card__username">dkh****</p>
                </div>
                <div class="story-card__content">
                  <p class="story-card__university">이화여자대학교 디자인학부</p>
                  <div class="story-card__title">
                    <p>예상면접문제 풀이 덕분에</p>
                    <p>꿈의 대학에 합격했어요!</p>
                  </div>
                </div>
                <p class="story-card__text">
                  강ㅇㅇ선생님의 학원에 다니면서 수업을 듣고 합격했는데, 제가 학원과 1시간거리 타지역에 살아서 거리가 멀긴 했지만 너무 열정적이고 꼼꼼하게 지도해주셔서 합격까지 할 수 있었던 것 같습니다. 특히 면접문제를 예상문제로 다 뽑아서 하나하나 풀이해주시고 저라는 인격체를 인재상그 자체로 맞춰주셨던 기억이 아직도 생생합니다!
                  생기부 관리부터 서류 작성, 면접 준비까지 꼼꼼하게 챙겨주신 덕분에 지금은 꿈의 학교인 이화여자대학교 디자인학부 22학번으로 잘 다니고 있어요!
                  이번에 온라인 수업으로도 진행하신다고 하니 정말 반갑고, 시간도 절약되니 성적 관리도 훨씬 편해질 것 같네요.
                  이렇게 좋은 사이트가 제 때 있었더라면 더 좋았을 텐데요 ㅎㅎ 후배들 화이팅! 쌤도 늘 화이팅입니다~~"
                </p>
              </div>
            </SwiperSlide>

            <!-- [고정 데이터] Card 4 - 고려대 -->
            <SwiperSlide>
              <div class="story-card story-card--lime">
                <div class="story-card__header">
                  <div class="story-card__stars">
                    <img
                      v-for="i in 5"
                      :key="i"
                      src="@/assets/icons/icon-star.svg"
                      alt="icon-star"
                      class="star-icon"
                    />
                  </div>
                  <p class="story-card__username">rtkgr**</p>
                </div>
                <div class="story-card__content">
                  <p class="story-card__university">고려대학교 디자인조형학부 – 학교추천전형</p>
                  <div class="story-card__title">
                    <p>생기부와 추천서로</p>
                    <p>승부했어요!</p>
                  </div>
                </div>
                <p class="story-card__text">
                  고려대는 학교 추천을 받아 지원했는데, 선생님께서 제 생활기록부를 꼼꼼히 검토해주셔서 자신 있게 준비할 수 있었습니다. 전공적합성과 탐구심을 강조하는 방향으로 기록을 정리했더니 좋은 결과로 이어졌어요. 실기 없이도 합격할 수 있다는 걸 제 사례로 보여드리고 싶습니다.
                  사실 인문계 고등학교에서는 담임 선생님이나 미술 선생님이 서류를 꼼꼼히 봐주시기 어려운 경우가 많습니다. 그래서 저도 결국 서류 때문에 미술학원을 다녀야 했는데, 지금은 미대입시 플랫폼 같은 플랫폼에서 비실기 미대입시 전문 선생님들과 온라인으로 맞춤 1대1 컨설팅을 받을 수 있다니 정말 부럽습니다. 체계적인 시스템 안에서 준비할 수 있는 지금 학생들이 훨씬 효율적으로 경쟁력을 키울 수 있을 것 같아요.
                </p>
              </div>
            </SwiperSlide>

            <!-- [고정 데이터] Card 5 - 홍익대 디자인학부 -->
            <SwiperSlide>
              <div class="story-card story-card--peach">
                <div class="story-card__header">
                  <div class="story-card__stars">
                    <img
                      v-for="i in 5"
                      :key="i"
                      src="@/assets/icons/icon-star.svg"
                      alt="icon-star"
                      class="star-icon"
                    />
                  </div>
                  <p class="story-card__username">sdw****</p>
                </div>
                <div class="story-card__content">
                  <p class="story-card__university">홍익대학교 디자인학부 – 미술우수자전형</p>
                  <div class="story-card__title">
                    <p>홍대 디자인학부 합격,</p>
                    <p>컨설팅 덕분이었어요!</p>
                  </div>
                </div>
                <p class="story-card__text">
                  홍대 디자인학부 미술우수자 전형은 생기부와 활동보고서 중심이라 무엇을 보여줘야 할지 막막했는데, 이ㅇㅇ선생님께서 합격생 패턴을 근거로 강점과 보완점을 정확히 짚어주셨어요. 그 덕분에 제 기록을 자신 있게 제출할 수 있었습니다.
                  저는 대전에 살아서 서울로 오가며 준비하기가 힘들어 줌으로 수업을 받았는데, 이제는 아예 출석관리, 입시요강, 커뮤니티까지 미대입시 중심으로 다 갖춰진 사이트에서 비실기 미대입시 전문 선생님들을 정해진 시간에 만나 컨설팅을 받을 수 있다니 정말 좋은 시스템인 것 같습니다. 또, 저 때는 그냥 선생님 컨설팅만 믿고 준비했는데, 지금은 AI가 먼저 생기부를 분석해주고 합격생들의 기록이랑 객관적으로 비교까지 해준다니 훨씬 체계적이네요.
                  그 후에 전문 선생님께 바로 연결된다니까 후배들은 훨씬 더 확실하게 합격을 준비할 수 있을 거라 생각해요. 미대입시 비실기쪽에서 유명하신 쌤들이 모인 사이트라…이거 완전 대박인데요
                </p>
              </div>
            </SwiperSlide>

            <!-- [고정 데이터] Card 6 - 홍익대 조형예술학부 -->
            <SwiperSlide>
              <div class="story-card story-card--gray">
                <div class="story-card__header">
                  <div class="story-card__stars">
                    <img
                      v-for="i in 5"
                      :key="i"
                      src="@/assets/icons/icon-star.svg"
                      alt="icon-star"
                      class="star-icon"
                    />
                  </div>
                  <p class="story-card__username">art****</p>
                </div>
                <div class="story-card__content">
                  <p class="story-card__university">홍익대학교 조형예술학부 – 미술우수자전형</p>
                  <div class="story-card__title">
                    <p>조형예술학부 합격,</p>
                    <p>생기부 관리가 핵심이었습니다.</p>
                  </div>
                </div>
                <p class="story-card__text">
                  컨설팅에서 탐구 과정과 성찰을 어떻게 기록으로 보여줄지 배우면서 제 생기부가 완성됐고, 합격까지 이어졌습니다.
                  당시에는 수정할 때마다 직접 학원을 찾아가야 했는데, 지금은 온라인으로 바로 글을 고치고 선생님 피드백을 받을 수 있다니 훨씬 꼼꼼하게 준비할 수 있을 것 같습니다. 단순히 컨설팅을 넘어서 입시자료와 커뮤니티까지 한 곳에서 연결되는 플랫폼이라면, 후배들이 훨씬 수월하게 준비할 수 있을 거예요. 지ㅇ쌤 화이팅!!
                </p>
              </div>
            </SwiperSlide>
          </Swiper>

          <!-- Navigation Buttons -->
          <button class="swiper-button-prev-custom arrow-button">
            <img src="@/assets/icons/icon-next-arrow.svg" alt="prev" class="arrow-prev" />
          </button>
          <button class="swiper-button-next-custom arrow-button">
            <img src="@/assets/icons/icon-next-arrow.svg" alt="next" />
          </button>
        </div>
      </div>

      <!-- Board Section -->
      <div class="board-section">
        <!-- Board Header -->
        <div class="board-header">
          <h3 class="board-header__title">합격 후기 게시판</h3>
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
        </div>

        <!-- Board List -->
        <div class="board-list">
          <!-- Loading State -->
          <div v-if="loading" class="board-loading">
            <p>로딩 중...</p>
          </div>

          <!-- Empty State -->
          <div v-else-if="posts.length === 0" class="board-empty">
            <p>등록된 합격후기가 없습니다.</p>
          </div>

          <PostItem
            v-else
            v-for="post in posts"
            :key="post.id"
            :post="post"
            :showThumbnail="false"
            @click="goToPost(post.id)"
            @toggle-like="toggleLike(post.id)"
          />
        </div>
      </div>

      <!-- Pagination -->
      <Pagination
        v-if="pagination.totalPages > 1"
        v-model:currentPage="pagination.page"
        :totalPages="pagination.totalPages"
        @update:currentPage="handlePageChange"
      />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '@/utils/api'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import Pagination from '@/components/common/Pagination.vue'
import PostItem from '@/components/community/PostItem.vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import PageTitle from '@/components/common/PageTitle.vue'

const BOARD_SLUG = 'success-stories'

const router = useRouter()

// State
const posts = ref([])
const loading = ref(false)
const searchQuery = ref('')
let searchTimeout = null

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
      sort: 'latest'
    })

    if (searchQuery.value.trim()) {
      params.append('search', searchQuery.value.trim())
    }

    const response = await api.get(`/community/${BOARD_SLUG}?${params}`)

    if (response.data.success) {
      posts.value = response.data.data.map(post => ({
        id: post.id,
        title: post.title,
        description: post.description,
        tags: post.tags || [],
        author: post.author,
        likes: post.likes || 0,
        views: post.views || 0,
        date: post.date,
        isHot: post.isHot,
        isLiked: post.isLiked || false
      }))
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
  if (searchTimeout) clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    pagination.page = 1
    fetchPosts()
  }, 300)
}

const handlePageChange = (newPage) => {
  pagination.page = newPage
  fetchPosts()
}

const handleWrite = () => {
  router.push('/community/success-stories/write')
}

const goToPost = (id) => {
  router.push(`/community/success-stories/${id}`)
}

const likingPostIds = ref(new Set())

const toggleLike = async (id) => {
  if (likingPostIds.value.has(id)) return

  const post = posts.value.find(p => p.id === id)
  if (!post) return

  likingPostIds.value.add(id)

  const prevIsLiked = post.isLiked
  const prevLikes = post.likes
  post.isLiked = !prevIsLiked
  post.likes = prevIsLiked ? prevLikes - 1 : prevLikes + 1

  try {
    const response = await api.post(`/community/${BOARD_SLUG}/${id}/like`)
    if (response.data.success) {
      post.isLiked = response.data.data.isLiked
      post.likes = response.data.data.likeCount
    } else {
      post.isLiked = prevIsLiked
      post.likes = prevLikes
    }
  } catch (error) {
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
})
</script>

<style scoped>
.success-stories-content {
  display: flex;
  flex-direction: column;
  gap: 52px;
}

/* Title and Search Section */
.title-search-section {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.title-wrapper {
  flex: 1;
}

.section-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 40px;
  line-height: 1.3;
  letter-spacing: -1.6px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.search-section {
  display: flex;
  gap: 10px;
  align-items: center;
  height: 52px;
}

.search-input {
  width: 436px;
  height: 100%;
  padding: 0 20px;
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.search-input::placeholder {
  color: #c2c2c2;
}

/* Stories Cards Section */
.stories-cards-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stories-intro {
  display: flex;
  flex-direction: column;
}

.stories-intro__text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 36px;
  line-height: 1.3;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
}

.stories-cards-wrapper {
  display: flex;
  align-items: center;
  position: relative;
  width: 100%;
  height: 633px;
  padding: 0 50px;
  box-sizing: border-box;
}

.stories-swiper {
  width: 100%;
  height: 633px;
  overflow: hidden;
}

/* Story Card */
.story-card {
  display: flex;
  flex-direction: column;
  gap: 80px;
  padding: 24px;
  border-radius: 20px;
  width: 100%;
  height: 633px;
  box-sizing: border-box;
}

.story-card--blue {
  background-color: #e6ebff;
}

.story-card--cyan {
  background-color: #e2feff;
}

.story-card--purple {
  background-color: #ede6ff;
}

.story-card--lime {
  background-color: #FCFFE6;
}

.story-card--peach {
  background-color: #FFF2E2;
}

.story-card--gray {
  background-color: #F5F5F5;
}

.story-card__header {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.story-card__stars {
  display: flex;
  gap: 0;
  width: 100px;
  height: 20px;
}

.star-icon {
  width: 20px;
  height: 20px;
}

.story-card__username {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #585858;
  margin: 0;
}

.story-card__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.story-card__content-full {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.story-card__university {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #1144ff;
  margin: 0;
  white-space: nowrap;
}

.story-card__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  color: #0f0f0f;
}

.story-card__title p {
  margin: 0;
}

.story-card__info-box {
  display: flex;
  flex-direction: column;
  padding: 10px;
  background-color: rgba(255, 255, 255, 0.6);
  border: 1px solid #b6e4e6;
  border-radius: 4px;
}

.story-card__info-box p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1.6;
  letter-spacing: -0.56px;
  color: #0f0f0f;
  margin: 0;
}

.story-card__info-box strong {
  font-weight: 700;
}

.story-card__text {
  font-weight: 400;
  font-size: 14px;
  line-height: 1.6;
  letter-spacing: -0.56px;
  color: #0f0f0f;
  margin: 0;
}

/* Arrow Buttons */
.arrow-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  cursor: pointer;
  padding: 0;
  background: transparent;
  border: none;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
}

.arrow-button img {
  width: 36px;
  height: 36px;
}

.arrow-button .arrow-prev {
  transform: rotate(180deg);
}

.swiper-button-prev-custom {
  left: 0;
}

.swiper-button-next-custom {
  right: 0;
}

/* Hide default swiper navigation */
.stories-swiper :deep(.swiper-button-next),
.stories-swiper :deep(.swiper-button-prev) {
  display: none;
}

.arrow-button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

/* Board Section */
.board-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.board-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
  height: 50px;
}

.board-header__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 10px;
}

/* Board List */
.board-list {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #585858;
}

/* Loading & Empty States */
.board-loading,
.board-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.board-loading p,
.board-empty p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .success-stories-content {
    margin-top: 40px;
    gap: 40px;
  }

  /* Title and Search Section */
  .title-search-section {
    flex-direction: column;
    gap: 20px;
  }

  .section-title {
    font-size: 24px;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  .search-section {
    width: 100%;
    height: 52px;
  }

  .search-input {
    flex: 1;
    width: auto;
  }

  /* Stories Cards Section */
  .stories-intro__text {
    font-size: 20px;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .stories-cards-wrapper {
    padding: 0;
    height: auto;
  }

  .stories-swiper {
    height: auto;
    overflow: visible;
  }

  .story-card {
    height: auto;
    min-height: 350px;
    gap: 20px;
    padding: 16px;
  }

  /* Hide navigation arrows on mobile */
  .arrow-button {
    display: none;
  }

  .story-card__header {
    gap: 4px;
  }

  .story-card__stars {
    width: 80px;
    height: 16px;
  }

  .star-icon {
    width: 16px;
    height: 16px;
  }

  .story-card__username {
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .story-card__content {
    gap: 10px;
  }

  .story-card__content-full {
    gap: 20px;
  }

  .story-card__university {
    font-size: 14px;
    line-height: 1.3;
    letter-spacing: -0.56px;
    white-space: pre-wrap;
  }

  .story-card__title {
    font-size: 18px;
    line-height: 1.3;
    letter-spacing: -0.72px;
  }

  .story-card__info-box {
    padding: 10px;
  }

  .story-card__info-box p {
    font-size: 12px;
    line-height: 1.6;
    letter-spacing: -0.48px;
  }

  .story-card__text {
    font-size: 12px;
    line-height: 1.6;
    letter-spacing: -0.48px;
  }

  .arrow-button {
    display: none;
  }

  /* Board Section */
  .board-header {
    height: 50px;
    padding: 10px 0;
  }

  .board-header__title {
    font-size: 24px;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  /* Action Buttons - Hide on mobile */
  .action-buttons {
    display: none;
  }

  .board-list {
    border-top: 2px solid #585858;
  }
}
</style>

