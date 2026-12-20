<template>
  <PageContainer :gap="0" :mobileGap="0">
    <PageTitle v-if="!isPdfMode" :title="title" :subtitle="description" class="page-title"/>
    <div v-if="!isPdfMode" class="profile-section-wrapper">
      <!-- Profile Section -->
      <div v-if="!loading" class="profile-section">
        <img :src="userProfile.profileImage || defaultAvatar" alt="프로필" class="profile-avatar" />
        <div class="profile-content">
          <div class="name-badge-row">
            <span class="user-name">{{ userProfile.name || '홍길동' }}</span>
            <img :src="editIcon" alt="수정" class="icon-edit" />
            <div class="student-badge">{{ userProfile.role || '학생' }}</div>
          </div>
          <div class="school-info">
            <span class="info-text">{{ userProfile.school?.name || '샘플고등학교' }}</span>
            <div class="info-dot"></div>
            <span class="info-text">{{ userProfile.school?.type || '일반고' }}</span>
            <div class="info-dot"></div>
            <span class="info-text">{{ userProfile.entryYear || '2025' }}년 입학</span>
            <div class="info-dot"></div>
            <span class="info-text">{{ userProfile.grade || '1' }}학년</span>
          </div>
        </div>
      </div>

    </div>

  </PageContainer>

  <!-- Report Cover -->
  <div class="report-cover-wrapper">
    <div class="report-cover">
      <div class="report-cover-content">
        <!-- Logo -->
        <div class="cover-logo">
          <img :src="logoIcon" alt="미대입시 플랫폼" class="logo-image" />
        </div>

        <!-- Title -->
        <div class="cover-title">
          <p class="subtitle">{{ reportSubtitle }}</p>
          <h2 class="main-title">{{ reportTitle }}</h2>
        </div>

      </div>

    </div>
    <!-- Bottom Card -->
    <div class="cover-bottom-card">
      <div class="cover-bottom-card-content">
        <div class="card-content">
          <p class="university-name">{{ universityName }}</p>
          <div class="student-info">
            <span class="school-name">{{ schoolName }}</span>
            <span class="grade">{{ studentGrade }}</span>
            <div class="info-dot-small"></div>
            <span class="admission-type">{{ admissionType }}</span>
          </div>
        </div>
        <div class="symbol-logo">
          <img :src="symbolIcon" alt="심볼" class="symbol-image" />
        </div>

      </div>
    </div>
  </div>
  <!-- Tab Navigation -->
  <div v-if="!isPdfMode" class="tab-section">
    <div class="tabs">
      <div v-for="tab in tabs" :key="tab.value" class="tab-wrapper" :class="{ 'has-submenu': tab.submenu }">
        <button class="tab-item" :class="{ active: activeTab === tab.value }" @click="handleTabClick(tab.value)">
          {{ tab.label }}
        </button>
        <!-- Submenu -->
        <div v-if="tab.submenu" class="submenu">
          <button v-for="subItem in tab.submenu" :key="subItem.value" class="submenu-item"
            :class="{ active: activeSubTab === subItem.value }" @click="handleTabClick(subItem.value)">
            {{ subItem.label }}
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Content Router View -->
  <router-view class="content-router-view" />

  <!-- Navigation Buttons -->
  <NavigationButtons v-if="!isPdfMode" @prev="handlePrev" @next="handleNext" />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavigationButtons from './NavigationButtons.vue'
import api from '@/utils/api'
import { formatRole, formatAdmissionType } from '@/utils/format'
import PageTitle from '@/components/common/PageTitle.vue'
import PageContainer from './components/PageContainer.vue'

const route = useRoute()
const router = useRouter()

// PDF 모드 (Puppeteer에서 캡처 시 불필요한 요소 숨김)
const isPdfMode = computed(() => route.query.pdf === 'true')

// 로딩 상태
const loading = ref(true)

// 리포트 데이터
const reportData = ref(null)

const props = defineProps({
  title: {
    type: String,
    default: 'AI 분석 리포트'
  },
  description: {
    type: String,
    default: '미대입시 플랫폼 설명'
  }
})

// 리포트 정보 (API 데이터 우선, 없으면 기본값)
const reportSubtitle = computed(() => {
  if (!reportData.value) return '수시전형'
  return formatAdmissionType(reportData.value.admissionType) || '수시전형'
})

