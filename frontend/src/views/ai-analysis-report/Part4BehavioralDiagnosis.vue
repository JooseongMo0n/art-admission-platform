<template>
  <PageContainer>
    <!-- 페이지 헤더 -->
    <ReportHeader
      icon="@/assets/icons/report-index-4.svg"
      title="Part 4. 교과 · 세부능력 분석"
    />

    <!-- 교과, 세특 기반 독서추천 Section -->
    <CollapsibleSection
      title="📘 교과, 세특 기반 독서추천 → 어떤 책으로 확장하고, 어떻게 깊이를 더할까?"
      v-model="isBookRecommendationOpen"
      class="book-recommendation-section"
    >

      <div class="description-box">
        <p class="description-text">
          세특 기록과 직접 연계할 수 있는 전공 관련 독서 목록을 제공합니다. 과목별 탐구 활동과 연결되는 독서를 통해 기록의 깊이를 보완하고, 대학이 높이 평가하는 전공적합성을 강화할 수 있습니다.
        </p>
      </div>

      <div class="book-cards-grid">
        <div v-for="(book, index) in bookRecommendations" :key="index" class="book-card">
          <div class="card-header">
            <div class="card-icon-box">
              <img :src="`/src/assets/icons/${getSubjectIcon(book.subjectName)}.svg`" :alt="book.subjectName" class="card-icon" />
            </div>
            <p class="card-title">{{ book.subjectName }} 세특</p>
          </div>
          <div class="card-content">
            <div class="direction-box">
              <p class="direction-title">세특 방향성 파악</p>
              <p class="direction-text">{{ book.directionText }}</p>
            </div>
            <div class="book-badge">📖 추천 도서</div>
            <div class="book-list">
              <div class="book-number-column">
                <p v-for="n in 3" :key="n">{{ n }}</p>
              </div>
              <div class="book-name-column">
                <p v-for="(bookItem, bIndex) in book.books" :key="bIndex">
                  <template v-if="bookItem.title">
                    『{{ bookItem.title }}』 – {{ bookItem.author }} 저 | {{ bookItem.publisher }}
                  </template>
                  <template v-else>
                    {{ bookItem.author }} 저 | {{ bookItem.publisher }} (제목 미확인)
                  </template>
                </p>
              </div>
            </div>
            <div class="summary-box">
              <p class="summary-text">{{ book.summaryText }}</p>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 행동유형 종합 진단 Section -->
    <CollapsibleSection
      title="행동유형 종합 진단"
      v-model="isBehavioralDiagnosisOpen"
      class="behavioral-diagnosis-section"
    >

      <div class="diagnosis-description">
        <p>행동특성 및 종합의견은 교사가 학생의 인성, 학업 태도, 협력적 자세, 전공 관심도 등을 종합적으로 서술하는 영역입니다. 단순히 성격을 묘사하는 것이 아니라, 학교생활 전반에서 드러난 태도와 성장 과정을 보여주는 것이 핵심입니다. 대학은 행동특성 및 종합의견을 통해 지원자가</p>
        <p>수업과 활동에서 성실함과 주도성을 지속적으로 보였는지, 친구 및 교사와의 관계에서 협력적이고 책임감 있는 태도를 유지했는지, 전공 관련 활동에서도 꾸준한 관심과 열정을 드러냈는지, 어려운 상황에서도 문제를 극복하고 성장한 경험을 보여줬는지,</p>
        <p>전체 기록과 연계되어 일관된 인성과 전공 스토리를 형성했는지를 종합적으로 확인합니다.</p>
        <p>즉, 행동특성 및 종합의견은 단순한 생활 태도 기록이 아니라, 지원자의 인성과 학업 태도, 전공 열의를 종합적으로 보여주는 최종 평가 자료로 활용됩니다.</p>
      </div>

      <!-- 1단계: 행동유형 종합 진단 -->
      <div class="step-badge-row">
        <div class="step-badge">1</div>
        <p class="step-title">행동유형 종합 진단</p>
      </div>

      <div class="diagnosis-card">
        <div class="diagnosis-left">
          <div class="diagnosis-image-box">
            <img src="@/assets/icons/student-character.svg" alt="학생 유형" class="diagnosis-image" />
          </div>
          <div class="diagnosis-text">
            <p class="diagnosis-name">{{ studentName || '-' }}<span class="diagnosis-label">님은</span></p>
            <p class="diagnosis-type">{{ behavioralDiagnosis.studentType || '-' }}</p>
          </div>
        </div>
        <div class="diagnosis-description-box">
          <p>{{ behavioralDiagnosis.typeDescription || '데이터 없음' }}</p>
        </div>
        <div class="diagnosis-scores">
          <div v-for="(score, index) in behavioralDiagnosis.mainScores" :key="index" class="score-item">
            <div class="score-label-row">
              <div class="score-indicator" :class="getScoreColorClass(score.colorType)"></div>
              <p class="score-label">{{ score.label }}</p>
            </div>
            <p class="score-value">{{ score.value }}</p>
          </div>
        </div>
      </div>

      <!-- 2단계: 테이블 (학년별 문장 + 자동 평가) -->
      <div class="step-badge-row">
        <div class="step-badge">2</div>
        <p class="step-title">테이블 (학년별 문장 + 자동 평가)</p>
      </div>

      <div class="behavior-table">
        <div class="table-header-row">
          <div class="table-header-cell cell-grade">학년</div>
          <div class="table-header-cell cell-record">생활기록부 원문</div>
          <div class="table-header-cell cell-evaluation">성실성</div>
          <div class="table-header-cell cell-evaluation">책임감</div>
          <div class="table-header-cell cell-evaluation">리더십</div>
          <div class="table-header-cell cell-evaluation">협력</div>
          <div class="table-header-cell cell-evaluation">주도성</div>
          <div class="table-header-cell cell-evaluation">창의성</div>
          <div class="table-header-cell cell-evaluation">배려/소통</div>
        </div>
        <div v-for="(gradeEval, index) in behavioralDiagnosis.gradeEvaluations" :key="index" class="table-row">
          <div class="table-cell cell-grade">{{ gradeEval.grade }}</div>
          <div class="table-cell cell-record">{{ gradeEval.record }}</div>
          <div class="table-cell cell-evaluation">
            <div class="evaluation-badge">
              <div class="eval-indicator" :class="getEvalColorClass(gradeEval.evaluations.sincerity)"></div>
              <p class="eval-text">{{ gradeEval.evaluations.sincerity }}</p>
            </div>
          </div>
          <div class="table-cell cell-evaluation">
            <div class="evaluation-badge">
              <div class="eval-indicator" :class="getEvalColorClass(gradeEval.evaluations.responsibility)"></div>
              <p class="eval-text">{{ gradeEval.evaluations.responsibility }}</p>
            </div>
          </div>
          <div class="table-cell cell-evaluation">
            <div class="evaluation-badge">
              <div class="eval-indicator" :class="getEvalColorClass(gradeEval.evaluations.leadership)"></div>
              <p class="eval-text">{{ gradeEval.evaluations.leadership }}</p>
            </div>
          </div>
          <div class="table-cell cell-evaluation">
            <div class="evaluation-badge">
              <div class="eval-indicator" :class="getEvalColorClass(gradeEval.evaluations.cooperation)"></div>
              <p class="eval-text">{{ gradeEval.evaluations.cooperation }}</p>
            </div>
          </div>
          <div class="table-cell cell-evaluation">
            <div class="evaluation-badge">
              <div class="eval-indicator" :class="getEvalColorClass(gradeEval.evaluations.initiative)"></div>
              <p class="eval-text">{{ gradeEval.evaluations.initiative }}</p>
            </div>
          </div>
          <div class="table-cell cell-evaluation">
            <div class="evaluation-badge">
              <div class="eval-indicator" :class="getEvalColorClass(gradeEval.evaluations.creativity)"></div>
              <p class="eval-text">{{ gradeEval.evaluations.creativity }}</p>
            </div>
          </div>
          <div class="table-cell cell-evaluation">
            <div class="evaluation-badge">
              <div class="eval-indicator" :class="getEvalColorClass(gradeEval.evaluations.communication)"></div>
              <p class="eval-text">{{ gradeEval.evaluations.communication }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 3단계: 개별 항목 성장 스토리 -->
      <div class="step-badge-row">
        <div class="step-badge">3</div>
        <p class="step-title">개별 항목 성장 스토리</p>
      </div>

      <div class="growth-stories">
        <div v-for="(story, index) in normalizedGrowthStories" :key="index" class="growth-story-card">
          <div class="growth-header">
            <p class="growth-title">{{ story.title }}</p>
            <p class="growth-description">{{ story.description }}</p>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 총평 Section -->
    <CollapsibleSection
      title="총평"
      v-model="isOverallEvaluationOpen"
      class="overall-evaluation-section"
    >

      <div class="evaluation-section-container">
        <div class="evaluation-bars-grid">
          <!-- 출결 -->
          <div class="evaluation-item">
            <div class="icon-and-progress">
              <div class="eval-icon-wrapper">
                <div class="eval-icon-box icon-attendance">
                  <img src="@/assets/icons/overall-review-1.svg" alt="출결" class="eval-icon" />
                </div>
                <p class="eval-item-title">출결</p>
              </div>
              <div class="progress-wrapper">
                <div class="progress-bar-container">
                  <div class="progress-bar" :style="{ width: getOverallScoreWidth(0) }">
                    <img src="@/assets/icons/overall-review-check.svg" alt="star" class="progress-icon" />
                  </div>
                  <div class="progress-bar-empty">
                    <img src="@/assets/icons/goal-flag.svg" alt="check" class="progress-icon" />
                  </div>
                </div>
                <div class="progress-labels-row">
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(0) === '보완필요' }">보완필요</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(0) === '양호' }">양호</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(0) === '우수' }">우수</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(0) === '무결점' }">무결점</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 리더십 -->
          <div class="evaluation-item">
            <div class="icon-and-progress">
              <div class="eval-icon-wrapper">
                <div class="eval-icon-box icon-leadership">
                  <img src="@/assets/icons/overall-review-2.svg" alt="리더십" class="eval-icon" />
                </div>
                <p class="eval-item-title">리더십</p>
              </div>
              <div class="progress-wrapper">
                <div class="progress-bar-container">
                  <div class="progress-bar" :style="{ width: getOverallScoreWidth(1) }">
                    <img src="@/assets/icons/overall-review-check.svg" alt="star" class="progress-icon" />
                  </div>
                  <div class="progress-bar-empty">
                    <img src="@/assets/icons/goal-flag.svg" alt="check" class="progress-icon" />
                  </div>
                </div>
                <div class="progress-labels-row">
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(1) === '보완필요' }">보완필요</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(1) === '양호' }">양호</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(1) === '우수' }">우수</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(1) === '무결점' }">무결점</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 자율활동 -->
          <div class="evaluation-item">
            <div class="icon-and-progress">
              <div class="eval-icon-wrapper">
                <div class="eval-icon-box icon-autonomous">
                  <img src="@/assets/icons/overall-review-3.svg" alt="자율활동" class="eval-icon" />
                </div>
                <p class="eval-item-title">자율활동</p>
              </div>
              <div class="progress-wrapper">
                <div class="progress-bar-container">
                  <div class="progress-bar" :style="{ width: getOverallScoreWidth(2) }">
                    <img src="@/assets/icons/overall-review-check.svg" alt="star" class="progress-icon" />
                  </div>
                  <div class="progress-bar-empty">
                    <img src="@/assets/icons/goal-flag.svg" alt="check" class="progress-icon" />
                  </div>
                </div>
                <div class="progress-labels-row">
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(2) === '보완필요' }">보완필요</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(2) === '양호' }">양호</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(2) === '우수' }">우수</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(2) === '무결점' }">무결점</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 동아리활동 -->
          <div class="evaluation-item">
            <div class="icon-and-progress">
              <div class="eval-icon-wrapper">
                <div class="eval-icon-box icon-club">
                  <img src="@/assets/icons/overall-review-4.svg" alt="동아리활동" class="eval-icon" />
                </div>
                <p class="eval-item-title">동아리활동</p>
              </div>
              <div class="progress-wrapper">
                <div class="progress-bar-container">
                  <div class="progress-bar" :style="{ width: getOverallScoreWidth(3) }">
                    <img src="@/assets/icons/overall-review-check.svg" alt="star" class="progress-icon" />
                  </div>
                  <div class="progress-bar-empty">
                    <img src="@/assets/icons/goal-flag.svg" alt="check" class="progress-icon" />
                  </div>
                </div>
                <div class="progress-labels-row">
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(3) === '보완필요' }">보완필요</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(3) === '양호' }">양호</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(3) === '우수' }">우수</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(3) === '무결점' }">무결점</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 진로활동 -->
          <div class="evaluation-item">
            <div class="icon-and-progress">
              <div class="eval-icon-wrapper">
                <div class="eval-icon-box icon-career">
                  <img src="@/assets/icons/overall-review-5.svg" alt="진로활동" class="eval-icon" />
                </div>
                <p class="eval-item-title">진로활동</p>
              </div>
              <div class="progress-wrapper">
                <div class="progress-bar-container">
                  <div class="progress-bar" :style="{ width: getOverallScoreWidth(4) }">
                    <img src="@/assets/icons/overall-review-check.svg" alt="star" class="progress-icon" />
                  </div>
                  <div class="progress-bar-empty">
                    <img src="@/assets/icons/goal-flag.svg" alt="check" class="progress-icon" />
                  </div>
                </div>
                <div class="progress-labels-row">
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(4) === '보완필요' }">보완필요</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(4) === '양호' }">양호</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(4) === '우수' }">우수</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(4) === '무결점' }">무결점</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 세부능력 및 특기사항 -->
          <div class="evaluation-item">
            <div class="icon-and-progress">
              <div class="eval-icon-wrapper">
                <div class="eval-icon-box icon-details">
                  <img src="@/assets/icons/overall-review-6.svg" alt="세부능력" class="eval-icon" />
                </div>
                <p class="eval-item-title">세부능력 및 특기사항</p>
              </div>
              <div class="progress-wrapper">
                <div class="progress-bar-container">
                  <div class="progress-bar" :style="{ width: getOverallScoreWidth(5) }">
                    <img src="@/assets/icons/overall-review-check.svg" alt="star" class="progress-icon" />
                  </div>
                  <div class="progress-bar-empty">
                    <img src="@/assets/icons/goal-flag.svg" alt="check" class="progress-icon" />
                  </div>
                </div>
                <div class="progress-labels-row">
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(5) === '보완필요' }">보완필요</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(5) === '양호' }">양호</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(5) === '우수' }">우수</p>
                  <p class="progress-label" :class="{ active: getActiveLevelForIndex(5) === '무결점' }">무결점</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 1단계: 학생부 전체 강점 요약 -->
        <div class="step-badge-row">
          <div class="step-badge">1</div>
          <p class="step-title">학생부 전체 강점 요약</p>
        </div>

        <div class="strength-cards-row">
          <div v-for="(strength, index) in overallEvaluationSection.strengths" :key="index" class="strength-card">
            <p class="strength-title">{{ strength.title }}</p>
            <p class="strength-text">{{ strength.text }}</p>
          </div>
        </div>

        <!-- 2단계: 보완 포인트 요약 -->
        <div class="step-badge-row">
          <div class="step-badge">2</div>
          <p class="step-title">보완 포인트 요약</p>
        </div>

        <div class="improvement-cards-row">
          <div v-for="(improvement, index) in overallEvaluationSection.improvements" :key="index" class="improvement-card">
            <p class="improvement-title">{{ improvement.title }}</p>
            <p class="improvement-text" v-html="improvement.text"></p>
          </div>
        </div>

        <!-- 3단계: 전공 연계 과목 성적 평가 -->
        <div class="step-badge-row">
          <div class="step-badge">3</div>
          <p class="step-title">전공 연계 과목 성적 평가</p>
        </div>

        <div class="subject-evaluation-wrapper">
          <div class="subject-eval-header">
            <div class="subject-icon-box">
              <img src="@/assets/icons/graduation-cap.svg" alt="전공 연계" class="subject-icon" />
            </div>
            <p class="subject-eval-title">전공 연계 과목 성적 평가</p>
          </div>
          <div class="subject-eval-box">
            <div class="eval-row">
              <p class="eval-row-title">강점</p>
              <p class="eval-row-text">{{ overallEvaluationSection.majorSubjectEvaluation.strengthText || '데이터 없음' }}</p>
            </div>
            <div class="eval-row">
              <p class="eval-row-title">보완</p>
              <p class="eval-row-text">{{ overallEvaluationSection.majorSubjectEvaluation.weaknessText || '데이터 없음' }}</p>
            </div>
            <div class="eval-summary-wrapper">
              <p class="eval-summary-text">{{ overallEvaluationSection.majorSubjectEvaluation.summaryText || '데이터 없음' }}</p>
            </div>
          </div>
        </div>

        <!-- 컨설턴트의 한 마디 -->
        <ConsultantComment>
          <div v-if="overallEvaluationSection.consultantComment" v-html="overallEvaluationSection.consultantComment.split('\n').map(p => `<p>${p}</p>`).join('')"></div>
          <template v-else>
            <p>데이터 없음</p>
          </template>
        </ConsultantComment>
      </div>
    </CollapsibleSection>
  </PageContainer>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PageContainer from './components/PageContainer.vue'
