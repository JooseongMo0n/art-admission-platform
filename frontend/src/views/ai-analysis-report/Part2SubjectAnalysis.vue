<template>
  <PageContainer>
    <!-- 헤더 -->
    <ReportHeader
      icon="@/assets/icons/report-index-2.svg"
      title="교과 · 성적 세부 분석"
    />

    <!-- 과목별 성적현황 -->
    <CollapsibleSection title="과목별 성적현황" v-model="isSubjectGradesOpen">
      <div class="grades-table-container">
        <div class="grades-table-header">
          <div class="table-cell">학년/학기</div>
          <div class="table-cell">국어</div>
          <div class="table-cell">수학</div>
          <div class="table-cell">영어</div>
          <div class="table-cell">사탐</div>
          <div class="table-cell">과탐</div>
          <div class="table-cell">미술<br class="mobile-br" />(교내평가)</div>
        </div>
        <div
          class="grades-table-row"
          v-for="(row, index) in gradesData"
          :key="index"
        >
          <div class="table-cell">{{ row.semester }}</div>
          <div class="table-cell">{{ row.korean }}</div>
          <div class="table-cell">{{ row.math }}</div>
          <div class="table-cell">{{ row.english }}</div>
          <div class="table-cell">{{ row.social }}</div>
          <div class="table-cell">{{ row.science }}</div>
          <div class="table-cell">{{ row.art }}</div>
        </div>
      </div>

      <!-- 분석 포인트 -->
      <div class="analysis-points">
        <h4 class="points-title">분석 포인트</h4>
        <div class="points-cards">
          <div
            v-for="(point, index) in analysisPoints"
            :key="index"
            class="point-card"
          >
            <h5 class="point-subject">{{ point.subject }}</h5>
            <p class="point-text">{{ point.analysis }}</p>
          </div>
        </div>
      </div>

      <!-- 내신 성적 변화 그래프 -->
      <div class="grade-change-section">
        <div class="chart-label-row">
          <div class="chart-number">1</div>
          <p class="chart-label-text">내신 성적(등급) 변화 그래프</p>
        </div>
        <div class="chart-legend-box">
          <div class="legend-item">
            <div class="legend-color" style="background-color: #1144ff"></div>
            <span class="legend-text">국어</span>
          </div>
          <div class="legend-item">
            <div class="legend-color" style="background-color: #ffb443"></div>
            <span class="legend-text">수학</span>
          </div>
          <div class="legend-item">
            <div class="legend-color" style="background-color: #4adf83"></div>
            <span class="legend-text">영어</span>
          </div>
          <div class="legend-item">
            <div class="legend-color" style="background-color: #ff6a45"></div>
            <span class="legend-text">사탐</span>
          </div>
          <div class="legend-item">
            <div class="legend-color" style="background-color: #9b59b6"></div>
            <span class="legend-text">과탐</span>
          </div>
        </div>
        <div class="custom-line-chart-container">
          <!-- 차트 본체 (Y축 + 그래프 영역) -->
          <div class="chart-body-row">
            <!-- Y축 레이블 (1등급=위, 9등급=아래) -->
            <div class="y-axis-labels-line">
              <div class="y-label-line">1 등급</div>
              <div class="y-label-line">2 등급</div>
              <div class="y-label-line">3 등급</div>
              <div class="y-label-line">4 등급</div>
              <div class="y-label-line">5 등급</div>
              <div class="y-label-line">6 등급</div>
              <div class="y-label-line">7 등급</div>
              <div class="y-label-line">8 등급</div>
              <div class="y-label-line">9 등급</div>
            </div>

            <!-- 차트 영역 -->
            <div class="line-chart-area">
              <!-- 가로 그리드 라인 (9등급) -->
              <div class="line-grid-lines">
                <div class="line-grid-horizontal"></div>
                <div class="line-grid-horizontal"></div>
                <div class="line-grid-horizontal"></div>
                <div class="line-grid-horizontal"></div>
                <div class="line-grid-horizontal"></div>
                <div class="line-grid-horizontal"></div>
                <div class="line-grid-horizontal"></div>
                <div class="line-grid-horizontal"></div>
                <div class="line-grid-horizontal"></div>
              </div>

              <!-- SVG 라인 -->
              <svg
                class="line-chart-svg"
                viewBox="0 0 700 300"
                preserveAspectRatio="none"
              >
                <!-- 국어 (파랑) -->
                <polyline
                  v-if="koreanChartPoints"
                  :points="koreanChartPoints"
                  fill="none"
                  stroke="#1144ff"
                  stroke-width="2"
                />
                <!-- 수학 (주황) -->
                <polyline
                  v-if="mathChartPoints"
                  :points="mathChartPoints"
                  fill="none"
                  stroke="#ffb443"
                  stroke-width="2"
                />
                <!-- 영어 (초록) -->
                <polyline
                  v-if="englishChartPoints"
                  :points="englishChartPoints"
                  fill="none"
                  stroke="#4adf83"
                  stroke-width="2"
                />
                <!-- 사탐 (빨강) -->
                <polyline
                  v-if="socialChartPoints"
                  :points="socialChartPoints"
                  fill="none"
                  stroke="#ff6a45"
                  stroke-width="2"
                />
                <!-- 과탐 (보라) -->
                <polyline
                  v-if="scienceChartPoints"
                  :points="scienceChartPoints"
                  fill="none"
                  stroke="#9b59b6"
                  stroke-width="2"
                />
              </svg>
            </div>
          </div>

          <!-- X축 전체 (학기 + 1-1~3-2) -->
          <div class="x-axis-row">
            <div class="x-axis-label-header">학기</div>
            <div class="x-axis-labels-line">
              <div class="x-label-line">1-1</div>
              <div class="x-label-line">1-2</div>
              <div class="x-label-line">2-1</div>
              <div class="x-label-line">2-2</div>
              <div class="x-label-line">3-1</div>
              <div class="x-label-line">3-2</div>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- TIP 박스 -->
    <div class="tip-box-full">
      <span class="tip-badge">TIP 👍</span>
      <p class="tip-text-full">
        단순히 "어떤 과목을 들었다" 가 아니라, 해당 과목이 전공
        역량(조형력·스토리텔링·사회적 시각 등)과 어떻게 연결되는지를 보여주는
        것이 중요합니다. 대학은 성적만 보는 것이 아니라, "이 학생이 전공 준비를
        계획적으로 해왔구나" 라는 신호를 찾는다는 점을 꼭 기억하세요.
      </p>
    </div>

    <!-- 전공연계 권장 과목 -->
    <CollapsibleSection
      title="전공연계 권장 과목"
      v-model="isRecommendedSubjectsOpen"
    >
      <div class="subject-types-box">
        <div class="subject-type-row">
          <span class="type-label-bold">핵심과목</span>
          <span class="type-description">
            {{ coreSubjectsDescription }}
          </span>
        </div>
        <div class="subject-type-row">
          <span class="type-label-bold">권장과목</span>
          <span class="type-description">
            {{ recommendedSubjectsDescription }}
          </span>
        </div>
      </div>

      <div v-show="isRecommendedSubjectsOpen" class="subject-cards-row">
        <div class="subject-info-card">
          <h5 class="card-title">핵심과목</h5>
          <p class="card-subjects">
            {{ coreSubjects || "-" }}<br />
            <strong>📌 설명 문구</strong><br />
            미대 계열 전공에서 요구되는 사고력·표현력·전공 이해의 기초가 되는
            공통 과목입니다.
          </p>
        </div>
        <div class="subject-info-card">
          <h5 class="card-title">권장과목</h5>
          <p class="card-subjects">
            {{ recommendedSubjects || "-" }}<br />
            <strong>📌 설명 문구</strong><br />
            지원 학과의 특성에 따라 전공 이해를 확장하는 데 도움이 될 수 있는
            과목입니다.
          </p>
        </div>
      </div>

      <p class="notice-text">
        ※ 대학별 전공 안내 및 권장과목 발표 자료를 종합하여 미대 계열 전형
        특성에 맞게 정리한 기준입니다.<br />
        ※ 특정 과목의 미이수로 인해 불리하게 평가되지는 않으며, 이수한 과목을
        전공 활동과 어떻게 연결했는지가 중요합니다.
      </p>
    </CollapsibleSection>

    <!-- 전공연계 과목 이수 현황 -->
    <CollapsibleSection
      title="전공연계 과목 이수 현황"
      v-model="isSubjectCompletionOpen"
    >
      <div class="completion-info-box">
        <div class="info-row">
          <span class="info-label-bold">{{
            completionData.department || "-"
          }}</span>
          <span class="info-text">전공계열 이수 과목 수</span>
          <span class="info-value-blue"
            >{{ completionData.subjectCount || "-" }}개</span
          >
        </div>
        <div class="info-row">
          <span class="info-label-bold">{{
            completionData.department || "-"
          }}</span>
          <span class="info-text">전공계열 이수과목 등급 평균</span>
          <span class="info-value-blue"
            >{{ completionData.averageGrade || "-" }}등급</span
          >
        </div>
      </div>

      <div class="completion-table-container">
        <div class="completion-table-header">
          <div class="table-cell-small">학년</div>
          <div class="table-cell-small">학기</div>
          <div class="table-cell-large">과목</div>
          <div class="table-cell-medium">연계중요도</div>
          <div class="table-cell-medium">단위수</div>
          <div class="table-cell-medium">석차등급</div>
          <div class="table-cell-medium">성취도</div>
        </div>
        <div
          v-for="(subject, index) in majorTrackStatusList"
          :key="index"
          class="completion-table-row"
        >
          <div class="table-cell-small">{{ subject.grade }}</div>
          <div class="table-cell-small">{{ subject.semester }}</div>
          <div class="table-cell-large">
            {{ subject.subjectName }}
            <span v-if="subject.interpretation" class="interpretation-text">
              ({{ subject.interpretation }})
            </span>
          </div>
          <div class="table-cell-medium blue-text">
            {{ subject.importance }}
          </div>
          <div class="table-cell-medium">{{ subject.units || "-" }}</div>
          <div class="table-cell-medium">{{ subject.rank || "-" }}</div>
          <div class="table-cell-medium">{{ subject.achievement || "-" }}</div>
        </div>
        <div
          v-if="majorTrackStatusList.length === 0"
          class="completion-table-row"
        >
          <div class="table-cell-full">
            전공연계 과목 이수 데이터가 없습니다.
          </div>
        </div>
      </div>

      <p class="notice-text-section">
        ※ 핵심과목과 권장과목은 여러 대학의 발표 내용을 바탕으로 한 일반적인
        기준이며, 대학별로 일부 상이할 수 있습니다.<br />
        ※ 인문계열 전공은 필수 연계 과목인 '핵심과목'에 대한 안내가 모호하여,
        배우기를 추천하는 '권장과목'만 표기될 수 있습니다.
      </p>

      <!-- VS 비교 박스 -->
      <div class="vs-comparison-box">
        <div
          class="vs-item"
          :class="{ 'has-badge': comparisonData.winner === 'main' }"
        >
          <div v-if="comparisonData.winner === 'main'" class="win-badge">
            WIN
          </div>
          <p class="vs-label">국영수사과 평균</p>
          <p class="vs-value">{{ comparisonData.mainSubjectAvg || "-" }}</p>
        </div>
        <p class="vs-text">VS</p>
        <div
          class="vs-item"
          :class="{ 'has-badge': comparisonData.winner === 'major' }"
        >
          <div v-if="comparisonData.winner === 'major'" class="win-badge">
            WIN
          </div>
          <p class="vs-label">전공 연계 과목 평균</p>
          <p class="vs-value">{{ comparisonData.majorSubjectAvg || "-" }}</p>
        </div>
      </div>

      <!-- 컨설턴트 한마디 -->
      <ConsultantComment>
        <p v-if="consultantComment">{{ consultantComment }}</p>
        <p v-else>컨설턴트 코멘트가 없습니다.</p>
      </ConsultantComment>
    </CollapsibleSection>
  </PageContainer>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import ConsultantComment from "./components/ConsultantComment.vue";
