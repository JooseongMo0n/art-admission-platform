<template>
    <PageTitle
        title="컨설팅 강사"
        subtitle="설명을 입력해 주세요."
    />

    <!-- Content Layout -->
    <div class="content-layout">
        <!-- Left Sidebar -->
        <div class="sidebar">
            <!-- User Profile Card -->
            <div class="profile-card">
                <div class="profile-card__header">
                    <div class="profile-card__avatar">
                        <img :src="instructor.profileImage" alt="프로필" />
                    </div>
                    <div class="profile-card__info">
                        <div class="profile-card__badge">
                            <span class="badge-label">컨설팅</span>
                        </div>
                        <div class="profile-card__name-wrapper">
                            <img src="@/assets/icons/instructor-icon.svg" alt="강사" class="profile-card__name-icon" />
                            <h2 class="profile-card__name">{{ instructor.displayName }}</h2>
                        </div>
                    </div>
                </div>
                <p class="profile-card__intro" v-if="instructor.introduction">{{ instructor.introduction }}</p>
            </div>
        </div>

        <!-- Right Content -->
        <div class="right-content">
            <!-- Tabs -->
            <div class="tabs">
                <div class="tabs__container">
                    <div
                        class="tab"
                        :class="{ 'tab--active': activeTab === 'intro' }"
                        @click="activeTab = 'intro'"
                    >
                        <p class="tab__text">강사 소개</p>
                    </div>
                    <div
                        class="tab"
                        :class="{ 'tab--active': activeTab === 'courses' }"
                        @click="activeTab = 'courses'"
                    >
                        <p class="tab__text">진행 중인 강의</p>
                    </div>
                </div>
            </div>

            <!-- Tab Content -->
            <div v-if="activeTab === 'intro'" class="user-info">
                <div class="user-info__header">
                    <h2 class="user-info__title">회원 정보</h2>
                </div>

                <div class="user-info__field">
                    <p class="user-info__label">닉네임</p>
                    <p class="user-info__value">{{ instructor.displayName }}</p>
                </div>

                <div class="user-info__field" v-if="instructor.introduction">
                    <p class="user-info__label">한줄 소개</p>
                    <p class="user-info__value">{{ instructor.introduction }}</p>
                </div>

                <div class="user-info__field" v-if="getCareerList().length > 0">
                    <p class="user-info__label">경력</p>
                    <div class="user-info__multiline">
                        <p v-for="(career, index) in getCareerList()" :key="index">{{ career }}</p>
                    </div>
                </div>

                <div class="user-info__field" v-if="instructor.teachingStyles && instructor.teachingStyles.length > 0">
                    <p class="user-info__label">지도 스타일</p>
                    <div class="teaching-styles">
                        <div
                            v-for="style in instructor.teachingStyles"
                            :key="style"
                            class="style-tag style-tag--selected"
                        >
                            <svg class="style-tag__check" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M1 5L4.5 8.5L11 1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            <span>{{ style }}</span>
                        </div>
                    </div>
                </div>

                <div class="user-info__field user-info__field--sns" v-if="instructor.instagramUrl || instructor.youtubeUrl || instructor.blogUrl">
                    <p class="user-info__label">SNS</p>
                    <div class="sns-icons">
                        <img
                            v-if="instructor.instagramUrl"
                            src="@/assets/icons/instagram-blue.svg"
                            alt="Instagram"
                            class="sns-icon"
                            @click="openSns(instructor.instagramUrl)"
                            style="cursor: pointer;"
                        />
                        <img
                            v-if="instructor.youtubeUrl"
                            src="@/assets/icons/youtube-blue.svg"
                            alt="YouTube"
                            class="sns-icon"
                            @click="openSns(instructor.youtubeUrl)"
                            style="cursor: pointer;"
                        />
                        <img
                            v-if="instructor.blogUrl"
                            src="@/assets/icons/naver-blue.svg"
                            alt="Blog"
                            class="sns-icon"
                            @click="openSns(instructor.blogUrl)"
                            style="cursor: pointer;"
                        />
                    </div>
                </div>

                <!-- Instructor Bio -->
                <div class="instructor-bio" v-if="instructor.bio">
                    <p class="user-info__label">강사 소개</p>
                    <p class="instructor-bio__text">{{ instructor.bio }}</p>
                </div>

                <!-- Detail Images -->
                <div class="detail-images" v-if="instructor.detailImages && instructor.detailImages.length > 0">
                    <img
                        v-for="(image, index) in instructor.detailImages"
                        :key="index"
                        :src="image"
                        :alt="`상세 이미지 ${index + 1}`"
                        class="detail-image"
                    />
                </div>
            </div>

            <!-- Courses Tab Content -->
            <div v-if="activeTab === 'courses'" class="courses-content">
                <div v-if="courses.length === 0" class="no-courses">
                    <p>진행 중인 강의가 없습니다.</p>
                </div>
                <div v-else class="courses-grid">
                    <ClassCard
                        v-for="course in courses"
                        :key="course.id"
                        :id="course.id"
                        :thumbnail="course.thumbnail"
                        :categories="course.categories"
                        :title="course.title"
                        :tags="course.tags"
                        :price="course.price"
                        :liked="likedClassIds.has(course.id)"
                        @like="toggleLike(course.id)"
                    />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageTitle from '@/components/common/PageTitle.vue'