import ReportHeader from './components/ReportHeader.vue'
import CollapsibleSection from './components/CollapsibleSection.vue'
import ConsultantComment from './components/ConsultantComment.vue'
import { getFullReportData } from '@/utils/api'

const route = useRoute()

// Toggle states
const isBookRecommendationOpen = ref(true)
const isBehavioralDiagnosisOpen = ref(true)
const isOverallEvaluationOpen = ref(true)

// 학생 이름
const studentName = ref('')

// 독서추천 데이터
const bookRecommendations = ref([])

// 행동유형 종합 진단 데이터
const behavioralDiagnosis = ref({
  studentType: '',
  typeDescription: '',
  mainScores: [],
  gradeEvaluations: [],
  growthStories: []
})

// 총평 섹션 데이터
const overallEvaluationSection = ref({
  overallScores: [],
  strengths: [],
  improvements: [],
  majorSubjectEvaluation: {
    strengthText: '',
    weaknessText: '',
    summaryText: ''
  },
  consultantComment: ''
})

// 과목별 아이콘 매핑
const getSubjectIcon = (subjectName) => {
  const iconMap = {
    '국어': 'subject-korean',
    '영어': 'subject-english',
    '수학': 'subject-math',
    '과학': 'subject-science',
    '사회': 'subject-social',
    '미술': 'subject-art',
    '음악': 'subject-music',
    '체육': 'subject-pe'
  }
  return iconMap[subjectName] || 'subject-korean'
}