import ReportHeader from "./components/ReportHeader.vue";
import PageContainer from "./components/PageContainer.vue";
import CollapsibleSection from "./components/CollapsibleSection.vue";
import { getFullReportData } from "@/utils/api";

const route = useRoute();

// 토글 상태
const isSubjectGradesOpen = ref(true);
const isRecommendedSubjectsOpen = ref(true);
const isSubjectCompletionOpen = ref(true);

// 성적 데이터 (빈값으로 초기화, API에서 채워짐)
const gradesData = ref([
  {
    semester: "1-1",
    korean: "",
    math: "",
    english: "",
    social: "",
    science: "",
    art: "",
  },
  {
    semester: "1-2",
    korean: "",
    math: "",
    english: "",
    social: "",
    science: "",
    art: "",
  },
  {
    semester: "2-1",
    korean: "",
    math: "",
    english: "",
    social: "",
    science: "",
    art: "",
  },
  {
    semester: "2-2",
    korean: "",
    math: "",
    english: "",
    social: "",
    science: "",
    art: "",
  },
  {
    semester: "3-1",
    korean: "",
    math: "",
    english: "",
    social: "",
    science: "",
    art: "",
  },
  {
    semester: "3-2",
    korean: "",
    math: "",
    english: "",
    social: "",
    science: "",
    art: "",
  },
]);

