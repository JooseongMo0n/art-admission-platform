<template>
  <PageTitle
    title="종합 현황"
    subtitle="내 데이터 현황과 분석 요약을 한눈에 확인하세요."
  />

  <div class="data-summary-content">
    <!-- Profile and University Drawer Section -->
    <div class="top-section">
      <!-- Profile Card -->
      <div v-if="!loading" class="profile-card">
        <div class="profile-main">
          <div class="profile-avatar">
            <img
              :src="userProfile.profileImage || defaultAvatar"
              alt="프로필"
            />
          </div>
          <div class="profile-info">
            <div class="profile-label">{{ userProfile.role }}</div>
            <div class="profile-name-wrapper">
              <h3 class="profile-name">{{ userProfile.name }}</h3>
              <img
                src="@/assets/icons/chevron-right.svg"
                alt=">"
                class="profile-arrow"
              />
            </div>
          </div>
        </div>
        <div class="profile-divider"></div>
        <div class="profile-school">
          <p class="profile-school__label">학교 정보</p>
          <div class="profile-school__info">
            <span class="school-type">{{ userProfile.school?.type }}</span>
            <span class="school-name"
              >{{ userProfile.school?.name
              }}{{ userProfile.isGraduated ? "(졸업)" : "" }}</span
            >
          </div>
        </div>
      </div>

      <!-- University Drawer Card -->
      <div class="university-drawer">
        <div class="drawer-icon">
          <img src="@/assets/icons/icon-myunibox.svg" alt="서랍" />
        </div>
        <div class="drawer-header">
          <div class="drawer-title-wrapper">
            <h2 class="drawer-title">나의 대학서랍</h2>
            <span class="drawer-count">총 {{ totalUniversities }}개</span>
          </div>
          <Button
            :padding="'11px 23px 11px 15px'"
            :fontSize="18"
            :gap="4"
            :fontWeight="600"
            backgroundColor="#E3E9FF"
            textColor="#1144FF"
            borderRadius="30px"
            @click="viewAllUniversities"
            iconPosition="right"
            iconType="chevron"
            iconColor="blue"
            class="btn-view-all"
          >
            전체보기
          </Button>
        </div>
        <div class="drawer-universities">
          <div class="drawer-column">
            <div
              class="university-item"
              v-for="uni in universitiesColumn1"
              :key="uni"
            >
              <img
                src="@/assets/icons/school-icon.svg"
                alt="학교"
                class="uni-icon"
              />
              <span class="uni-name">{{ uni }}</span>
            </div>
          </div>
          <div class="drawer-column">
            <div
              class="university-item"
              v-for="uni in universitiesColumn2"
              :key="uni"
            >
              <img
                src="@/assets/icons/school-icon.svg"
                alt="학교"
                class="uni-icon"
              />
              <span class="uni-name">{{ uni }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 생활기록부 Section -->
    <div class="section-container">
      <div class="section-header">
        <h2 class="section-title">생활기록부</h2>
        <Button
          :padding="'11px 23px 11px 15px'"
          :fontSize="18"
          :gap="4"
          :fontWeight="600"
          backgroundColor="#E3E9FF"
          textColor="#1144FF"
          borderRadius="30px"
          @click="viewAllUniversities"
          iconPosition="right"
          iconType="chevron"
          iconColor="blue"
          class="btn-view-all"
        >
          전체보기
        </Button>
      </div>

      <div class="records-grid">
        <!-- 출결 상황 & 자격증 -->
        <div class="record-section">
          <div class="record-section__header">
            <h3 class="record-section__title">
              출결 상황 & 자격증 및 인증 취득 상황
            </h3>
            <p class="record-section__desc">
              현재 나의 출결 상황과 자격증 및 인증 취득 상황을 확인해 보세요.
            </p>
          </div>
          <div class="record-content">
            <!-- 출결 상황 테이블 -->
            <div class="attendance-section">
              <h4 class="content-subtitle">출결 상황</h4>
              <table class="attendance-table">
                <thead>
                  <tr>
                    <th>출석</th>
                    <th>지각</th>
                    <th>조퇴</th>
                    <th>결석</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{{ attendanceData.attendance }}</td>
                    <td>{{ attendanceData.late }}</td>
                    <td>{{ attendanceData.earlyLeave }}</td>
                    <td>{{ attendanceData.absence }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 자격증 -->
            <div class="certificate-section">
              <h4 class="content-subtitle">자격증 및 인증 취득</h4>
              <div class="certificate-tags">
                <span
                  v-for="(cert, index) in certificationList"
                  :key="index"
                  class="certificate-tag"
                  >{{ cert }}</span
                >
                <span
                  v-if="certificationList.length === 0"
                  class="certificate-tag"
                  >등록된 자격증이 없습니다</span
                >
              </div>
            </div>
          </div>
        </div>

        <!-- 창의적 체험 활동 & 봉사 활동 -->
        <div class="record-section">
          <div class="record-section__header">
            <h3 class="record-section__title">
              창의적 체험 활동 상황 & 봉사 활동 실적
            </h3>
            <p class="record-section__desc">
              현재 나의 창의적 체험 활동 상황과 봉사 활동 실적을 확인해 보세요.
            </p>
          </div>
          <div class="record-content">
            <!-- 창의적 체험 활동 -->
            <div class="activity-section">
              <h4 class="content-subtitle">창의적 체험 활동</h4>
              <!-- AI 요약 -->
              <div v-if="summaryLoading" class="ai-summary-loading">
                AI 분석 요청 중입니다...
              </div>
              <ul v-else-if="summaryData?.creativeActivitySummary && summaryData.creativeActivitySummary.length > 0" class="activity-list">
                <li
                  v-for="(activity, index) in summaryData.creativeActivitySummary"
                  :key="index"
                >
                  {{ activity }}
                </li>
              </ul>
              <ul v-else class="activity-list">
                <li
                  v-for="(activity, index) in creativeActivities"
                  :key="index"
                >
                  {{ activity }}
                </li>
                <li v-if="creativeActivities.length === 0">
                  등록된 활동이 없습니다
                </li>
              </ul>
            </div>

            <!-- 봉사 활동 -->
            <div class="volunteer-section">
              <h4 class="content-subtitle">봉사 활동 실적</h4>
              <p class="volunteer-text">
                <template v-if="volunteerActivities.length > 0">
                  <span
                    v-for="(vol, index) in volunteerActivities"
                    :key="index"
                  >
                    {{ vol
                    }}<br v-if="index < volunteerActivities.length - 1" />
                  </span>
                </template>
                <span v-else>등록된 봉사활동이 없습니다</span>
              </p>
            </div>
          </div>
        </div>

        <!-- 교과 학습 발달 상황 -->
        <div class="record-section">
          <div class="record-section__header">
            <h3 class="record-section__title">교과 학습 발달 상황</h3>
            <p class="record-section__desc">
              현재 나의 교과 학습 발달 상황을 확인해 보세요.
            </p>
          </div>
          <div class="record-content">
            <!-- AI 요약 -->
            <div v-if="summaryLoading" class="ai-summary-loading">
              AI 분석 요청 중입니다...
            </div>
            <div v-else-if="summaryData?.subjectSummaries" class="subject-section">
              <div
                v-for="(summary, subject) in summaryData.subjectSummaries"
                :key="subject"
                class="subject-item"
              >
                <span class="subject-name">{{
                  { korean: "국어", english: "영어", math: "수학", science: "과학" }[subject] || subject
                }}</span>
                <span class="subject-desc">{{ summary }}</span>
              </div>
            </div>
            <div v-else class="subject-section">
              <div
                v-for="(perf, index) in subjectPerformances"
                :key="index"
                class="subject-item"
              >
                <span class="subject-name">{{ perf.name }}</span>
                <span class="subject-desc">{{ perf.desc }}</span>
              </div>
              <div v-if="subjectPerformances.length === 0" class="subject-item">
                <span class="subject-name">-</span>
                <span class="subject-desc"
                  >등록된 교과 학습 발달 상황이 없습니다</span
                >
              </div>
            </div>
          </div>
        </div>

        <!-- 행동 특성 및 종합 의견 -->
        <div class="record-section">
          <div class="record-section__header">
            <h3 class="record-section__title">행동 특성 및 종합 의견</h3>
            <p class="record-section__desc">
              현재 나의 행동 특성 및 종합 의견을 확인해 보세요.
            </p>
          </div>
          <div class="record-content">
            <!-- AI 요약 -->
            <div v-if="summaryLoading" class="ai-summary-loading">
              AI 분석 요청 중입니다...
            </div>
            <template v-else>
              <div class="opinion-section">
                <h4 class="content-subtitle">종합의견</h4>
                <p class="opinion-text">
                  {{
                    summaryData?.behaviorOpinionSummary ||
                    behaviorOpinion ||
                    "등록된 종합의견이 없습니다."
                  }}
                </p>
              </div>
              <div class="traits-box">
                <div class="trait-grid">
                  <div class="trait-labels">
                    <p>성실성</p>
                    <p>협동심</p>
                    <p>리더십</p>
                  </div>
                  <div class="trait-descriptions">
                    <p>
                      {{
                        summaryData?.diligenceSummary ||
                        behaviorTraits.diligence.desc
                      }}
                    </p>
                    <p>
                      {{
                        summaryData?.cooperationSummary ||
                        behaviorTraits.cooperation.desc
                      }}
                    </p>
                    <p>
                      {{
                        summaryData?.leadershipSummary ||
                        behaviorTraits.leadership.desc
                      }}
                    </p>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- 성적 Section -->
    <div class="exam-section">
      <div class="exam-header">
        <h2 class="section-title">{{ examSectionTitle }}</h2>
        <div class="exam-tabs">
          <button
            type="button"
            class="exam-tab"
            :class="{ 'exam-tab--active': examTabIndex === 0 }"
            @click="examTabIndex = 0"
          >
            수시
          </button>
          <button
            type="button"
            class="exam-tab"
            :class="{ 'exam-tab--active': examTabIndex === 1 }"
            @click="examTabIndex = 1"
          >
            정시
          </button>
        </div>
      </div>

      <div class="exam-content">
        <!-- 수시 탭 콘텐츠 -->
        <div v-if="examTabIndex === 0" class="exam-row">
          <!-- 나의 성적 (수시) -->
          <div class="exam-card">
            <div class="exam-card__header">
              <h3 class="exam-card__title">나의 성적</h3>
              <p class="exam-card__desc">종합 내신 성적을 확인해 보세요.</p>
            </div>
            <div class="exam-card__content">
              <div class="grade-summary">
                <span class="grade-label">교과 평균 등급</span>
                <div class="grade-values">
                  <div class="grade-value-item">
                    <span class="grade-key">등급</span>
                    <span class="grade-val">{{ susiGradeAverage.grade }}</span>
                  </div>
                </div>
              </div>
              <div class="grade-list">
                <div
                  v-for="(subj, index) in susiSubjectGrades"
                  :key="index"
                  class="grade-item"
                >
                  <span class="grade-subject">{{ subj.name }}</span>
                  <div class="grade-values">
                    <div class="grade-value-item">
                      <span class="grade-key">등급</span>
                      <span class="grade-val">{{ subj.grade }}등급</span>
                    </div>
                  </div>
                </div>
                <div v-if="susiSubjectGrades.length === 0" class="grade-item">
                  <span class="grade-subject">-</span>
                  <div class="grade-values">
                    <span class="grade-val">등록된 내신 성적이 없습니다</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 학년-학기별 내신 성적 (수시) -->
          <div class="exam-card">
            <div class="exam-card__header">
              <h3 class="exam-card__title">학년-학기별 내신 성적</h3>
              <p class="exam-card__desc">학년-학기별 내신 성적을 확인해 보세요.</p>
            </div>
            <div class="exam-card__content">
              <div class="grade-list">
                <div
                  v-for="(subj, index) in susiSubjectGrades"
                  :key="index"
                  class="grade-item"
                  :class="{ 'grade-item--year-total': subj.isYearTotal }"
                >
                  <span class="grade-subject">{{ subj.name }}</span>
                  <div class="grade-values">
                    <div class="grade-value-item">
                      <span class="grade-key">등급</span>
                      <span class="grade-val">{{ subj.grade }}등급</span>
                    </div>
                  </div>
                </div>
                <div v-if="susiSubjectGrades.length === 0" class="grade-item">
                  <span class="grade-subject">-</span>
                  <div class="grade-values">
                    <div class="grade-value-item">
                      <span class="grade-key">등급</span>
                      <span class="grade-val">-</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 정시 탭 콘텐츠 -->
        <template v-else>
          <div class="exam-row">
            <!-- 나의 성적 (정시) -->
            <div class="exam-card">
              <div class="exam-card__header">
                <h3 class="exam-card__title">나의 성적</h3>
                <p class="exam-card__desc">
                  최신 모의고사 종합 성적을 확인해보세요.
                </p>
              </div>
              <div class="exam-card__content">
                <div class="grade-summary">
                  <span class="grade-label">평균등급/평균 백분위</span>
                  <div class="grade-values">
                    <div class="grade-value-item">
                      <span class="grade-key">등급</span>
                      <span class="grade-val">{{
                        jeongsiMockExamAverage.grade
                      }}</span>
                    </div>
                    <div class="grade-value-item">
                      <span class="grade-key">백분위</span>
                      <span class="grade-val">{{
                        jeongsiMockExamAverage.percentile
                      }}</span>
                    </div>
                  </div>
                </div>
                <div class="grade-list">
                  <div
                    v-for="(combo, index) in jeongsiMockExamCombinations"
                    :key="index"
                    class="grade-item"
                  >
                    <span class="grade-subject">{{ combo.name }}</span>
                    <div class="grade-values">
                      <div class="grade-value-item">
                        <span class="grade-key">등급</span>
                        <span class="grade-val">{{ combo.grade }}</span>
                      </div>
                      <div class="grade-value-item">
                        <span class="grade-key">백분위</span>
                        <span class="grade-val">{{ combo.percentile }}</span>
                      </div>
                    </div>
                  </div>
                  <div
                    v-if="jeongsiMockExamCombinations.length === 0"
                    class="grade-item"
                  >
                    <span class="grade-subject">-</span>
                    <div class="grade-values">
                      <span class="grade-val"
                        >등록된 모의고사 성적이 없습니다</span
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 과목별 성적 (정시) -->
            <div class="exam-card">
              <div class="exam-card__header">
                <h3 class="exam-card__title">과목별 성적</h3>
                <p class="exam-card__desc">
                  모의고사 과목별 성적을 확인해 보세요.
                </p>
              </div>
              <div class="exam-card__content">
                <div class="grade-list">
                  <div
                    v-for="(subj, index) in jeongsiMockExamSubjects"
                    :key="index"
                    class="grade-item"
                  >
                    <span class="grade-subject">{{ subj.name }}</span>
                    <div class="grade-values">
                      <div class="grade-value-item">
                        <span class="grade-key">등급</span>
                        <span class="grade-val">{{ subj.grade }}등급</span>
                      </div>
                      <div class="grade-value-item">
                        <span class="grade-key">백분위</span>
                        <span class="grade-val">{{
                          subj.percentile || "-"
                        }}</span>
                      </div>
                    </div>
                  </div>
                  <div
                    v-if="jeongsiMockExamSubjects.length === 0"
                    class="grade-item"
                  >
                    <span class="grade-subject">-</span>
                    <div class="grade-values">
                      <div class="grade-value-item">
                        <span class="grade-key">등급</span>
                        <span class="grade-val">-</span>
                      </div>
                      <div class="grade-value-item">
                        <span class="grade-key">백분위</span>
                        <span class="grade-val">-</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 성적 추이 Chart (정시만) -->
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title">성적 추이</h3>
              <div class="chart-legend">
                <div class="legend-item">
                  <input
                    type="checkbox"
                    v-model="showKorEng"
                    class="legend-checkbox legend-checkbox--blue"
                  />
                  <span class="legend-label">국영</span>
                </div>
                <div class="legend-item">
                  <input
                    type="checkbox"
                    v-model="showKorEngTam1"
                    class="legend-checkbox legend-checkbox--orange"
                  />
                  <span class="legend-label">국 / 영 / 탐1</span>
                </div>
                <div class="legend-item">
                  <input
                    type="checkbox"
                    v-model="showKorEngTam2"
                    class="legend-checkbox legend-checkbox--yellow"
                  />
                  <span class="legend-label">국 / 영 / 탐2</span>
                </div>
              </div>
            </div>
            <div class="chart-container">
              <Line
                v-if="hasChartData"
                :data="gradeChartData"
                :options="gradeChartOptions"
              />
              <p v-else class="chart-empty">등록된 모의고사 성적이 없습니다.</p>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- AI 리포트 히스토리 Section -->
    <div class="report-section">
      <div class="section-header">
        <h2 class="section-title">AI 리포트 히스토리</h2>

        <Button
          :padding="'11px 23px 11px 15px'"
          :fontSize="18"
          :gap="4"
          :fontWeight="600"
          backgroundColor="#E3E9FF"
          textColor="#1144FF"
          borderRadius="30px"
          @click="viewAllReports"
          iconPosition="right"
          iconType="chevron"
          iconColor="blue"
          class="btn-view-all"
        >
          전체보기
        </Button>
      </div>

      <div class="report-content">
        <div class="report-header-bar">
          <div class="report-title-area">
            <h3 class="report-main-title">
              {{
                selectedReportTab === "susi"
                  ? "수시 합격예측+생기부 분석 리포트✨"
                  : "정시합격 리포트"
              }}
            </h3>
            <p class="report-desc">
              미대입시 플랫폼 AI가 분석한 생기부 DATA 리포트를 확인해 보세요.
            </p>
          </div>
          <div class="report-tabs">
            <button
              class="report-tab"
              :class="{ 'report-tab--active': selectedReportTab === 'susi' }"
              @click="selectReportTab('susi')"
            >
              수시
            </button>
            <button
              class="report-tab"
              :class="{ 'report-tab--active': selectedReportTab === 'jeongsi' }"
              @click="selectReportTab('jeongsi')"
            >
              정시
            </button>
          </div>
        </div>

        <!-- 리포트 없을 때 -->
        <div v-if="!hasReports" class="no-report-box">
          <p class="no-report-text">AI리포트 분석결과가 없어요.</p>
          <Button
            :padding="'10px 18px 10px 15px'"
            :fontSize="20"
            :fontWeight="600"
            backgroundColor="#1144FF"
            textColor="#FFFFFF"
            borderRadius="99px"
            @click="startAnalysis"
            class="analyze-button btn-analyze"
          >
            <span>AI분석하기</span>
            <img
              src="@/assets/icons/chevron-right.svg"
              alt=">"
              class="button-icon-white"
            />
          </Button>
        </div>

        <!-- 리포트 있을 때 -->
        <div v-else class="report-cards-grid">
          <ReportCard
            v-for="card in reportCards"
            :key="card.id"
            :title="card.title"
            :type="card.type"
            :badge="card.badge"
            :isPinned="card.isPinned"
            :analysisDate="card.analysisDate"
            :universityLabel="card.universityLabel"
            :rank="card.rank"
            :isSubscribed="card.isSubscribed"
            @download="handleDownload(card.id)"
            @view="handleView(card.id)"
            :cardWidth="'100%'"
          />
        </div>
      </div>
    </div>

    <!-- AI리포트 분석 이용권 Section -->
    <div class="coupon-section">
      <div class="coupon-header">
        <p class="coupon-label">COUPON</p>
        <h3 class="coupon-title">AI리포트 분석 이용권 보유현황</h3>
      </div>
      <div v-if="membershipInfo.isActive" class="coupon-card">
        <div class="coupon-badge">이용중</div>
        <p class="coupon-type">분석 이용권</p>
        <h4 class="coupon-name">{{ membershipInfo.planName }}</h4>
        <p class="coupon-duration">{{ membershipInfo.duration }}</p>
        <div class="coupon-logo">
          <img src="@/assets/placeholder.svg" alt="로고" />
        </div>
      </div>
      <div v-else class="coupon-card coupon-card--empty">
        <p class="coupon-empty-text">보유중인 이용권이 없습니다.</p>
        <Button
          :padding="'10px 18px'"
          :fontSize="18"
          :fontWeight="600"
          backgroundColor="#1144FF"
          textColor="#FFFFFF"
          borderRadius="99px"
          @click="router.push('/payment/membership')"
          class="btn-purchase"
        >
          이용권 구매하기
        </Button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import api from "@/utils/api";
import { formatRole, formatDate } from "@/utils/format";
import Button from "@/components/common/Button.vue";
import ReportCard from "@/components/report/ReportCard.vue";
import PageTitle from "@/components/common/PageTitle.vue";
import { Line } from "vue-chartjs";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
} from "chart.js";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
);

