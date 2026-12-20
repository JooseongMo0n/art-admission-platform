<template>
  <PageContainer>
    <!-- Page Header -->
    <ReportHeader
      icon="@/assets/icons/report-index-5.svg"
      page-number="5"
      title="Part 5. 지원학교별 맞춤 심화 분석"
    />

    <!-- 대학/학과 학종 인사이트 Section -->
    <CollapsibleSection
      :title="`${universityAnalysis.universityName || '대학'} ${universityAnalysis.department || ''} 학종 인사이트`"
      v-model="isInsightOpen"
      class="insight-section"
    >
      <div class="section-content">
        <p class="section-description">
          합격생 공통 패턴과 가점 요소 — 교수진이 실제로 중요하게 보는 평가 포인트를 한눈에 정리했습니다.
        </p>

        <!-- 1. 인재상 -->
        <div class="subsection">
          <div class="subsection-header">
            <div class="badge-number">1</div>
            <span class="subsection-label">인재상</span>
          </div>
          <div class="content-card">
            <div class="icon-placeholder">
              <img :src="talentIcon" alt="인재상 아이콘" />
            </div>
            <div class="card-text">
              <h3 class="card-title">인재상</h3>
              <p class="card-description">
                {{ universityAnalysis.universityName || '대학' }}은(는) 다음과 같은 인재상을 추구합니다.
              </p>
            </div>
          </div>
        </div>

        <!-- 핵심 인재상 -->
        <div class="subsection">
          <div class="core-talent-title">핵심 인재상</div>
          <div class="three-cards">
            <div
              v-for="(candidate, index) in schoolSpecificAnalysis.coreIdealCandidates"
              :key="index"
              class="talent-card"
            >
              <h3 class="talent-card-title">{{ candidate.title }}</h3>
              <p class="talent-card-text">{{ candidate.description }}</p>
            </div>
            <!-- 데이터 없을 때 기본 표시 -->
            <template v-if="!schoolSpecificAnalysis.coreIdealCandidates.length">
              <div class="talent-card">
                <h3 class="talent-card-title">-</h3>
                <p class="talent-card-text">데이터 없음</p>
              </div>
            </template>
          </div>
        </div>

        <!-- 2. 핵심 평가 요소 비율 -->
        <div class="subsection">
          <div class="subsection-header">
            <div class="badge-number">2</div>
            <span class="subsection-label">핵심 평가 요소 비율</span>
          </div>
          <div class="evaluation-ratio-container">
            <div class="chart-placeholder">
              <svg viewBox="0 0 200 200" class="doughnut-chart">
                <g v-for="(segment, index) in doughnutPaths" :key="index">
                  <path :d="segment.path" :fill="segment.color" stroke="white" stroke-width="2" />
                  <text
                    :x="segment.textX"
                    :y="segment.textY"
                    font-size="11"
                    font-weight="500"
                    :fill="segment.textColor"
                    text-anchor="middle"
                    dominant-baseline="middle">
                    <tspan :x="segment.textX" dy="-6">{{ segment.label }}</tspan>
                    <tspan :x="segment.textX" dy="14">{{ segment.value }}%</tspan>
                  </text>
                </g>
              </svg>
            </div>
            <div class="evaluation-description">
              <h3 class="evaluation-title">핵심 평가 요소 비율</h3>
              <div class="ratio-box">
                <p v-for="(item, index) in evaluationData" :key="index">{{ item.label }} {{ item.value }}%</p>
              </div>
              <div class="highlight-box">
                <p>{{ evaluationRatioHighlight }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. 가점·우대 요소 & 4. 합격생 공통 패턴 -->
        <div class="two-column-section">
          <div class="column">
            <div class="subsection-header">
              <div class="badge-number">3</div>
              <span class="subsection-label">가점 · 우대 요소</span>
            </div>
            <div class="list-card">
              <ul>
                <template v-if="schoolSpecificAnalysis.bonusFactors.length">
                  <li v-for="(factor, index) in schoolSpecificAnalysis.bonusFactors" :key="index">{{ factor }}</li>
                </template>
                <template v-else>
                  <li class="empty-message">이 학과는 특별한 가점·우대 요소가 명시되어 있지 않습니다.</li>
                </template>
              </ul>
            </div>
          </div>
          <div class="column">
            <div class="subsection-header">
              <div class="badge-number">4</div>
              <span class="subsection-label">합격생 공통 패턴</span>
            </div>
            <div class="pattern-card">
              <template v-if="hasAdmittedPatterns">
                <div class="pattern-row">
                  <span class="pattern-label">세특</span>
                  <span class="pattern-text">{{ schoolSpecificAnalysis.admittedPatterns.setak || '데이터 없음' }}</span>
                </div>
                <div class="pattern-row">
                  <span class="pattern-label">동아리</span>
                  <span class="pattern-text">{{ schoolSpecificAnalysis.admittedPatterns.club || '데이터 없음' }}</span>
                </div>
                <div class="pattern-row">
                  <span class="pattern-label">자율활동</span>
                  <span class="pattern-text">{{ schoolSpecificAnalysis.admittedPatterns.autonomous || '데이터 없음' }}</span>
                </div>
                <div class="pattern-row">
                  <span class="pattern-label">공통점</span>
                  <span class="pattern-text">{{ schoolSpecificAnalysis.admittedPatterns.commonPoint || '데이터 없음' }}</span>
                </div>
              </template>
              <template v-else>
                <div class="empty-pattern-message">합격생 공통 패턴 분석 데이터가 없습니다.</div>
              </template>
            </div>
          </div>
        </div>

        <!-- 5. 멘토 코멘트 -->
        <div class="subsection">
          <div class="subsection-header">
            <div class="badge-number">5</div>
            <span class="subsection-label">(학교/개인 맞춤형)멘토 코멘트</span>
          </div>
          <ConsultantComment>
            <template v-if="schoolSpecificAnalysis.mentorComment">
              <p v-for="(paragraph, idx) in schoolSpecificAnalysis.mentorComment.split('\n').filter(p => p.trim())" :key="idx">
                {{ paragraph }}
              </p>
            </template>
            <template v-else>
              <p>-</p>
            </template>
          </ConsultantComment>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 합격예측 심화 분석 Section -->
    <section class="analysis-section">
      <div class="analysis-section-header">
        <h2 class="analysis-section-title">합격예측 심화 분석</h2>
      </div>
      <div class="two-column-analysis">
  <!-- 왼쪽: 단순 성적분석 -->
  <div class="analysis-column">
    <div class="analysis-box">
      <div class="section-title-bar">
        <h3 class="analysis-title">단순 성적분석(객관적 지표)</h3>
      </div>

      <div class="analysis-content">
        <p class="analysis-description">
          {{ universityAnalysis.universityName || '대학' }}이(가) 제시하는 전형 환산점수 기준으로 산출한 결과입니다. 실제 전형에서는 면접·실기 등 추가 요소가 반영되지만, 현재는 교과 성적과 공개된 환산식을 적용하여 합격 가능 구간을 진단했습니다.
        </p>

        <!-- 5단계 등급 표시 -->
        <div class="grade-status-table">
          <div class="grade-status-header">
            <div
              v-for="(grade, index) in gradeStatusData"
              :key="index"
              class="grade-cell"
              :class="{ active: grade.active }"
              :style="grade.active ? { backgroundColor: grade.color } : {}"
            >
              {{ grade.label }}
            </div>
          </div>
          <div class="grade-status-body">
            <div
              v-for="(grade, index) in gradeStatusData"
              :key="index"
              class="grade-body-cell"
              :class="{ active: grade.active }"
            >
              <img
                v-if="grade.active"
                :src="passStampIcon"
                :alt="grade.label"
                class="status-icon"
                :style="getMarkerStyle(grade.color)"
              />
            </div>
          </div>
        </div>

        <!-- 전년도 합격생과 비교 차트 -->
        <div class="comparison-chart-box">
          <div class="comparison-chart-inner">
            <div class="comparison-chart-header">전년도 합격생과 비교</div>
            <div class="comparison-chart-content">
              <!-- 나의 내신성적 박스 -->
              <div class="my-grade-box">
                <p class="my-grade-label">나의 내신점수</p>
                <p class="my-grade-value">{{ gradeDistribution?.myGrade ? gradeDistribution.myGrade.toFixed(2) + '등급' : '-' }}</p>
              </div>

              <!-- 바 차트 (3개) -->
              <div class="comparison-bars">
                <div class="comparison-bar-item">
                  <p class="bar-grade-value">{{ previousYear?.minScore ? previousYear.minScore.toFixed(2) + '등급' : '-' }}</p>
                  <div class="comparison-bar" :style="{ height: getComparisonBarHeight('min') + 'px' }"></div>
                  <p class="bar-grade-label">전년도 최고</p>
                </div>
                <div class="comparison-bar-item">
                  <p class="bar-grade-value">{{ previousYear?.avgScore ? previousYear.avgScore.toFixed(2) + '등급' : '-' }}</p>
                  <div class="comparison-bar" :style="{ height: getComparisonBarHeight('avg') + 'px' }"></div>
                  <p class="bar-grade-label">전년도 평균</p>
                </div>
                <div class="comparison-bar-item">
                  <p class="bar-grade-value">{{ previousYear?.maxScore ? previousYear.maxScore.toFixed(2) + '등급' : '-' }}</p>
                  <div class="comparison-bar" :style="{ height: getComparisonBarHeight('max') + 'px' }"></div>
                  <p class="bar-grade-label">전년도 {{ previousYear?.minScorePercent || '70' }}%컷</p>
                </div>
                <!-- 점선 -->
                <div class="comparison-dashed-line"></div>
                <!-- 기준선 -->
                <div class="comparison-baseline"></div>
              </div>

            </div>
          </div>
        </div>

        <!-- 결과 박스 -->
        <div class="result-summary-box">
          <p class="result-text">
            <template v-if="schoolSpecificAnalysis.gradeAnalysisComment">
              {{ schoolSpecificAnalysis.gradeAnalysisComment }}
            </template>
            <template v-else-if="gradeDistribution?.myGrade && previousYear?.avgScore">
              {{ universityAnalysis.universityName }} {{ universityAnalysis.admissionType }} 전형 분석 결과,
              전년도 평균: {{ previousYear.avgScore.toFixed(2) }}등급 / 나의 내신: {{ gradeDistribution.myGrade.toFixed(2) }}등급<br>
              → {{ schoolSpecificAnalysis.passGradeLevel }} 구간
            </template>
            <template v-else>
              데이터가 충분하지 않아 분석을 수행할 수 없습니다.
            </template>
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- 오른쪽: 합격생의 생기부 패턴비교 -->
  <div class="analysis-column">
    <div class="analysis-box">
      <div class="section-title-bar">
        <h3 class="analysis-title">합격생의 생기부 패턴비교</h3>
      </div>

      <div class="analysis-content">
        <p class="analysis-description">
          이 대학은 합격생들이 공통적으로 강점을 보인 영역이 있습니다. 합격생 평균 패턴과 내 기록을 나란히 비교해 보세요.
        </p>

        <!-- 레이더 차트 -->
        <div class="radar-chart-container">
          <Radar :data="radarChartData" :options="radarOptions" />
        </div>

        <!-- 비교 결과 박스 -->
        <div class="pattern-comparison-box">
          <p class="pattern-text">
            "세특: 합격생 평균 {{ schoolSpecificAnalysis.comparisonScores.setekAvg }} / 내 점수 {{ schoolSpecificAnalysis.comparisonScores.setekMine }} ({{ schoolSpecificAnalysis.comparisonScores.setekDiff >= 0 ? '▲' : '△' }}{{ Math.abs(schoolSpecificAnalysis.comparisonScores.setekDiff) }})"<br>
            "동아리: 합격생 평균 {{ schoolSpecificAnalysis.comparisonScores.clubAvg }} / 내 점수 {{ schoolSpecificAnalysis.comparisonScores.clubMine }} ({{ schoolSpecificAnalysis.comparisonScores.clubDiff >= 0 ? '▲' : '△' }}{{ Math.abs(schoolSpecificAnalysis.comparisonScores.clubDiff) }})"<br>
            <template v-if="schoolSpecificAnalysis.scoreAnalysisComment">
              → 멘토 코멘트: "{{ schoolSpecificAnalysis.scoreAnalysisComment }}"
            </template>
            <template v-else>
              → 멘토 코멘트: 데이터 없음
            </template>
          </p>
        </div>
      </div>
    </div>
  </div>
      </div>
    </section>

    <!-- 성적 분포 심화 그래프 Section -->
    <CollapsibleSection
      title="성적 분포 심화 그래프"
      v-model="isGradeDistributionOpen"
      class="grade-distribution-section"
    >
      <!-- 설명 박스 -->
      <div class="distribution-description-box">
        <h3 class="distribution-description-title">실시간 미대입시 플랫폼 모의지원자 비교</h3>
        <p class="distribution-description-text">
          아래 그래프는 허수 범위를 제외한 유효 내신 등급(비정상 입력 제외)을 기준으로 집계한 결과입니다. 동일 학과 모의지원자들의 내신 등급 분포(1.0~5.0 구간)를 구분해, 각 구간별 지원자 수를 막대그래프로 시각화했습니다.<br>
          그래프는 실시간(10분 간격)으로 갱신되며, 회색 막대는 실시간 모의지원자의 등급 분포, 주황색 막대는 나의 내신 등급이 속한 구간, 파란색 막대는 전년도 합격생의 평균 등급 구간을 의미합니다.<br>
          <strong>단, 나의 성적이 허수 범위(비정상 입력 등)에 해당할 경우 그래프에는 표시되지 않습니다.</strong>
        </p>
      </div>

      <!-- 그래프와 범례 -->
      <div class="distribution-chart-wrapper">
        <!-- 왼쪽: 범례 -->
        <div class="distribution-legend">
          <div class="legend-item-row">
            <div class="legend-color-box gray"></div>
            <p class="legend-label">실시간 모의 지원자의 성적 분포</p>
          </div>
          <div class="legend-item-row">
            <div class="legend-color-box blue"></div>
            <p class="legend-label">전년도 합격선이 포함된 성적분포</p>
          </div>
          <div class="legend-item-row">
            <div class="legend-color-box orange"></div>
            <p class="legend-label">내 성적 위치 구간</p>
          </div>

          <!-- 통계 박스 1 -->
          <div class="stats-box">
            <p class="stats-label">모의 지원자</p>
            <div class="stats-values">
              <p class="no-data-text">데이터 없음</p>
            </div>
          </div>

          <!-- 통계 박스 2 -->
          <div class="stats-box">
            <p class="stats-label">전년도 합격선</p>
            <div class="stats-values">
              <template v-if="previousYear?.avgScore">
                <p class="stats-value">평균 <strong>{{ previousYear.avgScore.toFixed(2) }}</strong>등급</p>
                <p class="stats-value" v-if="previousYear.minScore">컷 <strong>{{ previousYear.minScore.toFixed(2) }}</strong>등급</p>
              </template>
              <template v-else>
                <p class="no-data-text">데이터 없음</p>
              </template>
            </div>
          </div>
        </div>

        <!-- 오른쪽: 막대 그래프 -->
        <div class="distribution-chart-container">
          <!-- 데이터 있을 때 -->
          <template v-if="distributionChartData && gradeDistributionBars.length > 0">
            <div class="grade-chart">
              <div class="grade-chart__y-label">(인원)</div>
              <div class="grade-chart__row">
                <div class="grade-chart__y-axis">
                  <span v-for="(label, idx) in yAxisLabels" :key="idx">{{ label }}</span>
                </div>
                <div class="grade-chart__content">
                  <div class="grade-chart__grid">
                    <div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div>
                  </div>
                  <div class="grade-chart__bars">
                    <div
                      v-for="(bar, index) in gradeDistributionBars"
                      :key="index"
                      class="grade-bar"
                      :class="bar.colorClass"
                      :style="{ '--h': bar.height }"
                    ></div>
                  </div>
                </div>
              </div>
              <div class="grade-chart__x-axis">
                <span v-for="(label, index) in distributionChartData.labels" :key="index">{{ label }}</span>
              </div>
            </div>
          </template>
          <!-- 데이터 없을 때 -->
          <div v-else class="no-data-message">
            <p>성적 분포 데이터가 없습니다.</p>
            <p class="no-data-sub">모의지원자가 충분히 모이면 표시됩니다.</p>
          </div>
        </div>
      </div>
    </CollapsibleSection>
    <CollapsibleSection
      :title="`${universityAnalysis.universityName || '대학'} ${universityAnalysis.department || ''} [수시전형] 모의지원 경쟁자 교차지원 표`"
      v-model="isCompetitorExpanded"
      class="competitor-section"
    >
      <div class="competitor-content">
        <!-- 설명 박스 -->
        <div class="competitor-description">
          <p>
            <strong>비슷한 지원자들의 선택을 실시간으로 확인해보세요! </strong><br>
            나와 <strong>같은 학교·같은 학과에 모의지원한 학생들이 함께 지원한 다른 대학과, 내신환산점 분포</strong>를 한눈에 비교할 수 있습니다. 실제 경쟁군의 지원 패턴을 참고해, <strong>지원 전략을 더 정확하게 세워보세요.</strong>
          </p>
        </div>

        <!-- 전형 단계 유형 안내 -->
        <div v-if="competitorMeta?.isMultiStage" class="stage-type-notice">
          <p><strong>이 전형은 단계별 선발 전형입니다.</strong> 1차 성적 통과자 대상으로 2차 실기 전형이 진행되므로, 모든 경쟁자 정보가 공개됩니다.</p>
        </div>

        <!-- 경쟁자 수 안내 -->
        <div class="competitor-stats" v-if="competitorMeta">
          <span class="stats-item">
            총 모의지원자: <strong>{{ competitorMeta.totalCompetitors }}명</strong>
          </span>
          <span v-if="!competitorMeta.isMultiStage && competitorMeta.dummyCount > 0" class="stats-item dummy-count">
            허수 지원자: <strong>{{ competitorMeta.dummyCount }}명</strong>
            <span class="tooltip">(?)<span class="tooltip-text">환산점수가 합격 가능 범위에 미치지 못하는 지원자입니다</span></span>
          </span>
        </div>

        <!-- 교차지원 표 -->
        <div class="competitor-table-container">
          <table class="competitor-table">
            <!-- 테이블 헤더 -->
            <thead>
              <tr>
                <th class="col-competitor">경쟁자</th>
                <th class="col-current-uni">현재 모의지원 대학</th>
                <th class="col-hongik-score highlight-green">{{ universityAnalysis.admissionType === 'regular' ? (universityAnalysis.universityName?.slice(0, 2) || '대학') + ' 환산점수' : '내신성적' }}</th>
                <th class="col-additional">추가 모의지원 1</th>
                <th class="col-score">환산점수 1</th>
                <th class="col-additional">추가 모의지원 2</th>
                <th class="col-score">환산점수 2</th>
                <th class="col-additional">추가 모의지원 3</th>
                <th class="col-score">환산점수 3</th>
              </tr>
            </thead>

            <!-- 테이블 바디 -->
            <tbody>
              <!-- 경쟁자 없는 경우 -->
              <tr v-if="!universityAnalysis.competitors || universityAnalysis.competitors.length === 0">
                <td colspan="9" class="no-data-cell">아직 같은 대학/학과에 모의지원한 다른 학생이 없습니다.</td>
              </tr>

              <!-- 동적 경쟁자 렌더링 -->
              <tr
                v-for="competitor in universityAnalysis.competitors"
                :key="competitor.reportId || competitor.studentId"
                :class="{ 'current-user-row': competitor.isSelf, 'dummy-row': competitor.isDummy && !competitor.isSelf }"
              >
                <!-- 경쟁자 명칭 -->
                <td class="col-competitor">
                  <template v-if="competitor.isSelf">현재 나</template>
                  <template v-else-if="competitor.isDummy">
                    {{ competitor.rank }}등 (허수)
                  </template>
                  <template v-else>
                    {{ competitor.rank }}등
                  </template>
                </td>

                <!-- 현재 모의지원 대학 -->
                <td class="col-current-uni">
                  {{ universityAnalysis.universityName }} / {{ universityAnalysis.department }}
                </td>

                <!-- 내신성적(수시) 또는 환산점수(정시) -->
                <td class="col-hongik-score highlight-green">
                  <template v-if="competitor.isSelf">
                    <!-- 수시: 내신 등급, 정시: 환산 점수 -->
                    <template v-if="universityAnalysis.admissionType === 'regular'">
                      {{ competitor.totalScore?.toFixed(0) || '-' }}
                    </template>
                    <template v-else>
                      {{ competitor.avgGrade ? competitor.avgGrade.toFixed(2) + '등급' : '-' }}
                    </template>
                    <span v-if="competitorMeta?.totalCompetitors">(총{{ competitorMeta.totalCompetitors }}명/{{ competitor.rank }}등)</span>
                  </template>
                  <template v-else-if="competitor.isInfoHidden">
                    <span class="info-hidden">정보 비공개</span>
                  </template>
                  <template v-else>
                    <!-- 수시: 내신 등급, 정시: 환산 점수 -->
                    <template v-if="universityAnalysis.admissionType === 'regular'">
                      {{ competitor.totalScore?.toFixed(0) || '-' }}
                    </template>
                    <template v-else>
                      {{ competitor.avgGrade ? competitor.avgGrade.toFixed(2) + '등급' : '-' }}
                    </template>
                  </template>
                </td>

                <!-- 추가 모의지원 1 -->
                <td class="col-additional">
                  <template v-if="competitor.isInfoHidden">-</template>
                  <template v-else-if="competitor.otherApplications?.[0]">
                    {{ competitor.otherApplications[0].universityName }} / {{ competitor.otherApplications[0].department }}
                  </template>
                  <template v-else>-</template>
                </td>
                <td class="col-score">-</td>

                <!-- 추가 모의지원 2 -->
                <td class="col-additional">
                  <template v-if="competitor.isInfoHidden">-</template>
                  <template v-else-if="competitor.otherApplications?.[1]">
                    {{ competitor.otherApplications[1].universityName }} / {{ competitor.otherApplications[1].department }}
                  </template>
                  <template v-else>-</template>
                </td>
                <td class="col-score">-</td>

                <!-- 추가 모의지원 3 -->
                <td class="col-additional">
                  <template v-if="competitor.isInfoHidden">-</template>
                  <template v-else-if="competitor.otherApplications?.[2]">
                    {{ competitor.otherApplications[2].universityName }} / {{ competitor.otherApplications[2].department }}
                  </template>
                  <template v-else>-</template>
                </td>
                <td class="col-score">-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </CollapsibleSection>

  <!-- 맞춤 가이드 섹션 -->
  <div class="custom-guide-section">
    <div class="guide-header">
      <h2 class="guide-title">맞춤 가이드 👍</h2>
    </div>

    <!-- 가이드 콘텐츠 -->
    <div class="guide-content">
      <!-- 합격생 패턴 비교 섹션 -->
      <CollapsibleSection
        :title="`${universityAnalysis.universityName || '대학'} ${universityAnalysis.department || ''} 합격생 패턴 VS 나의 기록 비교`"
        v-model="isPatternComparisonExpanded"
        class="pattern-comparison-section"
      >
        <div class="comparison-content">
          <div class="description-box-guide">
            <p>이 전공은 학생부종합전형에서 어떤 역량과 활동을 우선적으로 평가하는지를 안내합니다. 
            <br>  
            단순한 전공 소개가 아니라, 교수진이 실제로 중요하게 보는 학업·탐구·활동의 포인트를 기준으로 정리했습니다.</p>
          </div>

          <!-- 핵심 평가 요소 -->
          <h3 class="subsection-title-guide">핵심 평가 요소</h3>

          <div class="evaluation-grid">
            <div
              v-for="(item, index) in schoolSpecificAnalysis.coreEvaluationComparison"
              :key="index"
              class="evaluation-card-guide"
            >
              <div class="card-header-icon">
                <div class="icon-container-guide">
                  <img :src="getCoreEvaluationIcon(item.category)" :alt="item.category" />
                </div>
                <h4 class="card-title-icon">{{ item.category }}</h4>
              </div>
              <div class="card-body-detail">
                <div class="criteria-badge-teal">
                  <p>평가 기준 및 중요 요소</p>
                </div>
                <p class="criteria-content">{{ item.criteria || '데이터 없음' }}</p>
                <div class="insight-badge-blue">
                  <p>합격생 패턴 & 비교 인사이트</p>
                </div>
                <p class="insight-content" v-if="item.admittedPattern || item.myAnalysis">
                  <template v-if="item.admittedPattern">{{ item.admittedPattern }}</template>
                  <template v-if="item.admittedPattern && item.myAnalysis"> → </template>
                  <template v-if="item.myAnalysis">{{ item.myAnalysis }}</template>
                </p>
                <p class="insight-content" v-else>데이터 없음</p>
              </div>
            </div>
          </div>

          <!-- 비교과 요소 -->
          <h3 class="subsection-title-guide">비교과 요소</h3>
          
          <div class="extracurricular-grid">
            <div
              v-for="(item, index) in schoolSpecificAnalysis.extracurricularComparison"
              :key="index"
              class="extracurricular-card"
            >
              <h4 class="extracurricular-title">{{ item.category === '세특' ? '세부능력 및 특기사항(세특)' : item.category }}</h4>
              <div class="extracurricular-criteria">
                <span class="criteria-label">평가 기준 및 중요 요소</span>
                <span class="criteria-value">{{ item.criteria || '데이터 없음' }}</span>
              </div>
              <div class="extracurricular-insight-box">
                <p class="insight-box-title">합격생 패턴 & 비교 인사이트</p>
                <p class="insight-box-content" v-if="item.admittedPattern || item.myAnalysis">
                  <template v-if="item.admittedPattern">{{ item.admittedPattern }}</template>
                  <template v-if="item.admittedPattern && item.myAnalysis"> → </template>
                  <template v-if="item.myAnalysis">{{ item.myAnalysis }}</template>
                </p>
                <p class="insight-box-content" v-else>데이터 없음</p>
              </div>
            </div>
          </div>

          <!-- 합격생 공통 특징 -->
          <h3 class="subsection-title-guide">합격생 공통 특징</h3>

          <div class="common-features-grid">
            <div
              v-for="(item, index) in schoolSpecificAnalysis.admittedCommonTraits"
              :key="index"
              class="common-feature-card"
            >
              <h4 class="feature-title">{{ item.trait }}</h4>
              <div class="feature-criteria">
                <span class="criteria-label">평가 기준 및 중요 요소</span>
                <span class="criteria-value">{{ item.criteria || '데이터 없음' }}</span>
              </div>
              <div class="feature-insight-box">
                <p class="insight-box-title">합격생 패턴 & 비교 인사이트</p>
                <p class="insight-box-content" v-if="item.admittedPattern || item.myAnalysis">
                  <template v-if="item.admittedPattern">{{ item.admittedPattern }}</template>
                  <template v-if="item.admittedPattern && item.myAnalysis"> → </template>
                  <template v-if="item.myAnalysis">{{ item.myAnalysis }}</template>
                </p>
                <p class="insight-box-content" v-else>데이터 없음</p>
              </div>
            </div>
          </div>

          
        </div>
      </CollapsibleSection>
      <!-- 교육과정 특징 섹션 -->
      <CollapsibleSection
        title="교육과정 특징"
        v-model="isCurriculumExpanded"
        class="curriculum-section-nested"
      >
        <div class="curriculum-content">
        <!-- 설명 박스 -->
        <div class="description-box-guide">
          <p>교육과정은 입학 후 배우게 될 기초·심화 내용과 연결됩니다. 따라서 세특·자율·동아리 활동에서 어떤 교과 지식과 탐구 경험을 미리 준비했는지가 평가의 핵심이 됩니다.</p>
        </div>

        <!-- 1. 교육과정 관련 안내 -->
        <div class="curriculum-subsection">
          <div class="curriculum-header">
            <div class="badge-number">1</div>
            <span class="subsection-label">교육과정 관련 안내</span>
          </div>
          <p class="curriculum-intro">{{ schoolSpecificAnalysis.curriculum.departmentIntro || '-' }}</p>

          <!-- 4개 카드 그리드 (첫 번째 행) -->
          <div class="curriculum-cards-grid">
            <div class="curriculum-info-card">
              <h5 class="info-card-title">기초</h5>
              <p class="info-card-text">{{ schoolSpecificAnalysis.curriculum.modules?.basic || '-' }}</p>
            </div>
            <div class="curriculum-info-card">
              <h5 class="info-card-title">심화</h5>
              <p class="info-card-text">{{ schoolSpecificAnalysis.curriculum.modules?.advanced || '-' }}</p>
            </div>
            <div class="curriculum-info-card">
              <h5 class="info-card-title">연계 모듈</h5>
              <p class="info-card-text">{{ schoolSpecificAnalysis.curriculum.modules?.relatedModules || '-' }}</p>
            </div>
            <div class="curriculum-info-card">
              <h5 class="info-card-title">세부능력 및 특기사항(세특)</h5>
              <p class="info-card-text">{{ schoolSpecificAnalysis.curriculum.modules?.setak || '-' }}</p>
            </div>
          </div>
        </div>

        <!-- 2. 졸업 후 진로 방향 -->
        <div class="curriculum-subsection">
          <div class="curriculum-header">
            <div class="badge-number">2</div>
            <span class="subsection-label">졸업 후 진로 방향</span>
          </div>
          <p class="curriculum-intro">졸업 후 진로는 대학이 강조하는 교육 방향을 반영합니다. 교수들은 학생부를 볼 때, 해당 진로와 연결될 수 있는 탐구 경험·과목 선택·산출물을 어떻게 쌓았는지를 중요하게 봅니다.</p>
          
          <!-- 설명 박스 -->
          <div class="description-box-guide">
            <p>{{ universityAnalysis.department || '시각디자인' }}과 졸업생들은 다양한 산업으로 진출합니다.<br>하지만 학종 평가에서 중요한 건 직업 이름이 아니라, <strong>"그 진로와 연결된 탐구·프로젝트 경험이 학생부에 어떻게 드러나는가"</strong> 입니다.</p>
          </div>

          <!-- 진로 카드 (동적) -->
          <div class="career-cards-grid">
            <template v-if="schoolSpecificAnalysis.curriculum.careerPaths?.length">
              <div
                v-for="(career, index) in schoolSpecificAnalysis.curriculum.careerPaths"
                :key="index"
                class="curriculum-info-card"
              >
                <h5 class="info-card-title">{{ career.title }}</h5>
                <p class="info-card-text" v-html="career.description?.replace(/\n/g, '<br>')"></p>
              </div>
            </template>
            <!-- 데이터 없을 때 기본값 -->
            <template v-else>
              <div class="curriculum-info-card">
                <h5 class="info-card-title">-</h5>
                <p class="info-card-text">데이터 없음</p>
              </div>
            </template>
          </div>
        </div>

        <!-- 3. 전형 평가 포인트 -->
        <div class="curriculum-subsection">
          <div class="curriculum-header">
            <div class="badge-number">3</div>
            <span class="subsection-label">전형 평가 포인트</span>
          </div>
          <p class="curriculum-intro">{{ schoolSpecificAnalysis.curriculum.evaluationPoints || '-' }}</p>

          <!-- 평가 포인트 박스 -->
          <div class="evaluation-point-box">
            <div v-if="schoolSpecificAnalysis.curriculum?.evaluationHighlight" class="evaluation-highlight">
              <p v-html="schoolSpecificAnalysis.curriculum.evaluationHighlight.replace(/\n/g, '<br>')"></p>
            </div>
            <template v-if="schoolSpecificAnalysis.admittedCommonTraits?.length">
              <div
                v-for="(trait, index) in schoolSpecificAnalysis.admittedCommonTraits"
                :key="index"
                class="evaluation-detail-card"
              >
                <div class="trait-header">
                  <span class="detail-label">{{ trait.trait }}</span>
                  <span class="detail-criteria">{{ trait.criteria }}</span>
                </div>
                <div class="trait-content" v-if="trait.admittedPattern">
                  <p class="admitted-pattern" v-html="trait.admittedPattern?.replace(/\n/g, '<br>')"></p>
                </div>
              </div>
            </template>
            <template v-else>
              <div class="evaluation-detail-row">
                <span class="detail-label">-</span>
                <span class="detail-text">데이터 없음</span>
              </div>
            </template>
          </div>
        </div>

        <!-- 4. 멘토의 요약 -->
        <div class="curriculum-subsection">
          <div class="curriculum-header">
            <div class="badge-number">4</div>
            <span class="subsection-label">멘토의 요약</span>
          </div>
          
          <!-- 멘토 코멘트 박스 -->
          <ConsultantComment>
            <template v-if="schoolSpecificAnalysis.curriculum.mentorSummary">
              <p v-for="(line, idx) in schoolSpecificAnalysis.curriculum.mentorSummary.split('\n').filter(l => l.trim())" :key="idx">{{ line }}</p>
            </template>
            <template v-else>
              <p>-</p>
            </template>
          </ConsultantComment>
        </div>
      </div>
      </CollapsibleSection>
    </div>
    <!-- 홍익대 디자인학부 맞춤 추천 탐구 주제 키워드 섹션 -->
  </div>
  <CollapsibleSection
    :title="`${universityAnalysis.universityName || '대학'} ${universityAnalysis.department || ''} 맞춤 추천 탐구 주제 키워드`"
    v-model="isKeywordsExpanded"
  >
    <div class="keywords-research-content">
      <!-- 설명 박스 -->
      <div class="keywords-research-description">
        <p>합격생들이 탐구한 주제와 {{ universityAnalysis.universityName || '대학' }} {{ universityAnalysis.department || '' }} 교육과정에 맞춘 탐구 키워드를 제시합니다. 내 세특·동아리 기록과 연결해 확장해 보세요.</p>
      </div>

      <!-- 추천 탐구 키워드 -->
      <div class="keywords-research-tags-section">
        <h4 class="keywords-research-subtitle">추천 탐구 키워드</h4>
        <div class="keywords-research-tags">
          <template v-if="schoolSpecificAnalysis.recommendedKeywords.length">
            <span
              v-for="(keyword, index) in schoolSpecificAnalysis.recommendedKeywords"
              :key="index"
              class="keyword-research-tag"
            >{{ keyword }}</span>
          </template>
          <template v-else>
            <span class="keyword-research-tag">데이터 없음</span>
          </template>
        </div>
      </div>

      <!-- 아이콘 + 가이드 문구 -->
      <div class="keywords-research-guide">
        <div class="keywords-research-icon">
          <img :src="bookIcon" alt="가이드" />
        </div>
        <div class="keywords-research-guide-tags">
          <span class="guide-research-tag">"세특 기록 속에서 이 키워드와 맞닿는 부분을 찾아보세요."</span>
          <span class="guide-research-tag">"동아리·자율활동 경험을 어떤 키워드로 확장할 수 있을지 고민해 보는 게 중요합니다."</span>
          <!-- AI 생성 맞춤형 가이드 예시 -->
          <span
            v-for="(example, index) in schoolSpecificAnalysis.keywordGuideExamples"
            :key="index"
            class="guide-research-tag"
          >"{{ example.condition }}, {{ example.suggestion }}"</span>
          <span class="guide-research-tag highlight">"자세한 연결 방법은 지도 강사와 함께 점검하면 효과적입니다."</span>
        </div>
      </div>

      <!-- AI vs 컨설턴트 비교 섹션 -->
      <div class="ai-vs-consultant-section">
        <!-- AI 기반 진단의 강점 -->
        <div class="ai-vs-consultant-card">
          <div class="ai-vs-consultant-header">
            <h4 class="ai-vs-consultant-title">AI 기반 진단의 강점</h4>
            <div class="ai-vs-consultant-icon">
              <img :src="aiIcon" alt="AI" />
            </div>
          </div>
          <div class="ai-vs-consultant-white-box">
            <h5 class="ai-vs-consultant-box-title">AI 분석은 활동 기록에 나타난 키워드와 구조를 정량화합니다.</h5>
            <div class="ai-vs-consultant-list">
              <div class="ai-vs-consultant-item">
                <span class="ai-vs-consultant-label">객관적 지표화</span>
                <span class="ai-vs-consultant-text">학생부 기록을 자동 점수화해 편향을 최소화</span>
              </div>
              <div class="ai-vs-consultant-item">
                <span class="ai-vs-consultant-label">신속성</span>
                <span class="ai-vs-consultant-text">수백 건의 기록을 빠르게 분석</span>
              </div>
              <div class="ai-vs-consultant-item">
                <span class="ai-vs-consultant-label">비교 가능성</span>
                <span class="ai-vs-consultant-text">동일 기준으로 학생별 강·약점을 가시화</span>
              </div>
              <div class="ai-vs-consultant-highlight">
                <p>이처럼 AI는 빠르고 공정한 1차 진단 도구로서 유용합니다.</p>
              </div>
            </div>
          </div>
          <p class="ai-vs-consultant-limitation">다만 AI는 문장 속에 담긴 내면적 동기, 탐색 과정, 학문적 이해도와 같은<br>질적 맥락을 완전히 해석하기에는 제약이 있습니다.</p>
          <p class="ai-vs-consultant-limitation-sub">예컨대, 기록이 단순히 키워드만 포함했을 경우 실제 학생의 성찰 의도까지는 반영하기 어렵습니다.</p>
        </div>

        <!-- 전문 컨설턴트의 보완 가치 -->
        <div class="ai-vs-consultant-card">
          <div class="ai-vs-consultant-header">
            <h4 class="ai-vs-consultant-title">전문 컨설턴트의 보완 가치</h4>
            <div class="ai-vs-consultant-icon">
              <img :src="consultantIcon" alt="컨설턴트" />
            </div>
          </div>
          <div class="ai-vs-consultant-white-box grow">
            <h5 class="ai-vs-consultant-box-title">따라서 AI 분석 결과를 토대로, 전문 강사가 1:1 컨설팅을 진행하면</h5>
            <div class="ai-vs-consultant-list">
              <ul class="consultant-benefits-ul">
                <li>기록의 숨은 의미를 구체화</li>
                <li>대학이 선호하는 <strong>"성장 서사"</strong>로 재구성</li>
                <li>진로·학업·공동체 역량을 균형 있게 보강</li>
                <li>개인별 강점에 최적화된 맞춤형 전략 제시</li>
                <li>대학, 학과, 지원 전형별로 어떤 활동이 강점,약점으로 작용할지 실제 입시 맥락을 고려한 전략적 조언</li>
              </ul>
            </div>
            <div class="ai-vs-consultant-highlight">
              <p>같은 활동이라도 어디에 초점을 두느냐에 따라 결과는 달라집니다</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 하단 버튼 섹션 -->
    </div>
  </CollapsibleSection>
  <div class="keywords-research-bottom">
    <div class="keywords-research-buttons">
      <button class="keywords-research-button primary" @click="router.push('/ai/university-drawer')">
        <p>나의 대학서랍 (다른 학교 분석하기)</p>
      </button>
      <button class="keywords-research-button secondary" @click="router.push('/my-admission/ai-report-history')">
        <p>AI 리포트 히스토리</p>
      </button>
    </div>
     <div class="keywords-research-cta">
       <div class="keywords-research-badge-image">
         <img :src="ctaBadgeIcon" alt="합격의 결정타" />
       </div>
       <button class="keywords-research-cta-button">
         <p>전문강사 컨설팅 상담하기</p>
       </button>
     </div>
  </div>
  </PageContainer>

  <!-- 모의지원 경쟁자 교차지원 표 섹션 -->
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Radar, Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement
} from 'chart.js'
import ReportHeader from './components/ReportHeader.vue'
import CollapsibleSection from './components/CollapsibleSection.vue'
import PageContainer from './components/PageContainer.vue'
import ConsultantComment from './components/ConsultantComment.vue'
import { getFullReportData } from '@/utils/api'

