<template>
  <PageContainer>
    <!-- 헤더 -->
    <ReportHeader icon="@/assets/icons/report-index-1.svg" title="통합평가" />

    <!-- 예측 결과 요약 -->
    <div class="prediction-summary">
      <h2 class="summary-title">
        {{ userName }}님의 {{ universityName }} {{ majorName }} 학생부 종합전형
        서류합격 예측 결과는<br class="mobile-br" />
        <span class="highlight">{{ predictionResult }}입니다.</span>
      </h2>
      <p class="summary-description">
        {{ summaryDescription }}
      </p>
    </div>

    <!-- 목표대학 합격예측 진단 -->
    <section class="prediction-diagnosis">
      <div class="section-header">
        <h3 class="section-title">목표대학 합격예측 진단</h3>
      </div>
      <p class="section-description">
        본 평가는 학생부·성적을 AI 데이터로 분석해 전년도 합격생 및 모의지원자와
        비교한 예측 결과이며,
        <br />
        실제 합격 여부는 실기·면접 등 다른 전형 요소에 따라 달라질 수 있습니다.
        특히 미대입시 특성상 실기·면접 비중이 높을 경우 예측 정확도는 낮아질 수
        있습니다.
      </p>

      <div class="diagnosis-content">
        <!-- 왼쪽: 등급 바 차트 (이미지) -->
        <div class="grade-bars">
          <img
            :src="gradeBarsImage"
            alt="등급 바 차트"
            class="grade-bars-image"
          />
        </div>

        <!-- 오른쪽: 위치 표시 차트 -->
        <div class="position-chart">
          <div class="position-header">
            <div
              v-for="(grade, index) in gradeData"
              :key="index"
              class="position-label"
              :class="{ active: grade.active }"
              :style="grade.active ? { backgroundColor: grade.color } : {}"
            >
              {{ grade.label }}
            </div>
          </div>
          <div class="position-body">
            <div
              v-for="(grade, index) in gradeData"
              :key="index"
              class="position-cell"
            >
              <div
                v-if="grade.active"
                class="position-marker"
                :style="{ '--marker-color': grade.color }"
              >
                <img
                  :src="userIcon"
                  alt="위치"
                  class="marker-icon"
                  :style="getMarkerStyle(grade.color)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 평가 설명 -->
      <div class="evaluation-descriptions">
        <div class="eval-desc-box">
          <h4 class="eval-desc-title">{{ quantitativeEvalTitleShort }}</h4>
          <p class="eval-desc-text">
            내 성적을 전년도 합격생의(최고·평균·최저 내신 점수)및 현재
            미대입시 플랫폼 모의 지원자들의 내신점수과 비교해, 지금 내 위치를
            객관적으로 확인할 수 있습니다.
          </p>
        </div>
        <div class="eval-desc-box">
          <h4 class="eval-desc-title">정성적 평가(생기부 내용 분석)</h4>
          <p class="eval-desc-text">
            학생부 기록을 학업·진로·공동체 3대 역량으로 나누어 각 100점, 총
            300점 만점 기준. 미대입시 플랫폼식 점수로 환산 합니다. 이 환산점수는
            전년도 합격생의 생기부 데이터 / 현재 미대입시 플랫폼 모의지원자(동일
            학교·학과·전형)와 비교·분석하여 제시합니다.
          </p>
        </div>
      </div>
    </section>

    <!-- 정량적 평가 (내신 성적 비교 / 환산점수 비교) -->
    <section class="quantitative-evaluation">
      <div class="section-header with-icon">
        <h3 class="section-title">{{ quantitativeEvalTitle }}</h3>
        <button
          class="toggle-btn"
          :class="{ rotated: !isQuantitativeOpen }"
          @click="isQuantitativeOpen = !isQuantitativeOpen"
        >
          <img :src="chevronIcon" alt="토글" />
        </button>
      </div>
      <p v-show="isQuantitativeOpen" class="quantitative-notice">
        본 리포트에서 제시되는 내신 성적은 지원 학교의 학과·전형별 반영 기준에
        맞춰 계산한 환산점수입니다.
      </p>

      <!-- 전년도 합격생과 비교 -->
      <div v-show="isQuantitativeOpen" class="comparison-row">
        <div class="comparison-header">
          <div class="comparison-number">1</div>
          <p class="comparison-title">전년도 합격생과 비교</p>
        </div>
        <div class="chart-container">
          <div class="chart-header">전년도 합격생과 비교</div>
          <div v-if="hasPreviousYearData" class="chart-content">
            <GradeComparisonChart
              myGradeLabel="나의 내신성적"
              :myGradeValue="myGradeForChart"
              :myGradePosition="myGradePositionForChart"
              :bars="previousYearBars"
            />
          </div>
          <div v-else class="no-data-message">
            <p>이 학과의 전년도 합격생 데이터가 아직 준비되지 않았습니다.</p>
            <p class="sub-message">
              데이터가 준비되면 자동으로 업데이트됩니다.
            </p>
          </div>
        </div>
      </div>

      <!-- 현재 미대입시 플랫폼 모의지원자 비교 -->
      <div v-show="isQuantitativeOpen" class="comparison-label-row">
        <div class="comparison-number">2</div>
        <p class="comparison-title">
          현재 미대입시 플랫폼 모의지원자 (동일 학교/학과/전형)와 비교
        </p>
      </div>

      <div v-show="isQuantitativeOpen" class="comparison-table-container">
        <!-- 나의 평균 테이블 -->
        <div class="comparison-table-section">
          <div class="table-main-header blue">나의 평균</div>
          <div class="table-grid">
            <div class="table-sub-header">나의 내신점수(전형 맞춤)</div>
            <div class="table-sub-header">나의 위치</div>
            <div class="table-sub-header">내 등수</div>
            <div class="table-sub-header last">동점자 수</div>
            <div class="table-cell">
              {{
                comparisonData.myGrade ? `${comparisonData.myGrade}등급` : "-"
              }}
            </div>
            <div class="table-cell">✨{{ comparisonData.passibilityRank }}</div>
            <div class="table-cell">
              {{ comparisonData.totalApplicants }}명중
              {{ comparisonData.myRank }}등
            </div>
            <div class="table-cell last">{{ comparisonData.tieCount }}</div>
          </div>
        </div>

        <!-- 전년도 합격생의 평균 테이블 -->
        <div class="comparison-table-section">
          <div class="table-main-header red">
            전년도 합격생의 평균{{
              previousYear.year ? ` (${previousYear.year}년)` : ""
            }}
          </div>
          <div class="table-grid">
            <div class="table-sub-header">모집인원</div>
            <div class="table-sub-header">합격생 평균 내신점수</div>
            <div class="table-sub-header last">최고점수</div>
            <div class="table-cell">
              {{ previousYear.admissionQuota || "-" }}명
            </div>
            <div class="table-cell">
              {{
                previousYear.avgScore ? previousYear.avgScore.toFixed(2) : "-"
              }}
            </div>
            <div class="table-cell last">
              {{
                previousYear.minScore ? previousYear.minScore.toFixed(2) : "-"
              }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 수상경력 및 봉사활동 -->
    <section class="awards-volunteer">
      <div class="section-header with-icon">
        <h3 class="section-title">수상경력 및 봉사활동</h3>
        <button
          class="toggle-btn"
          :class="{ rotated: !isAwardsVolunteerOpen }"
          @click="isAwardsVolunteerOpen = !isAwardsVolunteerOpen"
        >
          <img :src="chevronIcon" alt="토글" />
        </button>
      </div>

      <div v-show="isAwardsVolunteerOpen" class="awards-volunteer-content">
        <!-- 수상경력 -->
        <div class="stat-card">
          <div class="stat-info">
            <div class="stat-icon-box">
              <img :src="trophyIcon" alt="수상" class="stat-icon" />
            </div>
            <p class="stat-label">{{ userName }}님의<br />수상경력 요약</p>
          </div>
          <div class="stat-chart">
            <div class="doughnut-wrapper">
              <Doughnut :data="awardsChartData" :options="doughnutOptions" />
              <div class="doughnut-center">
                <span class="center-label">총 횟수</span>
                <span class="center-value">{{ awardsData.total }}</span>
              </div>
            </div>
            <div class="stat-details">
              <div class="detail-row main">
                <span class="detail-label">총 횟수</span>
                <span class="detail-value">{{ awardsData.total }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">교내 수상</span>
                <span class="detail-value">{{ awardsData.internal }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">교외 수상</span>
                <span class="detail-value">{{ awardsData.external }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 봉사활동 -->
        <div class="stat-card">
          <div class="stat-info">
            <div class="stat-icon-box">
              <img :src="volunteerIcon" alt="봉사" class="stat-icon" />
            </div>
            <p class="stat-label">{{ userName }}님의<br />봉사경력 요약</p>
          </div>
          <div class="stat-chart">
            <div class="doughnut-wrapper">
              <Doughnut :data="volunteerChartData" :options="doughnutOptions" />
              <div class="doughnut-center">
                <span class="center-label">총 시간</span>
                <span class="center-value">{{ volunteerData.total }}</span>
              </div>
            </div>
            <div class="stat-details">
              <div class="detail-row main">
                <span class="detail-label">총 봉사시간</span>
                <span class="detail-value">{{ volunteerData.total }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">교내 봉사</span>
                <span class="detail-value">{{ volunteerData.internal }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">교외 봉사</span>
                <span class="detail-value">{{ volunteerData.external }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 학생부 유형 진단구간 -->
    <section class="student-type">
      <div class="section-header with-icon">
        <h3 class="section-title">학생부 유형 진단구간</h3>
        <button
          class="toggle-btn"
          :class="{ rotated: !isStudentTypeOpen }"
          @click="isStudentTypeOpen = !isStudentTypeOpen"
        >
          <img :src="chevronIcon" alt="토글" />
        </button>
      </div>

      <div v-show="isStudentTypeOpen" class="student-type-content">
        <div class="type-info">
          <div class="type-header">
            <div class="type-title-row">
              <p class="type-intro">{{ userName }}님의 유형은</p>
              <h4 class="type-name">{{ studentPersona }}</h4>
            </div>
            <div class="type-tags">
              <span
                v-for="tag in currentPersonaInfo.tags"
                :key="tag"
                class="type-tag"
                >{{ tag }}</span
              >
            </div>
          </div>
          <p class="type-description">
            {{ currentPersonaInfo.description }}
          </p>
        </div>
        <div class="radar-chart-container">
          <Radar :data="radarChartData" :options="radarOptions" />
        </div>
      </div>

      <!-- 주요 역량 카드 -->
      <div class="competency-summary" v-show="isStudentTypeOpen">
        <h4 class="competency-title">
          {{ userName }}님의 학교생활기록부에서 나타나는 주요 역량
        </h4>
        <div class="competency-cards">
          <div
            v-for="(comp, index) in coreCompetencies"
            :key="index"
            class="competency-card"
          >
            <h5 class="comp-subject">{{ comp.competencyName }}</h5>
            <p v-if="comp.evidence" class="comp-quote">"{{ comp.evidence }}"</p>
          </div>
        </div>
      </div>

      <!-- 학교생활기록부 총점 -->
      <div class="total-score-info" v-show="isStudentTypeOpen">
        <h4 class="total-score-title">학교생활기록부 총점</h4>
        <div class="tip-box">
          <span class="tip-badge">TIP 👍</span>
          <p class="tip-text">
            학생부 기록을 기반으로 학업·진로·공동체 3대 핵심 역량을 종합 진단한
            결과입니다.<br />
            각 역량은 100점 만점(총 300점 환산)으로 산출되며, 지원 구간 평균과
            전체 평균과 비교해<br />
            학생의 강점과 보완 지점을 확인할 수 있습니다.<br />
            점수를 단순히 높고 낮음으로 보기보다는, 전공 적합성과 균형성을
            어떻게 보여줄지가 중요합니다.
          </p>
        </div>
      </div>
    </section>

    <!-- 생기부 점수 섹션 -->
    <section class="record-score">
      <div class="section-header with-icon">
        <h3 class="section-title">나의 생기부 점수</h3>
        <button
          class="toggle-btn"
          :class="{ rotated: !isRecordScoreOpen }"
          @click="isRecordScoreOpen = !isRecordScoreOpen"
        >
          <img :src="chevronIcon" alt="토글" />
        </button>
      </div>

      <!-- 첫 번째 Row: 나의 점수 + 바 차트 + 비교 박스 -->
      <div v-show="isRecordScoreOpen" class="record-score-top-row">
        <!-- 나의 생기부 점수 -->
        <div class="my-score-section">
          <div class="score-display-row">
            <div class="doughnut-wrapper">
              <Doughnut :data="myScoreChartData" :options="scoreDonutOptions" />
              <div class="doughnut-center-label">
                <div class="center-score-value">
                  {{ myRecordScore.total || "-" }}
                </div>
                <div class="center-score-max">/300점</div>
              </div>
            </div>
            <div class="score-details-text">
              <p>평균 : {{ myRecordScore.average || "-" }}점</p>
              <p>학업역량 : {{ myRecordScore.academic || "-" }}점</p>
              <p>진로역량 : {{ myRecordScore.career || "-" }}점</p>
              <p>공동체역량 : {{ myRecordScore.community || "-" }}점</p>
            </div>
          </div>
        </div>

        <!-- 바 차트 (커스텀) -->
        <div class="bar-chart-section">
          <div class="custom-bar-chart-container">
            <!-- Y축 레이블 -->
            <div class="y-axis-labels">
              <div class="y-label">300</div>
              <div class="y-label">250</div>
              <div class="y-label">200</div>
              <div class="y-label">150</div>
              <div class="y-label">100</div>
              <div class="y-label">50</div>
              <div class="y-label">0</div>
            </div>

            <!-- 차트 영역 -->
            <div class="chart-area">
              <!-- 그리드 라인 -->
              <div class="grid-lines">
                <!-- 가로선 -->
                <div class="grid-line-horizontal"></div>
                <div class="grid-line-horizontal"></div>
                <div class="grid-line-horizontal"></div>
                <div class="grid-line-horizontal"></div>
                <div class="grid-line-horizontal"></div>
                <div class="grid-line-horizontal"></div>
                <div class="grid-line-horizontal"></div>

                <!-- 세로선 (꾸밈용) -->
                <div class="grid-lines-vertical">
                  <div class="grid-line-vertical"></div>
                  <div class="grid-line-vertical"></div>
                  <div class="grid-line-vertical"></div>
                  <div class="grid-line-vertical"></div>
                  <div class="grid-line-vertical"></div>
                  <div class="grid-line-vertical"></div>
                </div>
              </div>

              <!-- 바 컨테이너 -->
              <div class="bars-container">
                <div
                  class="custom-bar"
                  :style="{
                    height: (myRecordScore.total / 300) * 100 + '%',
                    backgroundColor: '#345EF8',
                  }"
                ></div>
                <div
                  class="custom-bar"
                  :style="{
                    height: (previousRecordScore.total / 300) * 100 + '%',
                    backgroundColor: '#0088FF',
                  }"
                ></div>
                <div
                  class="custom-bar"
                  :style="{
                    height: (currentApplicantScore.total / 300) * 100 + '%',
                    backgroundColor: '#FF5B02',
                  }"
                ></div>
              </div>
            </div>
          </div>

          <div class="bar-chart-legend">
            <div class="legend-item">
              <div class="legend-color" style="background-color: #345ef8"></div>
              <span class="legend-text">내 점수</span>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #0088ff"></div>
              <span class="legend-text">합격생의 평균점수</span>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #ff5b02"></div>
              <span class="legend-text">모의지원자의 평균점수</span>
            </div>
          </div>
        </div>

        <!-- 비교 정보 박스 -->
        <div class="comparison-info-box">
          <div class="info-row-first">
            <span class="info-label">내 점수</span>
            <span class="info-value">{{ myRecordScore.total || "-" }}점</span>
          </div>
          <p class="comparison-main-text">
            전년도 합격생의 생기부 점수 대비
            <span class="highlight-blue">{{ previousScoreDiff }}</span>
          </p>
          <p class="comparison-avg-text">
            평균 {{ previousRecordScore.average || "-" }}점
          </p>
          <p class="comparison-note-text">
            {{ previousYearGradeRangeText }}
          </p>
          <div class="comparison-divider"></div>
          <p class="comparison-main-text">
            현재 모의지원자의 생기부 점수 대비
            <span class="highlight-blue"> {{ currentApplicantScoreDiff }}</span>
          </p>
          <p class="comparison-avg-text">
            평균 {{ currentApplicantScore.average || "-" }}점
          </p>
          <p class="comparison-last-note-text">
            {{ currentApplicantGradeRangeText }}
          </p>
        </div>
      </div>

      <!-- 두 번째 Row: 전년도 합격생 + 현재 모의지원자 -->
      <div v-show="isRecordScoreOpen" class="record-score-bottom-row">
        <!-- 전년도 합격생의 생기부 점수 -->
        <div class="comparison-score-section">
          <h4 class="record-score-title">전년도 합격생의 생기부 점수</h4>
          <div class="score-display-row">
            <div class="doughnut-wrapper">
              <Doughnut
                :data="previousScoreChartData"
                :options="scoreDonutOptions"
              />
              <div class="doughnut-center-label">
                <div class="center-score-value blue">
                  {{ previousRecordScore.total || "-" }}
                </div>
                <div class="center-score-max">/300점</div>
              </div>
            </div>
            <div class="score-details-text">
              <p>평균 : {{ previousRecordScore.average || "-" }}점</p>
              <p>학업역량 : {{ previousRecordScore.academic || "-" }}점</p>
              <p>진로역량 : {{ previousRecordScore.career || "-" }}점</p>
              <p>공동체역량 : {{ previousRecordScore.community || "-" }}점</p>
            </div>
          </div>
        </div>

        <!-- 현재 모의지원자의 생기부 점수 -->
        <div
          class="comparison-score-section comparison-score-section--relative"
        >
          <h4 class="record-score-title">현재 모의지원자의 생기부 점수</h4>
          <div
            class="score-display-row"
            :class="{ 'score-display-row--blur': hasNoMockApplicants }"
          >
            <div class="doughnut-wrapper">
              <Doughnut
                :data="currentApplicantChartData"
                :options="scoreDonutOptions"
              />
              <div class="doughnut-center-label">
                <div class="center-score-value orange">
                  {{ currentApplicantScore.total || "-" }}
                </div>
                <div class="center-score-max">/300점</div>
              </div>
            </div>
            <div class="score-details-text">
              <p>평균 : {{ currentApplicantScore.average || "-" }}점</p>
              <p>학업역량 : {{ currentApplicantScore.academic || "-" }}점</p>
              <p>진로역량 : {{ currentApplicantScore.career || "-" }}점</p>
              <p>공동체역량 : {{ currentApplicantScore.community || "-" }}점</p>
            </div>
          </div>
          <!-- 모의지원자 없음 오버레이 -->
          <div v-if="hasNoMockApplicants" class="no-applicant-overlay">
            <div class="no-applicant-message">
              <span class="no-applicant-icon">📊</span>
              <p>현재 모의지원자가 없어 데이터를 표시할 수 없습니다.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 과목별 역량 상세표 -->
    <section class="detailed-evaluation">
      <!-- 제목 및 토글 -->
      <div class="detailed-header">
        <h3 class="detailed-title">과목별 역량 상세표</h3>
        <button
          class="detailed-toggle-btn"
          :class="{ rotated: !isDetailedEvaluationOpen }"
          @click="isDetailedEvaluationOpen = !isDetailedEvaluationOpen"
        >
          <img :src="chevronIcon" alt="토글" class="toggle-icon" />
        </button>
      </div>

      <!-- 첫 번째: 5단계 평가기준 (색상 박스) -->
      <div
        v-show="isDetailedEvaluationOpen"
        class="evaluation-criteria-section"
      >
        <h4 class="criteria-section-title">5단계 평가기준</h4>
        <div class="criteria-items-list">
          <div
            v-for="(criteria, i) in evaluationCriteria"
            :key="i"
            class="criteria-item-row"
          >
            <div
              class="criteria-color-box"
              :style="{ backgroundColor: criteria.color }"
            ></div>
            <span class="criteria-name-text">{{ criteria.name }}</span>
            <span class="criteria-desc-text">{{ criteria.description }}</span>
          </div>
        </div>
      </div>

      <!-- 두 번째: 5단계 평가기준 (슬라이더) -->
      <div v-show="isDetailedEvaluationOpen" class="evaluation-slider-section">
        <h4 class="slider-section-title">5단계 평가기준</h4>
        <p class="slider-section-description">
          본 표는 학생부 기록을 기반으로, 대학 평가의 주요 지표인
          학업·진로·공동체 역량과의 연계성을 분석하여 단계별(우수·보통·미흡
          등)로 점수화한 결과입니다.
        </p>

        <!-- 종합 점수 산출 박스 -->
        <div class="calc-description-box">
          <div class="calc-description-content">
            <h5 class="calc-description-title">종합 점수 산출</h5>
            <p class="calc-description-text">
              세부능력 및 특기사항(세특)은 교과 수업 속 활동을 기록하는 영역으로
              기본적으로 학업역량을 중심으로 평가되지만, 수업 과정에서 전공 관련
              주제를 탐구한 경우에는 진로역량, 조별 과제·토론·발표 등이 드러난
              경우에는 공동체역량까지 함께 확인됩니다. 따라서 자율활동,
              동아리활동과 마찬가지로 세특 역시 학업·진로·공동체 3대 역량
              프레임으로 분석하며, 다만 세특에서는 학업역량의 비중이 상대적으로
              크다는 점을 참고하시기 바랍니다.
            </p>
          </div>
        </div>

        <!-- 역량별 슬라이더 -->
        <div class="competency-slider-list">
          <div
            v-for="(comp, index) in competencySliders"
            :key="index"
            class="competency-slider-item"
          >
            <div class="slider-label-area">
              <p class="slider-competency-name">{{ comp.name }}</p>
              <p class="slider-score-text">점수: {{ comp.score }}점/ 총100점</p>
            </div>
            <div class="slider-bar-area">
              <div class="slider-segment-row">
                <div
                  v-for="(label, i) in [
                    '매우 우수',
                    '우수',
                    '양호',
                    '보완필요',
                    '미흡',
                  ]"
                  :key="i"
                  class="slider-segment"
                  :class="{
                    'active-segment': comp.activeSegment === i,
                    'segment-0': i === 0,
                    'segment-1': i === 1,
                    'segment-2': i === 2,
                    'segment-3': i === 3,
                    'segment-4': i === 4,
                  }"
                >
                  <span
                    class="segment-label"
                    :class="{ 'active-label': comp.activeSegment === i }"
                    >{{ label }}</span
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 과목별 테이블 -->
      <div class="subject-evaluation-table" v-show="isDetailedEvaluationOpen">
        <div class="table-header-row">
          <div class="table-header-cell header-subject">과목</div>
          <div class="table-header-cell header-academic">학업 역량</div>
          <div class="table-header-cell header-career">진로역량</div>
          <div class="table-header-cell header-community">공동체 역량</div>
        </div>
        <div
          v-for="(subject, i) in subjectEvaluations"
          :key="i"
          class="table-data-row"
        >
          <div class="table-data-cell data-subject">{{ subject.name }}</div>
          <div class="table-data-cell data-academic">
            {{ subject.academic }}
          </div>
          <div class="table-data-cell data-career">{{ subject.career }}</div>
          <div class="table-data-cell data-community">
            {{ subject.community }}
          </div>
        </div>
        <div class="table-summary-row">
          <div class="table-summary-cell summary-subject">종합 평균</div>
          <div class="table-summary-cell summary-academic">
            {{ subjectEvaluationSummary.academic }}
          </div>
          <div class="table-summary-cell summary-career">
            {{ subjectEvaluationSummary.career }}
          </div>
          <div class="table-summary-cell summary-community">
            {{ subjectEvaluationSummary.community }}
          </div>
        </div>
      </div>
    </section>

    <!-- 역량별 상세 설명 -->
    <section class="competency-details">
      <!-- 학업 역량 -->
      <div class="competency-detail-card">
        <div class="detail-header-row">
          <div class="detail-icon-placeholder">
            <img
              src="@/assets/icons/academic-competency.svg"
              alt="학업 역량"
              class="detail-icon"
            />
          </div>
          <div class="detail-badge-row">
            <div class="detail-badge">학업 역량</div>
            <p class="detail-score">{{ myRecordScore.academic || "-" }}점</p>
          </div>
        </div>
        <div class="detail-content-box">
          <div class="detail-definition-row">
            <p class="def-label">정의</p>
            <p class="def-text">
              교과 성취, 세특 기록, 탐구·심화 학습 태도를 통해 학문적 호기심과
              자기주도 학습력을 보여주는 역량
            </p>
          </div>
          <div class="detail-eval-badge">개인 맞춤형 역량 평가</div>
          <p class="detail-eval-text">
            {{ competencyEvaluations.academicEvaluation }}
          </p>
        </div>
      </div>

      <!-- 진로 역량 -->
      <div class="competency-detail-card">
        <div class="detail-header-row">
          <div class="detail-icon-placeholder">
            <img
              src="@/assets/icons/career-competency.svg"
              alt="진로 역량"
              class="detail-icon"
            />
          </div>
          <div class="detail-badge-row">
            <div class="detail-badge">진로 역량</div>
            <p class="detail-score">{{ myRecordScore.career || "-" }}점</p>
          </div>
        </div>
        <div class="detail-content-box">
          <div class="detail-definition-row">
            <p class="def-label">정의</p>
            <p class="def-text">
              진로 목표 설정, 전공 관련 탐구 활동, 진로 계획의 구체성을 통해
              적합성을 보여주는 역량
            </p>
          </div>
          <div class="detail-eval-badge">개인 맞춤형 역량 평가</div>
          <p class="detail-eval-text">
            {{ competencyEvaluations.careerEvaluation }}
          </p>
        </div>
      </div>

      <!-- 공동체 역량 -->
      <div class="competency-detail-card">
        <div class="detail-header-row">
          <div class="detail-icon-placeholder">
            <img
              src="@/assets/icons/community-competency.svg"
              alt="공동체 역량"
              class="detail-icon"
            />
          </div>
          <div class="detail-badge-row">
            <div class="detail-badge">공동체 역량</div>
            <p class="detail-score">{{ myRecordScore.community || "-" }}점</p>
          </div>
        </div>
        <div class="detail-content-box">
          <div class="detail-definition-row">
            <p class="def-label">정의</p>
            <p class="def-text">
              리더십, 협력, 봉사·기여를 통해 사회성·문제 해결력을 드러내는 역량
            </p>
          </div>
          <div class="detail-eval-badge">개인 맞춤형 역량 평가</div>
          <p class="detail-eval-text">
            {{ competencyEvaluations.communityEvaluation }}
          </p>
        </div>
      </div>

      <!-- 컨설턴트 코멘트 -->
      <ConsultantComment>
        <p>{{ overallReview }}</p>
      </ConsultantComment>
    </section>
  </PageContainer>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Bar, Doughnut, Radar } from "vue-chartjs";
import ConsultantComment from "./components/ConsultantComment.vue";
import ReportHeader from "./components/ReportHeader.vue";
import PageContainer from "./components/PageContainer.vue";
import api, { getReportComparison } from "@/utils/api";
import GradeComparisonChart from "@/components/charts/GradeComparisonChart.vue";

// 라우트에서 리포트 ID 가져오기
const route = useRoute();
const reportId = computed(() => route.params.id || route.query.reportId);

// 모의지원자 비교 데이터
const comparisonData = ref({
  totalApplicants: "",
  myRank: "",
  tieCount: "",
  percentile: "",
  passibilityRank: "",
  myScore: "",
  myGrade: null,
});

// 리포트 전체 데이터
const reportFullData = ref(null);

// 모의지원자 비교 데이터 로드
const fetchComparisonData = async () => {
  if (!reportId.value) return;

  try {
    const response = await getReportComparison(reportId.value);
    if (response.data?.success) {
      comparisonData.value = response.data.data;
    }
  } catch (err) {
    console.error("모의지원자 비교 데이터 로드 실패:", err);
  }
};

// 리포트 전체 데이터 로드
const fetchFullReportData = async () => {
  if (!reportId.value) return;

  try {
    const response = await api.get(`/ai-reports/${reportId.value}/full-data`);
    if (response.data?.success) {
      const data = response.data.data;
      reportFullData.value = data;

      // 기본 정보 업데이트
      if (data.report) {
        universityName.value = data.report.universityName || "대학명";
        majorName.value = data.report.department || "학과명";
        predictionResult.value = data.report.passibilityRank || "분석중";

        // 요약 설명 업데이트 (AI 분석 결과에서 predictionRationale 사용)
        if (data.report.quantitativeAnalysis?.predictionRationale) {
          summaryDescription.value =
            data.report.quantitativeAnalysis.predictionRationale;
        } else if (data.report.qualitativeAnalysis?.overallReview) {
          summaryDescription.value =
            data.report.qualitativeAnalysis.overallReview;
        } else {
          // 기본 문구 동적 생성
          const admissionCategory =
            data.report.admissionCategory || "학생부종합전형";
          summaryDescription.value = `${universityName.value} ${majorName.value} ${admissionCategory}에 대한 AI 분석 결과입니다.`;
        }

        // 수시/정시 구분 로드
        if (data.report.admissionType) {
          admissionType.value = data.report.admissionType; // 'early' or 'regular'
        }
      }

      // 학생 이름 가져오기 (API 데이터 우선, 없으면 localStorage)
      if (data.student?.name) {
        userName.value = data.student.name;
      } else {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const user = JSON.parse(storedUser);
          userName.value = user.name || user.nickname || "학생";
        }
      }

      // 수상 데이터 업데이트
      if (data.awards && data.awards.length > 0) {
        const awards = data.awards;
        awardsData.value = {
          total: awards.length,
          internal: awards.filter(
            (a) => a.awardType === "internal" || !a.awardType,
          ).length,
          external: awards.filter((a) => a.awardType === "external").length,
        };
      }

      // 봉사 데이터 업데이트
      if (data.volunteer) {
        const volunteer = data.volunteer;
        const internalHours =
          volunteer.records
            ?.filter((v) => v.volunteerType === "internal")
            .reduce((sum, v) => sum + (v.activityHours || 0), 0) || 0;
        const externalHours =
          volunteer.records
            ?.filter((v) => v.volunteerType === "external")
            .reduce((sum, v) => sum + (v.activityHours || 0), 0) || 0;
        volunteerData.value = {
          total: volunteer.totalHours || internalHours + externalHours,
          internal: internalHours,
          external: externalHours || volunteer.totalHours - internalHours,
        };
      }

      // 평가 점수 데이터 업데이트
      if (data.evaluationScore) {
        const evalScore = data.evaluationScore;
        myRecordScore.value = {
          total: parseFloat(evalScore.totalScore) || 0,
          average: parseFloat(evalScore.averageScore) || 0,
          academic: parseFloat(evalScore.academicScore) || 0,
          career: parseFloat(evalScore.careerScore) || 0,
          community: parseFloat(evalScore.communityScore) || 0,
        };

        // 레이더 차트용 세부 역량 점수 업데이트
        radarScores.value = {
          grade: evalScore.gradeScore || 70,
          major: evalScore.majorScore || 70,
          attendance: evalScore.attendanceScore || 90,
          creativeActivity: evalScore.creativeActivityScore || 70,
          leadership: evalScore.leadershipScore || 65,
          subjectPerformance: evalScore.subjectPerformanceScore || 75,
        };

        // 학생 유형 업데이트
        if (evalScore.studentType) {
          studentPersona.value = evalScore.studentType;
        }
      }

      // 학생 유형 및 핵심 역량 업데이트 (qualitativeAnalysis에서)
      if (data.report?.qualitativeAnalysis) {
        const qualitative = data.report.qualitativeAnalysis;
        if (qualitative.studentPersona) {
          studentPersona.value = qualitative.studentPersona;
        }
        if (
          qualitative.coreCompetencies &&
          qualitative.coreCompetencies.length > 0
        ) {
          // 호환성 처리: 문자열 배열이면 객체 형태로 변환
          coreCompetencies.value = qualitative.coreCompetencies.map((comp) => {
            if (typeof comp === "string") {
              return { competencyName: comp, evidence: "" };
            }
            return comp;
          });
        }
        // 컨설턴트 코멘트 (overallReview)
        if (qualitative.overallReview) {
          overallReview.value = qualitative.overallReview;
        }
      }

      // 역량별 평가 텍스트 업데이트 (recommendation.studentRecordScore에서)
      if (data.report?.recommendation?.studentRecordScore) {
        const scoreData = data.report.recommendation.studentRecordScore;
        if (scoreData.academicEvaluation) {
          competencyEvaluations.value.academicEvaluation =
            scoreData.academicEvaluation;
        }
        if (scoreData.careerEvaluation) {
          competencyEvaluations.value.careerEvaluation =
            scoreData.careerEvaluation;
        }
        if (scoreData.communityEvaluation) {
          competencyEvaluations.value.communityEvaluation =
            scoreData.communityEvaluation;
        }
      }

      // 과목별 역량 점수 업데이트 (subjectCompetencyScores에서)
      if (
        data.subjectCompetencyScores &&
        data.subjectCompetencyScores.length > 0
      ) {
        subjectEvaluations.value = data.subjectCompetencyScores.map(
          (score) => ({
            name: score.subjectName,
            academic: formatCompetencyScore(score.academicScore),
            career: formatCompetencyScore(score.careerScore),
            community: formatCompetencyScore(score.communityScore),
          }),
        );
      }

      // 과목별 역량 종합 평균 (백엔드에서 계산)
      if (data.subjectCompetencySummary) {
        subjectEvaluationSummary.value = {
          academic:
            data.subjectCompetencySummary.academic !== null
              ? formatCompetencyScore(data.subjectCompetencySummary.academic)
              : "-",
          career:
            data.subjectCompetencySummary.career !== null
              ? formatCompetencyScore(data.subjectCompetencySummary.career)
              : "-",
          community:
            data.subjectCompetencySummary.community !== null
              ? formatCompetencyScore(data.subjectCompetencySummary.community)
              : "-",
        };
      }

      // 모의지원자 비교 데이터
      if (data.comparison) {
        myGrade.value = {
          score: data.comparison.myGrade || "-", // 내신등급
          position: data.comparison.myRank || 0,
          totalApplicants: data.comparison.totalApplicants || 0,
          rank: data.comparison.myRank || 0,
          sameScore: data.comparison.tieCount || 0,
        };
        // comparisonData도 업데이트
        comparisonData.value = {
          ...comparisonData.value,
          ...data.comparison,
        };

        // 현재 모의지원자 평균 생기부 점수 업데이트
        if (data.comparison.currentApplicantAvgScore) {
          currentApplicantScore.value =
            data.comparison.currentApplicantAvgScore;
        }

        // 등급 표시 업데이트 (predictionResult 기반)
        const predictionLabel = predictionResult.value.split(" ")[0]; // "가능 (합격률...)" → "가능"
        gradeData.value = gradeData.value.map((grade) => ({
          ...grade,
          active: grade.label === predictionLabel,
        }));
      }

      // 전년도 합격생 커트라인 데이터
      if (data.previousYear) {
        previousYear.value = {
          year: data.previousYear.year,
          maxScore: data.previousYear.maxScore,
          avgScore: data.previousYear.avgScore,
          minScore: data.previousYear.minScore,
          minScorePercent: data.previousYear.minScorePercent || null,
          admissionQuota: data.previousYear.admissionQuota || null,
        };
      }

      // 전년도 합격생 평균 생기부 점수 (DB 데이터 또는 AI 생성 데이터)
      if (data.previousAdmittedAvgScore) {
        previousRecordScore.value = {
          total: data.previousAdmittedAvgScore.total || null,
          average: data.previousAdmittedAvgScore.average || null,
          academic: data.previousAdmittedAvgScore.academic || null,
          career: data.previousAdmittedAvgScore.career || null,
          community: data.previousAdmittedAvgScore.community || null,
          isAiGenerated: data.previousAdmittedAvgScore.isAiGenerated || false,
        };
      }
    }
  } catch (err) {
    console.error("리포트 전체 데이터 로드 실패:", err);
  }
};