const router = useRouter();

// 로딩 상태
const loading = ref(false);

// 성적 탭 (0: 수시, 1: 정시)
const examTabIndex = ref(0);

// 사용자 프로필 데이터
const userProfile = ref({
  name: "",
  nickname: "",
  role: "",
  email: "",
  profileImage: null,
  school: null,
  isGraduated: false,
});

// 이용권 현황 데이터
const membershipInfo = ref({
  isActive: false,
  planName: "",
  duration: "",
  remainingCredits: 0,
});

// 대학 서랍 데이터
const savedUniversities = ref([]);
const universitiesColumn1 = computed(() => savedUniversities.value.slice(0, 3));
const universitiesColumn2 = computed(() => savedUniversities.value.slice(3, 6));
const totalUniversities = computed(() => savedUniversities.value.length);

// 생활기록부 데이터
const studentRecords = ref({
  records: [],
  activities: [],
  certifications: [],
  awards: [],
  readingRecords: [],
  subjectPerformances: [],
});

// 성적 데이터
const gradesData = ref({
  grades: [],
  mockExamScores: [],
  subjectScores: [],
});

// 리포트 탭 선택
const selectedReportTab = ref("susi"); // 'susi' or 'jeongsi'

// 리포트 데이터 유무
const hasSusiReports = ref(false);
const hasJeongsiReports = ref(false);

