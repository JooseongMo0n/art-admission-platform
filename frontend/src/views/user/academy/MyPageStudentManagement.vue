<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'

const router = useRouter()
const loading = ref(false)

// 이용권별 학생 데이터
const ticketGroups = ref([])

// 데이터 조회
const fetchStudents = async () => {
  loading.value = true
  try {
    const response = await api.get('/users/academy/students')
    if (response.data?.data) {
      const data = response.data.data
      ticketGroups.value = (data.ticketGroups || []).map(group => ({
        id: group.id,
        type: group.type || '',
        total: group.total || 0,
        remaining: group.remaining || 0,
        students: (group.students || []).map(s => ({
          id: s.id,
          name: s.name || '',
          nickname: s.nickname || '',
          school: s.school || '',
          schoolType: s.schoolType || '',
          admissionYear: s.admissionYear || '',
          grade: s.grade || ''
        }))
      }))
    }
  } catch (err) {
    console.error('학생 목록 조회 실패:', err)
  } finally {
    loading.value = false
  }
}

// 하위 호환성을 위한 computed
import { computed } from 'vue'

const susiGroup = computed(() => {
  return ticketGroups.value.find(g => g.type?.includes('수시')) || { total: 0, remaining: 0, students: [] }
})

const jeongsiGroup = computed(() => {
  return ticketGroups.value.find(g => g.type?.includes('정시')) || { total: 0, remaining: 0, students: [] }
})

const susiStudents = computed(() => susiGroup.value.students || [])
const jeongsiStudents = computed(() => jeongsiGroup.value.students || [])

onMounted(() => {
  fetchStudents()
})

const handleViewGrades = (studentId) => {
  router.push(`/academy/mypage/students/${studentId}/records`)
}

const handleViewReport = (studentId) => {
  router.push(`/academy/mypage/students/${studentId}/reports`)
}
</script>

<template>
  <div class="student-management-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">학생 관리</h2>
    </div>

    <!-- AI 수시 분석 이용권 Section -->
    <div class="ticket-section">
      <div class="ticket-section__header">
        <p class="ticket-section__title">AI 수시 분석 이용권</p>
        <p class="ticket-section__detail">총{{ susiGroup.total }}회 / 남은 수량 {{ susiGroup.remaining }}회</p>
      </div>

      <!-- Empty State -->
      <div v-if="!loading && susiStudents.length === 0" class="empty-state">
        <p class="empty-state__message">등록된 학생이 없습니다.</p>
      </div>

      <!-- Student Cards -->
      <div
        v-for="student in susiStudents"
        :key="student.id"
        class="student-card"
      >
        <div class="student-card__content">
          <div class="student-card__info">
            <div class="student-card__name-wrapper">
              <p class="student-card__name">{{ student.name }}</p>
              <p class="student-card__nickname">{{ student.nickname }}</p>
            </div>
            <div class="student-card__details">
              <span class="student-card__detail-item">{{ student.school }}</span>
              <span class="student-card__separator"></span>
              <span class="student-card__detail-item">{{ student.schoolType }}</span>
              <span class="student-card__separator"></span>
              <span class="student-card__detail-item">{{ student.admissionYear }}</span>
              <span class="student-card__separator"></span>
              <span class="student-card__detail-item">{{ student.grade }}</span>
            </div>
          </div>
          <div class="student-card__actions">
            <Button
              :padding="'7px 18px 7px 18px'"
              :gap="4"
              :fontSize="18"
              :fontWeight="600"
              :textColor="'#1144FF'"
              :backgroundColor="'#E3E9FF'"
              :borderRadius="'6px'"
              :iconType="'chevron'"
              :iconPosition="'right'"
              :iconColor="'primary'"
              @click="handleViewGrades(student.id)"
            >
              성적보기
            </Button>
            <Button
              :padding="'8px 18px 8px 18px'"
              :gap="4"
              :fontSize="18"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#504FFB'"
              :borderRadius="'5px'"
              :iconType="'chevron'"
              :iconPosition="'right'"
              :iconColor="'white'"
              @click="handleViewReport(student.id)"
            >
              AI 분석 리포트
            </Button>
          </div>
        </div>
      </div>
    </div>

    <!-- AI 정시 분석 이용권 Section -->
    <div class="ticket-section">
      <div class="ticket-section__header">
        <p class="ticket-section__title">AI 정시 분석 이용권</p>
        <p class="ticket-section__detail">총{{ jeongsiGroup.total }}회 / 남은 수량 {{ jeongsiGroup.remaining }}회</p>
      </div>

      <!-- Empty State -->
      <div v-if="!loading && jeongsiStudents.length === 0" class="empty-state">
        <p class="empty-state__message">등록된 학생이 없습니다.</p>
      </div>

      <!-- Student Cards -->
      <div
        v-for="student in jeongsiStudents"
        :key="student.id"
        class="student-card"
      >
        <div class="student-card__content">
          <div class="student-card__info">
            <div class="student-card__name-wrapper">
              <p class="student-card__name">{{ student.name }}</p>
              <p class="student-card__nickname">{{ student.nickname }}</p>
            </div>
            <div class="student-card__details">
              <span class="student-card__detail-item">{{ student.school }}</span>
              <span class="student-card__separator"></span>
              <span class="student-card__detail-item">{{ student.schoolType }}</span>
              <span class="student-card__separator"></span>
              <span class="student-card__detail-item">{{ student.admissionYear }}</span>
              <span class="student-card__separator"></span>
              <span class="student-card__detail-item">{{ student.grade }}</span>
            </div>
          </div>
          <div class="student-card__actions">
            <Button
              :padding="'7px 18px 7px 18px'"
              :gap="4"
              :fontSize="18"
              :fontWeight="600"
              :textColor="'#1144FF'"
              :backgroundColor="'#E3E9FF'"
              :borderRadius="'6px'"
              :iconType="'chevron'"
              :iconPosition="'right'"
              :iconColor="'primary'"
              @click="handleViewGrades(student.id)"
            >
              성적보기
            </Button>
            <Button
              :padding="'8px 18px 8px 18px'"
              :gap="4"
              :fontSize="18"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#504FFB'"
              :borderRadius="'5px'"
              :iconType="'chevron'"
              :iconPosition="'right'"
              :iconColor="'white'"
              @click="handleViewReport(student.id)"
            >
              AI 분석 리포트
            </Button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.student-management-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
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

/* Ticket Section */
.ticket-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ticket-section__header {
  display: flex;
  gap: 4px;
  align-items: center;
}

.ticket-section__title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
  white-space: nowrap;
}

.ticket-section__detail {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #E85555;
  margin: 0;
  text-transform: uppercase;
  white-space: nowrap;
}

/* Student Card */
.student-card {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
}

.student-card__content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.student-card__info {
  display: flex;
  gap: 20px;
  align-items: center;
}

.student-card__name-wrapper {
  display: flex;
  gap: 4px;
  align-items: center;
}

.student-card__name {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
  white-space: nowrap;
}

.student-card__nickname {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #8A8A8A;
  margin: 0;
  text-transform: uppercase;
  white-space: nowrap;
}

.student-card__details {
  display: flex;
  gap: 10px;
  align-items: center;
}

.student-card__detail-item {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.6px;
  color: #0F0F0F;
  text-transform: uppercase;
  white-space: nowrap;
}

.student-card__separator {
  width: 6px;
  height: 6px;
  background-color: #D9D9D9;
  border-radius: 50%;
  flex-shrink: 0;
}

.student-card__actions {
  display: flex;
  gap: 4px;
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
</style>