const route = useRoute()
const router = useRouter()

// 대학 분석 데이터
const universityAnalysis = ref({
  universityName: '',
  department: '',
  admissionType: '',
  evaluationCriteria: [],
  previousYearStats: {},
  competitors: []
})

// 경쟁자 메타 정보 (전형 유형, 허수 수 등)
const competitorMeta = ref({
  stageType: 'SINGLE_STAGE',
  totalCompetitors: 0,
  dummyCount: 0,
  isMultiStage: false
})

// 성적 분포 데이터 (API에서 로드)
const gradeDistribution = ref(null)

// 레이더 차트용 세부 역량 점수 (6개 항목) - Part1과 동일
const radarScores = ref({
  grade: 70,              // 성적
  major: 70,              // 전공
  attendance: 90,         // 출결
  creativeActivity: 70,   // 창체
  leadership: 65,         // 리더십
  subjectPerformance: 75  // 세특
})

// 전년도 합격생 커트라인 데이터 (API에서 로드)
const previousYear = ref(null)

// Part5 지원학교별 맞춤 심화 분석 데이터
const schoolSpecificAnalysis = ref({
  // 1. 학종 인사이트
  coreIdealCandidates: [],
  bonusFactors: [],
  admittedPatterns: {
    setak: '',
    club: '',
    autonomous: '',
    commonPoint: ''
  },
  mentorComment: '',
  // 합격예측 심화 분석
  passGradeLevel: '가능',
  gradeAnalysisComment: '',
  radarChart: {
    academicAbility: 70,
    communityAbility: 70,
    creativity: 70,
    consistency: 70,
    leadership: 70,
    careerAbility: 70
  },
  admittedRadarChart: {
    academicAbility: 80,
    communityAbility: 85,
    creativity: 82,
    consistency: 88,
    leadership: 78,
    careerAbility: 85
  },
  comparisonScores: {
    setekAvg: 85,
    setekMine: 72,
    setekDiff: -13,
    clubAvg: 82,
    clubMine: 77,
    clubDiff: -5
  },
  scoreAnalysisComment: '',
  coreEvaluationComparison: [],
  extracurricularComparison: [],
  admittedCommonTraits: [],
  curriculum: {
    departmentIntro: '',
    modules: {
      basic: '',
      advanced: '',
      relatedModules: '',
      setak: ''
    },
    careerPaths: [],
    evaluationPoints: ''
  },
  recommendedKeywords: [],
  keywordGuideExamples: []
})