// 현재 선택된 탭의 데이터 유무
const hasReports = computed(() => {
  return selectedReportTab.value === "susi"
    ? hasSusiReports.value
    : hasJeongsiReports.value;
});

// 리포트 카드 데이터
const reportCards = ref([]);

// AI 요약 데이터
const summaryData = ref(null);
const summaryLoading = ref(false);
const summaryError = ref(null);

// 출결 상황 데이터 (전 학년 합산)
const attendanceData = computed(() => {
  const records = studentRecords.value.records;
  if (!records || records.length === 0) {
    return {
      attendance: "0일",
      late: "0회",
      earlyLeave: "0회",
      absence: "0회",
    };
  }

  // 전 학년 합산
  let totalAttendance = 0;
  let totalLate = 0;
  let totalEarlyLeave = 0;
  let totalAbsenceDisease = 0;
  let totalAbsenceUnauthorized = 0;
  let totalAbsenceEtc = 0;

  for (const record of records) {
    totalAttendance += record.attendanceDays || 0;
    totalLate +=
      (record.tardinessDisease || 0) +
      (record.tardinessUnauthorized || 0) +
      (record.tardinessEtc || 0);
    totalEarlyLeave +=
      (record.earlyLeaveDisease || 0) +
      (record.earlyLeaveUnauthorized || 0) +
      (record.earlyLeaveEtc || 0);
    totalAbsenceDisease += record.absenceDaysDisease || 0;
    totalAbsenceUnauthorized += record.absenceDaysUnauthorized || 0;
    totalAbsenceEtc += record.absenceDaysEtc || 0;
  }

  const totalAbsence =
    totalAbsenceDisease + totalAbsenceUnauthorized + totalAbsenceEtc;

  return {
    attendance: `${totalAttendance}일`,
    late: `${totalLate}회`,
    earlyLeave: `${totalEarlyLeave}회`,
    absence: totalAbsence > 0
      ? `${totalAbsence}회 (질병 ${totalAbsenceDisease}, 무단 ${totalAbsenceUnauthorized}, 기타 ${totalAbsenceEtc})`
      : "0회",
  };
});

// 자격증 목록
const certificationList = computed(() => {
  return studentRecords.value.certifications.map(
    (c) => c.name || c.certificationName,
  );
});

// 창의적 체험활동 (동아리/자율/진로) - 학년별 구분
const creativeActivities = computed(() => {
  const activities = studentRecords.value.activities.filter((a) =>
    ["club", "autonomous", "career"].includes(a.activityType),
  );

  // 학년별로 그룹화
  const byGrade = {};
  for (const act of activities) {
    const grade = act.year || "기타";
    if (!byGrade[grade]) byGrade[grade] = [];
    const content = act.activityContent || act.activityName || "";
    if (content) {
      byGrade[grade].push(content);
    }
  }

  // 학년 순서대로 포맷
  const result = [];
  for (const grade of [1, 2, 3]) {
    if (byGrade[grade] && byGrade[grade].length > 0) {
      result.push(`[${grade}학년] ${byGrade[grade].join(", ")}`);
    }
  }
  return result;
});

// 봉사활동 - 학년별 구분
const volunteerActivities = computed(() => {
  const activities = studentRecords.value.activities.filter(
    (a) => a.activityType === "volunteer",
  );

  // 학년별로 그룹화
  const byGrade = {};
  let totalHours = 0;
  for (const act of activities) {
    const grade = act.year || "기타";
    if (!byGrade[grade]) byGrade[grade] = [];
    const hours = act.activityHours || 0;
    totalHours += hours;
    const name = act.activityName || "봉사활동";
    byGrade[grade].push(`${name} (${hours}시간)`);
  }

  // 학년 순서대로 포맷
  const result = [];
  for (const grade of [1, 2, 3]) {
    if (byGrade[grade] && byGrade[grade].length > 0) {
      result.push(`[${grade}학년] ${byGrade[grade].join(", ")}`);
    }
  }
  if (totalHours > 0) {
    result.push(`총 봉사시간: ${totalHours}시간`);
  }
  return result;
});

