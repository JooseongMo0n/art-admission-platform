<template>
  <div class="page-wrapper">
    <div class="page-container">
      <!-- Page Header -->
      <div class="page-header">
        <h1 class="page-title">성적</h1>
        <p class="page-desc">
          학년 · 학기별 성적을 입력해 관리하세요. 이미 AI 분석하기에서 입력한 성적은 자동으로 불러와 집니다.
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <p>로딩 중...</p>
      </div>

      <!-- Profile Card -->
      <div v-else class="profile-card">
        <div class="profile-content">
          <img :src="userProfile?.profileImageUrl || defaultAvatar" alt="Profile" class="profile-image" />
          <div class="profile-name-section">
            <div class="name-row">
              <p class="profile-name">{{ userProfile?.name }}</p>
              <img src="@/assets/icons/icon-edit.svg" alt="수정" class="chevron-icon" @click="goToProfileEdit" />
            </div>
            <div class="student-label">학생</div>
          </div>
          <div class="school-info">
            <p class="school-info-text">{{ studentProfile?.schoolName }}</p>
            <div v-if="schoolTypeLabel" class="dot-separator"></div>
            <p v-if="schoolTypeLabel" class="school-info-text">{{ schoolTypeLabel }}</p>
            <div v-if="enrollmentYear" class="dot-separator"></div>
            <p v-if="enrollmentYear" class="school-info-text">{{ enrollmentYear }}</p>
            <div v-if="gradeLabel" class="dot-separator"></div>
            <p v-if="gradeLabel" class="school-info-text">{{ gradeLabel }}</p>
          </div>
        </div>
      </div>

      <!-- Content Section -->
      <div class="content-section">
        <!-- 학생부교과 성적 -->
        <div class="grade-section">
          <div class="section-header">
            <h2 class="section-title">학생부교과 성적</h2>
          </div>

          <div class="grade-table">
            <div class="grade-header-row">
              <div class="semester-cell">1학년 1학기</div>
              <div class="semester-cell">1학년 2학기</div>
              <div class="semester-cell">2학년 1학기</div>
              <div class="semester-cell">2학년 2학기</div>
              <div class="semester-cell">3학년 1학기</div>
              <div class="semester-cell">3학년 2학기</div>
            </div>

            <div class="grade-button-row">
              <div v-for="semester in semesters" :key="semester" class="button-cell">
                <button
                  v-if="hasGrade(semester)"
                  class="view-button"
                  @click="handleViewGrade(semester)"
                >
                  보기
                </button>
                <button
                  v-else
                  class="register-button"
                  @click="handleRegister(semester)"
                >
                  등록
                </button>
              </div>
            </div>
          </div>

          <p class="section-note">* 성적 기준: 국영수사과(한국사포함)</p>
        </div>

        <!-- 수능/모의고사 성적 -->
        <div class="exam-section">
          <div class="section-header">
            <h2 class="section-title">수능/모의고사 성적</h2>
          </div>

          <div class="filter-row">
            <div class="select-wrapper">
              <select v-model="selectedYear" class="select-input">
                <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}년</option>
              </select>
              <img src="@/assets/icons/icon-dropdown-gray.svg" alt="" class="select-arrow" />
            </div>
            <div class="select-wrapper">
              <select v-model="selectedGrade" class="select-input">
                <option value="1">1학년</option>
                <option value="2">2학년</option>
                <option value="3">3학년</option>
              </select>
              <img src="@/assets/icons/icon-dropdown-gray.svg" alt="" class="select-arrow" />
            </div>
          </div>

          <div class="exam-table">
            <div class="exam-header-row">
              <div v-for="exam in examMonths" :key="exam.key" class="exam-cell">
                <template v-if="exam.key === 'sat'">
                  <p class="exam-name">{{ selectedYear }}학년도</p>
                  <p class="exam-name">대학수학능력시험</p>
                </template>
                <template v-else>
                  <p class="exam-name">{{ exam.name }}</p>
                  <p class="exam-date">{{ exam.month }}월</p>
                </template>
              </div>
            </div>

            <div class="exam-button-row">
              <div v-for="exam in examMonths" :key="exam.key" class="button-cell">
                <button
                  v-if="hasMockExam(exam.month)"
                  class="view-button"
                  @click="handleViewExam(exam.key, exam.month)"
                >
                  보기
                </button>
                <button
                  v-else
                  class="register-button"
                  @click="handleRegisterExam(exam.key, exam.month)"
                >
                  등록
                </button>
              </div>
            </div>
          </div>

          <p class="section-note">* 성적 기준: 국영수사과(한국사포함)</p>
        </div>

        <!-- Navigation Buttons -->
        <div class="navigation-buttons">
          <Button
            padding="10px 18px 10px 15px"
            :fontSize="24"
            fontWeight="600"
            backgroundColor="#FFFFFF"
            textColor="#1144FF"
            borderStyle="solid"
            borderWidth="1px"
            borderColor="#1144FF"
            borderRadius="6px"
            iconPosition="left"
            iconType="arrow"
            :gap="8"
            @click="handlePrevious"
          >
            이전으로
          </Button>
          <Button
            padding="10px 15px 10px 18px"
            :fontSize="24"
            fontWeight="600"
            backgroundColor="#FFFFFF"
            textColor="#1144FF"
            borderStyle="solid"
            borderWidth="1px"
            borderColor="#1144FF"
            borderRadius="6px"
            iconPosition="right"
            iconType="arrow"
            :gap="8"
            @click="handleNext"
          >
            다음으로
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import Button from '@/components/common/Button.vue'
import defaultAvatar from '@/assets/placeholder.svg'

