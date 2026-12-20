<template>
  <PageContainer>
    <!-- 헤더 -->
    <ReportHeader
      icon="@/assets/icons/report-index-3.svg"
      title="Part 3. 생활기록부 진단, 보완"
    />

    <!-- 자율활동 소개 -->
    <CollapsibleSection title="자율활동" :show-toggle="false">
      <!-- 자율활동이란? -->
      <div class="intro-box">
        <div class="intro-content">
          <p class="intro-title">자율활동이란?</p>
          <div class="intro-description">
            <p>
              자율활동은 학교의 정규 교육과정 안에서, 학생이 교내
              행사·프로그램·프로젝트 등에 자발적으로 참여하고 기여한 경험을
              기록하는 영역입니다.
            </p>
            <p>
              단순히 '참여했다'는 사실을 적는 것이 아니라, 스스로 어떤 역할을
              맡아 어떤 성과를 만들었는지, 그리고 그 과정에서 얻은 성장 경험을
              보여주는 것이 핵심입니다.
            </p>
          </div>
        </div>
      </div>

      <!-- 대학은 자율활동을 통해 -->
      <div class="university-evaluation">
        <p class="evaluation-title">
          대학은 자율활동을 통해 지원자의 이런 점을 파악해요!
        </p>
        <div class="evaluation-cards">
          <div class="eval-card">
            <div class="eval-icon-placeholder">
              <img
                src="@/assets/icons/def-self-act-1.svg"
                alt="주도성을 가진 학생인지"
              />
            </div>
            <p class="eval-text">주도성을 가진 학생인지</p>
          </div>
          <div class="eval-card">
            <div class="eval-icon-placeholder">
              <img
                src="@/assets/icons/def-self-act-2.svg"
                alt="창의적으로 기여할 수 있는 역량을 지녔는지"
              />
            </div>
            <p class="eval-text">창의적으로 기여할 수 있는 역량을 지녔는지</p>
          </div>
          <div class="eval-card">
            <div class="eval-icon-placeholder">
              <img
                src="@/assets/icons/def-self-act-3.svg"
                alt="팀워크와 협력 과정에서 문제를 해결한 경험을 갖췄는지"
              />
            </div>
            <p class="eval-text">
              팀워크와 협력 과정에서 문제를 해결한 경험을 갖췄는지
            </p>
          </div>
          <div class="eval-card">
            <div class="eval-icon-placeholder">
              <img
                src="@/assets/icons/def-self-act-4.svg"
                alt="꾸준히 활동하며 역량을 확장한 학생인지"
              />
            </div>
            <p class="eval-text">꾸준히 활동하며 역량을 확장한 학생인지</p>
          </div>
        </div>
      </div>

      <p class="summary-text">
        즉, 자율활동은 단순히 "학교에서 시킨 활동"이 아니라, 본인이 선택하고
        만들어낸 경험으로써 지원자의 태도와 가능성을 보여주는 중요한 지표로
        평가됩니다.
      </p>
    </CollapsibleSection>

    <!-- 자율활동 평가 기준 -->
    <CollapsibleSection
      title="자율활동 평가에서 중요한 기준 (학생부종합전형 기준)"
      :show-toggle="false"
    >
      <div class="criteria-cards-row-container">
        <!-- 첫 번째 row -->
        <div class="criteria-cards-row">
          <!-- 자발성과 주도성 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/eval-self-act-1.svg"
                  alt="자발성과 주도성"
                />
              </div>
              <h3 class="criteria-title">자발성과 주도성</h3>
              <p class="criteria-description">
                교사의 지시에 따른 활동이 아니라, 학생이 스스로 기획·제안하여
                실행했는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >학교 홍보 포스터 제작을 직접 제안하고 기획하여 전교에
                게시</span
              >
            </div>
          </div>

          <!-- 창의적 기여와 영향력 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/eval-self-act-2.svg"
                  alt="창의적 기여와 영향력"
                />
              </div>
              <h3 class="criteria-title">창의적 기여와 영향력</h3>
              <p class="criteria-description">
                단순 참여가 아니라, 새로운 아이디어나 방식으로 활동 결과에
                변화를 만들어냈는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >축제 무대 디자인에 새로운 색채 콘셉트를 도입해 분위기
                전환</span
              >
            </div>
          </div>

          <!-- 협업과 문제 해결력 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/eval-self-act-3.svg"
                  alt="협업과 문제 해결력"
                />
              </div>
              <h3 class="criteria-title">협업과 문제 해결력</h3>
              <p class="criteria-description">
                개인 성취에 그치지 않고, 팀과 함께 난관을 극복한 경험이
                드러나는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >예산 부족 문제를 해결하기 위해 재활용 소재를 활용한 무대 소품
                제작을 제안·실행</span
              >
            </div>
          </div>
        </div>

        <!-- 두 번째 row -->
        <div class="criteria-cards-row">
          <!-- 지속성과 성장 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/eval-self-act-4.svg"
                  alt="지속성과 성장"
                />
              </div>
              <h3 class="criteria-title">지속성과 성장</h3>
              <p class="criteria-description">
                활동이 1학년부터 3학년까지 꾸준히 이어지며 점진적으로
                발전했는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >1학년 행사 참여 → 2학년 기획 보조 → 3학년 전시 기획 총괄</span
              >
            </div>
          </div>

          <!-- 전공 연계성과 기록 충실성 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/eval-self-act-5.svg"
                  alt="전공 연계성과 기록 충실성"
                />
              </div>
              <h3 class="criteria-title">전공 연계성과 기록 충실성</h3>
              <p class="criteria-description">
                활동 내용이 전공 관심과 연결되고, 생활기록부에 구체적으로
                서술되었는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >자율활동에 '전시 기획 경험'을 기록하고, 동아리·세특과 연계해
                전공 탐구 과정으로 확장</span
              >
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 학생의 자율활동 유형 -->
    <section class="student-type-section">
      <div class="type-card">
        <div class="type-image-placeholder">
          <img
            src="@/assets/icons/student-character.svg"
            :alt="studentName + '님'"
          />
        </div>
        <div class="type-content">
          <div class="type-title">
            <p>{{ studentName }} 님의 자율활동에서 보이는 모습은</p>
            <p>
              <span class="highlight"
                >'{{
                  activityTypeAnalysis.activityType || "분석 중"
                }}'</span
              >
              입니다.
            </p>
          </div>
          <div class="type-description">
            <p>
              {{
                activityTypeAnalysis.description ||
                "자율활동 분석 데이터가 없습니다."
              }}
            </p>
            <p>
              🌐 활동이 다양할수록 학생님의 주도성, 기록의 깊이, 꾸준한 강점,
              전체 흐름의 일관성을 살펴 가장 어울리는 유형으로 안내해 드립니다.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- 자율활동 요약 리스트 (1단계) -->
    <CollapsibleSection
      title="자율활동 요약 리스트"
      v-model="isActivitySummaryOpen"
    >
      <div class="stage-content">
        <div class="stage-header">
          <div class="stage-badge">1단계</div>
          <h3 class="stage-title">활동 요약 리스트</h3>
        </div>
        <div class="activity-table-wrapper">
          <div class="activity-table">
            <div class="table-header-row">
              <div class="table-cell header-cell number-cell">활동번호</div>
              <div class="table-cell header-cell name-cell">활동명</div>
              <div class="table-cell header-cell summary-cell">원문 요약</div>
            </div>
            <div
              v-for="(activity, index) in autonomousActivities"
              :key="index"
              class="table-row"
            >
              <div class="table-cell number-cell">
                <div class="activity-number">{{ index + 1 }}</div>
              </div>
              <div class="table-cell name-cell">
                {{ activity.activityName || "-" }}
              </div>
              <div class="table-cell summary-cell">
                {{ activity.summary || activity.activityContent || "-" }}
              </div>
            </div>
            <div v-if="autonomousActivities.length === 0" class="table-row">
              <div
                class="table-cell"
                style="width: 100%; text-align: center; color: #888"
              >
                자율활동 데이터가 없습니다.
              </div>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 활동별 세부 분석 (2단계) -->
    <CollapsibleSection title="활동별 세부 분석" v-model="isActivityDetailOpen">
      <div class="stage-content">
        <div class="stage-header">
          <div class="stage-badge">2단계</div>
          <h3 class="stage-title">활동별 세부 분석</h3>
        </div>
        <div
          v-for="(activity, index) in autonomousActivities"
          :key="index"
          class="detail-card"
        >
          <div class="detail-card-title">
            {{
              activity.summary ||
              activity.activityContent ||
              activity.activityName ||
              "-"
            }}
          </div>
          <div class="detail-card-content">
            <div class="competency-box">
              <div class="competency-badge">역량 판정</div>
              <div class="competency-item">
                <span class="competency-label">학업</span>
                <span
                  class="competency-value"
                  :class="{ x: !activity.academicCompetency }"
                >
                  <span
                    :class="activity.academicCompetency ? 'circle-o' : ''"
                    >{{ activity.academicCompetency ? "O" : "X" }}</span
                  >
                  <span
                    v-if="
                      activity.academicCompetency && activity.academicReason
                    "
                  >
                    ({{ activity.academicReason }})</span
                  >
                </span>
              </div>
              <div class="competency-item">
                <span class="competency-label">공동체</span>
                <span
                  class="competency-value"
                  :class="{ x: !activity.communityCompetency }"
                >
                  <span
                    :class="activity.communityCompetency ? 'circle-o' : ''"
                    >{{ activity.communityCompetency ? "O" : "X" }}</span
                  >
                  <span
                    v-if="
                      activity.communityCompetency && activity.communityReason
                    "
                  >
                    ({{ activity.communityReason }})</span
                  >
                </span>
              </div>
              <div class="competency-item">
                <span class="competency-label">진로</span>
                <span
                  class="competency-value"
                  :class="{ x: !activity.careerCompetency }"
                >
                  <span :class="activity.careerCompetency ? 'circle-o' : ''">{{
                    activity.careerCompetency ? "O" : "X"
                  }}</span>
                  <span
                    v-if="activity.careerCompetency && activity.careerReason"
                  >
                    ({{ activity.careerReason }})</span
                  >
                </span>
              </div>
            </div>
            <div class="analysis-box">
              <div class="analysis-badge">분석근거</div>
              <div class="analysis-text">
                <p
                  v-for="(reason, rIdx) in activity.analysisReasons || []"
                  :key="rIdx"
                >
                  • {{ reason }}
                </p>
                <p
                  v-if="
                    !activity.analysisReasons ||
                    activity.analysisReasons.length === 0
                  "
                >
                  • 분석 데이터가 없습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div v-if="autonomousActivities.length === 0" class="detail-card">
          <div class="detail-card-title">
            활동별 세부 분석 데이터가 없습니다.
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 점수 산출 (3단계) -->
    <CollapsibleSection title="점수 산출" v-model="isScoreCalculationOpen">
      <div class="stage-content">
        <div class="stage-header">
          <div class="stage-badge">3단계</div>
          <h3 class="stage-title">점수 산출</h3>
        </div>

        <div class="score-content-wrapper">
          <!-- 좌측: 5단계 평가기준 -->
          <div class="evaluation-criteria-box">
            <h4 class="criteria-title">5단계 평가기준</h4>
            <div class="criteria-list-items">
              <div class="criteria-item-row">
                <div
                  class="criteria-color"
                  style="background-color: #1144ff"
                ></div>
                <span class="criteria-label">매우 우수</span>
                <span class="criteria-desc"
                  >구체적이고 자기주도적 성찰까지 드러남</span
                >
              </div>
              <div class="criteria-item-row">
                <div
                  class="criteria-color"
                  style="background-color: #4aea86"
                ></div>
                <span class="criteria-label">우수</span>
                <span class="criteria-desc"
                  >활동 내용과 결과가 구체적이며 연계성 뚜렷</span
                >
              </div>
              <div class="criteria-item-row">
                <div
                  class="criteria-color"
                  style="background-color: #ffd83c"
                ></div>
                <span class="criteria-label">양호</span>
                <span class="criteria-desc"
                  >참여 기록은 있으나 구체성이 부족</span
                >
              </div>
              <div class="criteria-item-row">
                <div
                  class="criteria-color"
                  style="background-color: #ff9142"
                ></div>
                <span class="criteria-label">보완 필요</span>
                <span class="criteria-desc">목표·성과가 모호하거나 일회성</span>
              </div>
              <div class="criteria-item-row">
                <div
                  class="criteria-color"
                  style="background-color: #e85555"
                ></div>
                <span class="criteria-label">미흡</span>
                <span class="criteria-desc"
                  >참여 흔적만 있고 성찰·연계성 없음</span
                >
              </div>
            </div>
          </div>

          <!-- 우측: 설명 + 종합 점수 산출 -->
          <div class="score-right-section">
            <p class="score-description">
              본 표는 학생부 자율활동 기록을 기반으로, 대학 평가의 주요 지표인
              학업·진로·공동체 역량과의 연계성을 분석하여 단계별(우수·보통·미흡
              등)로 점수화한 결과입니다.
            </p>

            <div class="score-calc-box">
              <h5 class="score-calc-title">종합 점수 산출</h5>
              <div class="score-calc-text">
                <p>
                  미대입시 플랫폼 AI는 단순 참여 여부만 보는 것이 아니라, 기록을
                  다층적으로 평가합니다.<br />1차로 활동 기록을 정량적으로
                  분석하고, 2차로 기록의 충실성(구체성·개인화·일관성·참여
                  깊이)을 반영하여 활동의 질적 평가까지 보정합니다.
                </p>
                <p>
                  이 과정을 통해 단순 참여 기록과 성과 중심 기록을 구분하여,
                  정량 + 정성 2단계에 걸친 더욱 정밀한 판단 분석을
                  제공합니다.<br />이는 실제 입학사정관이나 교수진이 평가할 때와
                  유사한 관점으로, 학생부를 보다 입체적으로 해석하는 방식입니다.
                </p>
              </div>
            </div>

            <!-- 3개 역량 슬라이더 -->
            <div class="competency-sliders-grid">
              <!-- 학업 역량 -->
              <div class="competency-slider-row">
                <div class="competency-slider-label">
                  <div class="competency-name">학업 역량</div>
                  <div class="competency-score">
                    점수: {{ activityScores.academicScore || "-" }}점/ 총100점
                  </div>
                </div>
                <div class="slider-bars">
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.academicScore,
                        0,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.academicScore,
                        0,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 0)"
                  >
                    매우 우수
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.academicScore,
                        1,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.academicScore,
                        1,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 1)"
                  >
                    우수
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.academicScore,
                        2,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.academicScore,
                        2,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 2)"
                  >
                    양호
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.academicScore,
                        3,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.academicScore,
                        3,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 3)"
                  >
                    보완필요
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.academicScore,
                        4,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.academicScore,
                        4,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 4)"
                  >
                    미흡
                  </div>
                </div>
              </div>

              <!-- 진로 역량 -->
              <div class="competency-slider-row">
                <div class="competency-slider-label">
                  <div class="competency-name">진로 역량</div>
                  <div class="competency-score">
                    점수: {{ activityScores.careerScore || "-" }}점/ 총100점
                  </div>
                </div>
                <div class="slider-bars">
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(activityScores.careerScore, 0),
                      inactive: !isSliderBarActive(
                        activityScores.careerScore,
                        0,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 0)"
                  >
                    매우 우수
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(activityScores.careerScore, 1),
                      inactive: !isSliderBarActive(
                        activityScores.careerScore,
                        1,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 1)"
                  >
                    우수
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(activityScores.careerScore, 2),
                      inactive: !isSliderBarActive(
                        activityScores.careerScore,
                        2,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 2)"
                  >
                    양호
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(activityScores.careerScore, 3),
                      inactive: !isSliderBarActive(
                        activityScores.careerScore,
                        3,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 3)"
                  >
                    보완필요
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(activityScores.careerScore, 4),
                      inactive: !isSliderBarActive(
                        activityScores.careerScore,
                        4,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 4)"
                  >
                    미흡
                  </div>
                </div>
              </div>

              <!-- 공동체 역량 -->
              <div class="competency-slider-row">
                <div class="competency-slider-label">
                  <div class="competency-name">공동체 역량</div>
                  <div class="competency-score">
                    점수: {{ activityScores.communityScore || "-" }}점/ 총100점
                  </div>
                </div>
                <div class="slider-bars">
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.communityScore,
                        0,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.communityScore,
                        0,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 0)"
                  >
                    매우 우수
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.communityScore,
                        1,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.communityScore,
                        1,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 1)"
                  >
                    우수
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.communityScore,
                        2,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.communityScore,
                        2,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 2)"
                  >
                    양호
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.communityScore,
                        3,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.communityScore,
                        3,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 3)"
                  >
                    보완필요
                  </div>
                  <div
                    class="slider-bar"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.communityScore,
                        4,
                      ),
                      inactive: !isSliderBarActive(
                        activityScores.communityScore,
                        4,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 4)"
                  >
                    미흡
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 자율활동 → 대학 입시에서 어떻게 활용될까? -->
    <CollapsibleSection
      title="자율활동 → 대학 입시에서 어떻게 활용될까?"
      v-model="isCompetencyConnectionOpen"
    >
      <div class="stage-content-score-link">
        <p class="connection-description">
          이 표는 학생이 수행한 자율활동이 학종·면접·자소서·추천서·전공 계열에서
          어떻게 해석·활용되는지를 정리한 내용입니다.
        </p>

        <!-- 연결 테이블 -->
        <div class="connection-table-wrapper">
          <div class="connection-table">
            <div class="table-header-row">
              <div class="table-cell header-cell number-cell">활동번호</div>
              <div class="table-cell header-cell guide-cell">
                대학 입시 활용 가이드
              </div>
              <div class="table-cell header-cell content-cell">내용</div>
            </div>
            <!-- 활동별 5개 행 표시 -->
            <template
              v-for="(activity, index) in autonomousActivities"
              :key="index"
            >
              <!-- 학종 -->
              <div class="table-row">
                <div class="table-cell number-cell row-first">
                  <div class="activity-number">{{ index + 1 }}</div>
                </div>
                <div class="table-cell guide-cell">
                  학종에서는 이렇게 읽힙니다
                </div>
                <div class="table-cell content-cell">
                  {{ activity.admissionGuide?.evaluationPerspective || "-" }}
                </div>
              </div>
              <!-- 면접 -->
              <div class="table-row">
                <div class="table-cell number-cell"></div>
                <div class="table-cell guide-cell">
                  면접에서는 이렇게 질문됩니다
                </div>
                <div class="table-cell content-cell">
                  {{ activity.admissionGuide?.interviewQuestions || "-" }}
                </div>
              </div>
              <!-- 자소서 -->
              <div class="table-row">
                <div class="table-cell number-cell"></div>
                <div class="table-cell guide-cell">
                  자소서에서는 이렇게 활용하세요
                </div>
                <div class="table-cell content-cell">
                  {{ activity.admissionGuide?.essayApplication || "-" }}
                </div>
              </div>
              <!-- 추천서 -->
              <div class="table-row">
                <div class="table-cell number-cell"></div>
                <div class="table-cell guide-cell">
                  추천서에서는 이렇게 반영됩니다
                </div>
                <div class="table-cell content-cell">
                  {{ activity.admissionGuide?.recommendationPoint || "-" }}
                </div>
              </div>
              <!-- 전공 계열별 -->
              <div class="table-row activity-last-row">
                <div class="table-cell number-cell"></div>
                <div class="table-cell guide-cell">전공 계열별 활용 포인트</div>
                <div class="table-cell content-cell">
                  미대·디자인 →
                  {{
                    activity.admissionGuide?.majorSpecificTips?.artDesign || "-"
                  }}
                  / 인문사회 →
                  {{
                    activity.admissionGuide?.majorSpecificTips?.humanities ||
                    "-"
                  }}
                  / 자연공학 →
                  {{
                    activity.admissionGuide?.majorSpecificTips
                      ?.scienceEngineering || "-"
                  }}
                </div>
              </div>
            </template>
            <!-- 데이터 없을 때 -->
            <div v-if="autonomousActivities.length === 0" class="table-row">
              <div
                class="table-cell"
                style="width: 100%; text-align: center; color: #888"
              >
                자율활동 데이터가 없습니다.
              </div>
            </div>
          </div>
        </div>

        <!-- 자율활동 분석과 보완 버튼 -->
        <div class="analysis-button-wrapper">
          <button class="analysis-button">자율활동 분석과 보완</button>
        </div>

        <!-- 4단계: 비판적 컨설팅 -->
        <div class="stage-header">
          <div class="stage-badge">4단계</div>
          <h3 class="stage-title">비판적 컨설팅</h3>
        </div>

        <!-- 4개 역량 카드 -->
        <div class="consulting-cards-grid">
          <!-- 기록의 충실성 -->
          <div class="consulting-card">
            <div class="card-header">
              <div class="card-icon-placeholder">
                <img
                  src="@/assets/icons/competency-definition-1.svg"
                  alt="기록의 충실성"
                />
              </div>
              <h4 class="card-title">기록의 충실성</h4>
            </div>
            <div class="card-evaluation-badge">개인 맞춤형 역량 평가</div>
            <div class="card-evaluation-text">
              <p
                v-for="(quote, idx) in competencyConsulting.recordFaithfulness
                  .quotes"
                :key="idx"
              >
                "{{ quote }}"
              </p>
              <p v-if="!competencyConsulting.recordFaithfulness.quotes?.length">
                분석 데이터가 없습니다.
              </p>
            </div>
            <div class="card-hint-box">
              <div class="hint-title">보완힌트</div>
              <div class="hint-row">
                <span class="hint-label">강점</span>
                <span class="hint-text">{{
                  competencyConsulting.recordFaithfulness.strength ||
                  "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-row">
                <span class="hint-label">부족</span>
                <span class="hint-text">{{
                  competencyConsulting.recordFaithfulness.weakness ||
                  "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-summary-box">
                <p class="hint-summary-text">
                  {{
                    competencyConsulting.recordFaithfulness.summary ||
                    "단순 참여·결과 수준을 넘어서, 활동 동기·구체 과정·성과·개인 해석까지 포함되도록 문장을 확장해야 충실성 점수가 높아집니다."
                  }}
                </p>
              </div>
            </div>
          </div>

          <!-- 학업 역량 -->
          <div class="consulting-card">
            <div class="card-header">
              <div class="card-icon-placeholder">
                <img
                  src="@/assets/icons/competency-definition-2.svg"
                  alt="학업 역량"
                />
              </div>
              <h4 class="card-title">학업 역량</h4>
            </div>
            <div class="card-evaluation-badge">개인 맞춤형 역량 평가</div>
            <div class="card-evaluation-text">
              <p
                v-for="(quote, idx) in competencyConsulting.academicCompetency
                  .quotes"
                :key="idx"
              >
                "{{ quote }}"
              </p>
              <p v-if="!competencyConsulting.academicCompetency.quotes?.length">
                분석 데이터가 없습니다.
              </p>
            </div>
            <div class="card-hint-box">
              <div class="hint-title">보완힌트</div>
              <div class="hint-row">
                <span class="hint-label">강점</span>
                <span class="hint-text">{{
                  competencyConsulting.academicCompetency.strength ||
                  "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-row multi-line">
                <span class="hint-label">부족</span>
                <span class="hint-text">{{
                  competencyConsulting.academicCompetency.weakness ||
                  "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-summary-box">
                <p class="hint-summary-text">
                  {{
                    competencyConsulting.academicCompetency.summary ||
                    '학업 역량은 과정·방법·성과와 함께 전공 학문적 구조나 차이를 분석하는 서술이 들어가면 "매우 우수"까지 끌어올릴 수 있습니다.'
                  }}
                </p>
              </div>
            </div>
          </div>

          <!-- 진로 역량 -->
          <div class="consulting-card">
            <div class="card-header">
              <div class="card-icon-placeholder">
                <img
                  src="@/assets/icons/competency-definition-3.svg"
                  alt="진로 역량"
                />
              </div>
              <h4 class="card-title">진로 역량</h4>
            </div>
            <div class="card-evaluation-badge">개인 맞춤형 역량 평가</div>
            <div class="card-evaluation-text">
              <p
                v-for="(quote, idx) in competencyConsulting.careerCompetency
                  .quotes"
                :key="idx"
              >
                "{{ quote }}"
              </p>
              <p v-if="!competencyConsulting.careerCompetency.quotes?.length">
                분석 데이터가 없습니다.
              </p>
            </div>
            <div class="card-hint-box">
              <div class="hint-title">보완힌트</div>
              <div class="hint-row">
                <span class="hint-label">강점</span>
                <span class="hint-text">{{
                  competencyConsulting.careerCompetency.strength ||
                  "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-row">
                <span class="hint-label">부족</span>
                <span class="hint-text">{{
                  competencyConsulting.careerCompetency.weakness ||
                  "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-summary-box">
                <p class="hint-summary-text">
                  {{
                    competencyConsulting.careerCompetency.summary ||
                    "검사 결과를 단순 기록으로 남기지 말고, 그 결과를 기반으로 전공 비교·과목 선택·진로 결정까지 이어진 과정을 드러내야 합니다."
                  }}
                </p>
              </div>
            </div>
          </div>

          <!-- 공동체 역량 -->
          <div class="consulting-card">
            <div class="card-header">
              <div class="card-icon-placeholder">
                <img
                  src="@/assets/icons/competency-definition-4.svg"
                  alt="공동체 역량"
                />
              </div>
              <h4 class="card-title">공동체 역량</h4>
            </div>
            <div class="card-evaluation-badge">개인 맞춤형 역량 평가</div>
            <div class="card-evaluation-text">
              <p
                v-for="(quote, idx) in competencyConsulting.communityCompetency
                  .quotes"
                :key="idx"
              >
                "{{ quote }}"
              </p>
              <p
                v-if="!competencyConsulting.communityCompetency.quotes?.length"
              >
                분석 데이터가 없습니다.
              </p>
            </div>
            <div class="card-hint-box">
              <div class="hint-title">보완힌트</div>
              <div class="hint-row">
                <span class="hint-label">강점</span>
                <span class="hint-text">{{
                  competencyConsulting.communityCompetency.strength ||
                  "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-row multi-line">
                <span class="hint-label">부족</span>
                <span class="hint-text">{{
                  competencyConsulting.communityCompetency.weakness ||
                  "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-summary-box">
                <p class="hint-summary-text">
                  {{
                    competencyConsulting.communityCompetency.summary ||
                    "단순히 함께 했다가 아니라, 협력 중 갈등 조율·의견 교환·책임 분담을 어떻게 했는지 구체적으로 서술하면 공동체 역량이 높아집니다."
                  }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 5단계: 기록 작성 보완 가이드 -->
    <section class="guide-section">
      <div class="stage-content">
        <div class="stage-header">
          <div class="stage-badge">5단계</div>
          <h3 class="stage-title">기록 작성 보완가이드</h3>
        </div>

        <!-- TIP 박스 -->
        <div class="tip-box-large">
          <div class="tip-header-row">
            <div class="tip-badge-large">TIP 👍</div>
            <p class="tip-header-text">
              좋은 학생부 기록은 단순 참여 사실이 아니라, 배경 → 행동 → 느낀 점
              → 변화흐름으로 서술될 때 가산점을 받을 수 있습니다.
            </p>
          </div>
          <div class="tip-content">
            <p><strong>배경(왜?)</strong> : 활동을 하게 된 동기, 문제의식</p>
            <p>
              <strong>행동(무엇을?)</strong> : 구체적인 실행 과정, 역할, 시도한
              방법
            </p>
            <p>
              <strong>느낀 점(무엇을 깨달았나?)</strong> : 과정에서 배운 점,
              자기 언어로의 성찰
            </p>
            <p>
              <strong>변화(어떻게 발전했나?)</strong> : 이후 과목 선택, 전공
              탐색, 태도 변화 등 확장
            </p>
            <p>
              이 구조를 적용하면, 단순한 참여 기록도 "성장 서사"로 바뀌며 교수가
              평가할 때 신뢰받을 수 있는 기록으로 강화됩니다.
            </p>
            <p>
              자율활동은 학생의 자발성·창의성·지속성을 보여주는 중요한
              기록입니다.
            </p>
            <p>
              하지만 단순 참여 수준으로 남으면 대학은 깊이를 평가하기
              어렵습니다.
            </p>
            <p>
              <strong
                >미대입시 플랫폼 추천 학종 강사진의 도움을 받아, 활동을 전공 탐구와
                성장 서사로 연결하면 훨씬 설득력이 높아집니다.</strong
              >
            </p>
          </div>
        </div>

        <!-- BAER 구조 제목 -->
        <h3 class="baer-title">
          자율활동 → 배경·행동·느낀 점·변화는 어떻게 드러났을까?
        </h3>
        <p class="baer-description">
          학생의 자율활동을 학업·진로·공동체 역량 관점에서 분석했습니다. 각
          역량별로 활동이 어떻게 드러났는지, BAER(배경–행동–느낀 점–변화) 구조에
          따라 평가하고 보완 방향을 제시합니다.
        </p>

        <!-- 3개 역량 카드 -->
        <div class="baer-cards-row">
          <!-- 학업 역량 -->
          <div class="baer-card">
            <div class="baer-card-header">
              <div class="baer-icon-placeholder">
                <img
                  src="@/assets/icons/academic-competency.svg"
                  alt="학업 역량"
                />
              </div>
              <h4 class="baer-card-title">학업 역량</h4>
            </div>
            <div class="baer-content-box">
              <div class="baer-evaluation-badge">개인 맞춤형 역량 평가</div>
              <p class="baer-evaluation-text">
                {{
                  competencyConsulting.academicCompetency.weakness ||
                  "단순히 \"과제를 했다, 보고서를 작성했다\" 수준으로 끝나 기록이 '참여 사실'에 머물러 있음."
                }}
              </p>
              <div class="baer-direction-badge">보완방향</div>
              <div class="baer-items">
                <div class="baer-item">
                  <span class="baer-label">배경</span>
                  <span class="baer-text">{{
                    competencyConsulting.academicCompetency.backgroundHint ||
                    "왜 이 과제를 선택했는지 동기 밝히기"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">행동</span>
                  <span class="baer-text">{{
                    competencyConsulting.academicCompetency.actionHint ||
                    "자료 조사·분석 과정, 구체적 시도 언급"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">느낀 점</span>
                  <span class="baer-text">{{
                    competencyConsulting.academicCompetency.feelingHint ||
                    "탐구 과정에서 얻은 깨달음, 문제 해결 방식"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">결정 · 변화</span>
                  <span class="baer-text">{{
                    competencyConsulting.academicCompetency.changeHint ||
                    "이후 과목·심화 탐구로의 연결"
                  }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 진로 역량 -->
          <div class="baer-card">
            <div class="baer-card-header">
              <div class="baer-icon-placeholder">
                <img
                  src="@/assets/icons/career-competency.svg"
                  alt="진로 역량"
                />
              </div>
              <h4 class="baer-card-title">진로 역량</h4>
            </div>
            <div class="baer-content-box">
              <div class="baer-evaluation-badge">개인 맞춤형 역량 평가</div>
              <p class="baer-evaluation-text">
                {{
                  competencyConsulting.careerCompetency.weakness ||
                  "검사 결과·활동 결과만 나열되어, 학생의 내적 탐색 과정이 드러나지 않음."
                }}
              </p>
              <div class="baer-direction-badge">보완방향</div>
              <div class="baer-items">
                <div class="baer-item">
                  <span class="baer-label">배경</span>
                  <span class="baer-text">{{
                    competencyConsulting.careerCompetency.backgroundHint ||
                    "활동/검사를 하게 된 이유 (진로 고민 배경)"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">행동</span>
                  <span class="baer-text">{{
                    competencyConsulting.careerCompetency.actionHint ||
                    "탐색→비교→판단 과정 기술"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">느낀 점</span>
                  <span class="baer-text">{{
                    competencyConsulting.careerCompetency.feelingHint ||
                    "결과와 내 성향의 일치/불일치에 대한 고민"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">결정 · 변화</span>
                  <span class="baer-text">{{
                    competencyConsulting.careerCompetency.changeHint ||
                    "수업·동아리·진로 선택에 어떤 영향을 주었는지"
                  }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 공동체 역량 -->
          <div class="baer-card">
            <div class="baer-card-header">
              <div class="baer-icon-placeholder">
                <img
                  src="@/assets/icons/community-competency.svg"
                  alt="공동체 역량"
                />
              </div>
              <h4 class="baer-card-title">공동체 역량</h4>
            </div>
            <div class="baer-content-box">
              <div class="baer-evaluation-badge">개인 맞춤형 역량 평가</div>
              <p class="baer-evaluation-text">
                {{
                  competencyConsulting.communityCompetency.weakness ||
                  '"참여했다, 맡았다" 수준으로 협력과정·상호작용이 드러나지 않음.'
                }}
              </p>
              <div class="baer-direction-badge">보완방향</div>
              <div class="baer-items">
                <div class="baer-item">
                  <span class="baer-label">배경</span>
                  <span class="baer-text">{{
                    competencyConsulting.communityCompetency.backgroundHint ||
                    "팀/집단 활동의 맥락"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">행동</span>
                  <span class="baer-text">{{
                    competencyConsulting.communityCompetency.actionHint ||
                    "본인의 역할, 협력 중 구체적 기여"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">느낀 점</span>
                  <span class="baer-text">{{
                    competencyConsulting.communityCompetency.feelingHint ||
                    "협력·소통에서 배운 점, 갈등 해결 경험"
                  }}</span>
                </div>
                <div class="baer-item">
                  <span class="baer-label">결정 · 변화</span>
                  <span class="baer-text">{{
                    competencyConsulting.communityCompetency.changeHint ||
                    "이후 태도나 협력 방식의 발전"
                  }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 컨설턴트의 한 마디 -->
        <ConsultantComment>
          <template v-if="baerConsultantComment">
            <p>{{ baerConsultantComment }}</p>
          </template>
          <template v-else>
            <p>컨설턴트 코멘트 데이터가 없습니다.</p>
          </template>
        </ConsultantComment>
      </div>
    </section>
  </PageContainer>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import CollapsibleSection from "./components/CollapsibleSection.vue";
import ConsultantComment from "./components/ConsultantComment.vue";
import PageContainer from "./components/PageContainer.vue";
import ReportHeader from "./components/ReportHeader.vue";
import { getFullReportData } from "@/utils/api";

const route = useRoute();

// 토글 상태
const isEvaluationCriteriaOpen = ref(true);
const isActivitySummaryOpen = ref(true);
const isActivityDetailOpen = ref(true);
const isScoreCalculationOpen = ref(true);
const isCompetencyConnectionOpen = ref(true);

// 학생 정보
const studentName = ref("학생");

// 자율활동 유형 분석 (AI 분석 결과)
const activityTypeAnalysis = ref({
  activityType: "",
  description: "",
  strengths: [],
  improvements: [],
});

// 자율활동 데이터
const autonomousActivities = ref([]);
const activityScores = ref({
  academicScore: "",
  careerScore: "",
  communityScore: "",
  totalScore: "",
});

// 4단계 역량별 컨설팅 데이터
const competencyConsulting = ref({
  recordFaithfulness: { quotes: [], strength: "", weakness: "", summary: "" },
  academicCompetency: { quotes: [], strength: "", weakness: "", summary: "" },
  careerCompetency: { quotes: [], strength: "", weakness: "", summary: "" },
  communityCompetency: { quotes: [], strength: "", weakness: "", summary: "" },
});

// 5단계 컨설턴트의 한 마디
const baerConsultantComment = ref("");

// 데이터 로드
const loadReportData = async () => {
  try {
    const reportId = route.params.id || route.query.reportId;
    if (!reportId) return;

    const response = await getFullReportData(reportId);
    if (response.data.success) {
      const data = response.data.data;

      // 학생 이름 바인딩
      if (data.student?.name) {
        studentName.value = data.student.name;
      }

      // 자율활동 데이터 바인딩 - AI 분석 결과 우선 사용
      const competencyList =
        data.autonomousActivityAnalysis?.activityCompetencyList ||
        data.report?.qualitativeAnalysis?.autonomousActivityAnalysis
          ?.activityCompetencyList ||
        [];

      if (competencyList.length > 0) {
        // AI가 생성한 활동 목록 사용 (활동명, 요약 포함)
        autonomousActivities.value = competencyList.map((activity) => ({
          activityName: activity.activityName || "",
          summary: activity.summary || "",
          academicCompetency: activity.academicCompetency || false,
          academicReason: activity.academicReason || "",
          careerCompetency: activity.careerCompetency || false,
          careerReason: activity.careerReason || "",
          communityCompetency: activity.communityCompetency || false,
          communityReason: activity.communityReason || "",
          revealedElement: activity.revealedElement || "",
          analysisReasons: activity.analysisReasons || [],
          admissionGuide: activity.admissionGuide || null,
        }));
      } else if (data.activities?.autonomous) {
        // AI 분석 결과가 없으면 원본 활동 데이터 사용
        autonomousActivities.value = data.activities.autonomous.map(
          (activity) => ({
            activityName: activity.activityName || "",
            summary: activity.activityContent?.substring(0, 50) || "",
            academicCompetency: false,
            academicReason: "",
            careerCompetency: false,
            careerReason: "",
            communityCompetency: false,
            communityReason: "",
            revealedElement: "",
            analysisReasons: [],
          }),
        );
      }

      // 역량 점수 바인딩
      if (data.evaluationScore) {
        activityScores.value = {
          academicScore: data.evaluationScore.academicScore || "",
          careerScore: data.evaluationScore.careerScore || "",
          communityScore: data.evaluationScore.communityScore || "",
          totalScore: data.evaluationScore.totalScore || "",
        };
      }

      // 자율활동 유형 분석 (AI 분석 결과에서 가져오기)
      const analysis =
        data.autonomousActivityAnalysis ||
        data.report?.qualitativeAnalysis?.autonomousActivityAnalysis;
      if (analysis) {
        // description에서 '해당 학생'을 실제 이름으로 치환
        const descriptionWithName =
          analysis.description?.replace(
            /해당 학생/g,
            studentName.value + " 님",
          ) || "";

        activityTypeAnalysis.value = {
          activityType: analysis.activityType || "",
          description: descriptionWithName,
          strengths: analysis.strengths || [],
          improvements: analysis.improvements || [],
        };

        // 4단계 역량별 컨설팅 데이터 바인딩
        if (analysis.competencyConsulting) {
          competencyConsulting.value = {
            recordFaithfulness: analysis.competencyConsulting
              .recordFaithfulness || {
              quotes: [],
              strength: "",
              weakness: "",
              summary: "",
            },
            academicCompetency: analysis.competencyConsulting
              .academicCompetency || {
              quotes: [],
              strength: "",
              weakness: "",
              summary: "",
            },
            careerCompetency: analysis.competencyConsulting
              .careerCompetency || {
              quotes: [],
              strength: "",
              weakness: "",
              summary: "",
            },
            communityCompetency: analysis.competencyConsulting
              .communityCompetency || {
              quotes: [],
              strength: "",
              weakness: "",
              summary: "",
            },
          };
        }

        // 5단계 컨설턴트의 한 마디 바인딩
        if (analysis.baerConsultantComment) {
          baerConsultantComment.value = analysis.baerConsultantComment.replace(
            /해당 학생/g,
            studentName.value + " 님",
          );
        }
      }
    }
  } catch (err) {
    console.error("Part3 자율활동 데이터 로드 실패:", err);
  }
};

onMounted(() => {
  loadReportData();
});

// 점수 → 등급 인덱스 변환 (0: 매우우수, 1: 우수, 2: 양호, 3: 보완필요, 4: 미흡)
const getGradeIndex = (score) => {
  const num = parseInt(score);
  if (isNaN(num)) return -1;
  if (num >= 90) return 0; // 매우 우수
  if (num >= 75) return 1; // 우수
  if (num >= 60) return 2; // 양호
  if (num >= 40) return 3; // 보완 필요
  return 4; // 미흡
};

// 등급별 색상
const gradeColors = ["#1144ff", "#4aea86", "#ffd83c", "#ff9142", "#e85555"];

// 등급 바 스타일 반환
const getSliderBarStyle = (score, barIndex) => {
  const activeIndex = getGradeIndex(score);
  if (activeIndex === barIndex) {
    return {
      backgroundColor: gradeColors[barIndex],
      color: "#ffffff",
    };
  }
  return {};
};

// 등급 바 활성 여부
const isSliderBarActive = (score, barIndex) => {
  return getGradeIndex(score) === barIndex;
};

// 활동에서 연결된 역량 추출
const getLinkedCompetencies = (activity) => {
  const competencies = [];
  if (activity.academicCompetency) competencies.push("학업");
  if (activity.careerCompetency) competencies.push("진로");
  if (activity.communityCompetency) competencies.push("공동체");
  return competencies.length > 0 ? competencies.join(", ") : "-";
};

// 점수 반영 효과 텍스트 생성
const getScoreEffect = (activity) => {
  const effects = [];
  if (activity.academicCompetency) effects.push("학업 점수 상승");
  if (activity.careerCompetency) effects.push("진로 점수 상승");
  if (activity.communityCompetency) effects.push("공동체 점수 상승");
  return effects.length > 0 ? effects.join(", ") : "-";
};
</script>

<style scoped>
/* 헤더 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 40px 0;
  border-bottom: 1px solid #e8e8e8;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.page-number-badge {
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.number-icon {
  width: 100%;
  height: 100%;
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
  background-color: #f0f0ff;
  border-radius: 24px;
  padding: 12px 24px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1;
  letter-spacing: -0.96px;
  color: #504ffb;
}

/* 자율활동 소개 */
.autonomous-intro-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-title-row {
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
  padding-top: 20px;
}

.section-title-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.intro-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
}

.intro-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.intro-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  margin: 0;
  white-space: nowrap;
}

.intro-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  min-width: 100%;
  width: min-content;
}

.intro-description p {
  margin: 0;
}

.university-evaluation {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.evaluation-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #000000;
  margin: 0;
}

.evaluation-cards {
  display: flex;
  gap: 20px;
}

.eval-card {
  flex: 1;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.eval-icon-placeholder {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.eval-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3a3a3a;
  margin: 0;
  white-space: nowrap;
}

.summary-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #000000;
  margin: 0;
}

/* 자율활동 평가 기준 */
.criteria-title-row {
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
  padding-top: 20px;
}

.criteria-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.criteria-cards-row-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.criteria-cards-row {
  display: flex;
  gap: 20px;
}

.criteria-card {
  width: 536px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  gap: 20px;
  flex-shrink: 0;
}

.criteria-card-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.criteria-icon-placeholder {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.criteria-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.8;
  letter-spacing: -0.96px;
  color: #3a3a3a;
  margin: 0;
  white-space: nowrap;
}

.criteria-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  margin: 0;
  min-width: 100%;
  width: min-content;
}

.criteria-example {
  display: flex;
  gap: 4px;
  align-items: center;
}

.example-badge {
  background-color: #1144ff;
  border-radius: 8px;
  padding: 4px 6px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 12px;
  line-height: 1;
  letter-spacing: -1.08px;
  color: #ffffff;
  flex-shrink: 0;
  white-space: nowrap;
  display: flex;
  align-items: center;
  justify-content: center;
}

.example-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.62px;
  color: #505050;
  flex: 1;
  min-width: 0;
}

/* 김아트님의 자율활동 유형 */

.type-card {
  border: 1px solid #504ffb;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 40px;
  align-items: center;
}

.type-image-placeholder {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
}

.type-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 40px;
  align-items: flex-start;
  justify-content: center;
  min-width: 0;
}

.type-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.5;
  letter-spacing: -1.28px;
  color: #393939;
  width: 100%;
}

.type-title p {
  margin: 0;
}

.type-title .highlight {
  color: #504ffb;
}

.type-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  width: 100%;
}

.type-description p {
  margin: 0;
}

.stage-content {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stage-content-score-link {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.stage-header {
  display: flex;
  gap: 8px;
  align-items: center;
}

.stage-badge {
  background-color: #1144ff;
  border-radius: 4px;
  padding: 6px 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -1.44px;
  color: #ffffff;
  white-space: nowrap;
}

.stage-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  white-space: nowrap;
  margin: 0;
}

/* 활동 요약 리스트 테이블 */
.activity-table {
  border-top: 2px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.table-header-row {
  display: flex;
  width: 100%;
}

.table-row {
  display: flex;
  width: 100%;
}

.table-cell {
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
  white-space: nowrap;
}

.header-cell {
  background-color: #f7f8fb;
  font-size: 20px;
  letter-spacing: -0.4px;
  border-bottom: 1px solid #e8e8e8;
}

.number-cell {
  width: 122px;
  flex-shrink: 0;
}

.name-cell {
  flex: 1;
  min-width: 0;
}

.summary-cell {
  flex: 1;
  min-width: 0;
}

.table-row .table-cell {
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
}

.activity-number {
  background-color: #504ffb;
  border-radius: 99px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #ffffff;
}

/* 활동별 세부 분석 카드 */
.detail-card {
  background-color: #f6f6ff;
  border: 1px solid #abaaff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  white-space: nowrap;
}

.detail-card-content {
  display: flex;
  gap: 20px;
}

.competency-box,
.analysis-box {
  flex: 1;
  background-color: #ffffff;
  border: 1px solid rgba(80, 79, 251, 0.34);
  border-radius: 10px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.competency-badge,
.analysis-badge {
  background-color: #3d3d6e;
  border-radius: 99px;
  padding: 4px 12px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #ffffff;
  white-space: nowrap;
  align-self: flex-start;
}

.competency-item {
  display: flex;
  gap: 20px;
  align-items: center;
  white-space: nowrap;
}

.competency-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.competency-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
}

.competency-value .circle-o {
  font-family: "Wanted Sans", sans-serif;
  font-weight: 500;
  color: #1144ff;
}

.competency-value.x {
  font-family: "Wanted Sans", sans-serif;
  font-weight: 500;
  color: #e85555;
}

.analysis-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.6;
  letter-spacing: 0;
  color: #0f0f0f;
  white-space: nowrap;
}

.analysis-text p {
  margin: 0;
}

/* 점수 산출 섹션 헤더 */
/* 3단계 점수 산출 - 내부 콘텐츠 래퍼 제거됨, stage-content 사용 */

.score-content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* 좌측: 5단계 평가기준 */
.evaluation-criteria-box {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.criteria-title {
  font-family: "Inter", "Noto Sans KR", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -0.96px;
  color: #000000;
  margin: 0;
  white-space: nowrap;
}

.criteria-list-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.criteria-item-row {
  display: flex;
  gap: 10px;
  align-items: center;
}

.criteria-color {
  width: 12px;
  height: 12px;
  border-radius: 6px;
  flex-shrink: 0;
}

.criteria-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #0f0f0f;
}

.criteria-desc {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -0.8px;
  color: #0f0f0f;
}

/* 우측: 설명 + 종합 점수 산출 */
.score-right-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.score-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -0.96px;
  color: #8a8a8a;
  margin: 0;
}

.score-calc-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.score-calc-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.8;
  letter-spacing: -0.96px;
  color: #3a3a3a;
  white-space: nowrap;
  margin: 0;
}

.score-calc-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
}

.score-calc-text p {
  margin: 0;
}

/* 3개 역량 슬라이더 */
.competency-sliders-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.competency-slider-row {
  display: flex;
  gap: 80px;
  align-items: center;
}

.competency-slider-label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
  justify-content: center;
  flex-shrink: 0;
}

.competency-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  white-space: nowrap;
  width: 100px;
}

.competency-score {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #1144ff;
  white-space: nowrap;
}

.slider-bars {
  flex: 1;
  display: flex;
  min-width: 0;
}

.slider-bar {
  flex: 1;
  background-color: #f3f3f3;
  border-right: 2px solid #e8e8e8;
  padding: 20px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  white-space: nowrap;
}

.slider-bar:last-child {
  border-right: none;
}

.slider-bar.active {
  border-right: 2px solid rgba(255, 255, 255, 0.2);
}

.slider-bar.active:last-child {
  border-right: none;
}

.slider-bar.inactive {
  background-color: #f3f3f3;
  color: #8a8a8a;
}

/* 자율활동 → 대학 입시에서 어떻게 활용될까? */
.competency-connection-section {
  padding: 0;
  margin-top: 40px;
}

.connection-header {
  border-bottom: 1px solid #e8e8e8;
  padding: 20px 0;
}

.connection-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  white-space: nowrap;
  margin: 0;
}

.connection-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #000000;
  white-space: nowrap;
}

/* 연결 테이블 */
.connection-table {
  border-top: 2px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.connection-table .table-header-row {
  display: flex;
  width: 100%;
}

.connection-table .table-row {
  display: flex;
  width: 100%;
}

.connection-table .table-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  height: auto;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #0f0f0f;
  white-space: nowrap;
  border-right: 1px solid #e8e8e8;
}

.connection-table .header-cell {
  background-color: #f7f8fb;
  font-size: 20px;
  letter-spacing: -0.4px;
  display: flex;
  gap: 4px;
  padding: 16px 20px;
  border-bottom: 1px solid #e8e8e8;
}

.header-main {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  color: #0f0f0f;
}

.header-hint {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 15px;
  letter-spacing: -0.3px;
  color: #504ffb;
}

.connection-table .number-cell {
  width: 122px;
  flex-shrink: 0;
  padding: 16px 20px;
}

.connection-table .name-cell {
  flex: 1;
  min-width: 0;
}

.connection-table .element-cell {
  flex: 1;
  min-width: 0;
}

.connection-table .competency-cell {
  flex: 1;
  min-width: 0;
}

.connection-table .effect-cell {
  flex: 1;
  min-width: 0;
}

/* 대학 입시 활용 가이드 테이블 - 추가 스타일 */
.connection-table .guide-cell {
  width: 250px;
  flex-shrink: 0;
  text-align: left;
  background-color: #f7f8fb;
  font-weight: 500;
  white-space: nowrap;
  padding: 16px 20px;
}

.connection-table .content-cell {
  flex: 1;
  min-width: 0;
  text-align: left;
  line-height: 1.6;
  white-space: normal;
  border-right: none; /* 마지막 열은 오른쪽 border 없음 */
}

.connection-table .table-row .content-cell {
  height: auto;
  min-height: 56px;
  padding: 16px 20px;
}

.connection-table .activity-last-row {
  border-bottom: 2px solid #e8e8e8;
}

.connection-table .row-first .activity-number {
  margin: 0 auto;
}

.connection-table .table-row .table-cell {
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
}

.connection-table .table-row .guide-cell {
  background-color: #f7f8fb;
}

/* 자율활동 분석과 보완 버튼 */
.analysis-button-wrapper {
  display: flex;
  justify-content: flex-start;
}

.analysis-button {
  background-color: #3d3d6e;
  border-radius: 99px;
  padding: 10px 70px 10px 40px;
  border: none;
  cursor: pointer;
  font-family: "Inter", "Noto Sans KR", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -2.16px;
  color: #ffffff;
  text-align: center;
  white-space: nowrap;
}

/* 4개 역량 카드 */
.consulting-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 40px;
}

.consulting-card {
  background-color: #f7f8fb;
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
}

.card-header {
  display: flex;
  gap: 10px;
  align-items: center;
  width: 100%;
}

.card-icon-placeholder {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
}

.card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  white-space: nowrap;
  margin: 0;
}

.card-evaluation-badge {
  background-color: rgba(169, 228, 231, 0.44);
  border-radius: 30px;
  padding: 6px 24px;
  font-family: "Inter", "Noto Sans KR", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.64px;
  color: #1144ff;
  white-space: nowrap;
  align-self: flex-start;
}

.card-evaluation-text {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.card-evaluation-text p {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #393939;
  white-space: nowrap;
  margin: 0;
}

.card-hint-box {
  background-color: #ffffff;
  border: 1px solid #1144ff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hint-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #504ffb;
  white-space: nowrap;
}

.hint-row {
  display: flex;
  gap: 20px;
  align-items: center;
  white-space: nowrap;
}

.hint-row.multi-line {
  white-space: normal;
}

.hint-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  flex-shrink: 0;
}

.hint-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.hint-summary {
  background-color: #e6ebff;
  border-radius: 12px;
  padding: 20px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: 0;
  color: #000000;
  text-align: center;
}

/* 5단계: 기록 작성 보완 가이드 */
.guide-section {
  padding: 0;
  margin-top: 40px;
}

/* TIP 박스 */
.tip-box-large {
  background-color: #eafeff;
  border: 1px solid #a9e4e7;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tip-header-row {
  display: flex;
  gap: 20px;
  align-items: center;
  width: 100%;
}

.tip-badge-large {
  background-color: #4cecde;
  border-radius: 12px;
  padding: 4px 12px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #ffffff;
  white-space: nowrap;
  flex-shrink: 0;
}

.tip-header-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
}

.tip-content {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.tip-content p {
  margin: 0;
}

.tip-content strong {
  font-weight: 700;
}

/* BAER 구조 제목 */
.baer-title {
  font-family: "Inter", "Noto Sans KR", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -2.16px;
  color: #0f0f0f;
}

.baer-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #000000;
}

/* 3개 역량 카드 */
.baer-cards-row {
  display: flex;
  gap: 20px;
}

.baer-card {
  flex: 1;
  background-color: #f7f8fb;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.baer-card-header {
  display: flex;
  gap: 20px;
  align-items: center;
}

.baer-icon-placeholder {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
}

.baer-card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  white-space: nowrap;
  margin: 0;
}

.baer-content-box {
  background-color: #ffffff;
  border: 1px solid #e1e7ec;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.baer-evaluation-badge {
  background-color: rgba(169, 228, 231, 0.44);
  border-radius: 8px;
  padding: 8px 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #00aca5;
  white-space: nowrap;
  text-align: center;
}

.baer-evaluation-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.baer-direction-badge {
  background-color: #e6ebff;
  border-radius: 8px;
  padding: 8px 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #1144ff;
  white-space: nowrap;
  text-align: center;
}

.baer-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.baer-item {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.baer-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -0.36px;
  color: #1144ff;
  white-space: nowrap;
  width: 80px;
  flex-shrink: 0;
}

.baer-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -0.4px;
  color: #393939;
  white-space: normal;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* 페이지 상단 마진 */

  /* 자율활동 소개 */
  .intro-box {
    background-color: #f7f8fb;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 16px;
  }

  .intro-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .intro-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3a3a3a;
    margin: 0;
    white-space: nowrap;
  }

  .intro-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #3a3a3a;
    white-space: normal;
    width: 100%;
  }

  .university-evaluation {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .evaluation-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.8px;
    color: #000000;
    margin: 0;
    white-space: normal;
  }

  .evaluation-cards {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px;
  }

  .eval-card {
    width: 100%;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .eval-icon-placeholder {
    width: 50px;
    height: 50px;
    flex-shrink: 0;
  }

  .eval-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.9px;
    color: #3a3a3a;
    margin: 0;
    white-space: normal;
  }

  .summary-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #000000;
    margin: 0;
    white-space: normal;
  }

  /* 자율활동 평가 기준 */
  .criteria-cards-row-container {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .criteria-cards-row {
    display: contents;
  }

  .criteria-card {
    width: 100%;
    min-width: 0;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .criteria-card-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    width: 100%;
  }

  .criteria-icon-placeholder {
    width: 50px;
    height: 50px;
    flex-shrink: 0;
  }

  .criteria-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
    margin: 0;
    white-space: normal !important;
    word-break: keep-all !important;
    overflow-wrap: break-word !important;
    width: 100%;
    max-width: 100%;
    display: block;
  }

  .criteria-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -1.35px;
    color: #0f0f0f;
    margin: 0;
    white-space: normal;
    width: 100%;
  }

  .criteria-example {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
  }

  .example-badge {
    background-color: #1144ff;
    border-radius: 8px;
    padding: 4px 6px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 12px;
    line-height: 1;
    letter-spacing: -1.08px;
    color: #ffffff;
    flex-shrink: 0;
    white-space: nowrap;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .example-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -1.26px;
    color: #505050;
    white-space: normal;
    width: 100%;
  }

  /* 학생 유형 */
  .type-card {
    border: 1px solid #504ffb;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }

  .type-image-placeholder {
    width: 120px;
    height: 120px;
    flex-shrink: 0;
  }

  .type-content {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
    justify-content: center;
    width: 100%;
  }

  .type-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.5;
    letter-spacing: -0.96px;
    color: #393939;
    width: 100%;
  }

  .type-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.6;
    letter-spacing: -0.3px;
    color: #0f0f0f;
    width: 100%;
    white-space: normal;
  }

  /* 활동 요약 리스트 */
  .stage-content {
    border: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .stage-header {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .stage-badge {
    background-color: #1144ff;
    border-radius: 4px;
    padding: 6px 10px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -1.44px;
    color: #ffffff;
    white-space: nowrap;
  }

  .stage-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
    white-space: nowrap;
    margin: 0;
  }

  .activity-table-wrapper {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE and Edge */
  }

  .activity-table-wrapper::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */
  }

  .activity-table {
    border-top: 2px solid #e8e8e8;
    display: flex;
    flex-direction: column;
    min-width: 494px;
  }

  .table-header-row {
    display: flex;
    width: 100%;
  }

  .table-row {
    display: flex;
    width: 100%;
  }

  .table-cell {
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
    white-space: nowrap;
  }

  .header-cell {
    background-color: #f7f8fb;
    font-size: 20px;
    letter-spacing: -0.4px;
    border-bottom: 1px solid #e8e8e8;
  }

  .number-cell {
    width: 122px;
    flex-shrink: 0;
  }

  .name-cell {
    width: 186px;
    flex-shrink: 0;
  }

  .summary-cell {
    width: 186px;
    flex-shrink: 0;
    white-space: normal;
    text-align: center;
  }

  .activity-number {
    background-color: #504ffb;
    border-radius: 99px;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
    color: #ffffff;
  }

  /* 활동별 세부 분석 */
  .detail-card {
    background-color: #f6f6ff;
    border: 1px solid #abaaff;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .detail-card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3a3a3a;
    white-space: normal;
  }

  .detail-card-content {
    display: flex;
    flex-direction: row;
    gap: 20px;
  }

  .competency-box,
  .analysis-box {
    flex: 1 0 0;
    background-color: #ffffff;
    border: 1px solid rgba(80, 79, 251, 0.34);
    border-radius: 10px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  .competency-badge,
  .analysis-badge {
    background-color: #3d3d6e;
    border-radius: 99px;
    padding: 4px 12px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -1.26px;
    color: #ffffff;
    white-space: nowrap;
    align-self: flex-start;
  }

  .competency-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
    white-space: normal;
  }

  .competency-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -0.3px;
    color: #0f0f0f;
  }

  .competency-value {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.7px;
    color: #0f0f0f;
  }

  .competency-value .circle-o {
    font-family: "Wanted Sans", sans-serif;
    font-weight: 500;
    color: #1144ff;
  }

  .competency-value.x {
    font-family: "Wanted Sans", sans-serif;
    font-weight: 500;
    font-size: 15px;
    letter-spacing: -1.35px;
    color: #e85555;
  }

  .analysis-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -0.42px;
    color: #0f0f0f;
    white-space: normal;
  }

  /* 점수 산출 */
  .stage-content-score-link {
    border: none;
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 0;
  }

  .score-content-wrapper {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .evaluation-criteria-box {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .criteria-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.6;
    letter-spacing: -0.8px;
    color: #000000;
    margin: 0;
    white-space: nowrap;
  }

  .criteria-list-items {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .criteria-item-row {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .criteria-color {
    width: 12px;
    height: 12px;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .criteria-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #0f0f0f;
    white-space: nowrap;
  }

  .criteria-desc {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.6;
    letter-spacing: -0.64px;
    color: #0f0f0f;
  }

  .score-right-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .score-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #8a8a8a;
    margin: 0;
    white-space: normal;
  }

  .score-calc-box {
    background-color: #f7f8fb;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .score-calc-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
    white-space: nowrap;
    margin: 0;
  }

  .score-calc-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3a3a3a;
    white-space: normal;
  }

  .score-calc-text p {
    margin: 0;
  }

  .competency-sliders-grid {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .competency-slider-row {
    display: flex;
    gap: 20px;
    align-items: flex-start;
  }

  .competency-slider-label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
    justify-content: center;
  }

  .competency-name {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
    white-space: nowrap;
  }

  .competency-score {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #1144ff;
    white-space: nowrap;
  }

  .slider-bars {
    display: flex;
    width: 100%;
    min-width: 0;
  }

  .slider-bar {
    flex: 1 0 0;
    background-color: #f3f3f3;
    border-right: 2px solid #e8e8e8;
    padding: 20px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 13px;
    line-height: 1.8;
    letter-spacing: -0.52px;
    color: #8a8a8a;
    white-space: nowrap;
    min-width: 0;
  }

  .slider-bar:last-child {
    border-right: none;
  }

  .slider-bar.active {
    border-right: 2px solid rgba(255, 255, 255, 0.2);
  }

  .slider-bar.active:last-child {
    border-right: none;
  }

  .slider-bar.inactive {
    background-color: #f3f3f3;
    color: #8a8a8a;
  }

  /* 자율활동 → 대학 입시에서 어떻게 활용될까? */
  .competency-connection-section {
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .connection-header {
    border-bottom: 1px solid #e8e8e8;
    padding: 20px 0;
  }

  .connection-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -0.96px;
    color: #000000;
    margin: 0;
    white-space: normal;
  }

  .connection-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -1.44px;
    color: #000000;
    white-space: normal;
  }

  .connection-table-wrapper {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .connection-table {
    border-top: 2px solid #e8e8e8;
    display: flex;
    flex-direction: column;
    min-width: 800px;
  }

  .connection-table .table-header-row {
    display: flex;
    width: 100%;
  }

  .connection-table .table-row {
    display: flex;
    width: 100%;
  }

  .connection-table .table-cell {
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
    white-space: nowrap;
  }

  .connection-table .header-cell {
    background-color: #f7f8fb;
    font-size: 20px;
    letter-spacing: -0.4px;
    display: flex;
    gap: 4px;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    border-bottom: 1px solid #e8e8e8;
  }

  .header-main {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    color: #0f0f0f;
  }

  .header-hint {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    letter-spacing: -0.3px;
    color: #504ffb;
  }

  .connection-table .number-cell {
    width: 122px;
    flex-shrink: 0;
  }

  .connection-table .name-cell {
    width: 169.5px;
    flex-shrink: 0;
  }

  .connection-table .element-cell {
    width: 169.5px;
    flex-shrink: 0;
  }

  .connection-table .competency-cell {
    width: 169.5px;
    flex-shrink: 0;
  }

  .connection-table .effect-cell {
    width: 169.5px;
    flex-shrink: 0;
  }

  .connection-table .table-row .table-cell {
    background-color: #ffffff;
    border-bottom: 1px solid #e8e8e8;
  }

  /* 자율활동 분석과 보완 버튼 */
  .analysis-button-wrapper {
    width: 100%;
  }

  .analysis-button {
    background-color: #3d3d6e;
    border-radius: 99px;
    padding: 10px 30px;
    border: none;
    cursor: pointer;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.5;
    letter-spacing: -1.8px;
    color: #ffffff;
    text-align: center;
    white-space: nowrap;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* 비판적 컨설팅 카드 */
  .consulting-cards-grid {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .consulting-card {
    background-color: #f7f8fb;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .card-header {
    display: flex;
    gap: 10px;
    align-items: center;
    width: 100%;
  }

  .card-icon-placeholder {
    width: 60px;
    height: 60px;
    flex-shrink: 0;
  }

  .card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
    white-space: nowrap;
    margin: 0;
  }

  .card-evaluation-badge {
    background-color: rgba(169, 228, 231, 0.44);
    border-radius: 30px;
    padding: 6px 24px;
    font-family: "Inter", "Noto Sans KR", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #1144ff;
    white-space: nowrap;
    align-self: flex-start;
  }

  .card-evaluation-text {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .card-evaluation-text p {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -1.44px;
    color: #393939;
    white-space: normal;
    margin: 0;
  }

  /* 학업 역량 카드 (2번째) - 다른 letter-spacing */
  .consulting-card:nth-child(2) .card-evaluation-text p {
    letter-spacing: -0.8px;
  }

  /* 진로 역량과 공동체 역량 카드 (3, 4번째) - 다른 line-height */
  .consulting-card:nth-child(3) .card-evaluation-text p,
  .consulting-card:nth-child(4) .card-evaluation-text p {
    line-height: 1.6;
  }

  .card-hint-box {
    background-color: #ffffff;
    border: 1px solid #1144ff;
    border-radius: 8px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .hint-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #504ffb;
    white-space: nowrap;
  }

  .hint-row {
    display: flex;
    gap: 20px;
    align-items: center;
    width: 100%;
  }

  .hint-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #0f0f0f;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .hint-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.56px;
    color: #0f0f0f;
    white-space: normal;
    flex: 1 0 0;
    min-width: 0;
  }

  .hint-summary-box {
    background-color: #e6ebff;
    padding: 12px;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .hint-summary-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: 0;
    color: #000000;
    text-align: center;
    white-space: normal;
    width: 100%;
  }

  /* 기록 작성 보완가이드 (5단계) */
  .baer-guide-section {
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 40px;
  }

  .tip-header-row {
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }

  .tip-box-large {
    gap: 20px;
  }

  .tip-header-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3a3a3a;
  }

  .tip-content {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #0f0f0f;
  }

  .baer-title {
    font-family: "Inter", "Noto Sans KR", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.5;
    letter-spacing: -2.16px;
    color: #0f0f0f;
  }

  .baer-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #000000;
  }

  .baer-cards-grid {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .baer-cards-row {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .baer-card {
    background-color: #f7f8fb;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .baer-card:last-child {
    gap: 20px;
  }

  .baer-card-header {
    display: flex;
    gap: 20px;
    align-items: center;
  }

  .baer-icon-placeholder {
    width: 60px;
    height: 60px;
    flex-shrink: 0;
  }

  .baer-card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
    white-space: nowrap;
    margin: 0;
  }

  .baer-content-box {
    background-color: #ffffff;
    border: 1px solid #e1e7ec;
    border-radius: 20px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .baer-evaluation-badge {
    background-color: rgba(169, 228, 231, 0.44);
    border-radius: 8px;
    padding: 8px 0;
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.8px;
    color: #00aca5;
    text-align: center;
    white-space: nowrap;
    width: 100%;
  }

  .baer-evaluation-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -1.44px;
    color: #0f0f0f;
    white-space: normal;
    width: 100%;
  }

  .baer-direction-badge {
    background-color: #e6ebff;
    border-radius: 8px;
    padding: 8px 0;
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.8px;
    color: #1144ff;
    text-align: center;
    white-space: nowrap;
    width: 100%;
  }

  .baer-items {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
  }

  .baer-item {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    width: 100%;
  }

  .baer-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -0.28px;
    color: #1144ff;
    white-space: nowrap;
    width: 60px;
    flex-shrink: 0;
  }

  .baer-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.3px;
    color: #393939;
    white-space: normal;
    flex: 1 0 0;
    min-width: 0;
  }

  /* 컨설턴트의 한 마디 */
  .consultant-comment-section {
    background-color: #f7f8fb;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .consultant-icon {
    width: 93px;
    height: 107px;
    flex-shrink: 0;
  }

  .consultant-content-box {
    background-color: #ffffff;
    border: 1px solid #e1e7ec;
    border-radius: 20px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .consultant-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -0.64px;
    color: #1144ff;
    text-align: center;
    white-space: nowrap;
  }

  .consultant-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -1.35px;
    color: #000000;
    white-space: normal;
  }

  .consultant-text p {
    margin: 0;
  }
}
</style>