// 교과 학습 발달 상황 (세부능력 및 특기사항)
const subjectPerformances = computed(() => {
  return (
    studentRecords.value.subjectPerformances?.slice(0, 4).map((s) => ({
      name: s.subject,
      desc: s.performanceDetails || "",
    })) || []
  );
});

// 행동 특성 및 종합 의견
// 행동 특성 및 종합 의견 - 가장 최근 학년(3학년 우선) 데이터 사용
const latestBehaviorRecord = computed(() => {
  const records = studentRecords.value.records;
  if (!records || records.length === 0) return null;

  // 3학년 → 2학년 → 1학년 순으로 데이터가 있는 레코드 찾기
  for (const grade of [3, 2, 1]) {
    const record = records.find((r) => r.year === grade);
    if (record && (record.teacherComment || record.diligenceDesc)) {
      return record;
    }
  }
  // 없으면 첫 번째 레코드 반환
  return records[0];
});

const behaviorOpinion = computed(() => {
  return latestBehaviorRecord.value?.teacherComment || "";
});

// 행동 특성 (성실성, 협동심, 리더십)
const behaviorTraits = computed(() => {
  const record = latestBehaviorRecord.value;
  if (!record) {
    return {
      diligence: { label: "-", desc: "-" },
      cooperation: { label: "-", desc: "-" },
      leadership: { label: "-", desc: "-" },
    };
  }
  return {
    diligence: {
      label: record.diligenceLabel || "-",
      desc: record.diligenceDesc || "-",
    },
    cooperation: {
      label: record.cooperationLabel || "-",
      desc: record.cooperationDesc || "-",
    },
    leadership: {
      label: record.leadershipLabel || "-",
      desc: record.leadershipDesc || "-",
    },
  };
});

// ========== 수시 탭용 내신 성적 ==========

// 내신 교과 평균 등급
const susiGradeAverage = computed(() => {
  const scores = gradesData.value.subjectScores || [];
  if (scores.length === 0) return { grade: "-", percentile: "-" };

  const grades = scores.map((s) => s.gradeLevel).filter(Boolean);
  if (grades.length === 0) return { grade: "-", percentile: "-" };

  const avgGrade = (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(
    2,
  );
  return { grade: avgGrade, percentile: "-" };
});

// 내신 학년-학기별 성적 (Figma 디자인 기준)
const susiSubjectGrades = computed(() => {
  const scores = gradesData.value.subjectScores || [];
  if (scores.length === 0) return [];

  // 학년-학기별로 그룹화
  const semesterGroups = {}; // { '1-1': [grades...], '1-2': [grades...], ... }
  const yearGroups = {}; // { '1': [grades...], '2': [grades...], '3': [grades...] }

  for (const score of scores) {
    if (!score.gradeLevel) continue;

    const year = score.year;
    const semester = score.semester;

    // 학기별 그룹
    if (year && semester) {
      const key = `${year}-${semester}`;
      if (!semesterGroups[key]) {
        semesterGroups[key] = [];
      }
      semesterGroups[key].push(score.gradeLevel);
    }

    // 학년별 그룹 (전체 평균 계산용)
    if (year) {
      if (!yearGroups[year]) {
        yearGroups[year] = [];
      }
      yearGroups[year].push(score.gradeLevel);
    }
  }

  // 결과 배열 생성 (1학년 1학기, 1학년 2학기, 1학년 전체, ...)
  const result = [];
  for (const year of [1, 2, 3]) {
    // 1학기
    const semester1Key = `${year}-1`;
    if (semesterGroups[semester1Key] && semesterGroups[semester1Key].length > 0) {
      const grades = semesterGroups[semester1Key];
      const avg = (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2);
      result.push({
        name: `${year}학년 1학기`,
        grade: avg,
        isYearTotal: false,
      });
    }

    // 2학기
    const semester2Key = `${year}-2`;
    if (semesterGroups[semester2Key] && semesterGroups[semester2Key].length > 0) {
      const grades = semesterGroups[semester2Key];
      const avg = (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2);
      result.push({
        name: `${year}학년 2학기`,
        grade: avg,
        isYearTotal: false,
      });
    }

    // 학년 전체
    if (yearGroups[year] && yearGroups[year].length > 0) {
      const grades = yearGroups[year];
      const avg = (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2);
      result.push({
        name: `${year}학년 전체`,
        grade: avg,
        isYearTotal: true, // 강조 표시용
      });
    }
  }

  return result;
});

// ========== 정시 탭용 모의고사 성적 ==========

// 최신 모의고사 성적
const latestMockExam = computed(() => {
  if (gradesData.value.mockExamScores.length === 0) return null;
  return gradesData.value.mockExamScores[0];
});

// 모의고사 과목별 성적
const mockExamSubjects = computed(() => {
  const exam = latestMockExam.value;
  if (!exam) return [];

  const subjects = [];
  if (exam.koreanGrade)
    subjects.push({
      name: "국어",
      grade: exam.koreanGrade,
      percentile: exam.koreanPercentile,
    });
  if (exam.englishGrade)
    subjects.push({
      name: "영어",
      grade: exam.englishGrade,
      percentile: exam.englishPercentile,
    });
  if (exam.mathGrade)
    subjects.push({
      name: "수학",
      grade: exam.mathGrade,
      percentile: exam.mathPercentile,
    });
  if (exam.elective1Subject)
    subjects.push({
      name: exam.elective1Subject,
      grade: exam.elective1Grade,
      percentile: exam.elective1Percentile,
    });
  if (exam.elective2Subject)
    subjects.push({
      name: exam.elective2Subject,
      grade: exam.elective2Grade,
      percentile: exam.elective2Percentile,
    });

  return subjects;
});

// 모의고사 평균 등급/백분위
const mockExamAverage = computed(() => {
  const exam = latestMockExam.value;
  if (!exam) return { grade: "-", percentile: "-" };

  const grades = [exam.koreanGrade, exam.englishGrade, exam.mathGrade].filter(
    Boolean,
  );
  const percentiles = [
    exam.koreanPercentile,
    exam.englishPercentile,
    exam.mathPercentile,
  ].filter(Boolean);

  const avgGrade =
    grades.length > 0
      ? Math.round(grades.reduce((a, b) => a + b, 0) / grades.length)
      : null;
  const avgPercentile =
    percentiles.length > 0
      ? Math.round(percentiles.reduce((a, b) => a + b, 0) / percentiles.length)
      : null;

  return {
    grade: avgGrade ? `${avgGrade}등급` : "-",
    percentile: avgPercentile ?? "-",
  };
});

// 모의고사 조합 성적 (국영, 국/영/탐1, 국/영/탐2, 국/영/수/탐1)
const mockExamCombinations = computed(() => {
  const exam = latestMockExam.value;
  if (!exam) return [];

  const combinations = [];
  const k = { g: exam.koreanGrade, p: exam.koreanPercentile };
  const e = { g: exam.englishGrade, p: exam.englishPercentile };
  const m = { g: exam.mathGrade, p: exam.mathPercentile };
  const t1 = {
    name: exam.elective1Subject,
    g: exam.elective1Grade,
    p: exam.elective1Percentile,
  };
  const t2 = {
    name: exam.elective2Subject,
    g: exam.elective2Grade,
    p: exam.elective2Percentile,
  };

  const avg = (items) => {
    const grades = items.map((i) => i.g).filter(Boolean);
    const percs = items.map((i) => i.p).filter(Boolean);
    return {
      grade:
        grades.length > 0
          ? `${Math.round(grades.reduce((a, b) => a + b, 0) / grades.length)}등급`
          : "-",
      percentile:
        percs.length > 0
          ? Math.round(percs.reduce((a, b) => a + b, 0) / percs.length)
          : "-",
    };
  };

  // 국영
  if (k.g && e.g) {
    const a = avg([k, e]);
    combinations.push({ name: "국영", ...a });
  }

  // 국 / 영 / 탐1
  if (k.g && e.g && t1.g) {
    const a = avg([k, e, t1]);
    combinations.push({ name: `국 / 영 / 탐1 (${t1.name || "탐구"})`, ...a });
  }

  // 국 / 영 / 탐2
  if (k.g && e.g && t1.g && t2.g) {
    const a = avg([k, e, t1, t2]);
    combinations.push({
      name: `국 / 영 / 탐2 (${t1.name || ""}/${t2.name || ""})`,
      ...a,
    });
  }

  // 국 / 영 / 수 / 탐1
  if (k.g && e.g && m.g && t1.g) {
    const a = avg([k, e, m, t1]);
    combinations.push({
      name: `국 / 영 / 수 / 탐1 (${t1.name || "탐구"})`,
      ...a,
    });
  }

  // 전교과 (국 / 영 / 수 / 탐1 / 탐2)
  const allSubjects = [k, e, m, t1, t2].filter((s) => s.g);
  if (allSubjects.length > 0) {
    const a = avg(allSubjects);
    combinations.push({ name: "전교과", ...a });
  }

  return combinations;
});

// 정시용 최신 모의고사 (9월 우선)
const latestMockExamForJeongsi = computed(() => {
  const exams = gradesData.value.mockExamScores || [];
  if (exams.length === 0) return null;

  // 9월 모의고사 우선 찾기
  const septemberExam = exams.find((e) => {
    const date = new Date(e.examDate);
    return date.getMonth() === 8; // 9월 (0-indexed)
  });
  if (septemberExam) return septemberExam;

  // 없으면 가장 최근 모의고사
  return [...exams].sort(
    (a, b) => new Date(b.examDate) - new Date(a.examDate),
  )[0];
});

// 정시용 모의고사 과목별 성적
const jeongsiMockExamSubjects = computed(() => {
  const exam = latestMockExamForJeongsi.value;
  if (!exam) return [];

  const subjects = [];
  if (exam.koreanGrade)
    subjects.push({
      name: "국어",
      grade: exam.koreanGrade,
      percentile: exam.koreanPercentile,
    });
  if (exam.englishGrade)
    subjects.push({
      name: "영어",
      grade: exam.englishGrade,
      percentile: exam.englishPercentile,
    });
  if (exam.mathGrade)
    subjects.push({
      name: "수학",
      grade: exam.mathGrade,
      percentile: exam.mathPercentile,
    });
  if (exam.elective1Grade)
    subjects.push({
      name: exam.elective1Subject || "탐구1",
      grade: exam.elective1Grade,
      percentile: exam.elective1Percentile,
    });
  if (exam.elective2Grade)
    subjects.push({
      name: exam.elective2Subject || "탐구2",
      grade: exam.elective2Grade,
      percentile: exam.elective2Percentile,
    });
  return subjects;
});

// 정시용 모의고사 평균 등급/백분위
const jeongsiMockExamAverage = computed(() => {
  const exam = latestMockExamForJeongsi.value;
  if (!exam) return { grade: "-", percentile: "-" };

  const grades = [exam.koreanGrade, exam.englishGrade, exam.mathGrade].filter(
    Boolean,
  );
  const percentiles = [
    exam.koreanPercentile,
    exam.englishPercentile,
    exam.mathPercentile,
  ].filter(Boolean);

  const avgGrade =
    grades.length > 0
      ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1)
      : "-";
  const avgPercentile =
    percentiles.length > 0
      ? Math.round(percentiles.reduce((a, b) => a + b, 0) / percentiles.length)
      : "-";

  return { grade: avgGrade, percentile: avgPercentile };
});