import ClassCard from '@/components/common/ClassCard.vue'
import api from '@/utils/api'

const route = useRoute()
const router = useRouter()
const activeTab = ref('intro')
const loading = ref(false)

// 찜한 클래스 ID 목록
const likedClassIds = ref(new Set())

// 로그인 여부 확인
const isLoggedIn = () => {
    return !!localStorage.getItem('accessToken')
}

// 찜한 클래스 목록 가져오기
const fetchLikedClasses = async () => {
    if (!isLoggedIn()) return

    try {
        const response = await api.get('/classes/my-likes')
        const likes = response.data.data.classes || []
        likedClassIds.value = new Set(likes.map(item => item.id))
    } catch (err) {
        console.error('찜 목록 로딩 실패:', err)
    }
}

// 찜하기 토글
const toggleLike = async (classId) => {
    if (!isLoggedIn()) {
        alert('로그인이 필요합니다.')
        router.push('/auth/login')
        return
    }

    try {
        const isLiked = likedClassIds.value.has(classId)

        if (isLiked) {
            await api.delete(`/classes/${classId}/like`)
            likedClassIds.value.delete(classId)
        } else {
            await api.post(`/classes/${classId}/like`)
            likedClassIds.value.add(classId)
        }

        // Set 변경 감지를 위해 새로운 Set 생성
        likedClassIds.value = new Set(likedClassIds.value)
    } catch (err) {
        console.error('찜하기 실패:', err)
    }
}

// 강사 정보
const instructor = ref({
    id: null,
    displayName: '',
    profileImage: '',
    introduction: '',
    bio: '',
    educationBackground: [],
    teachingStyles: [],
    youtubeUrl: '',
    instagramUrl: '',
    blogUrl: '',
    detailImages: []
})

// 강의 목록
const courses = ref([])

// 기본 이미지
const defaultProfileImage = new URL('@/assets/placeholder.svg', import.meta.url).href

// UUID 형식인지 확인 (하이픈 포함된 형태)
const isUUID = (str) => {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)
}