// 데이터 로드
const loadReportData = async () => {
  try {
    const reportId = route.params.id || route.query.reportId
    if (!reportId) return

    const response = await getFullReportData(reportId)
    if (response.data.success) {
      const data = response.data.data

      // 대학 분석 데이터 바인딩
      if (data.report) {
        universityAnalysis.value.universityName = data.report.universityName || ''
        universityAnalysis.value.department = data.report.department || ''
        universityAnalysis.value.admissionType = data.report.admissionType || ''
      }

      // 평가 기준 바인딩
      if (data.university?.evaluationCriteria) {
        universityAnalysis.value.evaluationCriteria = data.university.evaluationCriteria
      }

      // 전년도 통계 바인딩
      if (data.university?.previousYearStats) {
        universityAnalysis.value.previousYearStats = data.university.previousYearStats
      }

      // 경쟁자 데이터 바인딩
      if (data.competitors) {
        universityAnalysis.value.competitors = data.competitors
      }

      // 경쟁자 메타 정보 바인딩
      if (data.competitorMeta) {
        competitorMeta.value = {
          stageType: data.competitorMeta.stageType || 'SINGLE_STAGE',
          totalCompetitors: data.competitorMeta.totalCompetitors || 0,
          dummyCount: data.competitorMeta.dummyCount || 0,
          isMultiStage: data.competitorMeta.isMultiStage || false
        }
      }

      // 성적 분포 데이터 바인딩
      if (data.gradeDistribution) {
        gradeDistribution.value = data.gradeDistribution
      }

      // 전년도 합격생 커트라인 데이터 바인딩
      if (data.previousYear) {
        previousYear.value = data.previousYear
      }

      // 레이더 차트용 역량 점수 바인딩 (Part1과 동일한 데이터 소스)
      if (data.evaluationScore) {
        const evalScore = data.evaluationScore
        radarScores.value = {
          grade: evalScore.gradeScore || 70,
          major: evalScore.majorScore || 70,
          attendance: evalScore.attendanceScore || 90,
          creativeActivity: evalScore.creativeActivityScore || 70,
          leadership: evalScore.leadershipScore || 65,
          subjectPerformance: evalScore.subjectPerformanceScore || 75
        }
      }

      // Part5 지원학교별 맞춤 심화 분석 데이터 바인딩
      if (data.schoolSpecificAnalysis) {
        const ssa = data.schoolSpecificAnalysis

        // curriculum 데이터 변환 (백엔드 스키마 → 프론트엔드 구조)
        let curriculumData = schoolSpecificAnalysis.value.curriculum
        if (ssa.curriculum && typeof ssa.curriculum === 'object') {
          const c = ssa.curriculum
          curriculumData = {
            departmentIntro: typeof c.departmentIntro === 'string' ? c.departmentIntro : '',
            modules: {
              basic: Array.isArray(c.modules)
                ? c.modules.find(m => m.title?.includes('기초'))?.description || ''
                : (c.modules?.basic || ''),
              advanced: Array.isArray(c.modules)
                ? c.modules.find(m => m.title?.includes('심화') || m.title?.includes('전공'))?.description || ''
                : (c.modules?.advanced || ''),
              relatedModules: Array.isArray(c.modules)
                ? c.modules.find(m => m.title?.includes('연계') || m.title?.includes('융합'))?.description || ''
                : (c.modules?.relatedModules || ''),
              setak: Array.isArray(c.modules)
                ? c.modules.find(m => m.title?.includes('세특'))?.description || ''
                : (c.modules?.setak || '')
            },
            careerPaths: Array.isArray(c.careerPaths)
              ? c.careerPaths.map(cp => ({
                  title: cp.title || '',
                  description: cp.description || (cp.setekExample && cp.activityExample
                    ? `세특에: "${cp.setekExample}"\n자율/동아리에: "${cp.activityExample}"`
                    : (cp.setekExample || cp.activityExample || ''))
                }))
              : [],
            evaluationPoints: typeof c.evaluationPoints === 'string'
              ? c.evaluationPoints
              : (c.evaluationPoints?.overview || ''),
            mentorSummary: c.mentorSummary || ''
          }
        }

        schoolSpecificAnalysis.value = {
          coreIdealCandidates: ssa.coreIdealCandidates || [],
          bonusFactors: ssa.bonusFactors || [],
          admittedPatterns: ssa.admittedPatterns || { setak: '', club: '', autonomous: '', commonPoint: '' },
          mentorComment: ssa.mentorComment || '',
          passGradeLevel: ssa.passGradeLevel || '가능',
          gradeAnalysisComment: ssa.gradeAnalysisComment || '',
          radarChart: ssa.radarChart || schoolSpecificAnalysis.value.radarChart,
          admittedRadarChart: ssa.admittedRadarChart || schoolSpecificAnalysis.value.admittedRadarChart,
          comparisonScores: ssa.comparisonScores || schoolSpecificAnalysis.value.comparisonScores,
          scoreAnalysisComment: ssa.scoreAnalysisComment || '',
          coreEvaluationComparison: ssa.coreEvaluationComparison || [],
          extracurricularComparison: ssa.extracurricularComparison || [],
          admittedCommonTraits: ssa.admittedCommonTraits || [],
          curriculum: curriculumData,
          recommendedKeywords: ssa.recommendedKeywords || [],
          keywordGuideExamples: ssa.keywordGuideExamples || []
        }

        // gradeStatusData 업데이트 (passGradeLevel에 따라 active 상태 변경)
        const levelMap = { '원활': 0, '적정': 1, '가능': 2, '불안': 3, '위험': 4 }
        const activeIndex = levelMap[ssa.passGradeLevel] ?? 2
        gradeStatusData.value = gradeStatusData.value.map((grade, index) => ({
          ...grade,
          active: index === activeIndex
        }))

        // 평가 비율 데이터 바인딩 (도넛 차트용)
        if (ssa.evaluationRatios && ssa.evaluationRatios.length > 0) {
          // 기본 색상 팔레트 (color가 없을 때 사용)
          const defaultColors = ['#504FFB', '#7B78FF', '#9D9AFF', '#B8B5FF', '#D4D2FF']
          evaluationData.value = ssa.evaluationRatios.map((item, idx) => ({
            ...item,
            color: item.color || defaultColors[idx % defaultColors.length]
          }))
        }

        // 평가 비율 하이라이트 텍스트 바인딩
        if (ssa.evaluationRatioHighlight) {
          evaluationRatioHighlight.value = ssa.evaluationRatioHighlight
        }
      }
    }
  } catch (err) {
    console.error('Part5 대학분석 데이터 로드 실패:', err)
  }
}

