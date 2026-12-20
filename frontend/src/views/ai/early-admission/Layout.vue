<template>
    <PageTitle
        :title="pageTitle"
        :subtitle="pageSubtitle"
    />

    <div class="early-admission-content">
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
                        <span class="count-number">{{ ticketInfo.remaining }}</span>
                        <span class="count-unit">건</span>
                        <span class="usage-info">{{ ticketInfo.used }}회 사용/ 총 {{ ticketInfo.total }}회</span>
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

        <!-- Mobile Action Buttons -->
        <div class="mobile-action-buttons">
            <Button
                :padding="'7px 18px 7px 16px'"
                :fontSize="16"
                :fontWeight="600"
                backgroundColor="#1144FF"
                textColor="#FFFFFF"
                borderRadius="8px"
                iconPosition="left"
                iconType="chevron"
                iconColor="white"
                @click="handleUpload"
            >
                업로드하기
            </Button>
            <Button
                :padding="'7px 18px 7px 16px'"
                :fontSize="16"
                :fontWeight="600"
                backgroundColor="#FFFFFF"
                textColor="#1E1E1E"
                borderColor="#C2C2C2"
                borderStyle="solid"
                borderWidth="1px"
                borderRadius="8px"
                iconPosition="left"
                iconType="chevron"
                iconColor="blue"
                @click="handleEdit"
            >
                수정하기
            </Button>
        </div>

        <!-- Tab Menu -->
        <div class="tab-menu">
            <div
                v-for="tab in tabs"
                :key="tab.id"
                class="tab-item"
                :class="{ 'tab-item--active': isTabActive(tab.routes) }"
                @click="handleTabClick(tab.id)"
            >
                <div
                    class="tab-badge"
                    :class="{ 'tab-badge--inactive': !isTabActive(tab.routes) }"
                >
                    {{ tab.id }}
                </div>
                <span class="tab-text">{{ tab.text }}</span>
            </div>
        </div>

        <!-- Slot for page-specific content -->
        <slot></slot>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/utils/api'
import { formatRole } from '@/utils/format'
import PageTitle from '@/components/common/PageTitle.vue'
import Button from '@/components/common/Button.vue'

const router = useRouter()
const route = useRoute()

// 로딩 상태
const loading = ref(true)

// 사용자 프로필 데이터
const userProfile = ref({
    name: '',
    role: '학생',
    profileImage: null,
    school: {
        name: '',
        type: ''
    },
    entryYear: '',
    grade: ''
})

// 이용권 정보
const ticketInfo = ref({
    total: 0,
    used: 0,
    remaining: 0
})

// 기본 아바타 이미지
const defaultAvatar = new URL('@/assets/placeholder.svg', import.meta.url).href

// 프로필 데이터 로드
const fetchUserProfile = async () => {
    // 먼저 로컬스토리지에서 사용자 정보 가져오기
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
                entryYear: student?.admissionYear ? String(student.admissionYear) : '',
                grade: student?.grade ? String(student.grade) : ''
            }
        }
    } catch (err) {
        // 학생 프로필이 없는 경우 (404) - 정상적인 상황일 수 있음
        if (err.response?.status === 404) {
            console.log('학생 프로필 미등록 상태')
        } else {
            console.error('프로필 로드 실패:', err)
        }
    }
}

// 이용권 정보 로드
const fetchTicketInfo = async () => {
    try {
        const response = await api.get('/tickets/my')
        if (response.data?.success && response.data.data) {
            const stats = response.data.data.stats
            ticketInfo.value = {
                total: stats.total + stats.completed, // 전체 = 남은 것 + 사용한 것
                used: stats.completed || 0,
                remaining: stats.total || 0
            }
        }
    } catch (err) {
        console.error('이용권 정보 로드 실패:', err)
    }
}

// 등록 상태 확인
const registrationStatus = ref({
    hasRecords: false,
    hasGrades: false,
    loading: true
})