// 정시용 모의고사 조합 성적
const jeongsiMockExamCombinations = computed(() => {
  const exam = latestMockExamForJeongsi.value;
  if (!exam) return [];

  const combinations = [];
  const k = { g: exam.koreanGrade, p: exam.koreanPercentile };
  const e = { g: exam.englishGrade, p: exam.englishPercentile };
  const m = { g: exam.mathGrade, p: exam.mathPercentile };
  const t1 = {
    name: exam.elective1Subject,
    g: exam.elective1Grade,
    p: exam.elective1Percentile,
  };
  const t2 = {
    name: exam.elective2Subject,
    g: exam.elective2Grade,
    p: exam.elective2Percentile,
  };

  // 국영
  if (k.g && e.g) {
    const avgG = ((k.g + e.g) / 2).toFixed(1);
    const avgP = k.p && e.p ? Math.round((k.p + e.p) / 2) : "-";
    combinations.push({ name: "국영", grade: avgG, percentile: avgP });
  }

  // 국/영/탐1
  if (k.g && e.g && t1.g) {
    const avgG = ((k.g + e.g + t1.g) / 3).toFixed(1);
    const avgP =
      k.p && e.p && t1.p ? Math.round((k.p + e.p + t1.p) / 3) : "-";
    combinations.push({
      name: `국 / 영 / 탐1 (${t1.name || "탐구1"})`,
      grade: avgG,
      percentile: avgP,
    });
  }

  // 국/영/탐2
  if (k.g && e.g && t1.g && t2.g) {
    const avgG = ((k.g + e.g + t1.g + t2.g) / 4).toFixed(1);
    const avgP =
      k.p && e.p && t1.p && t2.p
        ? Math.round((k.p + e.p + t1.p + t2.p) / 4)
        : "-";
    combinations.push({
      name: `국 / 영 / 탐2 (${t1.name || "탐구1"}/${t2.name || "탐구2"})`,
      grade: avgG,
      percentile: avgP,
    });
  }

  // 국/영/수/탐1
  if (k.g && e.g && m.g && t1.g) {
    const avgG = ((k.g + e.g + m.g + t1.g) / 4).toFixed(1);
    const avgP =
      k.p && e.p && m.p && t1.p
        ? Math.round((k.p + e.p + m.p + t1.p) / 4)
        : "-";
    combinations.push({
      name: `국 / 영 / 수 / 탐1 (${t1.name || "탐구1"})`,
      grade: avgG,
      percentile: avgP,
    });
  }

  return combinations;
});

// 섹션 제목 (탭에 따라 동적)
const examSectionTitle = computed(() => {
  if (examTabIndex.value === 0) {
    // 수시
    return "학생부 종합 성적";
  } else {
    // 정시 - 최신 모의고사 제목
    const exam = latestMockExamForJeongsi.value;
    if (exam?.examDate) {
      const date = new Date(exam.examDate);
      const month = date.getMonth() + 1;
      return `${month}월 모의고사 성적`;
    }
    return "모의고사 성적";
  }
});

// 차트 표시 여부 (체크박스)
const showKorEng = ref(true);
const showKorEngTam1 = ref(true);
const showKorEngTam2 = ref(true);

// 성적 추이 차트 데이터
const gradeChartData = computed(() => {
  const exams = gradesData.value.mockExamScores || [];
  if (exams.length === 0) {
    return {
      labels: ["3월", "6월", "9월", "수능"],
      datasets: [],
    };
  }

  // 시험 날짜순 정렬 (오래된 순)
  const sortedExams = [...exams].sort(
    (a, b) => new Date(a.examDate) - new Date(b.examDate),
  );
  const labels = sortedExams.map((e) => e.examName || formatDate(e.examDate));

  const datasets = [];

  // 국영 평균 등급
  if (showKorEng.value) {
    const data = sortedExams.map((e) => {
      const grades = [e.koreanGrade, e.englishGrade].filter(Boolean);
      return grades.length > 0
        ? Math.round((grades.reduce((a, b) => a + b, 0) / grades.length) * 10) /
            10
        : null;
    });
    datasets.push({
      label: "국영",
      data,
      borderColor: "#1144FF",
      backgroundColor: "rgba(17, 68, 255, 0.1)",
      tension: 0.3,
      fill: false,
      pointRadius: 6,
      pointBackgroundColor: "#1144FF",
    });
  }

  // 국/영/탐1 평균 등급
  if (showKorEngTam1.value) {
    const data = sortedExams.map((e) => {
      const grades = [e.koreanGrade, e.englishGrade, e.elective1Grade].filter(
        Boolean,
      );
      return grades.length > 0
        ? Math.round((grades.reduce((a, b) => a + b, 0) / grades.length) * 10) /
            10
        : null;
    });
    datasets.push({
      label: "국 / 영 / 탐1",
      data,
      borderColor: "#FF6B35",
      backgroundColor: "rgba(255, 107, 53, 0.1)",
      tension: 0.3,
      fill: false,
      pointRadius: 6,
      pointBackgroundColor: "#FF6B35",
    });
  }

  // 국/영/탐2 평균 등급
  if (showKorEngTam2.value) {
    const data = sortedExams.map((e) => {
      const grades = [
        e.koreanGrade,
        e.englishGrade,
        e.elective1Grade,
        e.elective2Grade,
      ].filter(Boolean);
      return grades.length > 0
        ? Math.round((grades.reduce((a, b) => a + b, 0) / grades.length) * 10) /
            10
        : null;
    });
    datasets.push({
      label: "국 / 영 / 탐2",
      data,
      borderColor: "#FFB800",
      backgroundColor: "rgba(255, 184, 0, 0.1)",
      tension: 0.3,
      fill: false,
      pointRadius: 6,
      pointBackgroundColor: "#FFB800",
    });
  }

  return { labels, datasets };
});