onMounted(() => {
  fetchComparisonData();
  fetchFullReportData();
});

// 등급 바 차트 이미지
const gradeBarsImage = new URL(
  "@/assets/placeholder.svg",
  import.meta.url,
).href;

// 토글 상태
const isQuantitativeOpen = ref(true);
const isAwardsVolunteerOpen = ref(true);
const isRecordScoreOpen = ref(true);
const isStudentTypeOpen = ref(true);
const isDetailedEvaluationOpen = ref(true);

import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
);

// 둥근 모서리 육각형 그리드를 그리는 커스텀 플러그인
const roundedRadarPlugin = {
  id: "roundedRadar",
  beforeDraw: (chart) => {
    const { ctx, scales } = chart;
    const scale = scales.r;
    if (!scale) return;

    const centerX = scale.xCenter;
    const centerY = scale.yCenter;
    const ticks = scale.ticks;
    const angleStep = (Math.PI * 2) / 6;
    const startAngle = -Math.PI / 2;

    ctx.save();

    // 각 눈금선마다 둥근 육각형 그리기
    ticks.forEach((tick, index) => {
      if (index === 0) return;

      const radius = scale.getDistanceFromCenterForValue(tick.value);
      const points = [];

      for (let i = 0; i < 6; i++) {
        const angle = startAngle + angleStep * i;
        points.push({
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius,
        });
      }

      ctx.beginPath();
      ctx.strokeStyle = index === ticks.length - 1 ? "#8A8A8A" : "#E8E8E8";
      ctx.lineWidth = index === ticks.length - 1 ? 2 : 1;

      // 둥근 모서리로 육각형 그리기
      const cornerRadius = 15;
      for (let i = 0; i < points.length; i++) {
        const curr = points[i];
        const next = points[(i + 1) % points.length];
        const prev = points[(i - 1 + points.length) % points.length];

        const dx1 = curr.x - prev.x;
        const dy1 = curr.y - prev.y;
        const dx2 = next.x - curr.x;
        const dy2 = next.y - curr.y;

        const len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
        const len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

        const ux1 = dx1 / len1;
        const uy1 = dy1 / len1;
        const ux2 = dx2 / len2;
        const uy2 = dy2 / len2;

        const r = Math.min(cornerRadius, len1 / 2, len2 / 2);
        const startX = curr.x - ux1 * r;
        const startY = curr.y - uy1 * r;
        const endX = curr.x + ux2 * r;
        const endY = curr.y + uy2 * r;

        if (i === 0) {
          ctx.moveTo(startX, startY);
        } else {
          ctx.lineTo(startX, startY);
        }

        ctx.arcTo(curr.x, curr.y, endX, endY, r);
      }

      ctx.closePath();
      ctx.stroke();
    });

    ctx.restore();
  },
};