const checkRegistrationStatus = async () => {
    try {
        // 생기부 확인
        const recordsRes = await api.get('/student-profile/records')
        registrationStatus.value.hasRecords =
            (recordsRes.data?.data?.records?.length > 0) ||
            (recordsRes.data?.data?.activities?.length > 0)

        // 성적 확인 (수능/모의고사)
        const gradesRes = await api.get('/student-profile/grades')
        registrationStatus.value.hasGrades =
            (gradesRes.data?.data?.mockExamScores?.length > 0)
    } catch (err) {
        console.error('등록 상태 확인 실패:', err)
    } finally {
        registrationStatus.value.loading = false
    }
}

// 조건부 리다이렉트 (등록 여부에 따라)
const handleInitialRedirect = () => {
    const type = route.query.type || 'early'
    const subType = route.query.subType || 'record'
    const queryParams = `?type=${type}&subType=${subType}`

    // 이미 목표대학 선택 이후 페이지에 있으면 리다이렉트 안함
    const skipRoutes = ['target-university-selection', 'early-admission-university-drawer', 'analysis-report-intro']
    if (skipRoutes.includes(route.name)) {
        return
    }

    if (type === 'early') {
        // 수시: 생기부 확인
        if (!registrationStatus.value.hasRecords) {
            // 미등록 → Tab 1 (생활기록부 등록)
            if (route.name !== 'student-record-register' && route.name !== 'ai-prediction') {
                router.replace('/ai/student-record-register' + queryParams)
            }
        } else {
            // 등록됨 → Tab 2 (목표대학 선택)
            if (route.name === 'student-record-register' || route.name === 'ai-prediction') {
                router.replace('/ai/target-university-selection' + queryParams)
            }
        }
    } else {
        // 정시: 수능점수 확인
        if (!registrationStatus.value.hasGrades) {
            // 미등록 → Tab 1 (수능점수 입력)
            if (route.name !== 'suneung-score' && route.name !== 'ai-prediction') {
                router.replace('/ai/suneung-score' + queryParams)
            }
        } else {
            // 등록됨 → Tab 2 (목표대학 선택)
            if (route.name === 'suneung-score' || route.name === 'ai-prediction') {
                router.replace('/ai/target-university-selection' + queryParams)
            }
        }
    }
}

onMounted(async () => {
    loading.value = true
    await Promise.all([
        fetchUserProfile(),
        fetchTicketInfo(),
        checkRegistrationStatus()
    ])
    loading.value = false

    // 등록 여부에 따른 리다이렉트
    handleInitialRedirect()
})

// 수시/정시, 생기부/실기 구분
const admissionType = computed(() => route.query.type || 'early')
const admissionSubType = computed(() => route.query.subType || 'record')

// 동적 페이지 제목 (subType 기반)
const pageTitle = computed(() => {
    if (admissionSubType.value === 'record') {
        return '생기부 분석하기 (학종.교과전형)'
    }
    return '합격예측 분석하기 (실기전형)'
})

const pageSubtitle = computed(() => {
    if (admissionSubType.value === 'record') {
        return 'AI 기반 학종/교과 전형 분석 서비스입니다.'
    }
    return 'AI 기반 실기전형 합격 예측 서비스입니다.'
})

// 생기부 등록 탭 필요 여부 (localStorage에서 읽음)
const needsRecordTab = computed(() => {
    // 정시 실기전형에서 생기부 필요 대학을 담은 경우
    const stored = localStorage.getItem('needsRecordTab')
    return stored === 'true'
})

// 정시 실기전형인지 확인
const isRegularPractical = computed(() => {
    return admissionType.value === 'regular' && admissionSubType.value === 'practical'
})