// 분석 포인트 데이터
const analysisPoints = ref([]);

// 권장 과목 데이터
const coreSubjects = ref("");
const recommendedSubjects = ref("");
const coreSubjectsDescription = ref(
  "해당 전공을 이해하고 학업을 이어가기 위해 공통적으로 중요한 과목입니다.",
);
const recommendedSubjectsDescription = ref(
  "전공 연계 활동 및 학업 준비에 도움이 되는 과목으로, 이수 여부에 따라 불이익은 발생하지 않습니다.",
);

// 이수 현황 데이터
const completionData = ref({
  department: "",
  subjectCount: "",
  averageGrade: "",
  subjects: [],
});

// 전공연계 과목 이수 현황 테이블 데이터
const majorTrackStatusList = ref([]);

// 비교 데이터
const comparisonData = ref({
  mainSubjectAvg: "",
  majorSubjectAvg: "",
  winner: "",
});

// 컨설턴트 코멘트
const consultantComment = ref("");

// 데이터 로드
const loadReportData = async () => {
  try {
    const reportId = route.params.id || route.query.reportId;
    console.log("[Part2] Loading report data, reportId:", reportId);
    if (!reportId) {
      console.log("[Part2] No reportId found");
      return;
    }

    const response = await getFullReportData(reportId);
    console.log("[Part2] API response received:", response.data?.success);
    if (response.data.success) {
      const data = response.data.data;
      console.log("[Part2] grades count:", data.grades?.length);
      console.log("[Part2] subjectScores count:", data.subjectScores?.length);

      // subjectScores를 먼저 처리하여 학년/학기별 과목 등급 수집
      const subjectsByGrade = {};

      if (data.subjectScores && data.subjectScores.length > 0) {
        console.log("[Part2] subjectScores count:", data.subjectScores.length);
        console.log("[Part2] subjectScores sample:", data.subjectScores[0]);

        data.subjectScores.forEach((score) => {
          // year가 2021, 2022, 2023 형태라면 학년으로 변환
          // year가 1, 2, 3 형태라면 그대로 사용
          const yearNum =
            score.year > 100 ? (score.year % 100) - 20 : score.year; // 2021->1, 2022->2, 2023->3
          const sem = score.semester || 1;
          const semester = `${yearNum}-${sem}`;

          if (!subjectsByGrade[semester]) {
            subjectsByGrade[semester] = {
              korean: [],
              math: [],
              english: [],
              social: [],
              science: [],
              art: [],
              // 성취도(A-E)만 있는 진로선택과목용
              koreanLetter: [],
              mathLetter: [],
              englishLetter: [],
              socialLetter: [],
              scienceLetter: [],
            };
          }

          const name = score.subjectName || "";
          const division = score.subjectDivision || ""; // 교과 (국어, 수학, 영어, 사회, 과학, 예술 등)

          // 등급 표시
          // gradeLevel: 1-9등급 (일반선택과목)
          // achievementLevel: A, B, C, D, E (진로선택과목, 체육예술)
          const numericGrade = score.gradeLevel
            ? Number(score.gradeLevel)
            : null;
          const letterGrade = score.achievementLevel || null;

          // 교과(subjectDivision) 기준으로 분류 - 키워드 매칭보다 정확
          // 교과가 비어있으면 과목명으로 fallback
          let category = null;

          // 교과 기준 분류
          if (division === "국어") category = "korean";
          else if (division === "영어") category = "english";
          else if (division === "수학") category = "math";
          else if (division === "사회" || division === "한국사")
            category = "social";
          else if (division === "과학") category = "science";
          else if (division === "예술") category = "art";

          // 교과가 비어있으면 과목명으로 fallback
          if (!category) {
            if (name.includes("영어") || name.includes("English"))
              category = "english";
            else if (
              name.includes("국어") ||
              name.includes("문학") ||
              name.includes("독서") ||
              name.includes("고전") ||
              name.includes("매체")
            )
              category = "korean";
            else if (
              name.includes("수학") ||
              name.includes("미적") ||
              name.includes("확률") ||
              name.includes("기하") ||
              name.includes("통계")
            )
              category = "math";
            else if (
              name.includes("사회") ||
              name.includes("역사") ||
              name.includes("지리") ||
              name.includes("윤리") ||
              name.includes("정치") ||
              name.includes("경제")
            )
              category = "social";
            else if (
              name.includes("과학") ||
              name.includes("물리") ||
              name.includes("화학") ||
              name.includes("생물") ||
              name.includes("생명") ||
              name.includes("지구")
            )
              category = "science";
            else if (
              name.includes("미술") ||
              name.includes("음악") ||
              name.includes("디자인")
            )
              category = "art";
          }

          // 분류된 카테고리에 등급 추가
          if (category && category !== "art") {
            if (numericGrade !== null)
              subjectsByGrade[semester][category].push(numericGrade);
            else if (letterGrade)
              subjectsByGrade[semester][category + "Letter"].push(letterGrade);
          }

          // 미술/예술은 성취도(A,B,C,D,E)도 표시
          if (category === "art" || division === "예술") {
            const artValue = score.gradeLevel
              ? String(score.gradeLevel)
              : score.achievementLevel || null;
            if (artValue) subjectsByGrade[semester].art.push(artValue);
          }
        });

        console.log(
          "[Part2] subjectsByGrade keys:",
          Object.keys(subjectsByGrade),
        );
        console.log("[Part2] subjectsByGrade sample:", subjectsByGrade["1-1"]);
      }

      // 성적 데이터 바인딩 (subjectScores 우선, grades는 보조)
      gradesData.value = gradesData.value.map((row) => {
        const semData = subjectsByGrade[row.semester];
        const grade = data.grades?.find((g) => g.semester === row.semester);

        // 등급 포맷 함수 (Decimal -> 정수 또는 소수점 1자리)
        const formatGrade = (val) => {
          if (val === null || val === undefined) return null;
          const num = parseFloat(val);
          return isNaN(num) ? null : Math.round(num);
        };

        // 여러 과목 평균 계산 함수 (소수점 반올림)
        const avgGrade = (arr) => {
          if (!arr || arr.length === 0) return null;
          // 숫자 값만 필터링
          const nums = arr.filter((v) => typeof v === "number" && !isNaN(v));
          if (nums.length === 0) return null;
          const avg = nums.reduce((sum, v) => sum + v, 0) / nums.length;
          return Math.round(avg);
        };

        // subjectScores 우선 (평균), 없으면 성취도(Letter), 그것도 없으면 grades 보조, 모두 없으면 '-'
        return {
          semester: row.semester,
          korean:
            avgGrade(semData?.korean) ||
            semData?.koreanLetter?.[0] ||
            formatGrade(grade?.koreanGrade) ||
            "-",
          math:
            avgGrade(semData?.math) ||
            semData?.mathLetter?.[0] ||
            formatGrade(grade?.mathGrade) ||
            "-",
          english:
            avgGrade(semData?.english) ||
            semData?.englishLetter?.[0] ||
            formatGrade(grade?.englishGrade) ||
            "-",
          social:
            avgGrade(semData?.social) || semData?.socialLetter?.[0] || "-",
          science:
            avgGrade(semData?.science) || semData?.scienceLetter?.[0] || "-",
          art: semData?.art?.[0] || "-", // 미술은 평균 안함 (성취도 포함)
        };
      });
      console.log("[Part2] final gradesData:", gradesData.value);

      // 분석 포인트 바인딩 (subjectScoreList에서 subject와 analysis 추출)
      if (data.report?.qualitativeAnalysis?.subjectScoreList) {
        analysisPoints.value =
          data.report.qualitativeAnalysis.subjectScoreList.map((item) => ({
            subject: item.subjectName,
            analysis: item.analysis || "분석 데이터가 없습니다.",
          }));
      }

      // 권장 과목 바인딩
      if (data.recommendedSubjects) {
        coreSubjects.value = data.recommendedSubjects.core || "";
        recommendedSubjects.value = data.recommendedSubjects.recommended || "";
        // 설명 문구 바인딩 (API에서 제공되면 사용, 아니면 기본값 유지)
        if (data.recommendedSubjects.descriptions) {
          coreSubjectsDescription.value =
            data.recommendedSubjects.descriptions.coreSubjects ||
            coreSubjectsDescription.value;
          recommendedSubjectsDescription.value =
            data.recommendedSubjects.descriptions.recommendedSubjects ||
            recommendedSubjectsDescription.value;
        }
      }

      // 이수 현황 바인딩
      if (data.subjectCompletion) {
        completionData.value = data.subjectCompletion;
      }

      // 전공연계 과목 이수 현황 테이블 (AI 분석 결과)
      if (data.majorTrackStatus && Array.isArray(data.majorTrackStatus)) {
        majorTrackStatusList.value = data.majorTrackStatus;
      }

      // 비교 데이터 바인딩
      if (data.gradeComparison) {
        comparisonData.value = data.gradeComparison;
      }

      // 전공연계 과목 평균 바인딩 (subjectCompletion에서 가져옴)
      if (data.subjectCompletion?.averageGrade) {
        comparisonData.value.majorSubjectAvg =
          data.subjectCompletion.averageGrade;
      }

      // 국영수사과 평균 계산 (gradeComparison이 없거나 mainSubjectAvg가 없을 때)
      if (!comparisonData.value.mainSubjectAvg) {
        const allGrades = [];
        gradesData.value.forEach((row) => {
          ["korean", "math", "english", "social", "science"].forEach(
            (subject) => {
              const grade = row[subject];
              if (grade !== "-" && typeof grade === "number") {
                allGrades.push(grade);
              } else if (typeof grade === "string" && /^\d+$/.test(grade)) {
                allGrades.push(parseInt(grade));
              }
            },
          );
        });
        if (allGrades.length > 0) {
          const avg =
            allGrades.reduce((sum, g) => sum + g, 0) / allGrades.length;
          comparisonData.value.mainSubjectAvg = avg.toFixed(1);
        }
      }

      // 승자 결정 (등급이 낮을수록 좋음)
      if (
        comparisonData.value.mainSubjectAvg &&
        comparisonData.value.majorSubjectAvg
      ) {
        const mainAvg = parseFloat(comparisonData.value.mainSubjectAvg);
        const majorAvg = parseFloat(comparisonData.value.majorSubjectAvg);
        if (majorAvg < mainAvg) {
          comparisonData.value.winner = "major";
        } else if (mainAvg < majorAvg) {
          comparisonData.value.winner = "main";
        } else {
          comparisonData.value.winner = ""; // 동점
        }
      }

      // 컨설턴트 코멘트 바인딩 (AI 분석 totalReview)
      if (data.part2TotalReview) {
        consultantComment.value = data.part2TotalReview;
      } else if (data.report?.qualitativeAnalysis?.part2Comment) {
        consultantComment.value = data.report.qualitativeAnalysis.part2Comment;
      }
    }
  } catch (err) {
    console.error("Part2 데이터 로드 실패:", err);
  }
};

