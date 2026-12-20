<template>
    <div class="page-wrapper">
        <div class="page-container">
            <!-- Page Header -->
            <div class="page-header">
                <h1 class="page-title">AI 정시분석</h1>
            </div>

            <!-- Profile Section -->
            <div v-if="!loading" class="profile-section">
                <img :src="userProfile.profileImage || defaultAvatar" alt="프로필" class="profile-avatar" />
                <div class="profile-content">
                    <div class="name-badge-row">
                        <span class="user-name">{{ userProfile.name }}</span>
                        <img src="@/assets/icons/icon-edit.svg" alt="수정" class="icon-edit" />
                        <div class="student-badge">{{ userProfile.role }}</div>
                    </div>
                    <div class="school-info">
                        <span class="info-text">{{ userProfile.school?.name }}</span>
                        <div class="info-dot"></div>
                        <span class="info-text">{{ userProfile.school?.type }}</span>
                        <div class="info-dot"></div>
                        <span class="info-text">{{ userProfile.entryYear }}년 입학</span>
                        <div class="info-dot"></div>
                        <span class="info-text">{{ userProfile.grade }}학년</span>
                    </div>
                </div>
                <div class="membership-box">
                    <div class="membership-content">
                        <p class="membership-title">현재 이용중인 이용권</p>
                        <div class="membership-count">
                            <span class="count-number">0</span>
                            <span class="count-unit">건</span>
                            <span class="usage-info">2회 사용/ 총 3회</span>
                        </div>
                    </div>
                    <button class="btn-purchase" @click="handlePurchase">이용권 구매하기</button>
                </div>
            </div>

            <!-- Warning Message -->
            <div class="warning-box">
                <img src="@/assets/icons/alert-circle.svg" alt="!" class="warning-icon" />
                <div class="warning-text">
                    유료분석은 생활기록부·성적 통합 '수정 1회'만 가능합니다. <br />
                    이후에는 무료 버전만 제공되며, 유료 리포트를 원하실 경우 이용권을 추가 결제해야 합니다. 입력 내용은 신중히 확인해 주세요.
                </div>
            </div>

            <!-- Tab Menu -->
            <div class="tab-menu">
                <div class="tab-item tab-item--active">
                    <div class="tab-badge">1</div>
                    <span class="tab-text">생활기록부 등록</span>
                </div>
                <div class="tab-item">
                    <div class="tab-badge tab-badge--inactive">2</div>
                    <span class="tab-text">목표 대학 선택</span>
                </div>
                <div class="tab-item">
                    <div class="tab-badge tab-badge--inactive">3</div>
                    <span class="tab-text">대학 추천&배치표</span>
                </div>
                <div class="tab-item">
                    <div class="tab-badge tab-badge--inactive">4</div>
                    <span class="tab-text">나의 대학 서랍</span>
                </div>
                <div class="tab-item">
                    <div class="tab-badge tab-badge--inactive">5</div>
                    <span class="tab-text">분석 완료</span>
                </div>
            </div>

            <!-- Slot for page-specific content -->
            <slot></slot>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import { formatRole } from '@/utils/format'

const router = useRouter()

// 로딩 상태
const loading = ref(true)

// 사용자 프로필 데이터
const userProfile = ref({
    name: '',
    role: '',
    profileImage: null,
    school: {
        name: '',
        type: ''
    },
    entryYear: '',
    grade: ''
})

// 기본 아바타 이미지
const defaultAvatar = new URL('@/assets/placeholder.svg', import.meta.url).href

// 프로필 데이터 로드
const fetchUserProfile = async () => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
        try {
            const user = JSON.parse(storedUser)
            userProfile.value.name = user.name || user.nickname || ''
            userProfile.value.profileImage = user.profileImageUrl
            userProfile.value.role = formatRole(user.role)
        } catch (e) {
            console.error('로컬스토리지 파싱 오류:', e)
        }
    }

    try {
        const response = await api.get('/student-profile')
        if (response.data?.success && response.data.data) {
            const { user, student } = response.data.data

            userProfile.value = {
                name: user?.name || userProfile.value.name || '',
                role: formatRole(user?.role) || userProfile.value.role,
                profileImage: user?.profileImageUrl || userProfile.value.profileImage,
                school: {
                    name: student?.schoolName || '',
                    type: student?.schoolType || ''
                },
                entryYear: student?.targetYear ? String(student.targetYear - (student.grade || 1) + 1) : '',
                grade: student?.grade ? String(student.grade) : ''
            }
        }
    } catch (err) {
        console.error('프로필 로드 실패:', err)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchUserProfile()
})