const router = useRouter()

// 사용자 프로필 데이터
const userProfile = ref(null)
const studentProfile = ref(null)
const loading = ref(true)

// 성적 데이터
const grades = ref([])
const mockExamScores = ref([])
const subjectScores = ref([])

// 필터
const currentYear = new Date().getFullYear()
const selectedYear = ref(currentYear.toString())
const selectedGrade = ref('1')

// 연도 옵션 (현재 연도 ~ 현재 연도-5)
const yearOptions = computed(() => {
  const years = []
  for (let i = 0; i < 5; i++) {
    years.push((currentYear - i).toString())
  }
  return years
})

// 학기 목록
const semesters = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2']

// 모의고사 월 목록
const examMonths = [
  { key: 'march', name: '3월 모의고사', month: 3 },
  { key: 'april', name: '4월 모의고사', month: 4 },
  { key: 'may', name: '5월 모의고사', month: 5 },
  { key: 'june', name: '6월 모의고사', month: 6 },
  { key: 'july', name: '7월 모의고사', month: 7 },
  { key: 'august', name: '8월 모의고사', month: 8 },
  { key: 'september', name: '9월 모의고사', month: 9 },
  { key: 'october', name: '10월 모의고사', month: 10 },
  { key: 'sat', name: '대학수학능력시험', month: 11 }
]

// 프로필 정보 가져오기
const fetchProfile = async () => {
  try {
    const response = await api.get('/student-profile')
    if (response.data.success) {
      userProfile.value = response.data.data.user
      studentProfile.value = response.data.data.student
    }
  } catch (err) {
    console.error('프로필 로딩 실패:', err)
  }
}

// 성적 데이터 가져오기
const fetchGrades = async () => {
  try {
    const response = await api.get('/student-profile/grades')
    if (response.data.success) {
      grades.value = response.data.data.grades || []
      mockExamScores.value = response.data.data.mockExamScores || []
      subjectScores.value = response.data.data.subjectScores || []
    }
  } catch (err) {
    console.error('성적 로딩 실패:', err)
  }
}

// 해당 학기에 성적이 있는지 확인 (subjectScores 기준)
const hasGrade = (semester) => {
  // semester format: "1-1", "1-2", "2-1", "2-2", "3-1", "3-2"
  const [yearStr, semStr] = semester.split('-')
  const year = parseInt(yearStr)
  const sem = parseInt(semStr)
  return subjectScores.value.some(s => s.year === year && s.semester === sem)
}

// 해당 모의고사에 성적이 있는지 확인
const hasMockExam = (month) => {
  const year = parseInt(selectedYear.value)
  const gradeNum = parseInt(selectedGrade.value)
  return mockExamScores.value.some(m =>
    m.year === year &&
    m.grade === gradeNum &&
    new Date(m.examDate).getMonth() + 1 === month
  )
}

// 해당 모의고사 성적 가져오기
const getMockExam = (month) => {
  const year = parseInt(selectedYear.value)
  const gradeNum = parseInt(selectedGrade.value)
  return mockExamScores.value.find(m =>
    m.year === year &&
    m.grade === gradeNum &&
    new Date(m.examDate).getMonth() + 1 === month
  )
}

// 필터된 모의고사 성적
const filteredMockExams = computed(() => {
  const year = parseInt(selectedYear.value)
  const gradeNum = parseInt(selectedGrade.value)
  return mockExamScores.value.filter(m => m.year === year && m.grade === gradeNum)
})

// 학교 유형 표시
const schoolTypeLabel = computed(() => {
  const types = {
    general: '일반고',
    special: '특목고',
    autonomous: '자율고',
    vocational: '특성화고',
    art: '예술고'
  }
  return types[studentProfile.value?.schoolType] || studentProfile.value?.schoolType || ''
})

// 학년 표시
const gradeLabel = computed(() => {
  return studentProfile.value?.grade ? `${studentProfile.value.grade}학년` : ''
})