// 차트 옵션
const gradeChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      callbacks: {
        label: (context) => `${context.dataset.label}: ${context.parsed.y}등급`,
      },
    },
  },
  scales: {
    y: {
      reverse: true,
      min: 1,
      max: 9,
      ticks: {
        stepSize: 1,
        callback: (value) => `${value}등급`,
      },
      grid: {
        color: "#E8E8E8",
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
};

// 차트 데이터 유무 확인
const hasChartData = computed(() => {
  return (
    gradeChartData.value.datasets.length > 0 &&
    gradeChartData.value.datasets.some((d) => d.data.some((v) => v !== null))
  );
});

// 사용자 정보 로드
const loadUserProfile = async () => {
  try {
    const response = await api.get("/student-profile");
    if (response.data.success) {
      const { user, student } = response.data.data;
      userProfile.value = {
        name: user.name || "",
        nickname: user.nickname || user.name || "",
        role: formatRole(user.role),
        email: user.email,
        profileImage: user.profileImageUrl,
        school: student
          ? {
              name: student.schoolName || "",
              type: student.schoolType || "",
            }
          : null,
        isGraduated: student?.graduationStatus === "졸업",
      };

      // 대학 서랍 데이터 설정
      if (
        student?.targetUniversities &&
        student.targetUniversities.length > 0
      ) {
        savedUniversities.value = student.targetUniversities.map(
          (uni) => uni.universityName || uni.name,
        );
      }
    }
  } catch (error) {
    console.error("사용자 정보 로드 실패:", error);
  }
};

// 이용권 현황 로드
const loadMembershipInfo = async () => {
  try {
    const response = await api.get("/payments/credits");
    if (response.data.success) {
      const { credits, totalCredits } = response.data.data;
      if (totalCredits > 0 && credits && credits.length > 0) {
        // 가장 최근 이용권 정보 사용
        const latestCredit = credits[0];
        const expiresAt = latestCredit.expiresAt
          ? new Date(latestCredit.expiresAt)
          : null;
        const duration = expiresAt
          ? `${expiresAt.getFullYear()}.${String(expiresAt.getMonth() + 1).padStart(2, "0")}.${String(expiresAt.getDate()).padStart(2, "0")}까지`
          : "무기한";

        membershipInfo.value = {
          isActive: true,
          planName: `AI 분석 이용권 ${totalCredits}회`,
          duration,
          remainingCredits: totalCredits,
        };
      }
    }
  } catch (error) {
    console.error("이용권 정보 로드 실패:", error);
  }
};

// 생활기록부 데이터 로드
const loadStudentRecords = async () => {
  try {
    const response = await api.get("/student-profile/records");
    if (response.data.success) {
      studentRecords.value = response.data.data;
    }
  } catch (error) {
    console.error("생활기록부 로드 실패:", error);
  }
};

// 성적 데이터 로드
const loadGradesData = async () => {
  try {
    const response = await api.get("/student-profile/grades");
    if (response.data.success) {
      gradesData.value = response.data.data;
    }
  } catch (error) {
    console.error("성적 데이터 로드 실패:", error);
  }
};

// AI 요약 데이터 로드
const loadSummary = async () => {
  try {
    const response = await api.get("/student-profile/summary");
    if (response.data.success) {
      const { needsGeneration, noData, summary } = response.data.data;

      if (noData) {
        // 생기부 데이터 없음
        summaryData.value = null;
        return;
      }

      if (needsGeneration) {
        // 요약 재생성 필요 - AI 요청
        await generateSummary();
      } else {
        // 기존 요약 사용
        summaryData.value = summary;
      }
    }
  } catch (error) {
    console.error("요약 조회 실패:", error);
    summaryError.value = "요약 조회 중 오류가 발생했습니다.";
  }
};

// AI 요약 생성
const generateSummary = async () => {
  summaryLoading.value = true;
  summaryError.value = null;

  try {
    const response = await api.post("/student-profile/summary/generate");
    if (response.data.success) {
      summaryData.value = response.data.data.summary;
    }
  } catch (error) {
    console.error("요약 생성 실패:", error);
    summaryError.value = "AI 분석 중 오류가 발생했습니다.";
  } finally {
    summaryLoading.value = false;
  }
};

// AI 리포트 데이터 로드
const loadAiReports = async () => {
  try {
    const admissionType =
      selectedReportTab.value === "susi" ? "early" : "regular";
    const response = await api.get("/ai-reports", {
      params: { admissionType, limit: 8 },
    });
    if (response.data.success) {
      const { reports } = response.data.data;

      // API 데이터를 카드 형식으로 변환
      reportCards.value = reports.map((report) => ({
        id: report.id,
        title:
          `${report.universityName || ""} ${report.department || ""} 분석`.trim(),
        type: report.admissionCategory || "교과전형",
        badge: report.admissionType === "early" ? "수시" : "정시",
        isPinned: report.isPinned,
        analysisDate: formatDate(report.createdAt),
        universityLabel:
          `${report.universityName || ""} ${report.department || ""}`.trim(),
        rank: report.passibilityRank
          ? typeof report.passibilityRank === "number"
            ? `상위 ${report.passibilityRank}%`
            : report.passibilityRank
          : "-",
        isSubscribed: report.reportType === "paid",
      }));

      // 해당 탭에 리포트 유무 설정
      if (selectedReportTab.value === "susi") {
        hasSusiReports.value = reports.length > 0;
      } else {
        hasJeongsiReports.value = reports.length > 0;
      }
    }
  } catch (error) {
    console.error("AI 리포트 로드 실패:", error);
  }
};

// 기본 아바타 이미지
const defaultAvatar = new URL(
  "@/assets/placeholder.svg",
  import.meta.url,
).href;

// 초기 로드
onMounted(async () => {
  loading.value = true;
  try {
    await Promise.all([
      loadUserProfile(),
      loadMembershipInfo(),
      loadStudentRecords(),
      loadGradesData(),
      loadAiReports(),
    ]);
    // 생기부 로드 후 요약 로드 (순차 실행)
    await loadSummary();
  } finally {
    loading.value = false;
  }
});

const selectReportTab = async (tab) => {
  selectedReportTab.value = tab;
  await loadAiReports();
};

const viewAllUniversities = () => {
  router.push("/my-admission/university-drawer");
};

const viewAllRecords = () => {
  router.push("/my-admission/student-record");
};

const viewAllReports = () => {
  router.push("/my-admission/ai-report-history");
};

const startAnalysis = () => {
  router.push("/ai/early-admission");
};

const handleDownload = async (cardId) => {
  // PDF 다운로드 기능 임시 비활성화
  alert('오류가 발생했습니다.');
  return;

  try {
    const response = await api.get(`/ai-reports/${cardId}/pdf`);
    if (response.data.success && response.data.data.pdfUrl) {
      window.open(response.data.data.pdfUrl, "_blank");
    }
  } catch (error) {
    console.error("PDF 다운로드 실패:", error);
    alert("PDF를 다운로드할 수 없습니다.");
  }
};

const handleView = (cardId) => {
  router.push(`/ai-analysis-report/${cardId}`);
};
</script>

<style scoped>
.data-summary-content {
  display: flex;
  flex-direction: column;
  gap: 52px;
}

/* Top Section */
.top-section {
  display: flex;
  gap: 20px;
  align-items: stretch;
}

/* Profile Card */
.profile-card {
  display: flex;
  flex-direction: column;
  width: 340px;
  flex-shrink: 0;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  padding: 30px;
  gap: 0;
  background-color: #ffffff;
}

.profile-main {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.profile-avatar {
  flex-shrink: 0;
}

.profile-avatar img {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.profile-label {
  background-color: #e6ebff;
  padding: 5px 14px;
  border-radius: 4px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  letter-spacing: -0.64px;
  color: #345ef8;
  display: inline-block;
  width: fit-content;
}

.profile-name-wrapper {
  display: flex;
  gap: 4px;
  align-items: center;
}

.profile-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.profile-arrow {
  width: 24px;
  height: 24px;
}

.profile-divider {
  width: 100%;
  height: 1px;
  background-color: #e8e8e8;
  margin: 20px 0;
}

.profile-school {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.profile-school__label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 15px;
  line-height: 1.3;
  letter-spacing: -0.6px;
  text-transform: uppercase;
  color: #404040;
  margin: 0;
}

.profile-school__info {
  display: flex;
  gap: 4px;
  align-items: center;
}

.school-type {
  background-color: #e3e9ff;
  padding: 4px 10px;
  border-radius: 6px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 13px;
  letter-spacing: -0.52px;
  color: #1144ff;
}

.school-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #0f0f0f;
}

/* University Drawer */
.university-drawer {
  flex: 1;
  background: linear-gradient(90deg, #504ffb 0%, #3a64ff 100%);
  border-radius: 30px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.drawer-icon {
  width: 46px;
  height: 56px;
}

.drawer-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.drawer-title-wrapper {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.drawer-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 36px;
  line-height: 1.3;
  letter-spacing: -1.44px;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
}

.drawer-count {
  font-family: "Pretendard", sans-serif;
  font-weight: 200;
  font-size: 16px;
  line-height: 1.3;
  letter-spacing: -0.64px;
  text-transform: uppercase;
  color: #ffffff;
}

.drawer-universities {
  display: flex;
  gap: 30px;
}

.drawer-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.university-item {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 20px;
  align-items: center;
}

.uni-icon {
  width: 28px;
  height: 28px;
}

.uni-name {
  flex: 1;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1;
  letter-spacing: -0.96px;
  color: #0f0f0f;
}

/* Section Container */
.section-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
}

.section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 36px;
  line-height: 1.3;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
}

.button-icon-blue {
  width: 24px;
  height: 24px;
  margin-left: 4px;
  filter: brightness(0) saturate(100%) invert(26%) sepia(95%) saturate(2878%)
    hue-rotate(225deg) brightness(99%) contrast(103%);
}

.button-icon-white {
  width: 24px;
  height: 24px;
  margin-left: 4px;
  filter: brightness(0) invert(1);
}

/* Records Grid */
.records-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 40px;
}

.record-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.record-section__header {
  padding-bottom: 20px;
  border-bottom: 1px solid #585858;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-section__title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.record-section__desc {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
}

.record-content {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

/* Attendance Section */
.attendance-section,
.certificate-section,
.opinion-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.activity-section,
.volunteer-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.subject-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.content-subtitle {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  margin: 0;
}

.attendance-table {
  width: 100%;
  border: 1px solid #d2d5e0;
  border-radius: 12px;
  overflow: hidden;
  border-collapse: separate;
  border-spacing: 0;
}

.attendance-table thead th {
  background-color: #eceef5;
  padding: 8px 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  text-align: center;
}

.attendance-table tbody td {
  background-color: #ffffff;
  padding: 8px 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  text-align: center;
  border-top: 1px solid #d2d5e0;
}

/* Certificate Tags */
.certificate-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.certificate-tag {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  padding: 4px 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
}

/* Activity List */
.activity-list {
  list-style: disc;
  padding-left: 24px;
  margin: 0;
}

.activity-list li {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
}

.volunteer-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
}

/* Subject Section */
.subject-item {
  display: flex;
  gap: 40px;
  align-items: flex-start;
}

.subject-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #1144ff;
  flex-shrink: 0;
  min-width: 50px;
}

.subject-desc {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  flex: 1;
}

/* Opinion Section */
.opinion-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

.ai-summary-loading {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #666;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.traits-box {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
}

.trait-grid {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 40px;
}

.trait-labels,
.trait-descriptions {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.trait-labels p {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 2;
  letter-spacing: -0.64px;
  color: #1144ff;
  margin: 0;
}

.trait-descriptions p {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 2;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
}

/* Exam Section */
.exam-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.exam-header {
  display: flex;
  align-items: center;
  gap: 40px;
}

.exam-tabs {
  display: flex;
  gap: 8px;
}

.exam-tab {
  background-color: #ffffff;
  border: none;
  border-radius: 99px;
  padding: 0 24px;
  height: 40px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  letter-spacing: -0.72px;
  color: #1e2124;
  cursor: pointer;
  min-width: 56px;
}

.exam-tab--active {
  background-color: #1144ff;
  color: #ffffff;
  font-weight: 600;
}

.exam-content {
  background-color: #f7f7f7;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.exam-row {
  display: flex;
  gap: 28px;
}

.exam-card {
  flex: 1;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.exam-card__header {
  padding-bottom: 12px;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.exam-card__title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.exam-card__desc {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
}

.exam-card__content {
  display: flex;
  flex-direction: column;
  gap: 36px;
}

.grade-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.grade-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 28px;
  line-height: 1.3;
  letter-spacing: -1.12px;
  text-transform: uppercase;
  color: #0f0f0f;
}

.grade-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.grade-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.grade-item--highlight {
  background-color: #f7f8fb;
  padding: 20px;
  border-radius: 8px;
}

.grade-item--year-total {
  background-color: #f0f4ff;
  padding: 20px;
  border-radius: 8px;
  font-weight: 700;
}

.grade-subject {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #0f0f0f;
}

.grade-values {
  display: flex;
  gap: 40px;
  align-items: center;
}

.grade-value-item {
  display: flex;
  gap: 10px;
  align-items: center;
}

.grade-key {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.3;
  letter-spacing: -0.64px;
  text-transform: uppercase;
  color: #1144ff;
}

.grade-val {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #0f0f0f;
}

/* Chart Card */
.chart-card {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 30px;
  height: 460px;
}

.chart-header {
  padding-bottom: 20px;
  border-bottom: 1px solid #c2c2c2;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chart-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.chart-legend {
  display: flex;
  gap: 20px;
}

.legend-item {
  display: flex;
  gap: 10px;
  align-items: center;
}

.legend-checkbox {
  width: 22px;
  height: 22px;
  border-radius: 3px;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  border: 2px solid #d2d5e0;
  background-color: #ffffff;
  position: relative;
  transition: all 0.2s ease;
}

.legend-checkbox:checked {
  border-color: transparent;
}

.legend-checkbox--blue:checked {
  background-color: #ffb347;
}

.legend-checkbox--blue:not(:checked) {
  border-color: #ffb347;
}

.legend-checkbox--orange:checked {
  background-color: #7b68ee;
}

.legend-checkbox--orange:not(:checked) {
  border-color: #7b68ee;
}

.legend-checkbox--yellow:checked {
  background-color: #ff6b8a;
}

.legend-checkbox--yellow:not(:checked) {
  border-color: #ff6b8a;
}

.legend-checkbox:checked::after {
  content: "✓";
  color: white;
  font-size: 14px;
  font-weight: 700;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.legend-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #3a3a3a;
}

.chart-container {
  flex: 1;
  background-color: #f7f7f7;
  border-radius: 8px;
  min-height: 300px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-empty {
  text-align: center;
  color: #8a8a8a;
  font-size: 16px;
}

/* Report Section */
.report-section {
  display: flex;
  flex-direction: column;
  gap: 52px;
}

.report-content {
  background-color: #f7f8fb;
  border-radius: 30px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.report-header-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.report-title-area {
  flex: 1;
  padding: 20px 0;
}

.report-main-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.5;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0 0 4px 0;
}

.report-desc {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #000000;
  margin: 0;
}

.report-tabs {
  display: flex;
  gap: 8px;
}

.report-tab {
  background-color: #ffffff;
  border: none;
  border-radius: 99px;
  padding: 0 24px;
  height: 40px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  cursor: pointer;
  min-width: 56px;
}

.report-tab--active {
  background-color: #1144ff;
  color: #ffffff;
  font-weight: 600;
}

.no-report-box {
  background: linear-gradient(-85.3059deg, #2e354e 0%, #23398d 100%);
  border-radius: 16px;
  padding: 60px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}

.no-report-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
}

.analyze-button {
  box-shadow: 0px 20px 30px 0px rgba(17, 68, 255, 0.3);
}

/* Report Cards Grid */
.report-cards-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 20px 10px;
}

.report-card {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  position: relative;
  flex: 1;
}

/* Coupon Section */
.coupon-section {
  background-color: #2e354f;
  border-radius: 30px;
  padding: 80px 0;
  display: flex;
  flex-direction: column;
  gap: 52px;
  align-items: center;
}

.coupon-header {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  text-align: center;
}

.coupon-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #6d8cff;
  margin: 0;
}

.coupon-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
}

.coupon-card {
  width: 510px;
  height: 300px;
  background: linear-gradient(135deg, #1144ff 0%, #504ffb 100%);
  border-radius: 16px;
  padding: 40px;
  position: relative;
  overflow: hidden;
}

.coupon-badge {
  position: absolute;
  top: 40px;
  right: 40px;
  background-color: #ff5b02;
  border-radius: 99px;
  padding: 4px 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #ffffff;
}

.coupon-type {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
}

.coupon-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  text-transform: uppercase;
  color: #ffffff;
  margin: 30px 0 15px 0;
}

.coupon-duration {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #ffffff;
  margin: 0;
}

.coupon-logo {
  position: absolute;
  bottom: 40px;
  right: 40px;
  width: 110px;
  height: 110px;
  opacity: 0.3;
}

.coupon-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.coupon-card--empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.coupon-empty-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
}