const reportTitle = computed(() => '합격예측 리포트 +생기부 분석')

const universityName = computed(() => {
  if (!reportData.value) return ''
  const uniName = reportData.value.universityName || ''
  const dept = reportData.value.department || ''
  return dept ? `${uniName} ${dept}` : uniName
})

const schoolName = computed(() => {
  return userProfile.value.school?.name || ''
})

const studentGrade = computed(() => {
  if (!userProfile.value.grade) return ''
  return `${userProfile.value.grade}학년`
})

const admissionType = computed(() => {
  if (!reportData.value) return '수시전형'
  return formatAdmissionType(reportData.value.admissionType) || '수시전형'
})

// 사용자 프로필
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

// 리포트 데이터 로드
const fetchReportData = async () => {
  const reportId = route.query.reportId
  if (!reportId) {
    console.warn('reportId가 없습니다.')
    return
  }

  try {
    const response = await api.get(`/ai-reports/${reportId}`)
    if (response.data?.success) {
      reportData.value = response.data.data
    }
  } catch (err) {
    console.error('리포트 로드 실패:', err)
  }
}

onMounted(() => {
  fetchUserProfile()
  fetchReportData()
})

const allTabs = [
  { value: 'intro', label: '인트로', path: '/analysis-report/intro', isPremium: false },
  { value: 'part1', label: 'Part 1. 통합평가', path: '/analysis-report/part1', isPremium: false },
  { value: 'part2', label: 'Part 2. 교과 · 성적 세부 분석', path: '/analysis-report/part2', isPremium: false },
  {
    value: 'part3',
    label: 'Part3. 생활기록부 진단, 보완',
    path: '/analysis-report/part3',
    isPremium: true,
    submenu: [
      { value: 'autonomous-activity', label: '자율활동', path: '/analysis-report/part3/autonomous-activity' },
      { value: 'club-activity', label: '동아리 활동', path: '/analysis-report/part3/club-activity' },
      { value: 'career-activity', label: '진로활동', path: '/analysis-report/part3/career-activity' }
    ]
  },
  {
    value: 'part4',
    label: 'Part4. 교과 · 세부능력 분석',
    path: '/analysis-report/part4',
    isPremium: true,
    submenu: [
      { value: 'subject-details', label: '세부능력 특기사항', path: '/analysis-report/part4/subject-details' },
      { value: 'behavioral-diagnosis', label: '행동유형 종합진단', path: '/analysis-report/part4/behavioral-diagnosis' }
    ]
  },
  { value: 'part5', label: 'Part5. 지원학교 맞춤 심화 비교', path: '/analysis-report/part5', isPremium: true }
]

// 무료 리포트인지 확인
const isFreeReport = computed(() => {
  return reportData.value?.reportType === 'free'
})

// 무료 리포트는 Part2까지만 표시
const tabs = computed(() => {
  if (isFreeReport.value) {
    return allTabs.filter(tab => !tab.isPremium)
  }
  return allTabs
})

// 현재 활성 탭을 라우트에서 가져오기
const activeTab = computed(() => {
  const currentPath = route.path
  // 서브메뉴 경로 확인
  if (currentPath.includes('/part3/')) {
    return 'part3'
  }
  if (currentPath.includes('/part4/')) {
    return 'part4'
  }
  const tab = tabs.value.find(t => t.path === currentPath)
  return tab ? tab.value : 'intro'
})

// 현재 활성 서브탭
const activeSubTab = computed(() => {
  const currentPath = route.path
  for (const tab of tabs.value) {
    if (tab.submenu) {
      const subItem = tab.submenu.find(s => s.path === currentPath)
      if (subItem) return subItem.value
    }
  }
  return null
})

const handleTabClick = (value) => {
  const reportId = route.query.reportId

  // 먼저 메인 탭에서 찾기
  const tab = tabs.value.find(t => t.value === value)
  if (tab) {
    router.push({
      path: tab.path,
      query: reportId ? { reportId } : {}
    })
    return
  }

  // 서브메뉴에서 찾기
  for (const mainTab of tabs.value) {
    if (mainTab.submenu) {
      const subItem = mainTab.submenu.find(s => s.value === value)
      if (subItem) {
        router.push({
          path: subItem.path,
          query: reportId ? { reportId } : {}
        })
        return
      }
    }
  }
}