// 입학년도 표시
const enrollmentYear = computed(() => {
  if (!studentProfile.value?.targetYear || !studentProfile.value?.grade) return ''
  const year = studentProfile.value.targetYear - 3 + studentProfile.value.grade
  return `${year}년 입학`
})

// 성적 등록/보기 핸들러 (학생부교과 성적)
const handleRegister = (semester) => {
  router.push({ path: '/my-admission/grade-edit', query: { semester } })
}

const handleViewGrade = (semester) => {
  router.push({ path: '/my-admission/grade-edit', query: { semester, mode: 'view' } })
}

// 모의고사 등록/보기 핸들러 (정시 성적)
const handleRegisterExam = (examKey, month) => {
  router.push({
    path: '/my-admission/regular-score-input',
    query: {
      year: selectedYear.value,
      grade: selectedGrade.value,
      month,
      examKey
    }
  })
}

const handleViewExam = (examKey, month) => {
  const exam = getMockExam(month)
  if (exam) {
    router.push({
      path: '/my-admission/regular-score-view',
      query: {
        id: exam.id
      }
    })
  }
}

const handlePrevious = () => {
  router.push('/my-admission/student-record')
}

const handleNext = () => {
  router.push('/my-admission/ai-report-history')
}

const goToProfileEdit = () => {
  router.push('/student/mypage/edit')
}

// 초기 데이터 로딩
onMounted(async () => {
  loading.value = true
  await Promise.all([fetchProfile(), fetchGrades()])
  loading.value = false
})
</script>

<style scoped>
.page-wrapper {
  width: 100%;
  background-color: #ffffff;
  min-height: 100vh;
}

.page-container {
  display: flex;
  flex-direction: column;
  gap: 52px;
  max-width: 1728px;
  margin: 0 auto;
  padding: 72px 0 120px 0;
}

/* Page Header */
.page-header {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.page-desc {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

/* Loading State */
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.loading-state p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Profile Card */
.profile-card {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
}

.profile-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.profile-image {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-name-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.profile-name {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  color: #0f0f0f;
  margin: 0;
  text-transform: uppercase;
}

.chevron-icon {
  width: 24px;
  height: 24px;
  cursor: pointer;
}

.student-label {
  background-color: #e3e9ff;
  padding: 5px 14px;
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
  align-items: center;
  gap: 10px;
}

.school-info-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
  text-transform: uppercase;
}

.dot-separator {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #E8E8E8;
}

/* Content Section */
.content-section {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* Section Headers */
.section-header {
  border-bottom: 1px solid #e8e8e8;
  padding: 20px 0;
}

.section-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

/* Grade Section */
.grade-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.grade-table {
  border-top: 2px solid #b1b5be;
}

.grade-header-row {
  display: flex;
  height: 60px;
}

.semester-cell {
  flex: 1;
  background-color: #f9f9f9;
  border-bottom: 1px solid #e8e8e8;
  border-right: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 20px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  text-align: center;
}

.semester-cell:last-child {
  border-right: none;
}

.grade-button-row {
  display: flex;
  border-bottom: 1px solid #e8e8e8;
  padding: 10px 0;
}

.button-cell {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 10px;
  height: 52px;
}

.register-button {
  background-color: #1e2124;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 14px 24px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  cursor: pointer;
  box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.2);
  transition: all 0.2s;
}

.register-button:hover {
  background-color: #2a2e32;
}

/* Exam Section */
.exam-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-row {
  display: flex;
  gap: 4px;
}

.select-wrapper {
  position: relative;
  width: 189px;
}

.select-input {
  width: 100%;
  height: 52px;
  background-color: #ffffff;
  border: 1px solid #1144ff;
  border-radius: 6px;
  padding: 16px 20px;
  padding-right: 40px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  cursor: pointer;
  appearance: none;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.2);
}

.select-arrow {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  pointer-events: none;
}

.exam-table {
  border-top: 2px solid #b1b5be;
}

.exam-header-row {
  display: flex;
}

.exam-cell {
  flex: 1;
  background-color: #f9f9f9;
  border-bottom: 1px solid #e8e8e8;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px 20px;
  gap: 4px;
}

.exam-cell:last-child {
  border-right: none;
}

.exam-name {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  text-align: center;
  margin: 0;
}

.exam-date {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #8a8a8a;
  text-align: center;
  margin: 0;
}

.exam-button-row {
  display: flex;
  border-bottom: 1px solid #e8e8e8;
  padding: 10px 0;
}

.view-button {
  background-color: #e3e9ff;
  color: #1144ff;
  border: none;
  border-radius: 8px;
  padding: 14px 24px;
  width: 89px;
  height: 52px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  cursor: pointer;
  box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.2);
  transition: all 0.2s;
}

.view-button:hover {
  background-color: #d4dfff;
}

.section-note {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
}

/* Navigation Buttons */
.navigation-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