ChartJS.register(roundedRadarPlugin);

// 아이콘
const chevronIcon = new URL("@/assets/icons/icon-arrow-up.svg", import.meta.url)
  .href;
const userIcon = new URL("@/assets/icons/pass-stamp.svg", import.meta.url).href;
const trophyIcon = new URL("@/assets/icons/awards.svg", import.meta.url).href;
const volunteerIcon = new URL("@/assets/icons/volunteer.svg", import.meta.url)
  .href;

// 기본 데이터
const userName = ref("");
const universityName = ref("");
const majorName = ref("");
const predictionResult = ref("분석중");
const admissionType = ref("early"); // 'early' = 수시, 'regular' = 정시

const summaryDescription = ref("");

// 수시/정시에 따른 정량적 평가 타이틀
const quantitativeEvalTitle = computed(() => {
  return admissionType.value === "regular"
    ? "정량적 평가 (환산점수 비교)"
    : "정량적 평가 (내신 성적 비교)";
});

const quantitativeEvalTitleShort = computed(() => {
  return admissionType.value === "regular"
    ? "정량적 평가(환산점수 비교)"
    : "정량적 평가(내신 성적 비교)";
});

// 등급 데이터
const gradeData = ref([
  { label: "원활", range: "80% 이상", color: "#59E698", active: false },
  { label: "적정", range: "60% ~ 80%", color: "#25B5E2", active: true },
  { label: "가능", range: "30% ~ 60%", color: "#FFC72D", active: false },
  { label: "불안", range: "10% ~ 30%", color: "#FF7C45", active: false },
  { label: "위험", range: "10% 미만", color: "#FF2D31", active: false },
]);