// 평가 레벨에 따른 색상 클래스
const getEvalColorClass = (value) => {
  if (value === '매우우수' || value === '우수') return 'eval-blue'
  if (value === '양호') return 'eval-green'
  if (value === '보완필요') return 'eval-yellow'
  return 'eval-red'
}

// growthStories 정규화 (문자열 배열 또는 객체 배열 모두 지원)
const normalizedGrowthStories = computed(() => {
  const stories = behavioralDiagnosis.value.growthStories || []
  if (stories.length === 0) return []

  // 첫 번째 요소로 형식 판단
  if (typeof stories[0] === 'string') {
    // 문자열 배열인 경우 객체 배열로 변환
    return stories.map((story, index) => {
      // "1학년: ..." 형식에서 제목 추출
      const colonIndex = story.indexOf(':')
      if (colonIndex > 0 && colonIndex < 10) {
        return {
          title: story.substring(0, colonIndex).trim(),
          description: story.substring(colonIndex + 1).trim()
        }
      }
      return {
        title: `성장 스토리 ${index + 1}`,
        description: story
      }
    })
  }

  // 이미 객체 배열인 경우 그대로 반환
  return stories
})

// 점수 색상 클래스 (mainScores용)
const getScoreColorClass = (colorType) => {
  const colorMap = {
    'blue': 'score-blue',
    'green': 'score-green',
    'yellow': 'score-yellow',
    'red': 'score-red'
  }
  return colorMap[colorType] || 'score-blue'
}