const handlePurchase = () => {
    router.push('/payment/membership')
}
</script>

<style scoped>
/* Page Wrapper */
.page-wrapper {
    width: 100%;
    background-color: #ffffff;
    min-height: 100vh;
}

.page-container {
    display: flex;
    flex-direction: column;
    gap: 24px;
    max-width: 1728px;
    margin: 0 auto;
    padding: 72px 0 120px 0;
}

/* Page Header */
.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.page-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 56px;
    line-height: 1.3;
    letter-spacing: -2.24px;
    color: #0f0f0f;
    margin: 0;
}

/* Profile Section */
.profile-section {
    display: flex;
    gap: 20px;
    align-items: flex-start;
    justify-content: flex-end;
    width: 100%;
    padding: 20px;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    background-color: #ffffff;
}

.profile-avatar {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
}

.profile-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.name-badge-row {
    display: flex;
    gap: 20px;
    align-items: center;
}

.user-name {
    font-family: 'Pretendard', sans-serif;
    font-weight: 700;
    font-size: 32px;
    line-height: 1.3;
    letter-spacing: -1.28px;
    color: #0f0f0f;
    text-transform: uppercase;
}

.icon-edit {
    width: 24px;
    height: 24px;
    cursor: pointer;
}

.student-badge {
    padding: 5px 14px;
    background-color: #e3e9ff;
    border-radius: 26px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #1144ff;
}

.school-info {
    display: flex;
    gap: 10px;
    align-items: center;
}

.info-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0f0f0f;
    text-transform: uppercase;
}

.info-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: #c2c2c2;
}

.membership-box {
    display: flex;
    gap: 40px;
    align-items: center;
    padding: 10px 20px;
    background-color: rgba(217, 217, 255, 0.5);
    border-radius: 12px;
    flex-shrink: 0;
}

.membership-content {
    display: flex;
    flex-direction: column;
    gap: 8px;
    justify-content: center;
    height: 100%;
}

.membership-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0f0f0f;
    text-transform: uppercase;
    margin: 0;
}

.membership-count {
    display: flex;
    gap: 6px;
    align-items: flex-end;
}

.count-number {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 36px;
    line-height: 1;
    letter-spacing: -1.44px;
    color: #1144ff;
    text-transform: uppercase;
}

.count-unit {
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.6;
    letter-spacing: -0.64px;
    color: #0f0f0f;
    text-transform: uppercase;
}

.usage-info {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -0.56px;
    color: #929dc5;
    text-transform: uppercase;
}

.btn-purchase {
    padding: 11px 18px;
    background-color: #1144ff;
    border: none;
    border-radius: 6px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #ffffff;
    cursor: pointer;
    transition: background-color 0.2s;
    white-space: nowrap;
}

.btn-purchase:hover {
    background-color: #0d35cc;
}

/* Warning Box */
.warning-box {
    width: 100%;
    background-color: #fff3f3;
    border: 1px solid #f3dbdb;
    border-radius: 12px;
    padding: 24px;
    display: flex;
    gap: 10px;
    align-items: flex-start;
}

.warning-icon {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    align-self: center;
    filter: invert(42%) sepia(72%) saturate(4842%) hue-rotate(337deg) brightness(97%) contrast(91%);
}

.warning-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #e85555;
}

/* Tab Menu */
.tab-menu {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 30px;
    width: 1320px;
    padding: 40px 0;
    margin: 0 auto;
}

.tab-item {
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: center;
    width: 240px;
    height: 72px;
    padding: 24px;
    border-radius: 8px;
    border: 1px solid #e8e8e8;
    background-color: #ffffff;
    box-shadow: 0px 10px 20px 0px rgba(0, 0, 0, 0.1);
    transition: all 0.3s;
}

.tab-item--active {
    background-color: #345ef8;
    border-color: #345ef8;
    box-shadow: 0px 40px 40px 0px rgba(109, 140, 255, 0.4);
    transform: translateY(-20px);
}

.tab-badge {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 10px;
    border-radius: 30px;
    border: 1px solid #ffffff;
    background-color: transparent;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #ffffff;
}

.tab-badge--inactive {
    background-color: #f1f1f1;
    border-color: #e8e8e8;
    color: #8a8a8a;
}

.tab-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1;
    letter-spacing: -0.8px;
    color: #ffffff;
}

.tab-item:not(.tab-item--active) .tab-text {
    color: #8a8a8a;
}
</style>