onMounted(() => {
  loadReportData()
})

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement
)

// 둥근 모서리 육각형 그리드를 그리는 커스텀 플러그인
const roundedRadarPlugin = {
  id: 'roundedRadar',
  beforeDraw: (chart) => {
    const { ctx, scales } = chart
    const scale = scales.r
    if (!scale) return

    const centerX = scale.xCenter
    const centerY = scale.yCenter
    const ticks = scale.ticks
    const angleStep = (Math.PI * 2) / 6
    const startAngle = -Math.PI / 2

    ctx.save()

    // 각 눈금선마다 둥근 육각형 그리기
    ticks.forEach((tick, index) => {
      if (index === 0) return

      const radius = scale.getDistanceFromCenterForValue(tick.value)
      const points = []

      for (let i = 0; i < 6; i++) {
        const angle = startAngle + (angleStep * i)
        points.push({
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius
        })
      }

      ctx.beginPath()
      ctx.strokeStyle = index === ticks.length - 1 ? '#8A8A8A' : '#E8E8E8'
      ctx.lineWidth = index === ticks.length - 1 ? 2 : 1

      // 둥근 모서리로 육각형 그리기
      const cornerRadius = 15
      for (let i = 0; i < points.length; i++) {
        const curr = points[i]
        const next = points[(i + 1) % points.length]
        const prev = points[(i - 1 + points.length) % points.length]

        const dx1 = curr.x - prev.x
        const dy1 = curr.y - prev.y
        const dx2 = next.x - curr.x
        const dy2 = next.y - curr.y

        const len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1)
        const len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2)

        const ux1 = dx1 / len1
        const uy1 = dy1 / len1
        const ux2 = dx2 / len2
        const uy2 = dy2 / len2

        const r = Math.min(cornerRadius, len1 / 2, len2 / 2)
        const startX = curr.x - ux1 * r
        const startY = curr.y - uy1 * r
        const endX = curr.x + ux2 * r
        const endY = curr.y + uy2 * r

        if (i === 0) {
          ctx.moveTo(startX, startY)
        } else {
          ctx.lineTo(startX, startY)
        }

        ctx.arcTo(curr.x, curr.y, endX, endY, r)
      }

      ctx.closePath()
      ctx.stroke()
    })

    ctx.restore()
  }
}

ChartJS.register(roundedRadarPlugin)

// Placeholder images
const talentIcon = ref(new URL('@/assets/icons/graduation-cap-2.svg', import.meta.url).href);
const mentorImage = ref(new URL('@/assets/icons/advisor_character.svg', import.meta.url).href);
const expandIcon = ref(new URL('@/assets/icons/icon-arrow-up.svg', import.meta.url).href);
const passStampIcon = ref(new URL('@/assets/icons/pass-stamp.svg', import.meta.url).href);