// 현재 활성화된 등급의 색상 가져오기
const activeGradeColor = computed(() => {
  const activeGrade = gradeData.value.find((grade) => grade.active);
  return activeGrade ? activeGrade.color : "#25B5E2";
});

// 마커 아이콘 색상 스타일 반환 (CSS filter 사용)
const getMarkerStyle = (color) => {
  // 각 색상에 맞는 CSS filter 반환
  const colorFilters = {
    "#59E698":
      "brightness(0) saturate(100%) invert(77%) sepia(45%) saturate(465%) hue-rotate(95deg) brightness(96%) contrast(91%)", // 원활 - 초록
    "#25B5E2":
      "brightness(0) saturate(100%) invert(60%) sepia(90%) saturate(400%) hue-rotate(165deg) brightness(95%) contrast(90%)", // 적정 - 파랑
    "#FFC72D":
      "brightness(0) saturate(100%) invert(82%) sepia(45%) saturate(700%) hue-rotate(355deg) brightness(103%) contrast(102%)", // 가능 - 노랑
    "#FF7C45":
      "brightness(0) saturate(100%) invert(60%) sepia(80%) saturate(600%) hue-rotate(340deg) brightness(100%) contrast(100%)", // 불안 - 주황
    "#FF2D31":
      "brightness(0) saturate(100%) invert(30%) sepia(95%) saturate(3000%) hue-rotate(345deg) brightness(100%) contrast(105%)", // 위험 - 빨강
  };
  return { filter: colorFilters[color] || "none" };
};

// 내 성적 데이터
const myGrade = ref({
  score: "-",
  position: 0,
  totalApplicants: 0,
  rank: 0,
  sameScore: 0,
});

const previousYear = ref({
  year: null,
  maxScore: null,
  avgScore: null,
  minScore: null,
  minScorePercent: null, // "70", "80" 등
  admissionQuota: null, // 입학정원/총 지원자
});

// 수상/봉사 데이터
const awardsData = ref({ total: 20, internal: 10, external: 10 });
const volunteerData = ref({ total: 200, internal: 100, external: 100 });

// 학생 유형 데이터
const studentPersona = ref("학업전공열정형");
const coreCompetencies = ref([]);

// 학생 유형별 정보 맵핑
const personaInfo = {
  학업전공열정형: {
    tags: ["#탐구왕성", "#심화학습", "#전공연계"],
    description:
      "교과 탐구와 심화 학습이 뛰어나 전공 관심을 잘 드러내는 유형입니다. 다만 공동체 활동이 약하면 협력 경험을 보완하는 것이 필요합니다.",
  },
  탐구실천형: {
    tags: ["#전공탐색", "#실천력", "#진로구체화"],
    description:
      "진로 탐색과 전공 연계 활동이 풍부해 방향성이 분명합니다. 다만 교과 성취와 연결된 기록이 부족하면 학업 연계성을 강화하는 것이 좋습니다.",
  },
  리더쉽협력형: {
    tags: ["#리더형", "#협력중시", "#공동체기여"],
    description:
      "공동체 기여와 리더십 경험이 돋보입니다. 다만 학업·진로 심화와 직접 연결성이 부족할 수 있으므로, 전공 관련 활동을 강화하면 더 설득력이 있습니다.",
  },
  균형발달형: {
    tags: ["#안정형", "#다방면발달", "#종합형"],
    description:
      "학업·진로·공동체가 균형 잡혀 안정적인 인상을 줍니다. 다만 차별화된 강점이 부족할 수 있어, 관심 분야를 집중적으로 심화하는 과정이 필요합니다.",
  },
  참여기록형: {
    tags: ["#활동다수", "#참여중심", "#깊이부족"],
    description:
      "활동은 많지만 성찰이나 학업적 성과로 연결되지 않은 유형입니다. 참여 후 느낀 점과 진로 연결을 구체적으로 기록하는 보완이 필요합니다.",
  },
  학업탐구심형: {
    tags: ["#호기심많음", "#주제탐구", "#학문집중"],
    description:
      "특정 학문 분야에 대한 지속적인 탐구가 돋보입니다. 다만 기록이 추상적이거나 체계적이지 않으면, 탐구 과정을 구조적으로 정리하는 습관이 필요합니다.",
  },
  진로집중형: {
    tags: ["#목표지향", "#전공집중", "#일관성"],
    description:
      "진로 계획이 뚜렷하고 관련 활동이 일관되게 이어지는 유형입니다. 다만 다양한 학문적 배경을 보완하지 않으면 폭넓은 역량을 보여주기 어렵습니다.",
  },
  공동체리더형: {
    tags: ["#리더십강조", "#문제해결", "#팀워크"],
    description:
      "교내외 활동에서 리더십과 팀워크가 뚜렷합니다. 그러나 학업적 성과나 탐구 기록이 약하면, 리더십과 전공 관심의 연결성을 강화하는 것이 좋습니다.",
  },
  기록충실형: {
    tags: ["#성실서술", "#맥락표현", "#체계기록"],
    description:
      "기록이 꼼꼼하고 충실하여 활동의 과정을 잘 보여주는 유형입니다. 다만 단순 나열식으로 흐르지 않도록, 성찰적 의미를 더하는 것이 필요합니다.",
  },
  성찰성장형: {
    tags: ["#자기성찰", "#과정중심", "#발전서사"],
    description:
      "활동 후 자기 성찰과 발전 과정을 잘 담아내는 유형입니다. 다만 성찰 위주의 기록만으로는 학업적 깊이나 구체적 성취가 약해 보일 수 있어, 결과물과 성과 제시를 보완하는 것이 좋습니다.",
  },
  다재다능형: {
    tags: ["#다방면참여", "#다양경험", "#융합역량"],
    description:
      "다양한 분야에 적극 참여해 폭넓은 경험을 쌓는 유형입니다. 하지만 집중도가 부족하면 깊이가 약해질 수 있으므로, 핵심 분야를 중심으로 경험을 정리할 필요가 있습니다.",
  },
  전문심화형: {
    tags: ["#전공심화", "#집중탐구", "#전문역량"],
    description:
      "특정 전공 분야에서 깊이 있는 탐구와 성취를 보여주는 유형입니다. 다만 활동의 다양성이 부족해 보일 수 있어, 공동체 기여나 학문 간 연계 경험을 더하면 좋습니다.",
  },
};

