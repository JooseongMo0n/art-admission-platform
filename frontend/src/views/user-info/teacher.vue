<template>
    <PageTitle
        title="마이페이지"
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
                        <img :src="teacher.profileImage" alt="프로필" />
                    </div>
                    <div class="profile-card__info">
                        <div class="profile-card__badge">
                            <span class="badge-label">강사</span>
                        </div>
                        <div class="profile-card__name-wrapper">
                            <img src="@/assets/icons/teacher-icon.svg" alt="강사" class="profile-card__name-icon" />
                            <h2 class="profile-card__name">{{ teacher.displayName }}</h2>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Right Content -->
        <div class="right-content">
            <div class="user-info">
                <div class="user-info__header">
                    <h2 class="user-info__title">회원 정보</h2>
                </div>

                <div class="user-info__field">
                    <p class="user-info__label">닉네임</p>
                    <p class="user-info__value">{{ teacher.displayName }}</p>
                </div>

                <div class="user-info__field" v-if="teacher.bio">
                    <p class="user-info__label">한줄 소개</p>
                    <p class="user-info__value">{{ teacher.bio }}</p>
                </div>

                <div class="user-info__field" v-if="getCareerList().length > 0">
                    <p class="user-info__label">경력</p>
                    <div class="user-info__multiline">
                        <p v-for="(career, index) in getCareerList()" :key="index">{{ career }}</p>
                    </div>
                </div>

                <div class="user-info__field" v-if="teacher.teachingStyles && teacher.teachingStyles.length > 0">
                    <p class="user-info__label">지도 스타일</p>
                    <div class="teaching-styles">
                        <div
                            v-for="style in teacher.teachingStyles"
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

                <div class="user-info__field user-info__field--sns" v-if="teacher.instagramUrl || teacher.youtubeUrl || teacher.blogUrl">
                    <p class="user-info__label">SNS</p>
                    <div class="sns-icons">
                        <img
                            v-if="teacher.instagramUrl"
                            src="@/assets/icons/instagram-blue.svg"
                            alt="Instagram"
                            class="sns-icon"
                            @click="openSns(teacher.instagramUrl)"
                            style="cursor: pointer;"
                        />
                        <img
                            v-if="teacher.youtubeUrl"
                            src="@/assets/icons/youtube-blue.svg"
                            alt="YouTube"
                            class="sns-icon"
                            @click="openSns(teacher.youtubeUrl)"
                            style="cursor: pointer;"
                        />
                        <img
                            v-if="teacher.blogUrl"
                            src="@/assets/icons/naver-blue.svg"
                            alt="Blog"
                            class="sns-icon"
                            @click="openSns(teacher.blogUrl)"
                            style="cursor: pointer;"
                        />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PageTitle from '@/components/common/PageTitle.vue'
import api from '@/utils/api'

const route = useRoute()
const loading = ref(false)

// 강사 정보
const teacher = ref({
    displayName: '',
    profileImage: '',
    bio: '',
    careerSummary: '',
    teachingStyles: [],
    youtubeUrl: '',
    instagramUrl: '',
    blogUrl: ''
})

// 기본 이미지
const defaultProfileImage = new URL('@/assets/placeholder.svg', import.meta.url).href

// 강사 정보 가져오기
const fetchTeacher = async () => {
    loading.value = true
    try {
        const userId = route.params.id
        let response

        if (userId) {
            // URL에 id가 있으면 공개 프로필 조회
            response = await api.get(`/users/public/${userId}`)
            const data = response.data.data
            const teacherData = data.teacher || {}

            teacher.value = {
                displayName: teacherData.displayName || data.nickname || '강사',
                profileImage: data.profileImageUrl || defaultProfileImage,
                bio: teacherData.bio || '',
                careerSummary: teacherData.careerSummary || '',
                teachingStyles: teacherData.teachingStyles || [],
                youtubeUrl: teacherData.youtubeUrl || '',
                instagramUrl: teacherData.instagramUrl || '',
                blogUrl: teacherData.blogUrl || ''
            }
        } else {
            // URL에 id가 없으면 내 프로필 조회
            response = await api.get('/auth/me')
            const data = response.data.data
            const teacherData = data.teacher || {}

            teacher.value = {
                displayName: teacherData.displayName || data.nickname || data.name || '강사',
                profileImage: data.profileImageUrl || defaultProfileImage,
                bio: teacherData.bio || '',
                careerSummary: teacherData.careerSummary || '',
                teachingStyles: teacherData.teachingStyles || [],
                youtubeUrl: teacherData.youtubeUrl || '',
                instagramUrl: teacherData.instagramUrl || '',
                blogUrl: teacherData.blogUrl || ''
            }
        }
    } catch (err) {
        console.error('강사 정보 로딩 실패:', err)
    } finally {
        loading.value = false
    }
}

// 경력 리스트 가져오기
const getCareerList = () => {
    if (teacher.value.careerSummary) {
        return teacher.value.careerSummary.split('\n').filter(line => line.trim())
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
    fetchTeacher()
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
    background-color: #E8FFE6;
    color: #31AE61;
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
    padding: 5px 14px;
    border-radius: 4px;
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

/* Mobile Responsive */
@media (max-width: 768px) {
    /* Content Layout */
    .content-layout {
        margin-top: 40px;
        flex-direction: column;
        gap: 40px;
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

    /* Right Content */
    .right-content {
        width: 100%;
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

    .user-info__multiline {
        font-size: 18px;
        line-height: 1.5;
        letter-spacing: -0.72px;
    }

    /* Teaching Styles */
    .teaching-styles {
        gap: 10px;
    }

    .style-tag {
        padding: 10px;
        font-size: 16px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -0.64px;
        border-radius: 8px;
    }

    .style-tag__check {
        width: 12px;
        height: 10px;
    }

    /* SNS */
    .sns-icons {
        gap: 20px;
    }

    .sns-icon {
        width: 24px;
        height: 24px;
    }
}
</style>