// 등급 데이터 (합격 예측 단계)
const gradeStatusData = ref([
  { label: '원활', color: '#59E698', active: false },
  { label: '적정', color: '#25B5E2', active: true },
  { label: '가능', color: '#FFC72D', active: false },
  { label: '불안', color: '#FF7C45', active: false },
  { label: '위험', color: '#FF2D31', active: false }
])

// 현재 활성화된 등급의 색상 가져오기
const activeGradeColor = computed(() => {
  const activeGrade = gradeStatusData.value.find(grade => grade.active)
  return activeGrade ? activeGrade.color : '#25B5E2'
})

// 마커 아이콘 색상 스타일 반환 (CSS filter 사용)
const getMarkerStyle = (color) => {
  const colorFilters = {
    '#59E698': 'brightness(0) saturate(100%) invert(77%) sepia(45%) saturate(465%) hue-rotate(95deg) brightness(96%) contrast(91%)',
    '#25B5E2': 'brightness(0) saturate(100%) invert(60%) sepia(90%) saturate(400%) hue-rotate(165deg) brightness(95%) contrast(90%)',
    '#FFC72D': 'brightness(0) saturate(100%) invert(82%) sepia(45%) saturate(700%) hue-rotate(355deg) brightness(103%) contrast(102%)',
    '#FF7C45': 'brightness(0) saturate(100%) invert(60%) sepia(80%) saturate(600%) hue-rotate(340deg) brightness(100%) contrast(100%)',
    '#FF2D31': 'brightness(0) saturate(100%) invert(30%) sepia(95%) saturate(3000%) hue-rotate(345deg) brightness(100%) contrast(105%)'
  }
  return { filter: colorFilters[color] || 'none' }
}

// 비교 차트 바 높이 계산 (등급이 낮을수록(좋을수록) 높이가 높음)
// 1등급 = 200px, 4등급 = 50px 선형 보간
const getComparisonBarHeight = (type) => {
  const grade = type === 'max' ? previousYear.value?.maxScore
              : type === 'avg' ? previousYear.value?.avgScore
              : previousYear.value?.minScore
  if (!grade) return 100 // 기본값
  // 등급이 낮을수록(1에 가까울수록) 높이가 높음
  return Math.max(50, Math.min(200, 200 - (grade - 1) * 50))
}

// 도넛 차트 데이터
const evaluationData = ref([
  { label: '인성', value: 15, color: '#9D9AFF' },
  { label: '발전가능성', value: 25, color: '#7B78FF' },
  { label: '전공역량', value: 40, color: '#504FFB' },
  { label: '학업역량', value: 20, color: '#B8B5FF' }
])

// 평가 비율 하이라이트 텍스트
const evaluationRatioHighlight = ref('전공역량(40%)이 가장 큰 비중 → 세특·동아리·자율활동에서 전공 탐구 기록이 합격의 핵심')

// 합격생 공통 패턴 데이터 존재 여부
const hasAdmittedPatterns = computed(() => {
  const patterns = schoolSpecificAnalysis.value.admittedPatterns
  return patterns && (patterns.setak || patterns.club || patterns.autonomous || patterns.commonPoint)
})

// SVG 도넛 차트 경로 계산
const doughnutPaths = computed(() => {
  const centerX = 100
  const centerY = 100
  const outerRadius = 100
  const innerRadius = 50
  const gap = 0 // 각 섹션 사이 간격 (도 단위)
  let currentAngle = -90 // 12시 방향부터 시작

  return evaluationData.value.map((item, index) => {
    const angle = (item.value / 100) * 360
    const startAngle = currentAngle + gap
    const endAngle = currentAngle + angle - gap

    // 라디안으로 변환
    const startRad = (startAngle * Math.PI) / 180
    const endRad = (endAngle * Math.PI) / 180

    // 외부 호의 시작/끝 좌표
    const x1 = centerX + outerRadius * Math.cos(startRad)
    const y1 = centerY + outerRadius * Math.sin(startRad)
    const x2 = centerX + outerRadius * Math.cos(endRad)
    const y2 = centerY + outerRadius * Math.sin(endRad)

    // 내부 호의 시작/끝 좌표
    const x3 = centerX + innerRadius * Math.cos(endRad)
    const y3 = centerY + innerRadius * Math.sin(endRad)
    const x4 = centerX + innerRadius * Math.cos(startRad)
    const y4 = centerY + innerRadius * Math.sin(startRad)

    // 큰 호인지 판단 (180도 이상)
    const largeArc = angle > 180 ? 1 : 0

    // SVG path
    const path = `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`

    // 텍스트 위치 (중간 각도의 중간 반지름에 배치)
    const midAngle = (startAngle + endAngle) / 2
    const midRad = (midAngle * Math.PI) / 180
    const textRadius = (outerRadius + innerRadius) / 2
    const textX = centerX + textRadius * Math.cos(midRad)
    const textY = centerY + textRadius * Math.sin(midRad)

    currentAngle += angle

    return {
      path,
      color: item.color,
      label: item.label,
      value: item.value,
      textX,
      textY,
      textColor: item.color === '#504FFB' ? '#fff' : '#000'
    }
  })
})

// 레이더 차트 데이터 (나의 역량은 Part1과 동일한 radarScores 사용)
const radarChartData = computed(() => {
  const rs = radarScores.value
  const arc = schoolSpecificAnalysis.value.admittedRadarChart
  return {
    labels: ['성적', '전공', '출결', '창체', '리더십', '세특'],
    datasets: [{
      label: '나의 역량',
      data: [
        rs.grade,              // 성적
        rs.major,              // 전공
        rs.attendance,         // 출결
        rs.creativeActivity,   // 창체
        rs.leadership,         // 리더십
        rs.subjectPerformance  // 세특
      ],
      backgroundColor: '#504FFB4D',
      borderColor: 'transparent',
      borderWidth: 0,
      pointBackgroundColor: 'transparent',
      pointBorderColor: 'transparent',
      pointRadius: 0,
      pointHoverRadius: 0
    }, {
      label: '합격생 평균',
      data: [
        arc.academicAbility || 80,    // 성적 = 학업역량
        arc.careerAbility || 85,       // 전공 = 진로역량
        arc.consistency || 88,         // 출결 = 꾸준함/성실함
        arc.creativity || 82,          // 창체 = 창의성
        arc.leadership || 78,          // 리더십
        arc.communityAbility || 85     // 세특 = 공동체역량
      ],
      backgroundColor: '#67FFC24D',
      borderColor: 'transparent',
      borderWidth: 0,
      pointBackgroundColor: 'transparent',
      pointBorderColor: 'transparent',
      pointRadius: 0,
      pointHoverRadius: 0
    }]
  }
})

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
        display: false
      },
      grid: {
        display: false
      },
      border: {
        display: false
      },
      angleLines: {
        display: false
      },
      pointLabels: {
        font: {
          size: 16,
          family: 'Pretendard',
          weight: '500'
        },
        color: '#8A8A8A',
        padding: 15
      }
    }
  },
  plugins: {
    legend: { display: false },
    tooltip: { enabled: false }
  }
}

// 성적 분포 그래프 데이터 (API에서 로드)
const distributionChartData = computed(() => {
  const gd = gradeDistribution.value
  if (!gd || !gd.distribution || gd.distribution.every(d => d === 0)) {
    return null // 데이터 없음
  }

  // 각 구간별 색상 결정
  // 주황색: 나의 등급 구간, 파란색: 합격선 구간, 회색: 기타
  const backgroundColor = gd.distribution.map((_, index) => {
    if (index === gd.myGradeRangeIndex) return '#FF5B02' // 주황색 (나의 위치)
    if (gd.cutlineGradeRangeIndices?.includes(index)) return '#0088FF' // 파란색 (합격선)
    return '#C2C2C2' // 회색
  })

  return {
    labels: gd.labels,
    datasets: [{
      label: '인원',
      data: gd.distribution,
      backgroundColor,
      borderRadius: 6,
      barThickness: 60
    }]
  }
})

// Y축 최대값 (7의 배수로 올림하여 라벨 중복 방지)
const yAxisMax = computed(() => {
  if (!distributionChartData.value) return 7
  const maxData = Math.max(...distributionChartData.value.datasets[0].data)
  // 7의 배수로 올림 (최소 7)
  return Math.max(7, Math.ceil(maxData / 7) * 7)
})

// Y축 라벨 배열 (8개: max ~ 0, 중복 없음)
const yAxisLabels = computed(() => {
  const max = yAxisMax.value
  const step = max / 7
  return [
    max,
    Math.round(max - step),
    Math.round(max - step * 2),
    Math.round(max - step * 3),
    Math.round(max - step * 4),
    Math.round(max - step * 5),
    Math.round(max - step * 6),
    0
  ]
})

// 성적 분포 바 차트 데이터 (CSS 바용)
const gradeDistributionBars = computed(() => {
  if (!distributionChartData.value) return []

  const data = distributionChartData.value.datasets[0].data
  const colors = distributionChartData.value.datasets[0].backgroundColor
  const maxValue = yAxisMax.value // Y축 최대값 기준으로 높이 계산

  // 색상 코드를 CSS 클래스명으로 변환
  const colorClassMap = {
    '#C2C2C2': 'gray',
    '#0088FF': 'blue',
    '#FF5B02': 'orange'
  }

  return data.map((value, index) => ({
    height: `${(value / maxValue) * 100}%`,
    colorClass: colorClassMap[colors[index]] || 'gray'
  }))
})

const distributionChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      enabled: true
    }
  },
  scales: {
    x: {
      stacked: false,
      grid: {
        display: false
      },
      ticks: {
        font: {
          family: 'Pretendard',
          size: 16
        },
        color: '#3a3a3a'
      },
      border: {
        display: true,
        color: '#e8e8e8'
      }
    },
    y: {
      beginAtZero: true,
      max: 14,
      ticks: {
        stepSize: 2,
        font: {
          family: 'Pretendard',
          size: 16
        },
        color: '#3a3a3a',
        callback: function(value) {
          return value
        }
      },
      grid: {
        color: '#e8e8e8',
        drawBorder: false
      },
      border: {
        display: false
      },
      title: {
        display: true,
        text: '(인원)',
        font: {
          family: 'Pretendard',
          size: 16
        },
        color: '#3a3a3a',
        align: 'end',
        padding: { bottom: 10 }
      }
    }
  }
}

// Toggle states
const isInsightOpen = ref(true)
const isAnalysisOpen = ref(true)
const isGradeDistributionOpen = ref(true)
const isCompetitorExpanded = ref(true)
const isPatternComparisonExpanded = ref(true)
const isCurriculumExpanded = ref(true)
const isKeywordsExpanded = ref(true)

// 핵심 평가 요소 아이콘들
const academicIcon = new URL('@/assets/icons/academic-competency.svg', import.meta.url).href
const majorFitIcon = new URL('@/assets/icons/community-competency.svg', import.meta.url).href
const creativityIcon = new URL('@/assets/icons/career-competency.svg', import.meta.url).href
const communityIcon = new URL('@/assets/icons/major-competency.svg', import.meta.url).href

// 카테고리별 아이콘 매핑
const getCoreEvaluationIcon = (category) => {
  const iconMap = {
    '학업 역량': academicIcon,
    '전공적합성': majorFitIcon,
    '창의적탐구심': creativityIcon,
    '공동체 역량': communityIcon
  }
  return iconMap[category] || academicIcon
}

// 키워드 섹션 아이콘들
const bookIcon = new URL('@/assets/icons/keyword.svg', import.meta.url).href
const aiIcon = new URL('@/assets/icons/keyword-2.svg', import.meta.url).href
const consultantIcon = new URL('@/assets/icons/keyword-3.svg', import.meta.url).href
const ctaBadgeIcon = new URL('@/assets/placeholder.svg', import.meta.url).href
</script>

<style scoped>

/* Page Header */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40px 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.page-number {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-family: 'Pretendard', sans-serif;
  font-size: 48px;
  font-weight: 700;
}

.page-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 48px;
  font-weight: 700;
  color: #000000;
  margin: 0;
  letter-spacing: -2.88px;
}

.header-badge {
  background: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 24px;
  padding: 12px 24px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #0f0f0f;
}

/* Insight Section */

.section-title-bar {
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.section-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 32px;
  font-weight: 600;
  color: #000000;
  margin: 0;
  letter-spacing: -2.88px;
}