// 현재 학생 유형 정보 (computed)
const currentPersonaInfo = computed(() => {
  return personaInfo[studentPersona.value] || personaInfo["학업전공열정형"];
});

// 전년도 합격생 비교 차트용 computed
const myGradeForChart = computed(() => {
  const grade = comparisonData.value.myGrade;
  if (!grade && grade !== 0) return "-";
  return `${grade}등급`;
});

const myGradePositionForChart = computed(() => {
  // 차트에서의 위치 (0-100% 범위)
  // myGrade가 전년도 합격생 범위 (maxScore ~ minScore) 내에서 어디에 위치하는지 계산
  const myGrade = comparisonData.value.myGrade;
  const py = previousYear.value;

  if (!myGrade || (!py.maxScore && !py.minScore)) {
    return 50; // 기본값
  }

  const maxScore = py.maxScore || 1; // 최고 등급 (낮을수록 좋음)
  const minScore = py.minScore || 9; // 최저 등급

  // 등급 범위: 1~9
  // 위치 계산: myGrade가 maxScore에 가까우면 상단(0%), minScore에 가까우면 하단(100%)
  // 바 높이가 등급에 반비례하므로, 라벨 위치도 등급에 비례해야 함

  // maxScore = 1.5, minScore = 3.0 일 때
  // myGrade = 1.5 → 0% (최상단)
  // myGrade = 3.0 → 100% (최하단)
  // myGrade = 2.25 → 50% (중간)

  if (myGrade <= maxScore) return 0;
  if (myGrade >= minScore) return 100;

  const position = ((myGrade - maxScore) / (minScore - maxScore)) * 100;
  return Math.max(0, Math.min(100, position));
});

// 전년도 데이터 존재 여부
const hasPreviousYearData = computed(() => {
  const py = previousYear.value;
  return py.maxScore || py.avgScore || py.minScore;
});

const previousYearBars = computed(() => {
  const py = previousYear.value;
  if (!py.maxScore && !py.avgScore && !py.minScore) {
    // 데이터 없으면 기본값
    return [
      { grade: "-", height: 184, label: "전년도 최고" },
      { grade: "-", height: 146, label: "전년도 평균" },
      { grade: "-", height: 114, label: "전년도 최저" },
    ];
  }

  // 최저 점수 라벨 결정 (퍼센트 있으면 "전년도 XX%컷", 없으면 "전년도 최저")
  const minLabel = py.minScorePercent
    ? `전년도 ${py.minScorePercent}%컷`
    : "전년도 최저";

  // 등급에 따른 바 높이 계산 (등급이 낮을수록 = 좋을수록 높은 바)
  // 등급 범위: 1(최고) ~ 9(최저)
  // 높이 범위: 184px(최고) ~ 80px(최저)
  const calculateHeight = (grade) => {
    if (!grade) return 114; // 기본값
    const gradeNum = parseFloat(grade);
    if (isNaN(gradeNum)) return 114;
    // 등급 1 → 184px, 등급 9 → 80px
    const maxHeight = 184;
    const minHeight = 80;
    const height = maxHeight - ((gradeNum - 1) / 8) * (maxHeight - minHeight);
    return Math.max(minHeight, Math.min(maxHeight, Math.round(height)));
  };

  return [
    {
      grade: py.minScore ? `${py.minScore}등급` : "-",
      height: calculateHeight(py.minScore),
      label: "전년도 최고",
    },
    {
      grade: py.avgScore ? `${py.avgScore}등급` : "-",
      height: calculateHeight(py.avgScore),
      label: "전년도 평균",
    },
    {
      grade: py.maxScore ? `${py.maxScore}등급` : "-",
      height: calculateHeight(py.maxScore),
      label: minLabel,
    },
  ];
});

const awardsChartData = computed(() => ({
  labels: ["교내 수상", "교외 수상"],
  datasets: [
    {
      data: [awardsData.value.internal, awardsData.value.external],
      backgroundColor: ["#504FFB", "#C7F9F8"],
      borderWidth: 0,
    },
  ],
}));

const volunteerChartData = computed(() => ({
  labels: ["교내 봉사", "교외 봉사"],
  datasets: [
    {
      data: [volunteerData.value.internal, volunteerData.value.external],
      backgroundColor: ["#504FFB", "#C7F9F8"],
      borderWidth: 0,
    },
  ],
}));

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "70%",
  plugins: {
    legend: { display: false },
  },
};

// 레이더 차트
const radarChartData = computed(() => ({
  labels: ["성적", "전공", "출결", "창체", "리더십", "세특"],
  datasets: [
    {
      label: "역량",
      data: [
        radarScores.value.grade,
        radarScores.value.major,
        radarScores.value.attendance,
        radarScores.value.creativeActivity,
        radarScores.value.leadership,
        radarScores.value.subjectPerformance,
      ],
      backgroundColor: "#504FFB4D",
      borderColor: "transparent",
      borderWidth: 0,
      pointBackgroundColor: "transparent",
      pointBorderColor: "transparent",
      pointRadius: 0,
      pointHoverRadius: 0,
    },
  ],
}));

const radarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    r: {
      beginAtZero: true,
      min: 0,
      max: 100,
      ticks: {
        stepSize: 20,
        display: false,
      },
      grid: {
        display: false,
      },
      border: {
        display: false,
      },
      angleLines: {
        display: false,
      },
      pointLabels: {
        font: {
          size: 16,
          family: "Pretendard",
          weight: "500",
        },
        color: "#8A8A8A",
        padding: 15,
      },
    },
  },
  plugins: {
    legend: { display: false },
    tooltip: { enabled: false },
  },
};

// 생기부 점수
const myRecordScore = ref({
  total: null, // 합산 (300점 만점)
  average: null, // 평균 (100점 만점)
  academic: null,
  career: null,
  community: null,
});
const previousRecordScore = ref({
  total: null, // 합산 (300점 만점)
  average: null, // 평균 (100점 만점)
  academic: null,
  career: null,
  community: null,
});
const currentApplicantScore = ref({
  total: null, // 합산 (300점 만점)
  average: null, // 평균 (100점 만점)
  academic: null,
  career: null,
  community: null,
});

// 역량별 평가 텍스트 (API에서 로드)
const competencyEvaluations = ref({
  academicEvaluation:
    "교과 성취와 탐구 활동 기록이 지원구간 평균보다 높아 안정적입니다. 다만 전공 관련 심화 연결은 부족해, 탐구 보고서나 프로젝트를 구체화하면 더 강점이 됩니다.",
  careerEvaluation:
    "진로 활동은 다양하지만 지원구간 평균보다는 다소 낮습니다. 진로 독서나 동아리 활동을 전공 과목과 직접 연결하면, 학과 적합성을 강화할 수 있습니다.",
  communityEvaluation:
    "공동체 활동 참여는 있었으나 지원구간 평균보다 낮은 수준입니다. 단순 봉사 기록보다는, 협력 과정에서 본인의 역할·성과를 드러내는 서술을 강화하면 좋습니다.",
});

// 컨설턴트 코멘트 (API에서 로드)
const overallReview = ref(
  '"학업 역량은 지원구간 평균보다 안정적으로 높아 학업 기반이 튼튼합니다. 진로 역량은 다양한 탐색 경험이 있으나 전공과의 직접적 연결이 다소 부족해, 활동과 기록을 전공 중심으로 구체화하면 더 설득력이 높아집니다. 공동체 역량은 비교적 낮은 편으로, 단순 참여보다 협력 속에서 맡은 역할과 성과를 드러내는 것이 필요합니다. 전체적으로 학업을 기반으로 진로 적합성을 강화하고, 공동체 경험을 보완한다면 미대 입시에서 균형 잡힌 스토리로 발전할 수 있습니다."',
);

// 레이더 차트용 세부 역량 점수 (6개 항목)
const radarScores = ref({
  grade: 70, // 성적
  major: 70, // 전공
  attendance: 90, // 출결
  creativeActivity: 70, // 창체
  leadership: 65, // 리더십
  subjectPerformance: 75, // 세특
});

// 나의 생기부 점수 도넛 차트
const myScoreChartData = computed(() => ({
  labels: ["점수", "나머지"],
  datasets: [
    {
      data: [myRecordScore.value.total, 300 - myRecordScore.value.total],
      backgroundColor: ["#504FFB", "#EAEAEA"],
      borderWidth: 0,
    },
  ],
}));

// 전년도 합격생 도넛 차트
const previousScoreChartData = computed(() => ({
  labels: ["점수", "나머지"],
  datasets: [
    {
      data: [
        previousRecordScore.value.total,
        300 - previousRecordScore.value.total,
      ],
      backgroundColor: ["#40B6FF", "#EAEAEA"],
      borderWidth: 0,
    },
  ],
}));

// 현재 모의지원자 도넛 차트
const currentApplicantChartData = computed(() => ({
  labels: ["점수", "나머지"],
  datasets: [
    {
      data: [
        currentApplicantScore.value.total,
        300 - currentApplicantScore.value.total,
      ],
      backgroundColor: ["#FF5B02", "#EAEAEA"],
      borderWidth: 0,
    },
  ],
}));

// 모의지원자 데이터 유무 확인
const hasNoMockApplicants = computed(() => {
  return (
    currentApplicantScore.value.total === null ||
    currentApplicantScore.value.total === undefined
  );
});

// 전년도 합격생 대비 점수 차이
const previousScoreDiff = computed(() => {
  const my = myRecordScore.value.total;
  const prev = previousRecordScore.value.total;
  if (my === null || prev === null) return "-";
  const diff = my - prev;
  if (diff > 0) return `+${diff.toFixed(1)}점`;
  if (diff < 0) return `${diff.toFixed(1)}점`;
  return "0점";
});

// 모의지원자 대비 점수 차이
const currentApplicantScoreDiff = computed(() => {
  const my = myRecordScore.value.total;
  const curr = currentApplicantScore.value.total;
  if (my === null || curr === null) return "-";
  const diff = my - curr;
  if (diff > 0) return `+${diff.toFixed(1)}점`;
  if (diff < 0) return `${diff.toFixed(1)}점`;
  return "0점";
});

// 전년도 합격생 등급 구간 텍스트
const previousYearGradeRangeText = computed(() => {
  const py = previousYear.value;
  if (!py.maxScore && !py.minScore) return "합격생 평균 기준";

  const percentText = py.minScorePercent ? `${py.minScorePercent}%컷 ` : "";
  const maxGrade = py.maxScore ? py.maxScore.toFixed(2) : null;
  const minGrade = py.minScore ? py.minScore.toFixed(2) : null;

  // 둘 다 있으면 구간 표시, 하나만 있으면 해당 값만 표시
  if (maxGrade && minGrade) {
    return `합격생 ${percentText}구간 (전교과 ${maxGrade}~${minGrade}등급 기준)`;
  } else if (maxGrade) {
    return `합격생 ${percentText}구간 (전교과 ${maxGrade}등급 기준)`;
  } else if (minGrade) {
    return `합격생 ${percentText}구간 (전교과 ${minGrade}등급 기준)`;
  }
  return "합격생 평균 기준";
});

// 모의지원자 등급 구간 텍스트
const currentApplicantGradeRangeText = computed(() => {
  // 모의지원자는 등급 구간 데이터가 없으므로 평균 기준으로 표시
  return "모의지원자 평균 기준";
});

const scoreDonutOptions = {
  responsive: true,
  maintainAspectRatio: true,
  cutout: "70%",
  plugins: {
    legend: { display: false },
  },
};