onMounted(() => {
  loadReportData();
});

// 등급을 Y 좌표로 변환 (Y축: 1등급=0, 9등급=300)
const gradeToY = (grade) => {
  // 숫자가 아닌 값 (-, A, B, C 등) 처리
  if (grade === "-" || grade === null || grade === undefined) return null;
  if (typeof grade === "string" && /^[A-E]$/.test(grade)) return null; // 성취도는 차트에 표시 안함

  const num = typeof grade === "number" ? grade : parseFloat(grade);
  if (isNaN(num)) return null;

  // 1 ~ 9 등급 범위를 0 ~ 300으로 매핑
  // 등급이 낮을수록(숫자가 작을수록) Y가 작음 (위쪽)
  const minGrade = 1;
  const maxGrade = 9;
  const clampedGrade = Math.max(minGrade, Math.min(maxGrade, num));
  return ((clampedGrade - minGrade) / (maxGrade - minGrade)) * 300;
};

// polyline points 생성 함수
const generateChartPoints = (subject) => {
  // 왼쪽 4px, 오른쪽 11px 여백, 685px를 5등분 (137 간격)
  const xPositions = [4, 141, 278, 415, 552, 689];
  const points = [];

  gradesData.value.forEach((row, index) => {
    const grade = row[subject];
    const y = gradeToY(grade);
    if (y !== null && index < xPositions.length) {
      points.push(`${xPositions[index]},${y}`);
    }
  });

  // 데이터가 없으면 빈 문자열 반환
  if (points.length === 0) return "";

  // 데이터가 1개만 있으면 점이 아닌 짧은 선으로 표시
  if (points.length === 1) {
    const [point] = points;
    return point;
  }

  return points.join(" ");
};