/* 새로운 리포트 카드 스타일 (피그마 디자인) */
.report-card-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.report-card__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-badge-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-badge {
  padding: 5px 14px;
  border-radius: 4px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
}

.card-badge--blue {
  background-color: #e6ebff;
  color: #345ef8;
}

.card-pin-icon {
  width: 20px;
  height: 20px;
}

.card-date {
  display: flex;
  gap: 4px;
  align-items: flex-start;
  font-family: "Pretendard", sans-serif;
  font-size: 14px;
  line-height: 1.2;
  letter-spacing: -0.56px;
  color: #8a8a8a;
}

.date-label {
  font-weight: 600;
}

.date-value {
  font-weight: 300;
}

.card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -0.96px;
  color: #1e2124;
}

.card-type {
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;
  color: #585858;
  margin: 0;
  flex-grow: 1;
}

.card-actions-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: fit-content;
  align-self: flex-end;
}

.subscription-tooltip {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.tooltip-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  filter: drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.25));
}

.tooltip-content {
  background-color: #ffffff;
  padding: 10px;
  border-radius: 12px;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #8a8a8a;
  text-align: center;
  width: fit-content;
}

.tooltip-arrow {
  width: 0;
  height: 0;
  border-left: 8px solid transparent;
  border-right: 8px solid transparent;
  border-top: 12px solid #ffffff;
  z-index: 1;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: auto;
}