// 동적 탭 설정
const tabs = computed(() => {
    // 정시 실기전형 && 생기부 탭 불필요 → 생활기록부 등록 탭 제외
    if (isRegularPractical.value && !needsRecordTab.value) {
        return [
            {
                id: 1,
                text: '성적 입력',
                routes: ['grade-input', 'suneung-score']
            },
            {
                id: 2,
                text: '목표 대학 선택',
                routes: ['target-university-selection']
            },
            {
                id: 3,
                text: '대학 추천&배치표',
                routes: ['target-university-selection']
            },
            {
                id: 4,
                text: '나의 대학 서랍',
                routes: ['early-admission-university-drawer', 'university-drawer']
            },
            {
                id: 5,
                text: '분석 완료',
                routes: ['analysis-report-intro']
            }
        ]
    }

    // 정시 실기전형 && 생기부 필요 대학 있음 → 6단계
    if (isRegularPractical.value && needsRecordTab.value) {
        return [
            {
                id: 1,
                text: '성적 등록',
                routes: ['student-record-register', 'student-record-modify']
            },
            {
                id: 2,
                text: '성적 입력',
                routes: ['grade-input', 'suneung-score']
            },
            {
                id: 3,
                text: '목표 대학 선택',
                routes: ['target-university-selection']
            },
            {
                id: 4,
                text: '대학 추천&배치표',
                routes: ['target-university-selection']
            },
            {
                id: 5,
                text: '나의 대학 서랍',
                routes: ['early-admission-university-drawer', 'university-drawer']
            },
            {
                id: 6,
                text: '분석 완료',
                routes: ['analysis-report-intro']
            }
        ]
    }

    // 기본 (수시 또는 정시 생기부) → 5단계
    return [
        {
            id: 1,
            text: admissionType.value === 'regular' ? '성적 등록' : '생활기록부 등록',
            routes: ['student-record-register', 'student-record-modify']
        },
        {
            id: 2,
            text: '목표 대학 선택',
            routes: ['target-university-selection']
        },
        {
            id: 3,
            text: '대학 추천&배치표',
            routes: ['target-university-selection']
        },
        {
            id: 4,
            text: '나의 대학 서랍',
            routes: ['early-admission-university-drawer', 'university-drawer']
        },
        {
            id: 5,
            text: '분석 완료',
            routes: ['analysis-report-intro']
        }
    ]
})

// 탭 활성화 확인
const isTabActive = (tabRoutes) => {
    return tabRoutes.includes(route.name)
}

// 탭 클릭 핸들러
const handleTabClick = (tabId) => {
    const queryParams = `?type=${admissionType.value}&subType=${admissionSubType.value}`

    // "분석 완료" 탭은 클릭해도 라우팅하지 않음
    const currentTabs = tabs.value
    const clickedTab = currentTabs.find(t => t.id === tabId)
    if (clickedTab?.text === '분석 완료') {
        return
    }

    // 정시 실기전형 && 생기부 탭 불필요 (5단계)
    if (isRegularPractical.value && !needsRecordTab.value) {
        const routeMap = {
            1: '/ai/suneung-score',
            2: '/ai/target-university-selection',
            3: '/ai/target-university-selection',
            4: '/ai/university-drawer',
            5: '/analysis-report/intro'
        }
        const targetRoute = routeMap[tabId]
        if (targetRoute && route.path !== targetRoute) {
            router.push(targetRoute + queryParams)
        }
        return
    }

    // 정시 실기전형 && 생기부 필요 (6단계)
    if (isRegularPractical.value && needsRecordTab.value) {
        const routeMap = {
            1: '/ai/student-record-register',
            2: '/ai/suneung-score',
            3: '/ai/target-university-selection',
            4: '/ai/target-university-selection',
            5: '/ai/university-drawer',
            6: '/analysis-report/intro'
        }
        const targetRoute = routeMap[tabId]
        if (targetRoute && route.path !== targetRoute) {
            router.push(targetRoute + queryParams)
        }
        return
    }

    // 기본 (수시 또는 정시 생기부) - 5단계
    const routeMap = {
        1: '/ai/student-record-register',
        2: '/ai/target-university-selection',
        3: '/ai/target-university-selection',
        4: '/ai/university-drawer',
        5: '/analysis-report/intro'
    }

    const targetRoute = routeMap[tabId]
    if (targetRoute && route.path !== targetRoute) {
        router.push(targetRoute + queryParams)
    }
}

const handlePurchase = () => {
    router.push('/payment/membership')
}

