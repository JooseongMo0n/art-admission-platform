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
                        <img :src="academy.profileImage" alt="프로필" />
                    </div>
                    <div class="profile-card__info">
                        <div class="profile-card__badge">
                            <span class="badge-label">학원</span>
                        </div>
                        <h2 class="profile-card__name">{{ academy.name }}</h2>
                    </div>
                </div>

                <div class="profile-card__section">
                    <p class="profile-card__section-label">학원 정보</p>
                    <p class="profile-card__section-text">{{ academy.name }}</p>
                </div>

                <div class="profile-card__section" v-if="academy.address">
                    <p class="profile-card__section-label">주소</p>
                    <p class="profile-card__section-address-text">{{ academy.address }}</p>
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
                    <p class="user-info__label">학원명</p>
                    <p class="user-info__value">{{ academy.name }}</p>
                </div>

                <div class="user-info__field" v-if="academy.shortIntro">
                    <p class="user-info__label">한 줄 소개</p>
                    <p class="user-info__value">{{ academy.shortIntro }}</p>
                </div>

                <div class="user-info__field" v-if="academy.websiteUrl">
                    <p class="user-info__label">홈페이지</p>
                    <p class="user-info__value user-info__value--link" @click="openSns(academy.websiteUrl)">{{ academy.websiteUrl }}</p>
                </div>

                <div class="user-info__field user-info__field--sns" v-if="academy.instagramUrl || academy.youtubeUrl || academy.blogUrl">
                    <p class="user-info__label">SNS</p>
                    <div class="sns-icons">
                        <img
                            v-if="academy.instagramUrl"
                            src="@/assets/icons/instagram-blue.svg"
                            alt="Instagram"
                            class="sns-icon"
                            @click="openSns(academy.instagramUrl)"
                            style="cursor: pointer;"
                        />
                        <img
                            v-if="academy.youtubeUrl"
                            src="@/assets/icons/youtube-blue.svg"
                            alt="YouTube"
                            class="sns-icon"
                            @click="openSns(academy.youtubeUrl)"
                            style="cursor: pointer;"
                        />
                        <img
                            v-if="academy.blogUrl"
                            src="@/assets/icons/naver-blue.svg"
                            alt="Blog"
                            class="sns-icon"
                            @click="openSns(academy.blogUrl)"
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

// 학원 정보
const academy = ref({
    name: '',
    profileImage: '',
    address: '',
    shortIntro: '',
    websiteUrl: '',
    instagramUrl: '',
    youtubeUrl: '',
    blogUrl: ''
})

// 기본 이미지
const defaultProfileImage = new URL('@/assets/placeholder.svg', import.meta.url).href

// 학원 정보 가져오기
const fetchAcademy = async () => {
    loading.value = true
    try {
        const userId = route.params.id
        let response

        if (userId) {
            // URL에 id가 있으면 공개 프로필 조회
            response = await api.get(`/users/public/${userId}`)
            const data = response.data.data
            const academyData = data.academy || {}

            academy.value = {
                name: academyData.name || data.nickname || '학원',
                profileImage: data.profileImageUrl || defaultProfileImage,
                address: academyData.address || '',
                shortIntro: academyData.description || '',
                websiteUrl: academyData.websiteUrl || '',
                instagramUrl: academyData.instagramUrl || '',
                youtubeUrl: academyData.youtubeUrl || '',
                blogUrl: academyData.blogUrl || ''
            }
        } else {
            // URL에 id가 없으면 내 프로필 조회
            response = await api.get('/academy/profile')
            const data = response.data.data

            academy.value = {
                name: data.name || '학원',
                profileImage: data.logoUrl || defaultProfileImage,
                address: data.address || '',
                shortIntro: data.shortIntro || data.description || '',
                websiteUrl: data.websiteUrl || '',
                instagramUrl: data.instagramUrl || '',
                youtubeUrl: data.youtubeUrl || '',
                blogUrl: data.blogUrl || ''
            }
        }
    } catch (err) {
        console.error('학원 정보 로딩 실패:', err)
    } finally {
        loading.value = false
    }
}

// SNS 링크 열기
const openSns = (url) => {
    if (url) {
        window.open(url, '_blank')
    }
}

onMounted(() => {
    fetchAcademy()
})
</script>

<style scoped>
/* Content Layout */
.content-layout {
  display: flex;
  gap: 60px;
  align-items: flex-start;
}

/* Sidebar */
.sidebar {
  width: 340px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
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
    border-bottom: 1px solid #E8E8E8;
}

.profile-card__avatar {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    background-color: #F7F8FB;
}

.profile-card__avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.profile-card__info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.profile-card__badge {
    display: inline-flex;
    align-self: flex-start;
}

.badge-label {
    background-color: #FFD096;
    color: #FF5B02;
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
    padding: 5px 14px;
    border-radius: 4px;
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

.profile-card__section {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.profile-card__section-label {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #404040;
    margin: 0;
    text-transform: uppercase;
}

.profile-card__section-address-text {
    color: #0F0F0F;
font-size: 16px;
font-weight: 400;
line-height: 130%;
letter-spacing: -0.64px;
}

.profile-card__section-text {
    font-size: 20px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.64px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

.profile-card__edit-text {
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #333333;
}

.profile-card__edit-icon {
    width: 24px;
    height: 24px;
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
    gap: 20px;
    width: 550px;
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

    .profile-card__name {
        font-size: 24px;
        font-weight: 600;
        line-height: 1.3;
        letter-spacing: -0.96px;
    }

    .profile-card__section-label {
        font-size: 15px;
        font-weight: 600;
        line-height: 1.3;
        letter-spacing: -0.6px;
    }

    .profile-card__section-text {
        font-size: 20px;
        font-weight: 400;
        line-height: 1.3;
        letter-spacing: -0.8px;
    }

    .profile-card__section-address-text {
        font-size: 16px;
        font-weight: 400;
        line-height: 1.3;
        letter-spacing: -0.64px;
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

    .sns-icons {
        gap: 20px;
    }

    .sns-icon {
        width: 24px;
        height: 24px;
    }
}
</style>