// 각 과목별 polyline points computed
const koreanChartPoints = computed(() => generateChartPoints("korean"));
const mathChartPoints = computed(() => generateChartPoints("math"));
const englishChartPoints = computed(() => generateChartPoints("english"));
const socialChartPoints = computed(() => generateChartPoints("social"));
const scienceChartPoints = computed(() => generateChartPoints("science"));
</script>

<style scoped>
/* 페이지 헤더 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40px 0;
  border-bottom: 2px solid #e8e8e8;
}

.header-left {
  display: flex;
  gap: 32px;
  align-items: center;
}

.page-number-badge {
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.number-icon {
  width: 100px;
  height: 100px;
  object-fit: contain;
}

.page-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -1.92px;
  color: #504ffb;
  margin: 0;
}

.badge-right {
  background-color: #d6d6f8;
  border-radius: 99px;
  padding: 12px 24px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #504ffb;
}

/* 섹션 공통 */
.subject-grades-section,
.recommended-subjects-section,
.subject-completion-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
}

.section-header.with-icon {
  display: flex;
}

.section-header-only {
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
}

.section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
}

.toggle-btn {
  background: none;
  border: none;
  cursor: pointer;
  width: 32px;
  height: 32px;
  padding: 0;
  transition: transform 0.3s ease;
}

