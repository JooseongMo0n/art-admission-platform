<template>
  <div class="pdf-report-layout">
    <!-- 표지 -->
    <PdfReportCover :reportData="coverData" />

    <!-- Part 1: 통합평가 -->
    <div class="pdf-page">
      <Part1IntegratedEvaluation />
    </div>

    <!-- Part 2: 교과·성적 세부 분석 -->
    <div class="pdf-page">
      <Part2SubjectAnalysis />
    </div>

    <!-- Part 3: 자율활동 -->
    <div class="pdf-page">
      <Part3RecordDiagnosis />
    </div>

    <!-- Part 3: 동아리 활동 -->
    <div class="pdf-page">
      <Part3ClubActivityAnalysis />
    </div>

    <!-- Part 3: 진로활동 -->
    <div class="pdf-page">
      <Part3CareerActivityAnalysis />
    </div>

    <!-- Part 4: 세부능력 특기사항 -->
    <div class="pdf-page">
      <Part4SubjectDetailAnalysis />
    </div>

    <!-- Part 4: 행동유형 종합진단 -->
    <div class="pdf-page">
      <Part4BehavioralDiagnosis />
    </div>

    <!-- Part 5: 지원학교별 맞춤 심화 분석 -->
    <div class="pdf-page">
      <Part5UniversityDetailAnalysis />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/utils/api'
import { formatAdmissionType } from '@/utils/format'
import PdfReportCover from './PdfReportCover.vue'
import Part1IntegratedEvaluation from '../ai-analysis-report/Part1IntegratedEvaluation.vue'
import Part2SubjectAnalysis from '../ai-analysis-report/Part2SubjectAnalysis.vue'
import Part3RecordDiagnosis from '../ai-analysis-report/Part3RecordDiagnosis.vue'
import Part3ClubActivityAnalysis from '../ai-analysis-report/Part3ClubActivityAnalysis.vue'
import Part3CareerActivityAnalysis from '../ai-analysis-report/Part3CareerActivityAnalysis.vue'
import Part4SubjectDetailAnalysis from '../ai-analysis-report/Part4SubjectDetailAnalysis.vue'
import Part4BehavioralDiagnosis from '../ai-analysis-report/Part4BehavioralDiagnosis.vue'
import Part5UniversityDetailAnalysis from '../ai-analysis-report/Part5UniversityDetailAnalysis.vue'

const route = useRoute()

// 표지 데이터
const coverData = ref({
  universityName: '',
  department: '',
  schoolName: '',
  grade: '',
  admissionType: ''
})

// 리포트 데이터 로드
const loadReportData = async () => {
  try {
    const reportId = route.params.id
    if (!reportId) {
      console.error('No report ID provided')
      return
    }

    // 리포트 기본 정보 로드
    const reportResponse = await api.get(`/ai-reports/${reportId}`)
    if (reportResponse.data?.success) {
      const report = reportResponse.data.data
      coverData.value = {
        universityName: report.universityName || '',
        department: report.department || '',
        admissionType: formatAdmissionType(report.admissionType) || '수시전형',
        schoolName: '',
        grade: ''
      }
    }

    // 학생 프로필 로드
    const profileResponse = await api.get('/student-profile')
    if (profileResponse.data?.success && profileResponse.data.data) {
      const { student } = profileResponse.data.data
      coverData.value.schoolName = student?.schoolName || ''
      coverData.value.grade = student?.grade ? String(student.grade) : ''
    }
  } catch (error) {
    console.error('Failed to load report data:', error)
  }
}

onMounted(() => {
  loadReportData()
})
</script>

<style>
/* PDF 전용 글로벌 스타일 */
.pdf-report-layout {
  width: 1920px;
  background: white;
  margin: 0 auto;
}

.pdf-page {
  width: 1920px;
  min-height: 2714px; /* A4 비율 유지 */
  padding: 100px 200px;
  background: white;
  page-break-after: always;
  box-sizing: border-box;
  position: relative;
}

/* 마지막 페이지는 page-break 제거 */
.pdf-page:last-child {
  page-break-after: auto;
}

/* Part 컴포넌트들의 최대 너비 조정 */
.pdf-page :deep(.page-wrapper) {
  max-width: 100% !important;
  min-width: 100% !important;
  width: 100% !important;
}

/* 헤더, 네비게이션 등 불필요한 요소 숨기기 */
.pdf-page :deep(.page-title),
.pdf-page :deep(.profile-section),
.pdf-page :deep(.profile-section-wrapper),
.pdf-page :deep(.tab-section),
.pdf-page :deep(.navigation-buttons),
.pdf-page :deep(.report-cover-wrapper),
.pdf-page :deep(header),
.pdf-page :deep(nav),
.pdf-page :deep(footer) {
  display: none !important;
}

/* 폰트 렌더링 개선 */
.pdf-report-layout * {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* 이미지 렌더링 개선 */
.pdf-report-layout img,
.pdf-report-layout svg {
  max-width: 100%;
  height: auto;
  image-rendering: -webkit-optimize-contrast;
}

/* 배경색 유지 */
.pdf-report-layout * {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  color-adjust: exact;
}

/* 페이지 브레이크 제어 */
.pdf-report-layout .section,
.pdf-report-layout .card,
.pdf-report-layout .chart-container,
.pdf-report-layout table {
  page-break-inside: avoid;
  break-inside: avoid;
}

/* PDF 출력 시 최적화 */
@media print {
  .pdf-report-layout {
    width: 100%;
  }

  .pdf-page {
    width: 100%;
    page-break-after: always;
  }

  .pdf-page:last-child {
    page-break-after: auto;
  }
}
</style>