// 프로그레스 바 너비 계산 (최대 663px)
const getProgressWidth = (percentage) => {
  return `${Math.round(663 * percentage / 100)}px`
}

// 특정 인덱스의 프로그레스 바 너비 가져오기
const getOverallScoreWidth = (index) => {
  const score = overallEvaluationSection.value.overallScores[index]
  if (score && score.percentage !== undefined) {
    return getProgressWidth(score.percentage)
  }
  // 기본값 (데이터 없을 때)
  const defaultWidths = ['296px', '420px', '423px', '350px', '493px', '493px']
  return defaultWidths[index] || '300px'
}

// 특정 인덱스의 active 레벨 가져오기
const getActiveLevelForIndex = (index) => {
  const score = overallEvaluationSection.value.overallScores[index]
  return score?.level || '무결점'
}

// 데이터 로드
const loadReportData = async () => {
  try {
    const reportId = route.params.id || route.query.reportId
    if (!reportId) return

    const response = await getFullReportData(reportId)
    if (response.data.success) {
      const data = response.data.data

      // 학생 이름 바인딩
      if (data.student?.name) {
        studentName.value = data.student.name
      }

      // 독서추천 바인딩
      if (data.bookRecommendations) {
        bookRecommendations.value = data.bookRecommendations
      }

      // 행동유형 종합 진단 바인딩
      if (data.behavioralDiagnosis) {
        behavioralDiagnosis.value = {
          studentType: data.behavioralDiagnosis.studentType || '',
          typeDescription: data.behavioralDiagnosis.typeDescription || '',
          mainScores: data.behavioralDiagnosis.mainScores || [],
          gradeEvaluations: data.behavioralDiagnosis.gradeEvaluations || [],
          growthStories: data.behavioralDiagnosis.growthStories || []
        }
      }

      // 총평 섹션 바인딩
      if (data.overallEvaluationSection) {
        // 평가 등급을 프로그레스 바용 데이터로 변환
        const gradeToScore = (grade) => {
          const gradeMap = {
            '무결점': { level: '무결점', percentage: 100 },
            '우수': { level: '우수', percentage: 75 },
            '양호': { level: '양호', percentage: 50 },
            '보완필요': { level: '보완필요', percentage: 25 }
          }
          return gradeMap[grade] || { level: '양호', percentage: 50 }
        }

        // evaluationGrades가 있으면 overallScores로 변환
        let overallScores = data.overallEvaluationSection.overallScores || []
        if (data.evaluationGrades) {
          const eg = data.evaluationGrades
          overallScores = [
            { name: '출결', ...gradeToScore(eg.attendanceGrade) },
            { name: '리더십', ...gradeToScore(eg.leadershipGrade) },
            { name: '자율활동', ...gradeToScore(eg.autonomousActivityGrade) },
            { name: '동아리활동', ...gradeToScore(eg.clubActivityGrade) },
            { name: '진로활동', ...gradeToScore(eg.careerActivityGrade) },
            { name: '세부능력특기사항', ...gradeToScore(eg.specialAbilityGrade) }
          ]
        }

        overallEvaluationSection.value = {
          overallScores,
          strengths: data.overallEvaluationSection.strengths || [],
          improvements: data.overallEvaluationSection.improvements || [],
          majorSubjectEvaluation: data.overallEvaluationSection.majorSubjectEvaluation || {
            strengthText: '',
            weaknessText: '',
            summaryText: ''
          },
          consultantComment: data.overallEvaluationSection.consultantComment || ''
        }
      }
    }
  } catch (err) {
    console.error('Part4 행동유형 종합 진단 데이터 로드 실패:', err)
  }
}