.toggle-btn.rotated {
  transform: rotate(180deg);
}

.toggle-btn img {
  width: 100%;
  height: 100%;
}

/* 성적 테이블 */
.grades-table-container {
  border-top: 2px solid #e8e8e8;
  border-bottom: none;
  overflow: hidden;
}

.grades-table-header {
  display: flex;
  background-color: #f7f8fb;
  border-bottom: none;
}

.grades-table-header .table-cell {
  flex: 1;
  min-width: 0;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.grades-table-row {
  display: flex;
  background-color: #ffffff;
}

.grades-table-row .table-cell {
  flex: 1;
  min-width: 0;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e8e8e8;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #0f0f0f;
}

/* 분석 포인트 */
.analysis-points {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.points-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
}

.points-cards {
  display: flex;
  gap: 20px;
}

.point-card {
  flex: 1;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.point-subject {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.8;
  letter-spacing: -0.96px;
  color: #3a3a3a;
  margin: 0;
}

.point-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

/* 그래프 섹션 */
.grade-change-section {
  display: flex;
  gap: 120px;
}

.chart-label-row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  flex-shrink: 0;
}

.chart-number {
  width: 40px;
  height: 40px;
  background-color: #504ffb;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1;
  letter-spacing: -2.16px;
  color: #ffffff;
}

.chart-label-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.chart-legend-box {
  width: 226px;
  background-color: #f8f8f8;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
  height: fit-content;
}

.legend-item {
  display: flex;
  gap: 10px;
  align-items: center;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  flex-shrink: 0;
}

.legend-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #0f0f0f;
}