.card-bottom-info {
  display: flex;
  gap: 4px;
  align-items: center;
  font-family: "Pretendard", sans-serif;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.72px;
}

.bottom-label {
  padding: 5px 14px;
  background-color: #e6ebff;
  border-radius: 4px;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #345ef8;
  flex-shrink: 0;
}

.bottom-stat {
  display: flex;
  gap: 4px;
  color: #1e2124;
  font-weight: 400;
}

.stat-highlight {
  font-weight: 700;
  color: #1144ff;
}

/* Mobile Responsive Styles */
@media (max-width: 768px) {
  .data-summary-content {
    margin-top: 40px;
    gap: 20px;
  }

  /* Top Section - 세로 배치 */
  .top-section {
    flex-direction: column;
    gap: 20px;
  }

  /* Profile Card */
  .profile-card {
    width: 100%;
    padding: 24px;
  }

  .profile-main {
    padding: 10px 0;
    gap: 10px;
  }

  .profile-avatar img {
    width: 72px;
    height: 72px;
  }

  .profile-name {
    font-size: 24px;
    letter-spacing: -0.96px;
    line-height: 1.3;
  }

  .profile-label {
    font-size: 16px;
    letter-spacing: -0.64px;
    padding: 5px 14px;
    line-height: 1;
  }

  .profile-school__label {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .school-name {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .school-type {
    line-height: 1;
  }

  .profile-divider {
    margin: 0 0 20px 0;
  }

  /* University Drawer */
  .university-drawer {
    width: 100%;
    padding: 30px;
    border-radius: 30px;
    gap: 12px;
  }

  .drawer-icon {
    width: 46px;
    height: 56px;
  }

  .drawer-title {
    font-size: 24px;
    letter-spacing: -0.96px;
    line-height: 1.3;
  }

  .drawer-count {
    font-size: 16px;
    letter-spacing: -0.64px;
    line-height: 1.3;
  }

  .drawer-universities {
    gap: 8px;
  }

  .drawer-column {
    gap: 6px;
  }

  .university-item {
    padding: 12px;
    gap: 8px;
    border-radius: 8px;
  }

  .uni-icon {
    width: 28px;
    height: 28px;
  }

  .uni-name {
    font-size: 16px;
    letter-spacing: -0.64px;
    line-height: 1;
  }

  /* Section Header */
  .section-header {
    padding: 20px 0;
  }

  .section-title {
    font-size: 24px;
    letter-spacing: -0.96px;
    line-height: 1.3;
  }

  /* Records Grid - 1열로 변경 */
  .records-grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .record-section__title {
    font-size: 24px;
    letter-spacing: -0.96px;
    line-height: 1.3;
  }

  .record-section__desc {
    font-size: 16px;
    letter-spacing: -0.64px;
    line-height: 1.8;
  }

  .record-section__header {
    padding-bottom: 20px;
  }

  .record-content {
    padding: 20px;
    gap: 20px;
  }

  .content-subtitle {
    font-size: 18px;
    letter-spacing: -0.56px;
  }

  .attendance-table thead th,
  .attendance-table tbody td {
    font-size: 16px;
    letter-spacing: -0.64px;
    line-height: 1.8;
    padding: 8px 10px;
  }

  .certificate-tag {
    font-size: 16px;
    letter-spacing: -0.64px;
    line-height: 1.8;
    padding: 4px 10px;
  }

  .activity-list li,
  .volunteer-text {
    font-size: 16px;
    letter-spacing: -0.64px;
    line-height: 1.8;
  }

  .subject-item {
    gap: 10px;
  }

  .subject-name {
    font-size: 15px;
    letter-spacing: -0.6px;
    line-height: 1.8;
    min-width: 0;
  }

  .subject-desc {
    font-size: 13px;
    letter-spacing: -0.52px;
    line-height: 1.8;
  }

  .opinion-text {
    font-size: 16px;
    letter-spacing: -0.64px;
    line-height: 1.8;
  }

  .trait-grid {
    gap: 16px;
  }

  .trait-labels p {
    font-size: 15px;
    letter-spacing: -0.6px;
    line-height: 2;
  }
  .trait-descriptions p {
    font-size: 15px;
    letter-spacing: -0.6px;
    line-height: 2;
  }

  /* Exam Section */
  .exam-section {
    margin-top: 40px;
    gap: 16px;
  }

  .exam-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .exam-content {
    padding: 16px;
    gap: 16px;
  }

  .exam-row {
    flex-direction: column;
    gap: 16px;
  }

  .exam-card {
    padding: 16px;
    gap: 16px;
  }

  .exam-card__title {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .exam-card__desc {
    font-size: 12px;
    letter-spacing: -0.48px;
  }

  .exam-card__header {
    padding-bottom: 10px;
  }

  .exam-card__content {
    gap: 20px;
  }

  .grade-summary {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .grade-label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .grade-subject {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .grade-list {
    gap: 14px;
  }

  .grade-values {
    gap: 16px;
  }

  .grade-key {
    font-size: 11px;
    letter-spacing: -0.44px;
  }

  .grade-val {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  /* Chart Card */
  .chart-card {
    padding: 16px;
    gap: 16px;
    height: auto;
  }

  .chart-header {
    padding-bottom: 14px;
  }

  .chart-title {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .chart-legend {
    flex-wrap: wrap;
    gap: 10px;
  }

  .legend-label {
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  /* Report Section */
  .report-section {
    gap: 20px;
  }

  .report-content {
    font-family: "Pretendard", sans-serif;
    padding: 30px;
    gap: 20px;
    border-radius: 30px;
  }

  .report-header-bar {
    flex-direction: column;
    gap: 10px;
  }

  .report-title-area {
    padding: 20px 0;
  }

  .report-main-title {
    font-family: "Pretendard", sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.96px;
    color: #000000;
  }

  .report-desc {
    font-family: "Pretendard", sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #000000;
  }

  /* Report Cards Grid - 1열로 변경 */
  .report-cards-grid {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
    gap: 10px;
  }

  .no-report-box {
    padding: 32px 16px;
  }

  .no-report-text {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  /* Coupon Section */
  .coupon-section {
    font-family: "Pretendard", sans-serif;
    padding: 20px 0;
    gap: 52px;
    border-radius: 30px;
  }

  .coupon-header {
    gap: 10px;
  }

  .coupon-label {
    font-family: "Pretendard", sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .coupon-title {
    font-family: "Pretendard", sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  .coupon-card {
    width: 312px;
    max-width: 100%;
    height: 180px;
    min-height: unset;
    padding: 0;
    overflow: hidden;
  }

  .coupon-badge {
    top: 26px;
    right: -87px;
    font-family: "Pretendard", sans-serif;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
    padding: 4px 10px;
  }

  .coupon-type {
    font-family: "Pretendard", sans-serif;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.56px;
    position: absolute;
    top: 26px;
    left: 24px;
  }

  .coupon-name {
    font-family: "Pretendard", sans-serif;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
    position: absolute;
    top: 65px;
    left: 24px;
    margin: 0;
    width: 170px;
  }

  .coupon-duration {
    font-family: "Pretendard", sans-serif;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.56px;
    position: absolute;
    top: 97px;
    left: 24px;
  }

  .coupon-logo {
    width: 74px;
    height: 74px;
    bottom: 23px;
    right: 21px;
  }

  .coupon-empty-text {
    font-size: 16px;
  }

  .coupon-card--empty {
    width: 312px;
    max-width: 100%;
    height: 180px;
    padding: 24px 16px;
  }

  /* Button Styles - CLAUDE.md 규칙 3번에 따라 클래스명으로 모바일 반응형 조정 */
  /* "전체보기" 버튼 */
  .btn-view-all {
    padding: 8px 10px 8px 16px !important;
    font-size: 16px !important;
    gap: 24x !important;
  }

  .btn-view-all .btn__icon-wrapper {
    width: 1rem !important;
    height: 1rem !important;
  }

  .btn-view-all .btn__icon[alt="chevron"] {
    width: 1.25rem !important;
    height: 1.25rem !important;
  }

  /* "AI분석하기" 버튼 */
  .btn-analyze {
    padding: 8px 14px 8px 12px !important;
    font-size: 16px !important;
  }

  /* "이용권 구매하기" 버튼 */
  .btn-purchase {
    padding: 8px 14px !important;
    font-size: 14px !important;
  }
}
</style>