.section-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-description {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

/* Subsection */
.subsection {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.subsection-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge-number {
  width: 30px;
  height: 30px;
  background: #504ffb;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 500;
  letter-spacing: -1.8px;
}

.subsection-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -1.8px;
}

/* Content Card */
.content-card {
  background: white;
  border: 1px solid #504ffb;
  border-radius: 20px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.icon-placeholder {
  width: 60px;
  height: 60px;
  background: #ffe7ca;
  border-radius: 99px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-placeholder img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.card-text {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.card-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #0f0f0f;
  letter-spacing: -1.8px;
  line-height: 1.2;
  margin: 0;
}

.card-description {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -1.44px;
  margin: 0;
}

/* Core Talent Title */
.core-talent-title {
  background: #504ffb;
  border-radius: 8px;
  padding: 10px;
  text-align: center;
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: white;
  letter-spacing: -1.8px;
  line-height: 1.2;
}

/* Three Cards */
.three-cards {
  display: flex;
  gap: 10px;
}

.talent-card {
  flex: 1;
  background: white;
  border: 1px solid #504ffb;
  border-radius: 20px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.talent-card-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #0f0f0f;
  letter-spacing: -1.8px;
  line-height: 1.2;
  margin: 0;
}

.talent-card-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -1.44px;
  margin: 0;
}

/* Evaluation Ratio Container */
.evaluation-ratio-container {
  display: flex;
  gap: 20px;
}

.chart-placeholder {
  width: 240px;
  height: 240px;
  flex-shrink: 0;
}

.chart-placeholder img,
.chart-placeholder .doughnut-chart {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.doughnut-chart {
  font-family: 'Pretendard', sans-serif;
}

.evaluation-description {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.evaluation-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -0.72px;
  margin: 0;
}

.ratio-box {
  background: #f6f6f6;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 300;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -0.64px;
}

.ratio-box p {
  margin: 0;
}

.highlight-box {
  background: #edf2ff;
  border-radius: 8px;
  padding: 16px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -0.64px;
}

.highlight-box p {
  margin: 0;
}

/* Two Column Section */
.two-column-section {
  display: flex;
  gap: 80px;
}

.column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* List Card */
.list-card {
  background: white;
  border: 1px solid rgba(80, 79, 251, 0.34);
  border-radius: 10px;
  padding: 20px;
}

.list-card ul {
  margin: 0;
  padding-left: 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.6;
  list-style-type: disc;
}

.list-card li {
  margin-bottom: 0;
}

.list-card .empty-message {
  list-style: none;
  color: #666;
  font-size: 14px;
  margin-left: -20px;
}

.empty-pattern-message {
  color: #666;
  font-size: 14px;
  text-align: center;
  padding: 20px 0;
}

/* Pattern Card */
.pattern-card {
  background: white;
  border: 1px solid rgba(80, 79, 251, 0.34);
  border-radius: 10px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pattern-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.pattern-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #0f0f0f;
  letter-spacing: -0.4px;
  line-height: 1.2;
  flex-shrink: 0;
}

.pattern-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  letter-spacing: -1.44px;
}

/* Mentor Comment Box */
.mentor-comment-box {
  background: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 20px;
}

.mentor-image {
  width: 139px;
  height: 158px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
}

.mentor-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mentor-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mentor-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #1144ff;
  letter-spacing: -0.64px;
  margin: 0;
}

.mentor-content {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

/* 합격예측 심화 분석 Section */
.analysis-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
  margin-bottom: 40px;
}

.analysis-section-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 32px;
  font-weight: 600;
  color: #000000;
  letter-spacing: -1.28px;
  margin: 0;
}

