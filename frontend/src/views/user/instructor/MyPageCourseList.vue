<template>
  <div class="course-list">
    <!-- Tab Navigation -->
    <div class="tab-navigation">
      <div class="tab-navigation__wrapper">
        <button
          class="tab-navigation__tab"
          :class="{ 'tab-navigation__tab--active': activeTab === 'active' }"
          @click="activeTab = 'active'"
        >
          진행중인 강의
        </button>
        <button
          class="tab-navigation__tab"
          :class="{ 'tab-navigation__tab--active': activeTab === 'completed' }"
          @click="activeTab = 'completed'"
        >
          종료된 강의
        </button>
      </div>
    </div>

    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">강의 목록</h2>
    </div>

    <!-- Active Courses Section -->
    <div v-if="activeTab === 'active'" class="section-header">
      <h3 class="section-title">진행 중인 강의</h3>
    </div>

    <!-- Active Course Items -->
    <div v-if="activeTab === 'active'" class="course-section">
      <!-- Empty State -->
      <div v-if="!loading && activeCourses.length === 0" class="empty-state">
        <p class="empty-state__message">진행 중인 강의가 없습니다.</p>
      </div>

      <div
        v-for="course in activeCourses"
        :key="course.id"
        class="course-card"
      >
        <div
          class="course-card__header"
          :class="{ 'course-card__header--disabled': !course.students?.length }"
          @click="toggleCourse(course.id)"
        >
          <img :src="course.thumbnail" alt="강의 썸네일" class="course-thumbnail" />
          <div class="course-info">
            <p class="course-title">{{ course.title }}</p>
            <div class="course-students">
              <span class="students-count">{{ course.studentCount }}명</span>
              <span class="students-label">수강</span>
            </div>
          </div>
          <svg
            v-if="course.students?.length"
            class="toggle-icon"
            :class="{ 'toggle-icon--expanded': course.expanded }"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M15 12.5L10 7.5L5 12.5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <!-- Student List (Expandable) -->
        <div v-if="course.expanded && course.students?.length" class="student-list-container">
          <div class="student-list-header">
            <h4 class="student-list-title">수강 중인 학생</h4>
          </div>
          <div 
            v-for="student in course.students" 
            :key="student.id"
            class="student-item"
          >
            <div class="student-profile">
              <img :src="student.profileImage" alt="학생 프로필" class="student-avatar" />
              <div class="student-info">
                <div class="student-header">
                  <div class="student-badge">학생</div>
                  <p class="student-nickname">{{ student.nickname }}</p>
                </div>
                <p class="student-name">{{ student.name }}</p>
              </div>
            </div>
            <div class="student-course-info">
              <div class="course-detail-row">
                <span class="detail-label">첫 수강일</span>
                <span class="detail-value">{{ student.startDate }}</span>
              </div>
              <p class="course-package-title">{{ student.packageTitle }}</p>
              <div class="course-schedule">
                <span class="schedule-label">수강 일정</span>
                <span class="schedule-value">{{ student.schedule }}</span>
              </div>
              <div class="progress-section">
                <div class="progress-header">
                  <span class="progress-label">진행 상태</span>
                  <span class="progress-count">{{ student.progress }}/{{ student.total }}</span>
                </div>
                <div class="progress-bar">
                  <div
                    class="progress-bar__fill"
                    :style="{ width: `${(student.progress / student.total) * 100}%` }"
                  ></div>
                </div>
              </div>
              <button
                v-if="student.progress > 0"
                class="btn-chat-student"
                @click="openChat"
                title="학생과 채팅하기"
              >
                채팅하기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Completed Courses Section -->
    <div v-if="activeTab === 'completed'" class="section-header">
      <h3 class="section-title">종료된 강의</h3>
    </div>

    <!-- Completed Course Items -->
    <div v-if="activeTab === 'completed'" class="completed-course-section">
      <!-- Empty State -->
      <div v-if="!loading && completedCourses.length === 0" class="empty-state">
        <p class="empty-state__message">종료된 강의가 없습니다.</p>
      </div>

      <div
        v-for="course in completedCourses"
        :key="course.id"
        class="completed-course-card"
      >
        <p class="completed-course-title">{{ course.title }}</p>
        <div class="completed-course-date">
          <span class="date-label">종료일</span>
          <span class="date-value">{{ course.endDate }}</span>
        </div>
        <div class="completed-course-students">
          <span class="students-count">{{ course.studentCount }}명</span>
          <span class="students-label">수강</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import defaultAvatar from '@/assets/placeholder.svg'

const router = useRouter()