const handlePrev = () => {
  const currentIndex = tabs.value.findIndex(t => t.value === activeTab.value)
  if (currentIndex > 0) {
    const reportId = route.query.reportId
    router.push({
      path: tabs.value[currentIndex - 1].path,
      query: reportId ? { reportId } : {}
    })
  }
}

const handleNext = () => {
  const currentIndex = tabs.value.findIndex(t => t.value === activeTab.value)
  const reportId = route.query.reportId

  // Part2에서 다음으로 갈 때, 무료 리포트는 프로모 페이지로
  if (activeTab.value === 'part2' && isFreeReport.value) {
    router.push({
      path: '/analysis-report/premium-promo',
      query: reportId ? { reportId } : {}
    })
    return
  }

  // 일반적인 다음 탭 이동 (마지막 탭이 아닐 때)
  if (currentIndex < tabs.value.length - 1) {
    router.push({
      path: tabs.value[currentIndex + 1].path,
      query: reportId ? { reportId } : {}
    })
  }
}

// 아이콘
const defaultAvatar = new URL('@/assets/placeholder.svg', import.meta.url).href
const editIcon = new URL('@/assets/icons/icon-edit.svg', import.meta.url).href
const logoIcon = new URL('@/assets/placeholder.svg', import.meta.url).href
const symbolIcon = new URL('@/assets/placeholder.svg', import.meta.url).href
</script>

<style scoped>
.page-title {
  padding: 72px 0 52px 0;
  margin: 0;
}

/* Profile Section */
.profile-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 80px;
}

.profile-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-content {
  flex: 1;
  display: flex;
  gap: 20px;
}

.name-badge-row {
  display: flex;
  align-items: center;
  gap: 16px;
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
  background-color: #e3e9ff;
  border-radius: 26px;
  padding: 5px 14px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #1144ff;
}

.school-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.info-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  text-transform: uppercase;
  white-space: nowrap;
}

.info-dot {
  width: 6px;
  height: 6px;
  background-color: #8a8a8a;
  border-radius: 50%;
}

/* Report Cover */
.report-cover-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 830px;
  background-image: url('@/assets/placeholder.svg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
  overflow: hidden;
}

.report-cover {
  max-width: 1728px;
  min-width: 1728px;
  margin: 0 auto;
  width: 100%;
}

.report-cover-content {
  padding-top: 96px;
  display: flex;
  flex-direction: column;
  gap: 121px;
}

.logo-image {
  width: 331px;
  height: 57px;
}

.cover-title {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.subtitle {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #5352e8;
  margin: 0;
}

.main-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 800;
  font-size: 64px;
  line-height: 1.2;
  letter-spacing: -5.76px;
  color: #191919;
  margin: 0;
}

.cover-bottom-card {
  backdrop-filter: blur(150px);
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0px -80px 100px 0px rgba(87, 87, 166, 0.18);
  padding: 40px 0;
  display: flex;
  align-items: center;
  gap: 40px;
}

.cover-bottom-card-content {
  max-width: 1728px;
  min-width: 1728px;
  margin: 0 auto;
  width: 100%;
  display: flex;
}

.card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.university-name {
  font-family: 'SUIT', 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #3331ff;
  margin: 0;
}

.student-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.school-name,
.grade {
  font-family: 'SUIT', 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 40px;
  line-height: 1.2;
  letter-spacing: -3.6px;
  color: #2f2f2f;
}

.admission-type {
  font-family: 'SUIT', 'Pretendard', sans-serif;
  font-weight: 300;
  font-size: 40px;
  line-height: 1.2;
  letter-spacing: -3.6px;
  color: #2f2f2f;
}

.info-dot-small {
  width: 15px;
  height: 15px;
  background-color: #504FFB;
  border-radius: 50%;
}