.expand-btn {
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.expand-btn img {
  width: 100%;
  height: 100%;
}

.two-column-analysis {
  display: flex;
  gap: 40px;
}

.analysis-column {
  flex: 1;
}

.analysis-box {
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.analysis-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 32px;
  font-weight: 600;
  color: #000000;
  letter-spacing: -2.88px;
  margin: 0;
}

.analysis-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.analysis-description {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

/* 등급 상태 테이블 */
.grade-status-table {
  width: 100%;
}

.grade-status-header {
  display: flex;
}

.grade-cell {
  flex: 1;
  height: 56px;
  background: #f3f3f3;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -1.8px;
}

.grade-cell.active {
  color: white;
}

.grade-status-body {
  display: flex;
}

.grade-body-cell {
  flex: 1;
  height: 140px;
  background: white;
  border: 1px solid #e8e8e8;
  border-right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.grade-body-cell:last-child {
  border-right: 1px solid #e8e8e8;
}

.status-icon {
  width: 98px;
  height: 98px;
  object-fit: contain;
}

/* 전년도 합격생 비교 차트 */
.comparison-chart-box {
  background: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 30px;
}

.comparison-chart-inner {
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.comparison-chart-header {
  background: #e6ebff;
  border-radius: 8px;
  padding: 16px 32px;
  text-align: center;
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: #1144ff;
  letter-spacing: -0.6px;
}

.comparison-chart-content {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-height: 260px;
  padding: 20px 60px;
}

.my-grade-box {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(232, 85, 85, 0.08);
  border: 1px solid rgba(232, 85, 85, 0.42);
  border-radius: 4px;
  padding: 10px;
  width: 96px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  z-index: 2;
  line-height: 1.2;
}

.my-grade-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #e85555;
  letter-spacing: -1.35px;
  text-align: right;
  margin: 0;
}

.my-grade-value {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -1.35px;
  text-align: right;
  margin: 0;
}

.comparison-bars {
  display: flex;
  gap: 40px;
  align-items: flex-end;
  justify-content: center;
  position: relative;
  z-index: 1;
}

.comparison-bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.bar-grade-value {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -0.45px;
  text-align: center;
  margin: 0 0 4px 0;
}

.comparison-bar {
  width: 120px;
  background: linear-gradient(180deg, #528fff 0%, #325eff 100%);
  border-radius: 6px;
}

.bar-grade-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #8a8a8a;
  letter-spacing: -0.45px;
  text-align: center;
  margin: 16px 0 0 0;
}

.comparison-dashed-line {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 500px;
  height: 0;
  border-top: 2px dashed #e85555;
  z-index: 1;
  pointer-events: none;
}

.comparison-baseline {
  position: absolute;
  left: 50%;
  bottom: 34px;
  transform: translateX(-50%);
  width: 500px;
  height: 0;
  border-top: 2px solid #e8e8e8;
  z-index: 0;
}

/* 결과 요약 박스 */
.result-summary-box {
  background: #f8f8f8;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
}

.result-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -0.64px;
  margin: 0;
}

/* 레이더 차트 */
.radar-chart-container {
  width: 349px;
  height: 357px;
  flex-shrink: 0;
  margin: 0 auto;
  transform: translateX(-30px);
}

/* 패턴 비교 박스 */
.pattern-comparison-box {
  background: #f8f8f8;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
}

.pattern-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -0.64px;
  margin: 0;
}

/* 성적 분포 심화 그래프 Section */
.grade-distribution-section {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.distribution-description-box {
  background: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.distribution-description-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.72px;
  margin: 0;
}

.distribution-description-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

.distribution-description-text strong {
  font-weight: 700;
}

/* 그래프와 범례 */
.distribution-chart-wrapper {
  display: flex;
  gap: 40px;
}

/* 범례 */
.distribution-legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.legend-item-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.legend-color-box {
  width: 24px;
  height: 24px;
  border-radius: 5px;
  flex-shrink: 0;
}

.legend-color-box.gray {
  background: #c2c2c2;
}

.legend-color-box.blue {
  background: #0088ff;
}

.legend-color-box.orange {
  background: #ff5b02;
}

.legend-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

/* 통계 박스 */
.stats-box {
  background: rgba(232, 85, 85, 0.08);
  border: 1px solid rgba(232, 85, 85, 0.42);
  border-radius: 4px;
  padding: 10px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.stats-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #e85555;
  letter-spacing: -0.64px;
  margin: 0;
  flex-shrink: 0;
}

.stats-values {
  display: flex;
  flex-direction: column;
  gap: 0;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 300;
  color: #373737;
  line-height: 1.4;
  letter-spacing: -0.64px;
}

.stats-values p {
  margin: 0;
}

.value-label {
  font-weight: 500;
  color: #373737;
}

.no-data-text {
  color: #999;
  font-size: 14px;
  font-style: italic;
}

/* 그래프 */
.distribution-chart-container {
  width: 800px;
  height: 557px;
  padding-top: 80px;
}

/* 성적분포 차트 */
.grade-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  font-family: 'Pretendard', sans-serif;
}

.grade-chart__y-label {
  font-size: 12px;
  color: #000;
  margin-bottom: 8px;
}

.grade-chart__row {
  display: flex;
  flex: 1;
}

.grade-chart__y-axis {
  width: 30px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-end;
  padding-right: 8px;
  font-size: 12px;
  color: #000;
}

.grade-chart__content {
  flex: 1;
  position: relative;
}

.grade-chart__grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.grade-chart__grid div {
  height: 1px;
  background: #e8e8e8;
}

.grade-chart__bars {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  padding: 0 20px;
}

.grade-bar {
  width: 46px;
  height: var(--h);
}

.grade-bar.gray { background: #c2c2c2; }
.grade-bar.blue { background: #0088ff; }
.grade-bar.orange { background: #ff5b02; }

.grade-chart__x-axis {
  display: flex;
  justify-content: space-around;
  margin-left: 30px;
  padding: 12px 20px 0;
  font-size: 12px;
  color: #000;
}

.grade-chart__x-axis span {
  flex: 1;
  text-align: center;
  white-space: nowrap;
}

/* ===== 모의지원 경쟁자 교차지원 표 섹션 ===== */

/* 전형 단계 유형 안내 */
.stage-type-notice {
  background-color: #e7f3ff;
  border: 1px solid #b3d7ff;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 12px;
}

.stage-type-notice p {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  color: #1a5fb4;
  margin: 0;
  line-height: 1.5;
}

/* 경쟁자 수 통계 */
.competitor-stats {
  display: flex;
  gap: 20px;
  padding: 8px 0;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  color: #555;
}

.competitor-stats .stats-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.competitor-stats .stats-item strong {
  color: #333;
}

.competitor-stats .dummy-count {
  color: #888;
}

.competitor-stats .tooltip {
  position: relative;
  cursor: help;
  color: #999;
  margin-left: 4px;
}

.competitor-stats .tooltip .tooltip-text {
  visibility: hidden;
  position: absolute;
  bottom: 120%;
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  background-color: #333;
  color: #fff;
  font-size: 12px;
  padding: 8px;
  border-radius: 6px;
  text-align: center;
  z-index: 10;
}

.competitor-stats .tooltip:hover .tooltip-text {
  visibility: visible;
}

/* 허수 행 스타일 */
.competitor-table tbody tr.dummy-row {
  background-color: #f9f9f9;
  color: #999;
}

.competitor-table tbody tr.dummy-row td {
  font-style: italic;
}

/* 정보 비공개 표시 */
.info-hidden {
  color: #aaa;
  font-size: 13px;
  font-style: italic;
}

/* 데이터 없음 셀 */
.no-data-cell {
  text-align: center;
  padding: 40px 20px !important;
  color: #888;
  font-size: 14px;
}

/* 데이터 없음 메시지 (차트용) */
.no-data-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: #888;
  text-align: center;
}
.no-data-message p {
  margin: 0;
  font-size: 15px;
}
.no-data-message .no-data-sub {
  margin-top: 8px;
  font-size: 13px;
  color: #aaa;
}

.competitor-section-container {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.competitor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
  cursor: pointer;
}

.competitor-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 32px;
  font-weight: 600;
  color: #000000;
  line-height: 1.2;
  letter-spacing: -2.88px;
  margin: 0;
}

.toggle-btn-competitor {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-icon-competitor {
  width: 24px;
  height: 24px;
  transition: transform 0.3s ease;
}

.toggle-icon-competitor.rotated {
  transform: rotate(180deg);
}

.competitor-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.competitor-description {
  background-color: #f7f8fb;
  border: 1px solid #efeff4;
  border-radius: 12px;
  padding: 12px;
}

.competitor-description p {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

.competitor-description strong {
  font-weight: 700;
}

.competitor-table-container {
  width: 100%;
  overflow-x: auto;
  border-top: 2px solid #e8e8e8;
}

.competitor-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-family: 'Pretendard', sans-serif;
}

.competitor-table thead tr {
  background-color: #f7f8fb;
}

.competitor-table th {
  height: 56px;
  text-align: center;
  font-size: 20px;
  font-weight: 500;
  color: #0f0f0f;
  line-height: 1.2;
  letter-spacing: -0.4px;
  padding: 0 12px;
}

.competitor-table th.highlight-green {
  background-color: #dfffa3;
}

.competitor-table tbody tr {
  background-color: #ffffff;
}

.competitor-table tbody tr.current-user-row {
  background-color: #ffeae5;
}

.competitor-table tbody tr.current-user-row td {
  border-top: 2px solid #ff5c5c;
  border-bottom: 2px solid #ff5c5c;
}

.competitor-table tbody tr.current-user-row td:first-child {
  border-left: 2px solid #ff5c5c;
  border-top-left-radius: 12px;
  border-bottom-left-radius: 12px;
}

.competitor-table tbody tr.current-user-row td:last-child {
  border-right: 2px solid #ff5c5c;
  border-top-right-radius: 12px;
  border-bottom-right-radius: 12px;
}

.competitor-table td {
  height: 56px;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  color: #0f0f0f;
  line-height: 1.2;
  letter-spacing: -0.32px;
  padding: 0 12px;
  border-bottom: 1px solid #e8e8e8;
}

.competitor-table td.highlight-green {
  background-color: #f5ffe2;
}

.competitor-table .col-competitor {
  width: 122px;
}

.competitor-table .col-current-uni {
  width: 283px;
}

.competitor-table .col-hongik-score,
.competitor-table .col-additional,
.competitor-table .col-score {
  flex: 1;
  min-width: 120px;
}

/* ===== 맞춤 가이드 섹션 ===== */
.custom-guide-section {
  width: 100%;
}

.guide-header {
  background: linear-gradient(135deg, #5352e8 0%, #6b6af7 100%);
  border-radius: 8px 8px 0 0;
  padding: 16px 32px;
  width: 354px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.guide-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
  letter-spacing: -0.72px;
  margin: 0;
}

.guide-content {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 0 12px 12px 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 합격생 패턴 비교 섹션 */

.section-header-collapsible {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
  cursor: pointer;
}

.section-title-large {
  font-family: 'Pretendard', sans-serif;
  font-size: 32px;
  font-weight: 600;
  color: #000000;
  line-height: 1.2;
  letter-spacing: -1.28px;
  margin: 0;
}

.toggle-btn-guide {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.toggle-icon-guide {
  width: 32px;
  height: 32px;
  transition: transform 0.3s ease;
}

.toggle-icon-guide.rotated {
  transform: rotate(180deg);
}

.comparison-content {
  padding-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.description-box-guide {
  background-color: #f7f8fb;
  border: 1px solid #efeff4;
  border-radius: 12px;
  padding: 12px;
}

.description-box-guide p {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

.subsection-title-guide {
  font-family: 'Pretendard', sans-serif;
  font-size: 32px;
  font-weight: 600;
  color: #000000;
  line-height: 1.2;
  letter-spacing: -1.28px;
  margin: 0;
}

/* 평가 요소 그리드 */
.evaluation-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  width: 100%;
}

.evaluation-card-guide {
  background-color: #f7f8fb;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
}

.card-header-icon {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-container-guide {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-container-guide img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.card-title-icon {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.2;
  letter-spacing: -2.16px;
  margin: 0;
}

.card-body-detail {
  background-color: #ffffff;
  border: 1px solid #e1e7ec;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.criteria-badge-teal {
  background-color: rgba(169, 228, 231, 0.44);
  border-radius: 8px;
  padding: 8px 0;
  text-align: center;
}

.criteria-badge-teal p {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #00aca5;
  line-height: 1.2;
  letter-spacing: -0.8px;
  margin: 0;
}

.criteria-content {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -1.8px;
  margin: 0;
}

.insight-badge-blue {
  background-color: #e6ebff;
  border-radius: 8px;
  padding: 8px 0;
  text-align: center;
}

.insight-badge-blue p {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #1144ff;
  line-height: 1.2;
  letter-spacing: -0.8px;
  margin: 0;
}

.insight-content {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -1.8px;
  margin: 0;
}

/* 비교과 요소 그리드 */
.extracurricular-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  width: 100%;
}

.extracurricular-card {
  background-color: #f7f8fb;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.extracurricular-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.2;
  letter-spacing: -2.16px;
  margin: 0;
}

.extracurricular-criteria {
  display: flex;
  align-items: center;
  gap: 20px;
  line-height: 1.6;
  color: #393939;
}

.criteria-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -1.8px;
}

.criteria-value {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -1.44px;
}

.extracurricular-insight-box {
  background-color: #ffffff;
  border: 1px solid #1144ff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.insight-box-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #504ffb;
  line-height: 1.2;
  letter-spacing: -0.8px;
  margin: 0;
}

.insight-box-content {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.6;
  letter-spacing: -0.64px;
  margin: 0;
}

.insight-box-content strong {
  font-weight: 700;
}

/* 합격생 공통 특징 그리드 */
.common-features-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  width: 100%;
}

.common-feature-card {
  background-color: #f7f8fb;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.feature-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.2;
  letter-spacing: -2.16px;
  margin: 0;
}

.feature-criteria {
  display: flex;
  align-items: center;
  gap: 20px;
  line-height: 1.6;
  color: #393939;
}

.feature-insight-box {
  background-color: #ffffff;
  border: 1px solid #1144ff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* 교육과정 특징 섹션 */
.curriculum-content {
  padding-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.curriculum-subsection {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.curriculum-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.curriculum-intro {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

.curriculum-intro strong {
  font-weight: 700;
}

/* 교육과정 카드 그리드 */
.curriculum-cards-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.curriculum-cards-row-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.curriculum-info-card {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-card-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.72px;
  margin: 0;
}

.info-card-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

.info-card-text strong {
  font-weight: 700;
}

/* 진로 카드 */
.career-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

/* 평가 포인트 박스 */
.evaluation-point-box {
  background-color: #ffffff;
  border: 1px solid #1144ff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.evaluation-highlight {
  background-color: #e6ebff;
  border-radius: 12px;
  padding: 20px;
}

.evaluation-highlight p {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 500;
  color: #000000;
  line-height: 1.5;
  text-align: center;
  margin: 0;
}

.evaluation-detail-row {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 10px;
  color: #0f0f0f;
}

.detail-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.8px;
  flex-shrink: 0;
}

.detail-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.2;
  letter-spacing: -0.64px;
}

.detail-text strong {
  font-weight: 700;
}

/* 합격생 공통 특징 카드 */
.evaluation-detail-card {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  padding: 16px 20px;
  margin-top: 12px;
}

.trait-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
}

.detail-criteria {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  background: #f5f5f5;
  padding: 4px 10px;
  border-radius: 4px;
}

.trait-content {
  padding-left: 0;
}

.admitted-pattern {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  color: #333;
  line-height: 1.7;
  margin: 0;
}

/* 멘토 요약 박스 */
.mentor-summary-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 40px;
  align-items: flex-start;
}

.mentor-summary-image {
  width: 101px;
  height: 115px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
}

.mentor-summary-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mentor-summary-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mentor-summary-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #1144ff;
  line-height: 1.5;
  text-align: center;
  letter-spacing: -0.64px;
  margin: 0;
}

.mentor-summary-content {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

.mentor-summary-content strong {
  font-weight: 700;
}

/* 추천 탐구 키워드 섹션 */
.keywords-content {
  padding-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.keywords-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.keywords-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: #000000;
  line-height: 1.2;
  letter-spacing: -0.96px;
  margin: 0;
}

.keywords-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.keyword-tag {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 26px;
  padding: 10px 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 500;
  color: #0f0f0f;
  line-height: 1.8;
  letter-spacing: -0.72px;
}

/* 키워드 가이드 */
.keywords-guide {
  display: flex;
  gap: 30px;
  align-items: flex-start;
}

.keywords-icon {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
}

.keywords-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.keywords-research-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
  cursor: pointer;
}

.keywords-research-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 32px;
  font-weight: 600;
  color: #000000;
  line-height: 1.2;
  letter-spacing: -1.28px;
  margin: 0;
}

.keywords-research-toggle {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-arrow {
  width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

.toggle-arrow.rotated {
  transform: rotate(180deg);
}

.keywords-research-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
  width: 100%;
}

.keywords-research-description {
  background-color: #f7f8fb;
  border: 1px solid #efeff4;
  border-radius: 12px;
  padding: 12px;
  width: 100%;
}

.keywords-research-description p {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
}

.keywords-research-tags-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.keywords-research-subtitle {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 500;
  color: #0f0f0f;
  line-height: 1.2;
  letter-spacing: -2.16px;
  margin: 0;
}

.keywords-research-tags {
  display: flex;
  gap: 10px;
  flex-wrap: nowrap;
  align-items: flex-start;
}

.keyword-research-tag {
  background-color: #504ffb;
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.8;
  letter-spacing: -0.72px;
  white-space: nowrap;
  text-align: center;
}

.keywords-research-guide {
  display: flex;
  gap: 10px;
  width: 100%;
  align-items: flex-start;
}

.keywords-research-icon {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.keywords-research-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.keywords-research-guide-tags {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.guide-research-tag {
  background-color: #f4f6f9;
  padding: 10px 20px;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 400;
  color: #393939;
  line-height: 1.8;
  letter-spacing: -0.72px;
  text-align: center;
}

.guide-research-tag.highlight {
  color: #504ffb;
  font-weight: 600;
}

/* AI vs 컨설턴트 비교 섹션 */
.ai-vs-consultant-section {
  display: flex;
  gap: 40px;
  width: 100%;
}

.ai-vs-consultant-card {
  flex: 1;
  background-color: #f7f8fb;
  padding: 40px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ai-vs-consultant-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.ai-vs-consultant-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.2;
  letter-spacing: -2.16px;
  margin: 0;
}

.ai-vs-consultant-icon {
  width: 99px;
  height: 99px;
  flex-shrink: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ai-vs-consultant-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.ai-vs-consultant-white-box {
  background-color: white;
  border: 1px solid #e1e7ec;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ai-vs-consultant-white-box.grow {
  flex: 1;
}

.ai-vs-consultant-box-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.2;
  
  letter-spacing: -2.16px;
  margin: 0;
}

.ai-vs-consultant-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.ai-vs-consultant-item {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.ai-vs-consultant-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #1144ff;
  line-height: 1.5;
  letter-spacing: -0.32px;
  min-width: 90px;
  flex-shrink: 0;
}

.ai-vs-consultant-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #393939;
  line-height: 1.5;
  letter-spacing: -0.32px;
  flex: 1;
}

.ai-vs-consultant-highlight {
  background-color: #504ffb;
  border-radius: 4px;
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 54px;
  margin-top: auto;
}

.ai-vs-consultant-highlight p {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: white;
  line-height: 1.5;
  letter-spacing: -0.4px;
  text-align: center;
  margin: 0;
}

.ai-vs-consultant-limitation {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.5;
  letter-spacing: -2.16px;
  text-align: center;
  margin: 0;
}

.ai-vs-consultant-limitation-sub {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #504ffb;
  line-height: 1.5;
  letter-spacing: -0.32px;
  text-align: center;
  margin: 0;
}

.consultant-benefits-ul {
  list-style: disc;
  list-style-position: outside;
  padding-left: 16px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.consultant-benefits-ul li {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #393939;
  line-height: 1.6;
  letter-spacing: -0.32px;
}

.consultant-benefits-ul li::marker {
  font-size: 12px;
}

.consultant-benefits-ul strong {
  font-weight: 700;
}

/* 하단 버튼 섹션 */
.keywords-research-bottom {
  display: flex;
  flex-direction: column;
  gap: 40px;
  width: 100%;
}

.keywords-research-buttons {
  display: flex;
  gap: 10px;
  width: 100%;
}

.keywords-research-button {
  flex: 1;
  padding: 20px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.keywords-research-button.primary {
  background-color: #504ffb;
}

.keywords-research-button.primary:hover {
  opacity: 0.9;
}

.keywords-research-button.primary p {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: white;
  line-height: 1.2;
  letter-spacing: -2.16px;
  text-align: center;
  margin: 0;
}

.keywords-research-button.secondary {
  background-color: white;
  border: 1px solid #504ffb;
}

.keywords-research-button.secondary:hover {
  background-color: #f7f8fb;
}

.keywords-research-button.secondary p {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 600;
  color: #504ffb;
  line-height: 1.2;
  letter-spacing: -2.16px;
  text-align: center;
  margin: 0;
}

.keywords-research-cta {
  display: flex;
  flex-direction: column;
  gap: 9px;
  align-items: center;
  padding: 40px 0;
}

.keywords-research-badge-image {
  display: flex;
  align-items: center;
  justify-content: center;
  height: auto;
}

.keywords-research-badge-image img {
  display: block;
  height: auto;
  max-height: 52px;
  width: auto;
}

.keywords-research-cta-button {
  background-color: #345ef8;
  padding: 30px 80px;
  border-radius: 99px;
  border: none;
  cursor: pointer;
  box-shadow: 0px 30px 40px 0px rgba(42, 88, 255, 0.34);
  transition: all 0.3s ease;
}

.keywords-research-cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0px 35px 50px 0px rgba(42, 88, 255, 0.4);
}

.keywords-research-cta-button p {
  font-family: 'Pretendard', sans-serif;
  font-size: 36px;
  font-weight: 600;
  color: white;
  line-height: 1.2;
  letter-spacing: -3.24px;
  text-align: center;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* 페이지 상단 마진 */
  .page-container {
    margin-top: 40px;
  }

  /* 인재상 섹션 */
  .content-card {
    padding: 16px;
    gap: 10px;
  }

  .icon-placeholder {
    width: 60px;
    height: 60px;
  }

  .card-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -1.44px;
  }

  .card-description {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -1.26px;
  }


  .core-talent-title {
    font-size: 16px;
font-style: normal;
font-weight: 600;
line-height: 120%; /* 19.2px */
letter-spacing: -1.44px;
  }
  /* 핵심 인재상 3개 카드 */
  .three-cards {
    flex-direction: column;
    gap: 10px;
  }

  .talent-card {
    padding: 16px;
    gap: 4px;
  }

  .talent-card-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -1.44px;
  }

  .talent-card-text {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.56px;
  }

  /* 핵심 평가 요소 비율 섹션 */
  .evaluation-ratio-container {
    flex-direction: column;
    gap: 20px;
  }

  .chart-placeholder {
    width: 200px;
    height: 200px;
    align-self: left;
  }

  .evaluation-title {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .ratio-box {
    display: flex;
    gap: 10px;
    padding: 12px;
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .highlight-box {
    padding: 12px;
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  /* 가점·우대 요소 & 합격생 공통 패턴 섹션 */
  .two-column-section {
    flex-direction: column;
    gap: 20px;
  }

  .list-card {
    padding: 16px;
  }

  .list-card ul {
    font-size: 14px;
    line-height: 1.6;
  }

  .pattern-card {
    padding: 16px;
  }

  .pattern-row {
    gap: 10px;
  }

  .pattern-label {
    font-size: 15px;
    letter-spacing: -0.3px;
  }

  .pattern-text {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  /* 합격예측 심화 분석 섹션 */
  .two-column-analysis {
    flex-direction: column;
    gap: 20px;
  }

  .analysis-section-title{
    font-size: 24px;
font-style: normal;
font-weight: 600;
line-height: 120%; /* 28.8px */
letter-spacing: -2.16px;
  }

  .analysis-box {
    padding: 0;
    border: none;
    border-radius: 0;
    gap: 20px;
  }

  .analysis-title {
    font-size: 24px;
    letter-spacing: -2.16px;
  }

  .analysis-description {
    font-size: 14px;
    letter-spacing: -0.56px;
    line-height: 1.8;
  }

  .grade-cell {
    font-size: 14px;
    letter-spacing: -1.26px;
    height: 36px;
  }

  .grade-body-cell {
    height: 74px;
  }

  .status-icon {
    width: 50px;
    height: 50px;
  }

  .comparison-chart-box {
    padding: 16px;
  }

  .comparison-chart-inner {
    padding: 16px;
    gap: 10px;
    overflow: hidden;
  }

  .comparison-chart-header {
    padding: 12px 20px;
    font-size: 16px;
    letter-spacing: -0.48px;
  }

  .comparison-chart-content {
    min-height: 180px;
    padding: 16px 30px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .my-grade-box {
    position: relative;
    left: auto;
    top: auto;
    transform: none;
    width: auto;
    padding: 8px 12px;
    margin-bottom: 16px;
    flex-direction: row;
    gap: 8px;
  }

  .my-grade-label,
  .my-grade-value {
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .comparison-bars {
    gap: 16px;
  }

  .comparison-bar {
    width: 60px;
  }

  .comparison-bar-item .comparison-bar {
    height: auto !important;
  }

  .comparison-bar-item:nth-child(1) .comparison-bar {
    height: 100px !important;
  }
  .comparison-bar-item:nth-child(2) .comparison-bar {
    height: 80px !important;
  }
  .comparison-bar-item:nth-child(3) .comparison-bar {
    height: 60px !important;
  }

  .bar-grade-value,
  .bar-grade-label {
    font-size: 12px;
    letter-spacing: -0.36px;
  }

  .bar-grade-label {
    margin: 10px 0 0 0;
  }

  .comparison-dashed-line {
    width: 280px;
    top: 60%;
  }

  .comparison-baseline {
    width: 280px;
    bottom: 24px;
  }

  .result-summary-box {
    padding: 12px;
  }

  .result-text {
    font-size: 14px;
    letter-spacing: -0.56px;
    line-height: 1.5;
  }

  .pattern-comparison-box {
    padding: 12px;
  }

  .radar-chart-container {
    width: 100%;
    max-width: 360px;
    height: auto;
    margin: 0 auto;
    transform: none;
  }

  /* 성적 분포 심화 그래프 섹션 */
  .grade-distribution-section {
    gap: 20px;
  }

  .distribution-description-box {
    padding: 20px;
    border: 1px solid #e8e8e8;
  }

  .distribution-description-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .distribution-description-text {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.6px;
  }

  .distribution-chart-wrapper {
    flex-direction: column;
    gap: 20px;
  }

  .distribution-legend {
    gap: 0px;
  }

  .legend-item-row {
    gap: 4px;
  }

  .legend-color-box {
    width: 16px;
    height: 16px;
    border-radius: 5px;
  }

  .legend-label {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.56px;
  }

  .stats-box {
    display: none;
  }

  .distribution-chart-container {
    width: 100%;
    height: 280px;
    padding-top: 0;
  }

  /* 성적분포 차트 모바일 */
  .grade-chart__y-label {
    font-size: 9px;
    margin-bottom: 4px;
  }

  .grade-chart__y-axis {
    width: 20px;
    font-size: 9px;
    padding-right: 4px;
  }

  .grade-chart__bars {
    padding: 0 4px;
  }

  .grade-bar {
    width: 24px;
  }

  .grade-chart__x-axis {
    margin-left: 20px;
    padding: 6px 4px 0;
    font-size: 8px;
  }

  .grade-chart__x-axis span {
    flex: 1;
  }

  /* 교차지원 표 섹션 */
  .competitor-content {
    gap: 20px;
  }

  .competitor-description {
    padding: 12px;
  }

  .competitor-description p {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .competitor-table-container {
    border-top: 2px solid #e8e8e8;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .competitor-table {
    min-width: 100%;
  }

  /* 모바일에서 모든 컬럼 표시 (가로 스크롤) */
  .competitor-table th,
  .competitor-table td {
    font-size: 16px;
    letter-spacing: -0.32px;
    white-space: nowrap;
  }

  .competitor-table th {
    font-size: 16px;
    font-weight: 500;
    letter-spacing: -0.32px;
  }

  /* 컬럼 최소 너비 설정 */
  .competitor-table .col-competitor {
    min-width: 100px;
  }

  .competitor-table .col-current-uni {
    min-width: 200px;
  }

  .competitor-table .col-hongik-score,
  .competitor-table .col-additional,
  .competitor-table .col-score {
    min-width: 120px;
  }

  /* 현재 나 행 스타일 */
  .competitor-table tbody tr.current-user-row {
    background-color: #ffeae5;
  }

  .competitor-table tbody tr.current-user-row td {
    border-top: 2px solid #ff5c5c;
    border-bottom: 2px solid #ff5c5c;
  }

  .competitor-table tbody tr.current-user-row td:first-child {
    border-left: 2px solid #ff5c5c;
    border-radius: 8px 0 0 8px;
  }

  .competitor-table tbody tr.current-user-row td:last-child {
    border-right: 2px solid #ff5c5c;
    border-radius: 0 8px 8px 0;
  }

  /* 맞춤 가이드 섹션 */
  .guide-header {
    width: 50%;
    padding: 14px 20px;
    border-radius: 8px 8px 0 0;
  }

  .guide-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.54px;
  }

  .guide-content {
    padding: 20px;
    gap: 20px;
  }

  .comparison-content {
    padding: 0;
    gap: 20px;
  }

  .description-box-guide {
    padding: 12px;
  }

  .description-box-guide p {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.56px;
  }

  .subsection-title-guide {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.96px;
  }

  /* 평가 요소 그리드 - 2컬럼에서 1컬럼으로 */
  .evaluation-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .evaluation-card-guide {
    padding: 16px;
    gap: 10px;
  }

  .card-header-icon {
    gap: 10px;
  }

  .icon-container-guide {
    width: 60px;
    height: 60px;
  }

  .card-title-icon {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .card-body-detail {
    padding: 16px;
    gap: 20px;
  }

  .criteria-badge-teal {
    padding: 8px 0;
  }

  .criteria-badge-teal p {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.64px;
  }

  .criteria-content {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -1.35px;
  }

  .insight-badge-blue {
    padding: 8px 0;
  }

  .insight-badge-blue p {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.64px;
  }

  .insight-content {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -1.35px;
  }

  /* 비교과 요소 섹션 */
  .extracurricular-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .extracurricular-card {
    padding: 20px;
    gap: 10px;
  }

  .extracurricular-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .extracurricular-criteria {
    gap: 20px;
  }

  .criteria-label {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -1.44px;
  }

  .criteria-value {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 500;
    letter-spacing: -1.44px;
  }

  .extracurricular-insight-box {
    padding: 12px;
    gap: 10px;
  }

  .insight-box-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.64px;
  }

  .insight-box-content {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.6;
    letter-spacing: -0.56px;
  }

  /* 합격생 공통 특징 섹션 */
  .common-features-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .common-feature-card {
    padding: 16px;
    gap: 10px;
  }

  .feature-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .feature-criteria {
    gap: 20px;
  }

  .feature-insight-box {
    padding: 12px;
    gap: 10px;
  }

  /* 교육과정 특징 섹션 */
  .curriculum-content {
    padding-top: 0;
    gap: 20px;
  }

  .curriculum-subsection {
    gap: 10px;
  }

  .curriculum-header {
    gap: 8px;
  }

  .number-badge {
    width: 30px;
    height: 30px;
    padding: 10px 0;
  }

  .number-badge p {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -1.8px;
  }

  .section-subtitle {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .curriculum-intro {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .curriculum-cards-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .curriculum-cards-row-3 {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .curriculum-info-card {
    padding: 12px;
    gap: 4px;
  }

  .info-card-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .info-card-text {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.56px;
  }

  .career-cards-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .career-card {
    padding: 16px;
    gap: 4px;
  }

  .evaluation-point-box {
    padding: 20px;
    gap: 10px;
  }

  .evaluation-highlight {
    padding: 12px;
  }

  .evaluation-highlight p {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.56px;
  }

  .evaluation-detail-row {
    padding: 10px;
    gap: 10px;
    flex-direction: column;
    align-items: flex-start;
  }

  .detail-label {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.64px;
  }

  .detail-text {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }

  /* 홍익대 디자인학부 맞춤 추천 탐구 주제 키워드 섹션 */
  .keywords-research-content {
    gap: 20px;
  }

  .keywords-research-description {
    padding: 12px;
  }

  .keywords-research-description p {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.56px;
  }

  .keywords-research-subtitle {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .keywords-research-tags {
    flex-wrap: wrap;
    gap: 10px;
  }

  .keyword-research-tag {
    padding: 8px 16px;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .keywords-research-guide {
    gap: 10px;
    flex-direction: column;
  }

  .keywords-research-icon {
    width: 60px;
    height: 60px;
  }

  .keywords-research-guide-tags {
    gap: 10px;
  }

  .guide-research-tag {
    width: 100%;
    padding: 8px 16px;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  /* AI vs 컨설턴트 비교 섹션 */
  .ai-vs-consultant-section {
    flex-direction: column;
    gap: 10px;
  }

  .ai-vs-consultant-card {
    padding: 16px;
    gap: 10px;
  }

  .ai-vs-consultant-header {
    justify-content: space-between;
  }

  .ai-vs-consultant-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .ai-vs-consultant-icon {
    width: 79px;
    height: 69px;
  }

  .ai-vs-consultant-white-box {
    padding: 16px;
    gap: 20px;
    border-radius: 12px;
  }

  .ai-vs-consultant-box-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .ai-vs-consultant-list {
    gap: 10px;
  }

  .ai-vs-consultant-item {
    gap: 20px;
  }

  .ai-vs-consultant-label {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.28px;
    width: 90px;
  }

  .ai-vs-consultant-text {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.28px;
  }

  .ai-vs-consultant-highlight {
    padding: 10px;
  }

  .ai-vs-consultant-highlight p {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.32px;
  }

  .ai-vs-consultant-limitation {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.5;
    text-align: center;
    letter-spacing: -1.44px;
  }

  .ai-vs-consultant-limitation-sub {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.5;
    text-align: center;
    letter-spacing: -0.3px;
    color: #504ffb;
  }

  .consultant-benefits-ul {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 400;
    line-height: 1.6;
    letter-spacing: -0.28px;
    padding-left: 16px;
  }

  .consultant-benefits-ul li::marker {
    font-size: 10px;
  }

  /* 하단 버튼 섹션 */
  .keywords-research-bottom {
    gap: 40px;
  }

  .keywords-research-buttons {
    gap: 10px;
  }

  .keywords-research-button {
    padding: 10px 20px;
    border-radius: 8px;
  }

  .keywords-research-button.primary p {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.2;
    text-align: center;
    letter-spacing: -1.44px;
  }

  .keywords-research-button.secondary p {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -1.44px;
  }

  .keywords-research-cta {
    padding: 40px 0;
    gap: 9px;
  }

  .keywords-research-cta-button {
    padding: 20px;
    width: 100%;
  }

  .keywords-research-cta-button p {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -2.16px;
  }
}
</style>