// 막대 차트 비교
// 바 차트 데이터 - 3개의 바 (내 점수, 합격생 평균, 모의지원자 평균)
const scoreComparisonBarData = computed(() => ({
  labels: ["내 점수", "합격생의 평균점수", "모의지원자의 평균점수"],
  datasets: [
    {
      label: "내 점수",
      data: [myRecordScore.value.total, null, null],
      backgroundColor: "#345EF8",
      borderRadius: { topLeft: 4, topRight: 4 },
      barThickness: 107,
    },
    {
      label: "합격생의 평균점수",
      data: [null, previousRecordScore.value.total, null],
      backgroundColor: "#0088FF",
      borderRadius: { topLeft: 4, topRight: 4 },
      barThickness: 107,
    },
    {
      label: "모의지원자의 평균점수",
      data: [null, null, currentApplicantScore.value.total],
      backgroundColor: "#FF5B02",
      borderRadius: { topLeft: 4, topRight: 4 },
      barThickness: 107,
    },
  ],
}));

const scoreBarChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  datasets: {
    bar: {
      categoryPercentage: 0.95,
      barPercentage: 0.95,
    },
  },
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      enabled: true,
    },
  },
  scales: {
    x: {
      stacked: false,
      grid: {
        display: false,
      },
      ticks: {
        display: false,
      },
      border: {
        display: false,
      },
    },
    y: {
      beginAtZero: true,
      max: 300,
      ticks: {
        stepSize: 50,
        font: {
          family: "Pretendard",
          size: 12,
        },
        color: "#C8C8C8",
        padding: 10,
      },
      grid: {
        color: "#F0F0F0",
        drawBorder: false,
      },
      border: {
        display: false,
      },
    },
  },
  layout: {
    padding: {
      left: 0,
      right: 20,
      top: 20,
      bottom: 0,
    },
  },
};

// 평가 기준
// 5단계 평가기준 (색상 박스)
const evaluationCriteria = ref([
  {
    name: "매우 우수",
    description: "구체적이고 자기주도적 성찰까지 드러남",
    color: "#1144ff",
  },
  {
    name: "우수",
    description: "활동 내용과 결과가 구체적이며 연계성 뚜렷",
    color: "#4aea86",
  },
  {
    name: "양호",
    description: "참여 기록은 있으나 구체성이 부족",
    color: "#ffd83c",
  },
  {
    name: "보완 필요",
    description: "목표·성과가 모호하거나 일회성",
    color: "#ff9142",
  },
  {
    name: "미흡",
    description: "참여 흔적만 있고 성찰·연계성 없음",
    color: "#e85555",
  },
]);

// 점수를 등급 인덱스로 변환 (매우우수=0, 우수=1, 양호=2, 보완필요=3, 미흡=4)
// 전체 Part 통일 기준: 90/75/60/40
const scoreToSegment = (score) => {
  if (score >= 90) return 0; // 매우 우수
  if (score >= 75) return 1; // 우수
  if (score >= 60) return 2; // 양호
  if (score >= 40) return 3; // 보완필요
  return 4; // 미흡
};

// 역량별 슬라이더 (학업/진로/공동체) - 테이블 종합 평균과 동일하게
const competencySliders = computed(() => {
  // subjectCompetencySummary에서 숫자만 추출 (예: "74.7(양호)" → 74.7)
  const parseScore = (str) => {
    if (!str || str === '-') return 0;
    const match = str.match(/^[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  };

  return [
    {
      name: "학업 역량",
      score: parseScore(subjectEvaluationSummary.value.academic),
      activeSegment: scoreToSegment(parseScore(subjectEvaluationSummary.value.academic)),
    },
    {
      name: "진로 역량",
      score: parseScore(subjectEvaluationSummary.value.career),
      activeSegment: scoreToSegment(parseScore(subjectEvaluationSummary.value.career)),
    },
    {
      name: "공동체 역량",
      score: parseScore(subjectEvaluationSummary.value.community),
      activeSegment: scoreToSegment(parseScore(subjectEvaluationSummary.value.community)),
    },
  ];
});

// 과목별 평가 테이블 (API에서 로드)
const subjectEvaluations = ref([]);

// 점수를 표시 형식으로 변환 (85 → "85(우수)")
// 전체 Part 통일 기준: 90/75/60/40
const formatCompetencyScore = (score) => {
  if (score === null || score === undefined) return "-";
  const numScore = parseFloat(score);
  let grade = "";
  if (numScore >= 90) grade = "매우우수";
  else if (numScore >= 75) grade = "우수";
  else if (numScore >= 60) grade = "양호";
  else if (numScore >= 40) grade = "보완필요";
  else grade = "미흡";
  return `${numScore}(${grade})`;
};

// 종합 평균 (백엔드에서 계산된 값 사용)
const subjectEvaluationSummary = ref({
  academic: "-",
  career: "-",
  community: "-",
});

// 역량 상세
</script>

<style scoped>
/* 헤더 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 40px 0;
  border-bottom: 2px solid #e8e8e8;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.number-badge {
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
  letter-spacing: -4.32px;
  color: #504ffb;
  margin: 0;
}

.header-badge {
  background-color: #d6d6f8;
  border-radius: 99px;
  padding: 12px 24px;
  font-weight: 600;
  font-size: 20px;
  color: #504ffb;
}

/* 예측 결과 요약 */
.prediction-summary {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.prediction-diagnosis {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.summary-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 36px;
  line-height: 1.5;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
}

.summary-title .highlight {
  font-weight: 700;
  color: #1144ff;
}

.summary-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.6px;
  color: #000000;
  margin: 0;
}

/* 섹션 헤더 */
.section-header {
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
}

.section-header.with-icon {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.section-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #000000;
  margin: 0;
}

.section-notice {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -0.96px;
  color: #666666;
  margin: 20px 0 0 0;
}

/* 정량적 평가 */
.quantitative-evaluation {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.quantitative-notice {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #8a8a8a;
  margin: 0;
}

.comparison-row {
  display: flex;
  gap: 120px;
  align-items: flex-start;
}

.comparison-header {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-shrink: 0;
}

.comparison-number {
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

.comparison-header .comparison-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.chart-container {
  flex: 1;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.chart-header {
  background-color: #e6ebff;
  border-radius: 8px;
  padding: 16px 32px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.6px;
  color: #1144ff;
  text-align: center;
}

.chart-content {
  width: 100%;
  max-width: 664px;
  min-height: 260px;
  margin: 0 auto;
  padding: 20px 0;
}

.no-data-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  padding: 40px 20px;
  background: #f8f9fa;
  border-radius: 12px;
  text-align: center;
}

.no-data-message p {
  margin: 0;
  font-size: 16px;
  color: #666;
  line-height: 1.6;
}

.no-data-message .sub-message {
  margin-top: 8px;
  font-size: 14px;
  color: #999;
}

.comparison-label-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.comparison-label-row .comparison-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
}

.comparison-table-container {
  display: flex;
  border: 1px solid #e8e8e8;
}

.comparison-table-section {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-main-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.6px;
}

.table-main-header.blue {
  background-color: #e6ebff;
  color: #1144ff;
}

.table-main-header.red {
  background-color: #fff1f1;
  color: #e53b3b;
}

.table-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}

.comparison-table-section:last-child .table-grid {
  grid-template-columns: repeat(3, 1fr);
}

.table-sub-header {
  background-color: #fafbff;
  border-right: 1px solid #d8dffb;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.6px;
  color: #0f0f0f;
}

.comparison-table-section:last-child .table-sub-header {
  background-color: #fff9f9;
  border-right-color: #f0d6d6;
}

.table-sub-header.last {
  border-right: none;
}

.table-cell {
  background-color: #ffffff;
  border-right: 1px solid #e8e8e8;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.48px;
  color: #0f0f0f;
}

.table-cell.last {
  border-right: none;
}

.toggle-btn {
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  cursor: pointer;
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

/* 진단 콘텐츠 */
.diagnosis-content {
  display: flex;
  gap: 120px;
}

.grade-bars {
  flex-shrink: 0;
}

.grade-bars-image {
  width: 551px;
  height: 240px;
  object-fit: contain;
}

.grade-bar-row {
  display: flex;
  align-items: center;
  gap: 20px;
  height: 48px;
}

.grade-label {
  width: 40px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #0f0f0f;
}

.grade-bar {
  width: 361px;
  height: 48px;
  border-radius: 0;
  position: relative;
}

.grade-range {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  color: #666666;
}

/* 위치 차트 */
.position-chart {
  flex: 1;
  border-bottom: 1px solid #e8e8e8;
}

.position-header {
  display: flex;
}

.position-label {
  flex: 1;
  text-align: center;
  padding: 16px 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  color: #666666;
  background-color: #f8f8f8;
}

.position-label.active {
  color: #ffffff;
}

.position-body {
  display: flex;
  height: 200px;
}

.position-cell {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.position-marker {
  width: 143px;
  height: 143px;
}

.marker-icon {
  width: 100%;
  height: 100%;
}

/* 평가 설명 */
.evaluation-descriptions {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
}

.eval-desc-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.eval-desc-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.8;
  letter-spacing: -0.96px;
  color: #3a3a3a;
  margin: 0;
}

.eval-desc-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.8;
  letter-spacing: -0.96px;
  color: #3a3a3a;
  margin: 0;
}

/* 비교 섹션 */
.comparison-section {
  margin-top: 40px;
}

.comparison-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.label-number {
  width: 40px;
  height: 40px;
  background-color: #504ffb;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  color: #ffffff;
}

.label-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  color: #0f0f0f;
}

.comparison-chart-box {
  background-color: #f8f8f8;
  border-radius: 12px;
  padding: 30px;
}

.chart-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  text-align: center;
  margin-bottom: 20px;
  color: #0f0f0f;
}

.bar-chart-container {
  height: 300px;
}

/* 비교 테이블 */
.comparison-tables {
  display: flex;
  gap: 0;
}

.comparison-table {
  flex: 1;
}

.table-header {
  background-color: #f8f8f8;
  padding: 16px;
  text-align: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  color: #0f0f0f;
  border: 1px solid #e8e8e8;
}

.comparison-table table {
  width: 100%;
  border-collapse: collapse;
}

.comparison-table th,
.comparison-table td {
  padding: 16px;
  text-align: center;
  border: 1px solid #e8e8e8;
  font-family: "Pretendard", sans-serif;
  font-size: 16px;
}

.comparison-table th {
  background-color: #fafafa;
  font-weight: 600;
  color: #0f0f0f;
}

.comparison-table td {
  font-weight: 400;
  color: #666666;
}

/* 수상/봉사 */
.awards-volunteer-content {
  display: flex;
  gap: 20px;
}

.stat-card {
  flex: 1;
  background-color: #f9f9f9;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 30px;
  display: flex;
  gap: 80px;
}

.stat-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  flex-shrink: 0;
}

.stat-icon-box {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.stat-icon {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.stat-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -0.96px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.stat-chart {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.doughnut-wrapper {
  width: 240px;
  height: 240px;
  position: relative;
}

.doughnut-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 103px;
}

.center-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #8a8a8a;
}

.center-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #504ffb;
}

.stat-details {
  width: 100%;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-row.main {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 0;
}

.detail-row.main .detail-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
}

.detail-row.main .detail-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
}

.detail-row .detail-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #0f0f0f;
}

.detail-row .detail-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #0f0f0f;
}

/* 학생부 유형 */
.student-type {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* 학생부 유형 */
.student-type-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 40px;
  padding-right: 80px;
}

.type-info {
  display: flex;
  flex-direction: column;
  gap: 40px;
  flex-shrink: 0;
}