// 강사 정보 가져오기
const fetchInstructor = async () => {
    loading.value = true
    try {
        const id = route.params.id
        let response
        let data

        if (isUUID(id)) {
            // userId (UUID)인 경우 - 커뮤니티에서 온 경우
            response = await api.get(`/users/public/${id}`)
            data = response.data.data
            const instructorData = data.instructor || {}

            instructor.value = {
                id: instructorData.id || data.id,
                displayName: instructorData.displayName || data.nickname || '강사',
                profileImage: data.profileImageUrl || defaultProfileImage,
                introduction: instructorData.introduction || '',
                bio: instructorData.bio || '',
                educationBackground: instructorData.educationBackground || [],
                careerSummary: instructorData.careerSummary || '',
                teachingStyles: instructorData.teachingStyles || [],
                youtubeUrl: instructorData.youtubeUrl || '',
                instagramUrl: instructorData.instagramUrl || '',
                blogUrl: instructorData.blogUrl || '',
                detailImages: instructorData.detailImages || []
            }

            // 강의 목록
            courses.value = (instructorData.classes || []).map(cls => ({
                id: cls.id,
                categories: cls.categories?.length > 0 ? cls.categories : (cls.category ? [{ name: cls.category }] : []),
                title: cls.title,
                tags: cls.tags || [],
                price: cls.price || 0,
                thumbnail: cls.thumbnailUrl || ''
            }))
        } else {
            // instructor ID (정수)인 경우 - 강사 카드에서 온 경우
            response = await api.get(`/instructors/${id}`)
            data = response.data.data

            instructor.value = {
                id: data.id,
                displayName: data.nickname || data.name || data.displayName || '강사',
                profileImage: data.profileImage || defaultProfileImage,
                introduction: data.introduction || '',
                bio: data.bio || '',
                educationBackground: data.educationBackground || [],
                careerSummary: data.careerSummary || '',
                teachingStyles: data.teachingStyles || [],
                youtubeUrl: data.youtubeUrl || '',
                instagramUrl: data.instagramUrl || '',
                blogUrl: data.blogUrl || '',
                detailImages: data.detailImages || []
            }

            // 강의 목록
            courses.value = (data.classes || []).map(cls => ({
                id: cls.id,
                categories: cls.categories?.length > 0 ? cls.categories : (cls.category ? [{ name: cls.category }] : []),
                title: cls.title,
                tags: cls.tags || [],
                price: cls.price || 0,
                thumbnail: cls.thumbnailUrl || ''
            }))
        }
    } catch (err) {
        console.error('강사 정보 로딩 실패:', err)
    } finally {
        loading.value = false
    }
}

// 경력 리스트 가져오기
const getCareerList = () => {
    if (instructor.value.careerSummary) {
        return instructor.value.careerSummary.split('\n').filter(line => line.trim())
    }
    return []
}

// SNS 링크 열기
const openSns = (url) => {
    if (url) {
        window.open(url, '_blank')
    }
}

onMounted(() => {
    fetchInstructor()
    fetchLikedClasses()
})
</script>

<style scoped>
/* Content Layout */
.content-layout {
    display: flex;
    gap: 60px;
    align-items: flex-start;
    width: 100%;
}

/* Sidebar */
.sidebar {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 340px;
    flex-shrink: 0;
}