onMounted(() => {
  loadReportData()
})
</script>

<style scoped>
/* 페이지 헤더 */

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.page-number-badge {
  position: relative;
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.number-icon {
  width: 100%;
  height: 100%;
}

.number-text {
  position: absolute;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #ffffff;
  margin: 0;
}

.page-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -1.92px;
  color: #504ffb;
  margin: 0;
}

.badge-right {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  background-color: #d6d6f8;
  border-radius: 99px;
}

.badge-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #504ffb;
  margin: 0;
}

/* 교과, 세특 기반 독서추천 Section */
.description-box {
  display: flex;
  align-items: flex-start;
  padding: 20px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
}

.description-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.62px;
  color: #000000;
  margin: 0;
}

.book-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  width: 100%;
}

.book-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  background-color: #f7f8fb;
  border-radius: 12px;
  height: 567px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-icon-box {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon {
  width: 100%;
  height: 100%;
}

.card-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
  padding: 30px;
  background-color: #ffffff;
  border: 1px solid #e1e7ec;
  border-radius: 20px;
}

.direction-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.direction-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.direction-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  margin: 0;
}

.book-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
  background-color: #e6ebff;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #1144ff;
}

.book-list {
  display: flex;
  gap: 10px;
}

.book-number-column {
  display: flex;
  flex-direction: column;
  gap: 0;
  width: 15px;
  flex-shrink: 0;
}