const handleUpload = () => {
    // 업로드 기능 - 부모 컴포넌트에서 처리하도록 emit
    console.log('Upload clicked')
}

const handleEdit = () => {
    router.push('/ai/student-record-modify')
}
</script>

<style scoped>
.early-admission-layout {
    width: 100%;
    background-color: #ffffff;
    min-height: 100vh;
    max-width: 1728px;
    margin: 0 auto;
    padding: 72px 0 120px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.early-admission-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 24px;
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
    cursor: pointer;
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

/* Mobile Action Buttons - Hidden on Desktop */
.mobile-action-buttons {
    display: none;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .early-admission-content {
        margin-top: 40px;
    }

    /* Mobile Action Buttons */
    .mobile-action-buttons {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        width: 100%;
    }

    .mobile-action-buttons :deep(button) {
        justify-content: center;
    }

    /* Profile Section */
    .profile-section {
        flex-direction: column;
        gap: 16px;
        padding: 16px;
        align-items: stretch;
    }

    .profile-avatar {
        width: 60px;
        height: 60px;
    }

    .profile-content {
        gap: 16px;
    }

    .name-badge-row {
        gap: 10px;
    }

    .user-name {
        font-size: 24px;
        letter-spacing: -0.96px;
    }

    .icon-edit {
        width: 20px;
        height: 20px;
    }

    .student-badge {
        padding: 4px 10px;
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    .school-info {
        gap: 8px;
        flex-wrap: wrap;
    }

    .info-text {
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    .info-dot {
        width: 4px;
        height: 4px;
    }

    .membership-box {
        width: 100%;
        justify-content: space-between;
        gap: 16px;
        padding: 16px;
    }

    .membership-content {
        gap: 6px;
    }

    .membership-title {
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    .membership-count {
        gap: 4px;
    }

    .count-number {
        font-size: 28px;
        letter-spacing: -1.12px;
    }

    .count-unit {
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    .usage-info {
        display: none;
    }

    .btn-purchase {
        padding: 11px 18px;
        font-size: 14px;
        letter-spacing: -0.56px;
        text-align: center;
    }

    /* Warning Box */
    .warning-box {
        padding: 16px;
        gap: 8px;
        border-radius: 8px;
    }

    .warning-icon {
        width: 18x;
        height: 18px;
    }

    .warning-text {
        font-size: 15px;
font-style: normal;
font-weight: 500;
line-height: 150%; /* 22.5px */
letter-spacing: -0.6px;
    }

    /* Tab Menu */
    .tab-menu {
        width: 100%;
        padding: 0;
        gap: 0;
        align-items: flex-start;
        justify-content: flex-start;
        flex-wrap: nowrap;
    }

    .tab-item {
        flex: 1 0 0;
        flex-direction: column;
        min-width: 0;
        height: auto;
        padding: 10px 4px;
        gap: 8px;
        transform: none !important;
        box-shadow: none;
        border: none;
        background: #ffffff;
        align-items: center;
    }

    .tab-item--active {
        box-shadow: none;
        background: #ffffff;
    }

    .tab-badge {
        width: 24px;
        height: 24px;
        padding: 10px;
        font-size: 16px;
        letter-spacing: -0.64px;
        border-radius: 30px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .tab-badge--inactive {
        background-color: #f1f1f1;
        border: 1px solid #e8e8e8;
        color: #8a8a8a;
    }

    .tab-item--active .tab-badge {
        background-color: transparent;
        border: 1px solid #1144ff;
        color: #1144ff;
    }

    .tab-text {
        font-family: 'Pretendard', sans-serif;
        font-size: 13px;
        font-weight: 600;
        letter-spacing: -0.52px;
        line-height: 1.3;
        text-align: center;
        white-space: pre-wrap;
        width: min-content;
        min-width: 100%;
    }

    .tab-item--active .tab-text {
        color: #1144ff;
    }

    .tab-item:not(.tab-item--active) .tab-text {
        color: #8a8a8a;
    }
}
</style>