.symbol-logo {
  width: 128px;
  height: 142px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.symbol-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Tab Navigation */
.tab-section {
  display: flex;
  justify-content: center;
  position: sticky;
  top: 130px;
  background-color: #ffffff;
  z-index: 100;
  margin: 40px 0;
}

.tabs {
  display: flex;
  gap: 40px;
  align-items: center;
}

.tab-item {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 16px 0;
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.72px;
  color: #585858;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.tab-item.active {
  border-bottom-color: #5352e8;
  color: #504ffb;
  font-weight: 600;
}

/* Tab Wrapper with Submenu */
.tab-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.tab-wrapper.has-submenu:hover .submenu {
  display: flex;
  opacity: 1;
  visibility: visible;
}

/* Submenu */
.submenu {
  position: absolute;
  top: 100%;
  left: 0;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 200px;
  padding: 8px 0;
  margin-top: 8px;
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s ease;
  z-index: 100;
}

.submenu-item {
  background: none;
  border: none;
  padding: 12px 20px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.48px;
  color: #585858;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  white-space: nowrap;
}

.submenu-item:hover {
  background-color: #f7f8fb;
  color: #504ffb;
}

.submenu-item.active {
  color: #504ffb;
  font-weight: 600;
  background-color: #f7f8fb;
}

/* Mobile Responsive */
@media (max-width: 768px) {

  .page-title {
    padding: 72px 20px 40px 20px;
}
  .content-router-view {
    width: 100%;
    padding: 0 20px;
  }

  .profile-section-wrapper {
    width: 100%;
    padding: 0 20px 40px 20px;
  }

  /* Profile Section - Figma 디자인대로 */
  .profile-section {
    border-radius: 12px;
    padding: 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    margin-bottom: 0;
  }

  .profile-avatar {
    width: 72px;
    height: 72px;
  }

  .profile-content {
    width: 100%;
    flex-direction: column;
    gap: 20px;
  }

  .name-badge-row {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .student-badge {
    background-color: #e3e9ff;
    border-radius: 26px;
    padding: 5px 14px;
    font-size: 16px;
    letter-spacing: -0.64px;
    color: #1144ff;
  }

  .user-name {
    font-size: 32px;
    letter-spacing: -1.28px;
    line-height: 1.3;
  }

  .icon-edit {
    width: 24px;
    height: 24px;
  }

  .school-info {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .info-text {
    font-size: 18px;
    letter-spacing: -0.72px;
    font-weight: 500;
    line-height: 1.3;
  }

  .info-dot {
    display: block;
    width: 6px;
    height: 6px;
    background-color: #8a8a8a;
    border-radius: 50%;
  }

  /* Report Cover */
  .report-cover-wrapper {
    width: 100%;
    overflow: hidden;
    height: 190px;
  }

  .report-cover-content {
    padding-top: 22px;
    gap: 40px;
  }

  .logo-image {
    width: 76px;
    height: 13px;
  }

  .report-cover {
    width: 100%;
    min-width: 100%;
    height: auto;
    padding: 0 20px;
  }

  .cover-bottom-card-content {
    min-width: 100%;
    width: 100%;
  }

  .cover-title {
    gap: 2px;
  }

  .subtitle {
    font-size: 11px;
    letter-spacing: -1.8px;
  }

  .main-title {
    font-size: 15px;
    letter-spacing: -2.52px;
  }

  .cover-bottom-card {
    padding: 9px 20px;
    flex-direction: column;
    gap: 16px;
  }

  .card-content {
    gap: 4.5px;
  }

  .university-name {
    font-size: 11px;
    letter-spacing: -1.8px;
  }

  .student-info {
    gap: 8px;
    flex-wrap: wrap;
  }

  .school-name,
  .grade {
    font-size: 9px;
    letter-spacing: -1.44px;
  }

  .admission-type {
    font-size: 9px;
    letter-spacing: -1.44px;
  }

  .info-dot-small {
    width: 3px;
    height: 3px;
  }

  .symbol-logo {
    width: 29px;
    height: 32px;
  }

  /* Tab Navigation */
  .tab-section {
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    width: 100%;
    scrollbar-width: none;
    -ms-overflow-style: none;
    position: sticky;
    top: 100px;
    background-color: #ffffff;
    z-index: 100;
  }

  .tab-section::-webkit-scrollbar {
    display: none;
  }

  .tabs {
    gap: 10px;
    padding: 6px 20px;
    justify-content: flex-start;
    min-width: max-content;
  }

  .tab-item {
    padding: 16px 0;
    font-size: 14px;
    letter-spacing: -0.42px;
    line-height: 1.2;
  }

  .tab-item.active {
    font-weight: 600;
    color: #504ffb;
    border-bottom-color: #5352e8;
  }

  /* Submenu - 모바일에서는 숨김 */
  .submenu {
    display: none !important;
  }
}
</style>