.book-number-column p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.08px;
  color: #1144ff;
  margin: 0;
}

.book-name-column {
  display: flex;
  flex-direction: column;
  gap: 0;
  flex: 1;
}

.book-name-column p {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.08px;
  color: #393939;
  margin: 0;
}

.summary-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 12px;
  background-color: #f7f8fb;
  border-radius: 12px;
}

.summary-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: 0;
  color: #000000;
  text-align: center;
  margin: 0;
  width: 100%;
}

/* 행동유형 종합 진단 Section */
.diagnosis-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
}

.diagnosis-description p {
  margin: 0 0 8px 0;
}

.diagnosis-description p:last-child {
  margin-bottom: 0;
}

.step-badge-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.step-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 10px 0;
  background-color: #504ffb;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -1.8px;
  color: #ffffff;
}

.step-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  margin: 0;
}

/* 1단계: 행동유형 종합 진단 */
.diagnosis-card {
  display: flex;
  align-items: center;
  gap: 40px;
  padding: 20px 60px;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
}

.diagnosis-left {
  display: flex;
  align-items: center;
  gap: 40px;
  flex: 1;
}

.diagnosis-image-box {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
  overflow: hidden;
}

.diagnosis-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.diagnosis-text {
  flex: 1;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.5;
  letter-spacing: -1.28px;
  color: #393939;
}

.diagnosis-text p {
  margin: 0;
}

.diagnosis-label {
  font-weight: 600;
}

.diagnosis-type {
  color: #504ffb;
}

.diagnosis-description-box {
  flex: 1;
  font-family: 'Pretendard', sans-serif;
  font-weight: 300;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;
  color: #0f0f0f;
}

.diagnosis-description-box p {
  margin: 0 0 4px 0;
}

.diagnosis-description-box p:last-child {
  margin-bottom: 0;
}

.diagnosis-scores {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 211px;
  flex-shrink: 0;
}

.score-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.score-label-row {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
}

.score-indicator {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  flex-shrink: 0;
}

.score-blue {
  background-color: #1144ff;
}

.score-green {
  background-color: #4aea86;
}

.score-yellow {
  background-color: #ffc700;
}

.score-red {
  background-color: #ff4444;
}

.score-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
}

.score-value {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
}

/* 2단계: 테이블 */
.behavior-table {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #e8e8e8;
  overflow: hidden;
  width: 100%;
}

.table-header-row {
  display: flex;
  background-color: #f7f8fb;
}

.table-header-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 10px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  text-align: center;
}

.cell-grade {
  width: 122px;
  flex-shrink: 0;
}

.cell-record {
  width: 350px;
  flex-shrink: 0;
}

.cell-evaluation {
  flex: 1;
  min-width: 0;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #e8e8e8;
}

.table-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.32px;
  color: #0f0f0f;
  background-color: #ffffff;
}

.evaluation-badge {
  display: flex;
  align-items: center;
  gap: 4px;
}

.eval-indicator {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  flex-shrink: 0;
}

.eval-blue {
  background-color: #1144ff;
}

.eval-green {
  background-color: #4aea86;
}

.eval-yellow {
  background-color: #ffc700;
}

.eval-red {
  background-color: #ff2d31;
}

.eval-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
}

/* 3단계: 개별 항목 성장 스토리 */
.growth-stories {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.growth-story-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 30px;
  background-color: #ffffff;
  border: 1px solid #504ffb;
  border-radius: 20px;
}

.growth-header {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  width: 100%;
}

.growth-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  width: 90px;
  flex-shrink: 0;
  margin: 0;
}

.growth-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  flex: 1;
  margin: 0;
}

/* 총평 Section */
.evaluation-section-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 평가 바 그리드 */
.evaluation-bars-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: repeat(3, auto);
  gap: 0 80px;
  row-gap: 0;
}

.evaluation-item {
  display: flex;
  gap: 20px;
}

.icon-and-progress {
  display: flex;
  gap: 20px;
  width: 100%;
}

.eval-icon-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  width: 78px;
}

.eval-icon-box {
  width: 78px;
  height: 78px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.icon-attendance {
  background-color: #fff7e0;
}

.icon-leadership {
  background-color: #e5f3ff;
}

.icon-autonomous {
  background-color: #f8f7f6;
}

.icon-club {
  background-color: #ffedeb;
}

.icon-career {
  background-color: #e6dcda;
}

.icon-details {
  background-color: #f1fbff;
}

.eval-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.eval-item-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #393939;
  text-align: center;
  white-space: nowrap;
  margin: 0;
}

.progress-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.progress-bar-container {
  display: flex;
  height: 49px;
  width: 663px;
  background-color: #efeff4;
  border-radius: 99px;
  overflow: hidden;
}

.progress-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  background-color: #504ffb;
  border-radius: 99px;
  padding: 10px 20px;
  height: 100%;
  flex-shrink: 0;
}

.progress-bar-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  background-color: #efeff4;
  padding: 10px 20px;
  height: 100%;
}

.progress-icon {
  width: 27px;
  height: 27px;
  flex-shrink: 0;
}