/* Profile Card */
.profile-card {
    background-color: #FFFFFF;
    border: 1px solid #E8E8E8;
    border-radius: 20px;
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.profile-card__header {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px 0;
}

.profile-card__avatar {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
}

.profile-card__avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.profile-card__info {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.profile-card__badge {
    display: inline-flex;
    align-self: flex-start;
}

.badge-label {
    background-color: #F2EBFF;
    color: #504FFB;
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
    padding: 5px 14px;
    border-radius: 4px;
}

.profile-card__intro {
    font-size: 16px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #3A3A3A;
    margin: 0;
}

.profile-card__name-wrapper {
    display: flex;
    align-items: center;
    gap: 4px;
}

.profile-card__name-icon {
    width: 18px;
    height: 18px;
}

.profile-card__name {
    font-size: 32px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -1.28px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

/* Right Content */
.right-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
}

/* User Info */
.user-info {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.user-info__header {
    padding: 20px 0;
    border-bottom: 1px solid #E8E8E8;
}

.user-info__title {
    font-size: 36px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -1.44px;
    color: #0F0F0F;
    margin: 0;
}

.user-info__field {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
}

.user-info__field--sns {
    gap: 10px;
}

.user-info__label {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #3A3A3A;
    margin: 0;
    width: 100px;
}

.user-info__value {
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #8A8A8A;
    margin: 0;
}

.user-info__multiline {
    font-size: 18px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.72px;
    color: #8A8A8A;
}

.user-info__multiline p {
    margin: 0;
}

/* Teaching Styles */
.teaching-styles {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: flex-start;
}

.style-tag {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    border: 1px solid #E8E8E8;
    border-radius: 12px;
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #8A8A8A;
    transition: all 0.2s;
}

.style-tag--selected {
    border-color: #1144FF;
    color: #1144FF;
}

.style-tag__check {
    width: 12px;
    height: 10px;
}

/* SNS */
.sns-icons {
    display: flex;
    gap: 20px;
    align-items: center;
}

.sns-icon {
    width: 24px;
    height: 24px;
}

/* Tabs */
.tabs {
    border-bottom: 1px solid #E8E8E8;
    width: 100%;
}

.tabs__container {
    display: flex;
    gap: 20px;
    width: 100%;
}

.tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px 0;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
}

.tab--active {
    border-bottom-color: #1144FF;
}

.tab__text {
    font-size: 18px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.72px;
    color: #000000;
    margin: 0;
    text-transform: uppercase;
}

.tab--active .tab__text {
    color: #1144FF;
}

/* Instructor Bio */
.instructor-bio {
    width: 100%;
    margin-top: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.instructor-bio__text {
    font-size: 16px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3A3A3A;
    margin: 0;
    white-space: pre-wrap;
}

/* Detail Images */
.detail-images {
    width: 100%;
    margin-top: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.detail-image {
    width: 100%;
    border-radius: 8px;
    object-fit: cover;
}

/* No Courses */
.no-courses {
    padding: 40px 20px;
    text-align: center;
    color: #8A8A8A;
    font-size: 16px;
}

/* Courses Content */
.courses-content {
    padding-top: 20px;
}

.courses-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    /* Content Layout */
    .content-layout {
        margin-top: 40px;
        flex-direction: column;
        gap: 0;
    }

    /* Sidebar */
    .sidebar {
        width: 100%;
    }

    /* Profile Card */
    .profile-card {
        padding: 30px;
        border-radius: 20px;
    }

    .profile-card__header {
        border-bottom: none;
        padding-bottom: 0;
    }

    .profile-card__name {
        font-size: 32px;
        font-weight: 600;
        line-height: 1.3;
        letter-spacing: -1.28px;
    }

    .profile-card__name-icon {
        width: 18px;
        height: 18px;
    }

    .profile-card__intro {
        font-size: 16px;
        line-height: 1;
        letter-spacing: -0.64px;
    }

    /* Right Content */
    .right-content {
        width: 100%;
        gap: 0;
    }

    /* Tabs */
    .tabs__container {
        gap: 20px;
    }

    .tab {
        padding: 20px 0;
    }

    .tab__text {
        font-size: 18px;
        line-height: 1.3;
        letter-spacing: -0.72px;
    }

    /* User Info */
    .user-info__header {
        padding: 20px 0;
    }

    .user-info__title {
        font-size: 20px;
        font-weight: 700;
        line-height: 1.3;
        letter-spacing: -0.8px;
    }

    .user-info__field {
        flex-direction: column;
        gap: 20px;
        width: 100%;
    }

    .user-info__label {
        font-size: 15px;
        font-weight: 500;
        line-height: 1.8;
        letter-spacing: -0.6px;
    }

    .user-info__value {
        font-size: 18px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -0.72px;
        text-align: left;
    }

    /* Instructor Image */
    .instructor-image {
        width: 100%;
        margin-top: 20px;
    }

    /* Courses Grid */
    .courses-content {
        padding-top: 20px;
    }

    .courses-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
    }
}
</style>