.type-header {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.type-title-row {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.type-intro {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.type-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #504ffb;
  margin: 0;
  white-space: nowrap;
}

.type-tags {
  margin-top: 10px;
  display: flex;
  gap: 8px;
}

.type-tag {
  padding: 10px;
  background-color: #eaeaea;
  border-radius: 8px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  white-space: nowrap;
}

.type-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 300;
  font-size: 16px;
  line-height: 1.6;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.radar-chart-container {
  width: 349px;
  height: 357px;
  flex-shrink: 0;
}

/* 역량 요약 */
.competency-summary {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.competency-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.competency-cards {
  display: flex;
  gap: 20px;
}

.competency-card {
  flex: 1;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.comp-subject {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  margin: 0;
  white-space: nowrap;
}

.comp-quote {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

/* 총점 정보 */
.total-score-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.total-score-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.tip-box {
  background-color: #eafeff;
  border: 1px solid #a9e4e7;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 20px;
  align-items: flex-start;
  height: 176px;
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

.tip-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 300;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

/* 생기부 점수 */
.record-score {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* 첫 번째 Row */
.record-score-top-row {
  display: flex;
  gap: 40px;
  align-items: flex-start;
  flex-wrap: wrap;
}

/* 나의 생기부 점수 */
.my-score-section {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.record-score-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.score-display-row {
  display: flex;
  gap: 40px;
  align-items: center;
}

.doughnut-wrapper {
  width: 342.457px;
  height: 342.457px;
  position: relative;
}

.doughnut-center-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.2;
}

.center-score-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 64px;
  line-height: 1.2;
  letter-spacing: -5.76px;
  color: #504ffb;
  white-space: nowrap;
}

.center-score-value.blue {
  color: #40b6ff;
}

.center-score-value.orange {
  color: #ff5b02;
}

.center-score-max {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #8a8a8a;
  white-space: nowrap;
}

.score-details-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.4;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  white-space: nowrap;
}

.score-details-text p {
  margin: 0;
}

/* 커스텀 바 차트 섹션 */
.bar-chart-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 430px;
}

.custom-bar-chart-container {
  width: 430px;
  height: 310px;
  display: flex;
  gap: 12px;
}

.y-axis-labels {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-top: 5px;
  padding-bottom: 5px;
  width: 40px;
}

.y-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 12px;
  color: #c8c8c8;
  text-align: right;
  line-height: 1;
}

.chart-area {
  flex: 1;
  position: relative;
  display: flex;
  align-items: flex-end;
}

.grid-lines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}

.grid-line-horizontal {
  width: 100%;
  height: 1px;
  background-color: #f0f0f0;
}

.grid-lines-vertical {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: space-between;
}

.grid-line-vertical {
  width: 1px;
  height: 100%;
  background-color: #f0f0f0;
}

.bars-container {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 12px;
  width: 100%;
  height: 100%;
  position: relative;
  z-index: 1;
}

.custom-bar {
  width: 107px;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
}

.bar-chart-legend {
  display: flex;
  gap: 24px;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-color {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1.2;
  color: #8c97a7;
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

/* 비교 정보 박스 */
.comparison-info-box {
  flex: 1;
  min-width: 300px;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-row-first {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: "Pretendard", sans-serif;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  white-space: nowrap;
}

.info-label {
  font-weight: 600;
  color: #0f0f0f;
}

.info-value {
  font-weight: 400;
  color: #0f0f0f;
}

.comparison-main-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #393939;
  margin: 0;
  white-space: nowrap;
}

.comparison-main-text .highlight-blue {
  color: #1144ff;
}

.comparison-avg-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #e85555;
  margin: 0;
  white-space: nowrap;
}

.comparison-note-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 1.2;
  letter-spacing: -1.17px;
  color: #8a8a8a;
  margin: 0;
  white-space: nowrap;
}

.comparison-divider {
  width: 100%;
  height: 1px;
  background-color: #e8e8e8;
}

.comparison-last-note-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

/* 두 번째 Row */
.record-score-bottom-row {
  display: flex;
  gap: 120px;
  align-items: flex-start;
}

.comparison-score-section {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.comparison-score-section--relative {
  position: relative;
}

.score-display-row--blur {
  filter: blur(4px);
  opacity: 0.5;
  pointer-events: none;
}

.no-applicant-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.no-applicant-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.95);
  padding: 24px 32px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.no-applicant-icon {
  font-size: 32px;
}

.no-applicant-message p {
  margin: 0;
  font-family: "Pretendard", sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #666;
  line-height: 1.5;
}

/* 과목별 역량 상세표 */
.detailed-evaluation {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* 제목 및 토글 */
.detailed-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
}

.detailed-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.detailed-toggle-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
}

.detailed-toggle-btn.rotated {
  transform: rotate(180deg);
}

.toggle-icon {
  width: 100%;
  height: 100%;
}

/* 첫 번째: 5단계 평가기준 (색상 박스) */
.evaluation-criteria-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.criteria-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -2.16px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.criteria-items-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.criteria-item-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.criteria-color-box {
  width: 12px;
  height: 12px;
  border-radius: 6px;
  flex-shrink: 0;
}

.criteria-name-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  white-space: nowrap;
}

.criteria-desc-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  white-space: nowrap;
}

/* 두 번째: 5단계 평가기준 (슬라이더) */
.evaluation-slider-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.slider-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -2.16px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.slider-section-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -2.16px;
  color: #8a8a8a;
  margin: 0;
}

/* 종합 점수 산출 박스 */
.calc-description-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
}

.calc-description-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.calc-description-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.8;
  letter-spacing: -0.96px;
  color: #3a3a3a;
  margin: 0;
  white-space: nowrap;
}

.calc-description-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

/* 역량별 슬라이더 */
.competency-slider-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.competency-slider-item {
  display: flex;
  gap: 80px;
  align-items: center;
}

.slider-label-area {
  display: flex;
  flex-direction: column;
  gap: 4px;
  justify-content: center;
  flex-shrink: 0;
}

.slider-competency-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
  width: 100px;
}

.slider-score-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #1144ff;
  margin: 0;
  white-space: nowrap;
}

.slider-bar-area {
  flex: 1;
}

.slider-segment-row {
  display: flex;
  align-items: stretch;
}

.slider-segment {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
  background-color: #f3f3f3;
  border-right: 2px solid #e8e8e8;
  transition: background-color 0.3s;
}

.slider-segment:last-child {
  border-right: none;
}

.slider-segment.active-segment.segment-0 {
  background-color: #59e698;
}

.slider-segment.active-segment.segment-1 {
  background-color: #26b5e2;
}

.slider-segment.active-segment.segment-2 {
  background-color: #ffc72d;
}

.slider-segment.active-segment.segment-3 {
  background-color: #ff7d45;
}

.slider-segment.active-segment.segment-4 {
  background-color: #ff2e31;
}

.segment-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  white-space: nowrap;
}

.segment-label.active-label {
  color: #ffffff;
}

/* 과목별 테이블 */
.subject-evaluation-table {
  border-top: 2px solid #e8e8e8;
  overflow: hidden;
}

.table-header-row {
  display: flex;
  background-color: #f7f8fb;
}

.table-header-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  white-space: nowrap;
}

.header-subject {
  width: 232px;
}

.header-academic {
  width: 586px;
}

.header-career {
  flex: 1;
}

.header-community {
  flex: 1;
}

.table-data-row {
  display: flex;
  background-color: #ffffff;
}

.table-data-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  border-bottom: 1px solid #e8e8e8;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #0f0f0f;
  white-space: nowrap;
}

.data-subject {
  width: 232px;
}

.data-academic {
  width: 586px;
}

.data-career {
  flex: 1;
}

.data-community {
  flex: 1;
}

.table-summary-row {
  display: flex;
  background-color: #f8f8ff;
}

.table-summary-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56px;
  border-bottom: 1px solid #e8e8e8;
  font-family: "Pretendard", sans-serif;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  white-space: nowrap;
}

.summary-subject {
  width: 232px;
  font-weight: 600;
  color: #1144ff;
}

.summary-academic,
.summary-career,
.summary-community {
  font-weight: 700;
  color: #0f0f0f;
}

.summary-academic {
  width: 586px;
}

.summary-career {
  flex: 1;
}

.summary-community {
  flex: 1;
}

.subject-table tr:last-child td {
  font-weight: 600;
  color: #0f0f0f;
}

/* 역량 상세 */
.competency-details {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 80px;
}

.competency-detail-card {
  background-color: #f7f8fb;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-header-row {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-icon-placeholder {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
}

.detail-badge-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.detail-badge {
  background-color: #3d3d6e;
  border-radius: 99px;
  padding: 10px 30px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #ffffff;
  white-space: nowrap;
}

.detail-score {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #504ffb;
  margin: 0;
}

.detail-content-box {
  background-color: #ffffff;
  border: 1px solid #e1e7ec;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-definition-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.def-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #0f0f0f;
  width: 90px;
  flex-shrink: 0;
  margin: 0;
}

.def-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #0f0f0f;
  white-space: nowrap;
  margin: 0;
}

.detail-eval-badge {
  background-color: #e2e5ff;
  border-radius: 99px;
  padding: 8px 20px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.96px;
  color: #1144ff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  width: fit-content;
}

.detail-eval-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -2.16px;
  color: #000000;
  white-space: nowrap;
  margin: 0;
}