.progress-labels-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  width: 636px;
}

.progress-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  white-space: nowrap;
  margin: 0;
}

.progress-label.active {
  font-weight: 600;
}

/* 단계 배지 */
.step-badge-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.step-badge {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #504ffb;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -1.8px;
  color: #ffffff;
  text-align: center;
  padding: 10px 0;
}

.step-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  white-space: nowrap;
  margin: 0;
}

/* 1단계: 학생부 전체 강점 요약 */
.strength-cards-row {
  display: flex;
  gap: 20px;
}

.strength-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 20px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  min-width: 0;
}

.strength-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  white-space: nowrap;
  margin: 0;
}

.strength-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
}

/* 2단계: 보완 포인트 요약 */
.improvement-cards-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.improvement-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 20px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  min-width: 0;
}

.improvement-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  white-space: nowrap;
  margin: 0;
}

.improvement-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
}

.improvement-text strong {
  font-weight: 700;
}

/* 3단계: 전공 연계 과목 성적 평가 */
.subject-evaluation-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 40px;
  background-color: #f7f8fb;
}

.subject-eval-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.subject-icon-box {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.subject-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.subject-eval-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  white-space: nowrap;
  margin: 0;
}

.subject-eval-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  background-color: #ffffff;
  border: 1px solid #1144ff;
  border-radius: 8px;
}

.eval-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.eval-row-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  white-space: nowrap;
  flex-shrink: 0;
  margin: 0;
}

.eval-row-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  white-space: nowrap;
  margin: 0;
}

.eval-summary-wrapper {
  display: flex;
  padding: 20px;
  background-color: #e6ebff;
  border-radius: 12px;
}

.eval-summary-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: 0;
  color: #000000;
  text-align: center;
  width: 100%;
  margin: 0;
}