.chart-container {
  flex: 1;
  height: 360px;
  padding: 16px;
}

/* 커스텀 라인 차트 */
.custom-line-chart-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
}

/* 차트 본체 (Y축 + 그래프) */
.chart-body-row {
  display: flex;
  gap: 20px;
  height: 300px;
}

.y-axis-labels-line {
  width: 60px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.y-label-line {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1;
  color: #8a8a8a;
  text-align: right;
  white-space: nowrap;
}

.line-chart-area {
  flex: 1;
  position: relative;
}

.line-grid-lines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.line-grid-horizontal {
  width: 100%;
  height: 1px;
  background-color: #f0f0f0;
}

.line-chart-svg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
}

/* X축 행 (학기 + 1-1~3-2) */
.x-axis-row {
  display: flex;
  gap: 20px;
}

.x-axis-label-header {
  width: 60px;
  flex-shrink: 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1;
  color: #8a8a8a;
  text-align: right;
}

.x-axis-labels-line {
  flex: 1;
  display: flex;
  justify-content: space-between;
}

.x-label-line {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1;
  color: #8a8a8a;
  text-align: center;
}

/* TIP 박스 */
.tip-box-full {
  background-color: #eafeff;
  border: 1px solid #a9e4e7;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.tip-badge {
  background-color: #4cecde;
  color: #ffffff;
  padding: 4px 12px;
  border-radius: 12px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  white-space: nowrap;
  flex-shrink: 0;
}

.tip-text-full {
  font-family: "Pretendard", sans-serif;
  font-weight: 300;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

/* 전공연계 권장 과목 */
.subject-types-box {
  background-color: #ffffff;
  border: 1px solid #504ffb;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.subject-type-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.type-label-bold {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  white-space: nowrap;
}

.type-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  white-space: nowrap;
}

.subject-cards-row {
  display: flex;
  gap: 40px;
}

.subject-info-card {
  flex: 1;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

.card-subjects {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  margin: 0;
}

.notice-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  margin: 0;
}

/* 전공연계 과목 이수 현황 */
.completion-info-box {
  background-color: #ffffff;
  border: 1px solid #504ffb;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.info-label-bold {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  white-space: nowrap;
}

.info-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #0f0f0f;
  white-space: nowrap;
}

.info-value-blue {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -0.72px;
  color: #504ffb;
  white-space: nowrap;
}

/* 완료 테이블 */
.completion-table-container {
  overflow: hidden;
}

.completion-table-header {
  display: flex;
  background-color: #f7f8fb;
}