.link-btn {
  background: none;
  border: none;
  color: #504ffb;
  cursor: pointer;
  font-family: "Pretendard", sans-serif;
  font-size: 16px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* 페이지 상단 마진 */

  /* 공통 섹션 타이틀 */
  .section-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.8px;
    color: #000000;
  }

  .section-header {
    padding: 20px 0;
  }

  .section-header.with-icon {
    padding: 20px 0;
  }

  .section-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -0.56px;
    color: #8a8a8a;
  }

  /* 예측 결과 요약 */
  .summary-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.5;
    letter-spacing: -0.96px;
    color: #000000;
  }

  .summary-title .highlight {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 24px;
    line-height: 1.5;
    letter-spacing: -0.96px;
    color: #1144ff;
  }

  .summary-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -0.64px;
    color: #3a3a3a;
  }

  /* 목표대학 합격예측 진단 */
  .prediction-diagnosis {
    gap: 20px;
  }

  .diagnosis-content {
    flex-direction: column;
    gap: 20px;
  }

  .grade-bars {
    width: 100%;
  }

  .grade-bars-image {
    width: 100%;
    height: auto;
  }

  .position-chart {
    width: 100%;
  }

  .position-header {
    display: flex;
    gap: 0;
  }

  .position-label {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px 8px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #0f0f0f;
    background-color: #f3f3f3;
  }

  .position-label.active {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #ffffff;
  }

  .position-body {
    height: 72px;
  }

  .position-cell {
    flex: 1;
    height: 72px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .position-marker {
    width: 52px;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .marker-icon {
    width: 52px;
    height: 52px;
  }

  /* 평가 설명 */
  .evaluation-descriptions {
    flex-direction: column;
    gap: 20px;
  }

  .eval-desc-box {
    gap: 4px;
  }

  .eval-desc-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.8;
    letter-spacing: -0.8px;
    color: #3a3a3a;
  }

  .eval-desc-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3a3a3a;
  }

  /* 정량적 평가 */
  .quantitative-evaluation {
    gap: 20px;
  }

  .quantitative-notice {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #8a8a8a;
  }

  .comparison-row {
    flex-direction: column;
    gap: 10px;
  }

  .comparison-header {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .comparison-number {
    width: 24px;
    height: 24px;
    border-radius: 4px;
    background-color: #504ffb;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -1.44px;
    color: #ffffff;
    flex-shrink: 0;
  }

  .comparison-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 18px;
    line-height: 1.2;
    letter-spacing: -0.72px;
    color: #0f0f0f;
  }

  .chart-container {
    width: 100%;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 12px;
    gap: 8px;
    display: flex;
    flex-direction: column;
  }

  .chart-header {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #1144ff;
    padding: 12px 20px;
    background-color: #e6ebff;
    text-align: center;
    border-radius: 6px;
  }

  .chart-content {
    padding: 10px 0;
  }

  .comparison-label-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .comparison-label-row .comparison-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 18px;
    line-height: 1.2;
    letter-spacing: -1.26px;
    color: #0f0f0f;
    flex: 1;
  }

  .comparison-table-container {
    flex-direction: column;
    gap: 0;
    border: 1px solid #e8e8e8;
    border-bottom: none;
  }

  .comparison-table-section {
    width: 100%;
  }

  .table-main-header {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.6px;
    padding: 0;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .table-main-header.blue {
    background-color: #e6ebff;
    color: #1144ff;
  }

  .table-main-header.red {
    background-color: #fff1f1;
    color: #e53b3b;
    border-top: 1px solid #e8e8e8;
  }

  .table-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
  }

  .table-sub-header {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.48px;
    color: #0f0f0f;
    padding: 0;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    border-bottom: 1px solid #e8e8e8;
    border-right: 1px solid #e8e8e8;
  }

  .comparison-table-section:first-child .table-sub-header {
    background-color: #fafbff;
  }

  .comparison-table-section:last-child .table-sub-header {
    background-color: #fff9f9;
  }

  .table-sub-header.last {
    border-right: none;
  }

  .table-cell {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.48px;
    color: #0f0f0f;
    padding: 0;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    background-color: #ffffff;
    border-bottom: 1px solid #e8e8e8;
    border-right: 1px solid #e8e8e8;
  }

  .table-cell.last {
    border-right: none;
  }

  /* 수상경력 및 봉사활동 */
  .awards-volunteer .section-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -2.16px;
    color: #000000;
  }

  .awards-volunteer-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .stat-card {
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 20px;
    background-color: #f9f9f9;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
  }

  .stat-info {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 10px;
  }

  .stat-icon-box {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .stat-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.72px;
    color: #000000;
    margin: 0;
    white-space: nowrap;
  }

  .stat-label br {
    display: none;
  }

  .stat-chart {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .doughnut-wrapper {
    width: 240px;
    height: 240px;
    position: relative;
  }

  .doughnut-center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 103px;
  }

  .center-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #8a8a8a;
  }

  .center-value {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 48px;
    line-height: 1.2;
    letter-spacing: -4.32px;
    color: #504ffb;
  }

  .stat-details {
    width: 100%;
    background-color: #ffffff;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .detail-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .detail-row.main {
    border-bottom: none;
    padding-bottom: 0;
    margin-bottom: 0;
  }

  .detail-row.main .detail-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
  }

  .detail-row.main .detail-value {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
  }

  .detail-row .detail-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -1.35px;
    color: #0f0f0f;
  }

  .detail-row .detail-value {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -1.35px;
    color: #0f0f0f;
  }

  /* 학생부 유형 진단구간 */
  .student-type {
    display: flex;
    flex-direction: column;
    gap: 40px;
  }

  .student-type .section-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.96px;
    color: #000000;
  }

  .student-type-content {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding-right: 0;
  }

  .type-info {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .type-header {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .type-title-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .type-intro {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -2.16px;
    color: #000000;
    margin: 0;
    white-space: nowrap;
  }

  .type-name {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -2.16px;
    color: #504ffb;
    margin: 0;
    white-space: nowrap;
  }

  .type-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .type-tag {
    padding: 10px;
    background-color: #eaeaea;
    border-radius: 8px;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #8a8a8a;
    white-space: nowrap;
  }

  .type-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 300;
    font-size: 15px;
    line-height: 1.6;
    letter-spacing: -0.6px;
    color: #0f0f0f;
    margin: 0;
    white-space: normal;
  }

  .radar-chart-container {
    width: 100%;
    height: auto;
    aspect-ratio: 400 / 409;
  }

  /* 주요 역량 */
  .competency-summary {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .competency-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.96px;
    color: #000000;
    margin: 0;
    white-space: normal;
  }

  .competency-cards {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .competency-card {
    flex: none;
    width: 100%;
    background-color: #f7f8fb;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .comp-subject {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
    margin: 0;
  }

  .comp-quote {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3a3a3a;
    margin: 0;
  }

  /* 학교생활기록부 총점 */
  .total-score-info {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .total-score-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.96px;
    color: #000000;
    margin: 0;
  }

  .tip-box {
    background-color: #eafeff;
    border: 1px solid #a9e4e7;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
    height: auto;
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
  }

  .tip-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 300;
    font-size: 15px;
    line-height: 1.6;
    letter-spacing: -1.35px;
    color: #0f0f0f;
    margin: 0;
  }

  .tip-text br {
    display: none;
  }

  /* 나의 생기부 점수 */
  .record-score {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .record-score .section-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.96px;
    color: #000000;
  }

  .record-score-top-row {
    display: flex;
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }

  .my-score-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .score-display-row {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    align-items: center;
  }

  .record-score .doughnut-wrapper {
    width: 215px;
    height: 215px;
    position: relative;
    flex-shrink: 0;
  }

  .doughnut-center-label {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.2;
  }

  .center-score-value {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 40px;
    line-height: 1.2;
    letter-spacing: -3.6px;
    color: #504ffb;
    white-space: nowrap;
  }

  .center-score-max {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #8a8a8a;
    white-space: nowrap;
  }

  .score-details-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 20px;
    line-height: 1.4;
    letter-spacing: -0.8px;
    color: #0f0f0f;
    white-space: nowrap;
  }

  /* 바 차트 섹션 */
  .bar-chart-section {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .custom-bar-chart-container {
    width: 100%;
    height: 280px;
    display: flex;
    gap: 8px;
  }

  .y-axis-labels {
    width: 28px;
    padding-top: 0;
    padding-bottom: 0;
  }

  .y-label {
    font-size: 11px;
  }

  .bars-container {
    gap: 16px;
  }

  .custom-bar {
    width: 80px;
  }

  .bar-chart-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: center;
  }

  .legend-item {
    gap: 6px;
  }

  .legend-color {
    width: 6px;
    height: 6px;
  }

  .legend-text {
    font-size: 11px;
  }

  /* 비교 정보 박스 */
  .comparison-info-box {
    flex: none;
    width: 100%;
    min-width: auto;
    background-color: #ffffff;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .info-row-first {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: "Pretendard", sans-serif;
    font-size: 18px;
    line-height: 1.2;
    letter-spacing: -1.62px;
  }

  .comparison-main-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #393939;
    margin: 0;
    white-space: normal;
  }

  .comparison-avg-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.2;
    letter-spacing: -1.62px;
    color: #e85555;
    margin: 0;
  }

  .comparison-note-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 13px;
    line-height: 1.2;
    letter-spacing: -1.17px;
    color: #8a8a8a;
    margin: 0;
  }

  .comparison-last-note-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 18px;
    line-height: 1.2;
    letter-spacing: -1.62px;
    color: #0f0f0f;
    margin: 0;
  }

  /* 두 번째 Row */
  .record-score-bottom-row {
    display: flex;
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }

  .comparison-score-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .no-applicant-message {
    padding: 16px 20px;
  }

  .no-applicant-icon {
    font-size: 24px;
  }

  .no-applicant-message p {
    font-size: 14px;
  }

  .record-score-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.96px;
    color: #000000;
    margin: 0;
    white-space: normal;
  }

  /* 과목별 역량 상세표 */
  .detailed-evaluation {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .detailed-header {
    padding: 20px 0;
  }

  .detailed-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.96px;
    color: #000000;
    margin: 0;
    white-space: normal;
  }

  .detailed-toggle-btn {
    width: 32px;
    height: 32px;
  }

  /* 5단계 평가기준 */
  .evaluation-criteria-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .criteria-section-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.6;
    letter-spacing: -0.64px;
    color: #000000;
    margin: 0;
  }

  .criteria-items-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .criteria-item-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .criteria-color-box {
    width: 12px;
    height: 12px;
    border-radius: 6px;
  }

  .criteria-name-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #0f0f0f;
    white-space: nowrap;
  }

  .criteria-desc-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.6;
    letter-spacing: -0.64px;
    color: #0f0f0f;
    white-space: normal;
  }

  /* 슬라이더 섹션 */
  .evaluation-slider-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .slider-section-title {
    display: none;
  }

  .slider-section-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -1.35px;
    color: #8a8a8a;
    margin: 0;
  }

  /* 종합 점수 산출 박스 */
  .calc-description-box {
    background-color: #f7f8fb;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
  }

  .calc-description-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.8;
    letter-spacing: -0.8px;
    color: #3a3a3a;
    margin: 0;
  }

  .calc-description-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3a3a3a;
    margin: 0;
  }

  /* 역량별 슬라이더 */
  .competency-slider-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .competency-slider-item {
    display: flex;
    gap: 20px;
    align-items: center;
  }

  .slider-label-area {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex-shrink: 0;
  }

  .slider-competency-name {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
    margin: 0;
    width: 100px;
  }

  .slider-score-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #1144ff;
    margin: 0;
  }

  .slider-segment {
    padding: 20px 0;
  }

  .segment-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 13px;
    line-height: 1.8;
    letter-spacing: -0.52px;
    color: #8a8a8a;
  }

  /* 과목별 테이블 */
  .subject-evaluation-table {
    border-top: 2px solid #e8e8e8;
    overflow-x: auto;
  }

  .table-header-row {
    display: flex;
    min-width: 475px;
  }

  .table-header-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 56px;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.4px;
    color: #0f0f0f;
  }

  .header-subject {
    width: 129px;
    flex-shrink: 0;
  }

  .header-academic {
    width: 138px;
    flex-shrink: 0;
  }

  .header-career {
    width: 104px;
    flex-shrink: 0;
  }

  .header-community {
    width: 104px;
    flex-shrink: 0;
  }

  .table-data-row {
    display: flex;
    min-width: 475px;
  }

  .table-data-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 56px;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
    color: #0f0f0f;
  }

  .data-subject {
    width: 129px;
    flex-shrink: 0;
  }

  .data-academic {
    width: 138px;
    flex-shrink: 0;
  }

  .data-career {
    width: 104px;
    flex-shrink: 0;
  }

  .data-community {
    width: 104px;
    flex-shrink: 0;
  }

  .table-summary-row {
    display: flex;
    min-width: 475px;
  }

  .table-summary-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 56px;
    font-family: "Pretendard", sans-serif;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
  }

  .summary-subject {
    width: 129px;
    flex-shrink: 0;
    font-weight: 600;
    color: #1144ff;
  }

  .summary-academic {
    width: 138px;
    flex-shrink: 0;
  }

  .summary-career {
    width: 104px;
    flex-shrink: 0;
  }

  .summary-community {
    width: 104px;
    flex-shrink: 0;
  }

  /* 역량별 상세 설명 */
  .competency-details {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-bottom: 40px;
  }

  .competency-detail-card {
    background-color: #f7f8fb;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .detail-header-row {
    display: flex;
    flex-direction: row;
    gap: 10px;
    align-items: center;
  }

  .detail-icon-placeholder {
    width: 60px;
    height: 60px;
    flex-shrink: 0;
  }

  .detail-badge-row {
    display: flex;
    gap: 20px;
    align-items: center;
  }

  .detail-badge {
    background-color: #3d3d6e;
    border-radius: 99px;
    padding: 6px 20px;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #ffffff;
    white-space: nowrap;
  }

  .detail-score {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -2.16px;
    color: #504ffb;
    margin: 0;
  }

  .detail-content-box {
    background-color: #ffffff;
    border: 1px solid #e1e7ec;
    border-radius: 20px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .detail-definition-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
    justify-content: center;
  }

  .def-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
    width: 60px;
    flex-shrink: 0;
    margin: 0;
  }

  .def-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.3;
    letter-spacing: -1.35px;
    color: #0f0f0f;
    white-space: normal;
    margin: 0;
  }

  .detail-eval-badge {
    background-color: #e2e5ff;
    border-radius: 99px;
    padding: 8px 20px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #1144ff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    width: fit-content;
  }

  .detail-eval-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -1.35px;
    color: #000000;
    white-space: normal;
    margin: 0;
  }
}
</style>