/* ========== 모바일 반응형 ========== */
@media (max-width: 768px) {

  .page-number-badge {
    width: 60px;
    height: 60px;
  }

  .number-text {
    font-size: 24px;
    letter-spacing: -2.16px;
  }

  .page-title {
    font-size: 28px;
    letter-spacing: -1.12px;
  }

  .badge-right {
    display: none;
  }

  /* 교과, 세특 기반 독서추천 Section */
  .description-box {
    padding: 20px;
  }

  .description-text {
    font-size: 14px;
    letter-spacing: -1.26px;
  }

  .book-cards-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .book-card {
    padding: 16px;
    gap: 10px;
    height: auto;
  }

  .card-header {
    gap: 20px;
  }

  .card-icon-box {
    width: 60px;
    height: 60px;
  }

  .card-title {
    font-size: 20px;
    letter-spacing: -1.8px;
  }

  .card-content {
    padding: 16px;
    gap: 10px;
    border-radius: 20px;
  }

  .direction-title {
    font-size: 16px;
    letter-spacing: -1.44px;
  }

  .direction-text {
    font-size: 15px;
    letter-spacing: -1.35px;
  }

  .book-badge {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .book-number-column p,
  .book-name-column p {
    font-size: 14px;
    letter-spacing: -0.84px;
  }

  .summary-text {
    font-size: 14px;
  }

  /* 행동유형 종합 진단 Section */
  .diagnosis-description {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .step-badge-row {
    gap: 8px;
  }

  .step-badge {
    width: 30px;
    height: 30px;
    font-size: 20px;
    letter-spacing: -1.8px;
  }

  .step-title {
    font-size: 20px;
    letter-spacing: -1.8px;
  }

  /* 1단계: 행동유형 종합 진단 카드 */
  .diagnosis-card {
    flex-direction: column;
    gap: 10px;
    padding: 16px;
  }

  .diagnosis-left {
    gap: 10px;
    width: 100%;
  }

  .diagnosis-image-box {
    width: 70px;
    height: 70px;
  }

  .diagnosis-text {
    font-size: 24px;
    letter-spacing: -0.96px;
    text-align: left;
    width: 100%;
  }

  .diagnosis-description-box {
    font-size: 14px;
    letter-spacing: -0.56px;
    width: 100%;
  }

  .diagnosis-scores {
    width: 100%;
  }

  .score-label {
    font-size: 16px;
    letter-spacing: -1.44px;
  }

  .score-value {
    font-size: 16px;
    letter-spacing: -1.44px;
  }

  /* 2단계: 테이블 (학년별 문장 + 자동 평가) */
  .behavior-table {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .table-header-row,
  .table-row {
    min-width: 800px;
  }

  .table-header-cell {
    font-size: 20px;
    letter-spacing: -0.4px;
    padding: 16px 10px;
  }

  .table-cell {
    font-size: 16px;
    letter-spacing: -0.32px;
    padding: 10px;
  }

  .cell-grade {
    width: 122px;
  }

  .cell-record {
    width: 350px;
  }

  .eval-text {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  /* 3단계: 개별 항목 성장 스토리 */
  .growth-stories {
    gap: 10px;
  }

  .growth-story-card {
    padding: 16px;
  }

  .growth-header {
    gap: 10px;
    flex-direction: column;
    align-items: flex-start;
  }

  .growth-title {
    font-size: 18px;
    letter-spacing: -1.62px;
    width: 100%;
  }

  .growth-description {
    font-size: 14px;
    letter-spacing: -1.26px;
  }

  /* 총평 Section */
  .evaluation-section-container {
    gap: 40px;
  }

  /* 평가 바 그리드 */
  .evaluation-bars-grid {
    grid-template-columns: 1fr;
    gap: 20px;
    row-gap: 20px;
  }

  .evaluation-item {
    display: flex;
    gap: 4px;
    height: 88px;
    align-items: flex-start;
  }

  .icon-and-progress {
    display: flex;
    flex-direction: row;
    gap: 4px;
    align-items: flex-start;
    flex: 1 0 0;
    min-width: 0;
  }

  .eval-icon-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    width: 78px;
    flex-shrink: 0;
  }

  .eval-icon-box {
    width: 48px;
    height: 48px;
    border-radius: 99px;
    overflow: hidden;
  }

  .eval-item-title {
    font-size: 14px;
font-style: normal;
font-weight: 600;
line-height: 110%; /* 15.4px */
letter-spacing: -0.56px;
    text-align: center;
    color: #393939;
    min-width: 100%;
    width: min-content;
    white-space: pre-wrap;
  }

  .progress-wrapper {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: flex-end;
    flex: 1 0 0;
    min-width: 0;
  }

  .progress-bar-container {
    display: flex;
    align-items: flex-start;
    overflow: hidden;
    border-radius: 99px;
    background: #efeff4;
    width: 100%;
    height: 49px;
    flex-shrink: 0;
  }

  .progress-bar {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    padding: 10px 20px;
    background: #504ffb;
    border-radius: 99px;
    height: 49px;
    flex-shrink: 0;
  }

  /* 각 항목별 progress-bar 너비 (퍼센트) */
  .evaluation-bars-grid .evaluation-item:nth-child(1) .progress-bar {
    width: 63% !important;
  }

  .evaluation-bars-grid .evaluation-item:nth-child(2) .progress-bar {
    width: 55% !important;
  }

  .evaluation-bars-grid .evaluation-item:nth-child(3) .progress-bar {
    width: 64% !important;
  }

  .evaluation-bars-grid .evaluation-item:nth-child(4) .progress-bar {
    width: 61% !important;
  }

  .evaluation-bars-grid .evaluation-item:nth-child(5) .progress-bar {
    width: 71% !important;
  }

  .evaluation-bars-grid .evaluation-item:nth-child(6) .progress-bar {
    width: 77% !important;
  }

  .progress-bar-empty {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    padding: 10px 20px;
    background: #efeff4;
    flex: 1 0 0;
    min-width: 0;
  }

  .progress-icon {
    width: 27px;
    height: 27px;
    flex-shrink: 0;
  }

  .progress-labels-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    width: 100%;
  }

  .progress-label {
    font-family: 'Pretendard', sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #8a8a8a;
    flex-shrink: 0;
  }

  .progress-label.active {
    font-weight: 600;
  }

  /* 1단계: 학생부 전체 강점 요약 */
  .strength-cards-row {
    flex-direction: column;
    gap: 20px;
  }

  .strength-card {
    width: 100%;
  }

  /* 처음 3개 카드 */
  .strength-cards-row .strength-card:nth-child(-n+3) {
    padding: 16px;
  }

  /* 마지막 카드 */
  .strength-cards-row .strength-card:nth-child(4) {
    padding: 20px;
  }

  .strength-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
  }

  /* 처음 3개 카드의 텍스트 */
  .strength-cards-row .strength-card:nth-child(-n+3) .strength-text {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  /* 마지막 카드의 텍스트 */
  .strength-cards-row .strength-card:nth-child(4) .strength-text {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  /* 2단계: 보완 포인트 요약 */
  .improvement-cards-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .improvement-card {
    padding: 16px;
  }

  .improvement-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
  }

  .improvement-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #3a3a3a;
  }

  /* 3단계: 전공 연계 과목 성적 평가 */
  .subject-evaluation-wrapper {
    padding: 16px;
    background-color: #f7f8fb;
    gap: 10px;
  }

  .subject-eval-header {
    gap: 20px;
  }

  .subject-icon-box {
    width: 60px;
    height: 60px;
  }

  .subject-eval-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
  }

  .subject-eval-box {
    padding: 20px;
    background: white;
    border: 1px solid #1144ff;
    border-radius: 8px;
    gap: 10px;
  }

  .eval-row {
    display: flex;
    flex-direction: row;
    gap: 4px;
    align-items: flex-start;
  }

  .eval-row-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 700;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.56px;
    color: #0f0f0f;
    flex-shrink: 0;
  }

  .eval-row-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.56px;
    color: #0f0f0f;
    flex: 1 0 0;
    min-width: 0;
    white-space: pre-wrap;
  }

  .eval-summary-wrapper {
    padding: 16px;
    background-color: #e6ebff;
    border-radius: 12px;
  }

  .eval-summary-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 13px;
    line-height: 1.5;
    letter-spacing: -0.26px;
    color: #000000;
    text-align: center;
    white-space: pre-wrap;
  }
}

</style>