.completion-table-header .table-cell-small {
  width: 122px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.completion-table-header .table-cell-large {
  width: 586px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.completion-table-header .table-cell-medium {
  flex: 1;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.completion-table-row {
  display: flex;
  background-color: #ffffff;
}

.completion-table-row .table-cell-small {
  width: 122px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e8e8e8;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.completion-table-row .table-cell-large {
  width: 586px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e8e8e8;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.completion-table-row .table-cell-full {
  width: 100%;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e8e8e8;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  color: #888;
}

.completion-table-row .table-cell-medium {
  flex: 1;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e8e8e8;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.blue-text {
  color: #504ffb !important;
  font-weight: 600 !important;
}

.interpretation-text {
  color: #666;
  font-size: 0.9em;
  font-weight: 400;
}

.notice-text-section {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

/* VS 비교 박스 */
.vs-comparison-box {
  background-color: #efeff4;
  border-radius: 12px;
  padding: 20px 80px;
  display: flex;
  gap: 80px;
  align-items: flex-end;
  justify-content: center;
}

.vs-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.win-badge {
  background-color: #504ffb;
  border-radius: 8px;
  padding: 6px 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 15px;
  line-height: 1;
  color: #ffffff;
  text-align: center;
}

.vs-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.72px;
  color: #8a8a8a;
  margin: 0;
  white-space: nowrap;
}

.vs-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #504ffb;
  margin: 0;
}

.vs-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.72px;
  color: #504ffb;
  margin: 0;
  align-self: center;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* 섹션 공통 - Figma 기준 */
  .subject-grades-section,
  .recommended-subjects-section,
  .subject-completion-section {
    padding: 20px;
    gap: 20px;
  }

  .section-header {
    padding: 20px 0;
  }

  .section-title {
    font-size: 24px;
    letter-spacing: -0.96px;
  }

  /* 과목별 성적현황 테이블 - 가로 스크롤 */
  .grades-table-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .grades-table-container::-webkit-scrollbar {
    display: none;
  }

  .grades-table-header,
  .grades-table-row {
    min-width: max-content;
  }

  .grades-table-header .table-cell {
    min-width: 112px;
    height: 56px;
    font-size: 20px;
    letter-spacing: -0.4px;
    text-align: center;
  }

  .grades-table-row .table-cell {
    min-width: 112px;
    height: 56px;
    font-size: 16px;
    letter-spacing: -0.32px;
  }

  /* 분석 포인트 */
  .analysis-points {
    gap: 20px;
  }

  .points-title {
    font-size: 24px;
    letter-spacing: -0.96px;
  }

  .points-cards {
    flex-wrap: wrap;
    gap: 10px;
  }

  .point-card {
    width: calc(50% - 5px);
    flex: 0 0 calc(50% - 5px);
    padding: 12px;
    gap: 4px;
  }

  .point-subject {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  .point-text {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  /* 그래프 섹션 */
  .grade-change-section {
    flex-direction: column;
    gap: 10px;
  }

  .chart-label-row {
    flex-direction: row;
    align-items: center;
    gap: 8px;
  }

  .chart-number {
    width: 24px;
    height: 24px;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -1.44px;
    padding: 0;
  }

  .chart-label-text {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .chart-legend-box {
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 20px;
    padding: 16px;
    border-radius: 10px;
    justify-content: center;
  }

  .legend-item {
    gap: 4px;
  }

  .legend-color {
    width: 16px;
    height: 16px;
    border-radius: 3px;
  }

  .legend-text {
    font-size: 14px;
    letter-spacing: -1.26px;
  }

  .custom-line-chart-container {
    padding: 8px;
    margin-top: 10px;
    gap: 6px;
  }

  .chart-body-row {
    height: 200px;
    gap: 10px;
  }

  .y-axis-labels-line {
    width: 45px;
  }

  .y-label-line {
    font-size: 12px;
  }

  .x-axis-row {
    gap: 10px;
  }

  .x-axis-label-header {
    width: 45px;
    font-size: 12px;
  }

  .x-label-line {
    font-size: 12px;
  }

  /* TIP 박스 */
  .tip-box-full {
    padding: 20px;
    gap: 20px;
    flex-direction: column;
    align-items: flex-start;
  }

  .tip-badge {
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    padding: 4px 12px;
  }

  .tip-text-full {
    font-size: 15px;
    line-height: 1.6;
    letter-spacing: -1.35px;
  }

  /* 전공연계 권장 과목 */
  .subject-types-box {
    padding: 16px;
    gap: 10px;
    border-radius: 10px;
  }

  .subject-type-row {
    align-items: flex-start;
  }

  .type-label-bold {
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -0.3px;
  }

  .type-description {
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -1.35px;
    white-space: normal;
  }

  .subject-cards-row {
    gap: 10px;
  }

  .subject-info-card {
    padding: 16px;
    border-radius: 12px;
  }

  .card-title {
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .card-subjects {
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
  }

  .notice-text {
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
  }

  /* 전공연계 과목 이수 현황 */
  .completion-info-box {
    padding: 16px;
    gap: 10px;
    border-radius: 10px;
  }

  .info-label-bold {
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -0.3px;
  }

  .info-text {
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -1.35px;
  }

  .info-value-blue {
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -0.6px;
  }

  /* 완료 테이블 - 가로 스크롤 */
  .completion-table-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .completion-table-container::-webkit-scrollbar {
    display: none;
  }

  .completion-table-header,
  .completion-table-row {
    min-width: max-content;
  }

  .completion-table-header .table-cell-small,
  .completion-table-row .table-cell-small {
    width: 93px;
    height: 56px;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
  }

  .completion-table-header .table-cell-large,
  .completion-table-row .table-cell-large {
    width: 290px;
    height: 56px;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
  }

  .completion-table-header .table-cell-medium,
  .completion-table-row .table-cell-medium {
    min-width: 100px;
    height: 56px;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
  }

  .notice-text-section {
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
  }

  /* VS 비교 박스 */
  .vs-comparison-box {
    padding: 16px;
    gap: 10px;
    border-radius: 12px;
  }

  .vs-item {
    width: 100%;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 10px;
  }

  .win-badge {
    font-size: 15px;
    line-height: 1;
    padding: 6px 10px;
    border-radius: 8px;
  }

  .vs-label {
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -0.45px;
  }

  .vs-value {
    font-size: 36px;
    line-height: 1.2;
    letter-spacing: -1.08px;
  }

  .vs-text {
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.6px;
    align-self: center;
  }
}
</style>