// 활성 탭
const activeTab = ref('active') // 'active' or 'completed'

const loading = ref(false)

// 진행 중인 강의 데이터
const activeCourses = ref([])

// 종료된 강의 데이터
const completedCourses = ref([])

// 데이터 조회
const fetchClasses = async () => {
  loading.value = true
  try {
    const response = await api.get('/instructors/me/classes')
    if (response.data?.data) {
      const data = response.data.data
      const courses = (data.activeCourses || []).map((course) => ({
        ...course,
        thumbnail: course.thumbnail || '/src/assets/placeholder.svg',
        expanded: false,
        students: (course.students || []).map(s => ({
          ...s,
          profileImage: s.profileImage || defaultAvatar,
          startDate: formatDate(s.startDate)
        }))
      }))
      // 수강 인원이 있는 강의를 위로 정렬
      courses.sort((a, b) => {
        const aHasStudents = (a.students?.length || 0) > 0
        const bHasStudents = (b.students?.length || 0) > 0
        if (aHasStudents && !bHasStudents) return -1
        if (!aHasStudents && bHasStudents) return 1
        // 둘 다 학생이 있거나 없으면 학생 수로 정렬 (내림차순)
        return (b.students?.length || 0) - (a.students?.length || 0)
      })
      activeCourses.value = courses
      completedCourses.value = (data.completedCourses || []).map(course => ({
        ...course,
        endDate: formatDate(course.endDate)
      }))
    }
  } catch (err) {
    console.error('강의 목록 조회 실패:', err)
  } finally {
    loading.value = false
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR')
}

onMounted(() => {
  fetchClasses()
})

// 강의 펼치기/접기
const toggleCourse = (courseId) => {
  const course = activeCourses.value.find(c => c.id === courseId)
  // 학생이 없으면 토글하지 않음
  if (course && course.students?.length) {
    course.expanded = !course.expanded
  }
}

// 채팅창 열기
const openChat = () => {
  router.push('/chat')
}
</script>

<style scoped>
.course-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Tab Navigation */
.tab-navigation {
  border-bottom: 1px solid #E8E8E8;
}

.tab-navigation__wrapper {
  display: flex;
  width: 100%;
}

.tab-navigation__tab {
  flex: 1;
  padding: 20px 0;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #000000;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-navigation__tab--active {
  font-weight: 500;
  color: #1144FF;
  border-bottom-color: #1144FF;
}

.tab-navigation__tab:hover {
  color: #1144FF;
}

/* Page Header */
.page-header {
  padding: 20px 0;
  border-bottom: 1px solid #E8E8E8;
}

.page-header__title {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.44px;
  color: #0F0F0F;
  margin: 0;
}

/* Section Header */
.section-header {
  padding: 10px 0;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

/* Course Section */
.course-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Course Card */
.course-card {
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.course-card__header {
  display: flex;
  gap: 40px;
  align-items: flex-start;
  cursor: pointer;
}

.course-card__header--disabled {
  cursor: default;
}

.course-thumbnail {
  width: 150px;
  height: 114px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
}

.course-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 114px;
}

.course-title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.course-students {
  display: flex;
  gap: 3px;
  align-items: center;
}

.students-count {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #1144FF;
  text-transform: uppercase;
}

.students-label {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.6;
  letter-spacing: -0.6px;
  color: #585858;
  text-transform: uppercase;
}

.toggle-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  transition: transform 0.3s ease;
}

.toggle-icon--expanded {
  transform: rotate(180deg);
}

/* Student List Container */
.student-list-container {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.student-list-header {
  padding: 10px 0;
}

.student-list-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

/* Student Item */
.student-item {
  display: flex;
  gap: 20px;
  align-items: center;
}

.student-profile {
  width: 280px;
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  flex-shrink: 0;
}

.student-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.student-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.student-header {
  display: flex;
  gap: 4px;
  align-items: center;
}

.student-badge {
  background-color: #E6EBFF;
  color: #345EF8;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.64px;
  padding: 5px 14px;
  border-radius: 4px;
}

.student-nickname {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.student-name {
  font-size: 32px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -1.28px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

/* Student Course Info */
.student-course-info {
  flex: 1;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.course-detail-row {
  display: flex;
  gap: 10px;
  align-items: center;
  height: 18px;
}

.detail-label {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #8A8A8A;
  text-transform: uppercase;
}

.detail-value {
  font-size: 14px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #8A8A8A;
  text-transform: uppercase;
}

.course-package-title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.course-schedule {
  display: flex;
  gap: 10px;
  align-items: center;
}

.schedule-label {
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #8A8A8A;
  text-transform: uppercase;
}

.schedule-value {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  text-transform: uppercase;
}

/* Progress Section */
.progress-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-label {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #0F0F0F;
  text-transform: uppercase;
}

.progress-count {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.52px;
  color: #8A8A8A;
  text-transform: uppercase;
}

.progress-bar {
  width: 100%;
  height: 10px;
  background-color: #DFE3F4;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar__fill {
  height: 100%;
  background-color: #345EF8;
  border-radius: 4px;
  transition: width 0.3s ease;
}

/* Chat Button */
.btn-chat-student {
  margin-top: 12px;
  padding: 10px 20px;
  background-color: #1144FF;
  border: none;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #FFFFFF;
  cursor: pointer;
  transition: background-color 0.2s;
  text-transform: uppercase;
}

.btn-chat-student:hover {
  background-color: #0D35CC;
}

/* Completed Course Section */
.completed-course-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.completed-course-card {
  background-color: #F7F8FB;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  gap: 20px;
  align-items: center;
}

.completed-course-title {
  flex: 1;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.completed-course-date {
  display: flex;
  gap: 10px;
}

.date-label {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #8A8A8A;
  text-transform: uppercase;
}

.date-value {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #8A8A8A;
  text-transform: uppercase;
}

.completed-course-students {
  display: flex;
  gap: 3px;
  align-items: center;
}

/* Empty State */
.empty-state {
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state__message {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #8A8A8A;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .course-list {
    gap: 20px;
  }

  /* Tab Navigation */
  .tab-navigation__tab {
    font-size: 18px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.72px;
    padding: 20px 0;
  }

  /* Page Header */
  .page-header {
    padding: 20px 0;
  }

  .page-header__title {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  /* Section Header */
  .section-header {
    padding: 10px 0;
  }

  .section-title {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  /* Course Section */
  .course-section {
    gap: 20px;
  }

  /* Course Card */
  .course-card {
    padding: 0;
    border: none;
    gap: 16px;
    border-radius: 8px;
  }

  .course-card__header {
    gap: 10px;
  }

  .course-thumbnail {
    width: 103px;
    height: 78px;
    border-radius: 4px;
  }

  .course-info {
    min-height: 78px;
    gap: 0;
  }

  .course-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.64px;
  }

  .course-students {
    gap: 3px;
  }

  .students-count {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .students-label {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.6px;
  }

  .toggle-icon {
    width: 24px;
    height: 24px;
  }

  /* Student List Container */
  .student-list-container {
    padding: 20px;
    gap: 20px;
    border-radius: 12px;
  }

  .student-list-header {
    padding: 10px 0;
  }

  .student-list-title {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  /* Student Item */
  .student-item {
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }

  .student-profile {
    width: 100%;
    gap: 10px;
    padding: 10px 0;
  }

  .student-avatar {
    width: 72px;
    height: 72px;
  }

  .student-info {
    gap: 4px;
  }

  .student-header {
    gap: 4px;
  }

  .student-badge {
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
    padding: 5px 14px;
    border-radius: 4px;
  }

  .student-nickname {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.64px;
  }

  .student-name {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  /* Student Course Info */
  .student-course-info {
    width: 100%;
    padding: 24px;
    gap: 10px;
    border-radius: 12px;
  }

  .course-detail-row {
    height: 18px;
    gap: 10px;
  }

  .detail-label {
    font-size: 14px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.56px;
  }

  .detail-value {
    font-size: 14px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.56px;
  }

  .course-package-title {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .course-schedule {
    gap: 10px;
  }

  .schedule-label {
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .schedule-value {
    font-size: 16px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.64px;
  }

  /* Progress Section */
  .progress-section {
    gap: 4px;
  }

  .progress-header {
    justify-content: space-between;
  }

  .progress-label {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.56px;
  }

  .progress-count {
    font-size: 13px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.52px;
  }

  .progress-bar {
    height: 10px;
    border-radius: 4px;
  }

  .progress-bar__fill {
    height: 10px;
    border-radius: 4px;
  }

  /* Completed Course Section */
  .completed-course-section {
    gap: 20px;
  }

  .completed-course-card {
    padding: 24px;
    gap: 20px;
    border-radius: 8px;
    flex-direction: column;
    align-items: flex-start;
  }

  .completed-course-title {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .completed-course-date {
    gap: 4px;
  }

  .date-label {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.64px;
  }

  .date-value {
    font-size: 16px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.64px;
  }

  .completed-course-students {
    gap: 3px;
  }
}
</style>

