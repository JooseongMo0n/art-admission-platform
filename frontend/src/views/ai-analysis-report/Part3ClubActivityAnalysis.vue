<template>
  <PageContainer>
    <!-- 동아리 활동 소개 -->
    <CollapsibleSection title="동아리 활동" :show-toggle="false">
      <!-- 동아리 활동이란? -->
      <div class="intro-box">
        <div class="intro-content">
          <p class="intro-title">동아리 활동이란?</p>
          <div class="intro-description">
            <p>
              동아리 활동은 학생이 관심 분야를 바탕으로 스스로 탐구하고 심화
              경험을 쌓는 대표적인 영역입니다. 단순한 취미 활동에 머무는 것이
              아니라, 특정 전공과 연계된 실습·연구·창작 경험을 통해 지속적인
              학업 역량과 전공 적합성을 보여주는 것이 핵심입니다.
            </p>
            <p>
              대학은 동아리 활동을 통해 지원자가 다음과 같은 역량을 갖추었는지를
              종합적으로 평가합니다.
            </p>
          </div>
          <div class="white-box">
            <ul class="info-list">
              <li>관심 분야를 꾸준히 탐구하며 전공에 대한 열의를 드러냈는가</li>
              <li>맡은 역할 속에서 책임감과 기여도를 발휘했는가</li>
              <li>팀과 함께 협력하며 문제를 해결한 경험이 있는가</li>
              <li>활동을 통해 성과와 발전 과정을 보여주었는가</li>
            </ul>
          </div>
          <p class="summary-text">
            즉, 동아리 활동은 단순한 참여 기록이 아니라, 전공 관심과 학업 역량을
            증명하는 핵심 지표로서 평가됩니다.
          </p>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 동아리 활동 평가 기준 -->
    <CollapsibleSection
      title="동아리활동 평가에서 중요한 기준"
      :show-toggle="false"
    >
      <div class="criteria-cards-row-container">
        <!-- 지속성과 성장 -->
        <div class="criteria-card">
          <div class="criteria-card-content">
            <div class="criteria-icon-placeholder">
              <img
                src="@/assets/icons/club-criteria-1.svg"
                alt="지속성과 성장"
              />
            </div>
            <h3 class="criteria-title">지속성과 성장</h3>
            <p class="criteria-description">
              활동이 1학년부터 3학년까지 꾸준히 이어지며 점진적으로 발전했는가
            </p>
          </div>
          <div class="criteria-example">
            <span class="example-badge">예시</span>
            <span class="example-text"
              >예: 1학년 기초 드로잉 → 2학년 전공 연계 실습 → 3학년 전시
              기획</span
            >
          </div>
        </div>

        <!-- 전공 연계성과 심화 탐구 -->
        <div class="criteria-card">
          <div class="criteria-card-content">
            <div class="criteria-icon-placeholder">
              <img
                src="@/assets/icons/club-criteria-2.svg"
                alt="전공 연계성과 심화 탐구"
              />
            </div>
            <h3 class="criteria-title">전공 연계성과 심화 탐구</h3>
            <p class="criteria-description">
              단순한 취미 활동이 아닌, 전공 및 진로와 직접적으로 연결되는
              활동인가
            </p>
          </div>
          <div class="criteria-example">
            <span class="example-badge">예시</span>
            <span class="example-text"
              >미술 동아리에서 포트폴리오 작품 제작을 통해 디자인학과 진로
              탐색</span
            >
          </div>
        </div>

        <!-- 협업과 리더십 -->
        <div class="criteria-card">
          <div class="criteria-card-content">
            <div class="criteria-icon-placeholder">
              <img
                src="@/assets/icons/club-criteria-3.svg"
                alt="협업과 리더십"
              />
            </div>
            <h3 class="criteria-title">협업과 리더십</h3>
            <p class="criteria-description">
              동아리에서 주도적인 역할을 하거나 팀워크 속에서 리더십을
              발휘했는가
            </p>
          </div>
          <div class="criteria-example">
            <span class="example-badge">예시</span>
            <span class="example-text"
              >동아리 부장으로서 활동 기획과 역할 분담을 주도</span
            >
          </div>
        </div>

        <!-- 성과와 확장성 -->
        <div class="criteria-card">
          <div class="criteria-card-content">
            <div class="criteria-icon-placeholder">
              <img
                src="@/assets/icons/club-criteria-4.svg"
                alt="성과와 확장성"
              />
            </div>
            <h3 class="criteria-title">성과와 확장성</h3>
            <p class="criteria-description">
              단순한 활동을 넘어 전시·대회·발표 등 외부 결과물로 확장되었는가
            </p>
          </div>
          <div class="criteria-example">
            <span class="example-badge">예시</span>
            <span class="example-text"
              >교내 전시회 개최 후 지역 미술제 참가</span
            >
          </div>
        </div>

        <!-- 기록의 구체성과 충실성 -->
        <div class="criteria-card">
          <div class="criteria-card-content">
            <div class="criteria-icon-placeholder">
              <img
                src="@/assets/icons/club-criteria-5.svg"
                alt="기록의 구체성과 충실성"
              />
            </div>
            <h3 class="criteria-title">기록의 구체성과 충실성</h3>
            <p class="criteria-description">
              생활기록부에 단순히 '참여'라고만 기록된 것이 아니라, 활동
              과정·성과·역할이 구체적으로 서술되어 있는가
            </p>
          </div>
          <div class="criteria-example">
            <span class="example-badge">예시</span>
            <span class="example-text"
              >'참여' 대신 '전시 주제 선정·작품 구성·홍보물 제작 참여' 등으로
              기록</span
            >
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 학생 유형 진단 -->
    <section class="student-type-diagnosis-section">
      <div class="diagnosis-container">
        <div class="diagnosis-image-box">
          <img
            src="@/assets/icons/student-character.svg"
            alt="학생 이미지"
            class="diagnosis-image"
          />
        </div>
        <div class="diagnosis-text-content">
          <p class="diagnosis-title">
            {{ studentName }} 님의 동아리활동에서 보이는 모습은
            <span class="highlight"
              >'{{
                activityTypeAnalysis.activityType || "분석 중"
              }}'</span
            >
            입니다.
          </p>
          <div class="diagnosis-description">
            <p
              v-if="activityTypeAnalysis.description"
              v-html="activityTypeAnalysis.description.replace(/\n/g, '<br />')"
            ></p>
            <p v-else>
              동아리활동 분석 데이터가 없습니다.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- 1단계: 활동 요약 리스트 -->
    <CollapsibleSection
      title="동아리 활동 요약 리스트"
      v-model="isActivitySummaryOpen"
    >
      <div class="step-content-wrapper">
        <div class="summary-content-wrapper">
          <!-- 표 -->
          <div class="summary-table-wrapper">
            <table class="summary-table">
              <thead>
                <tr class="table-header">
                  <th class="table-cell">번호</th>
                  <th class="table-cell">활동명</th>
                  <th class="table-cell">원문 요약</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(activity, index) in clubActivities"
                  :key="activity.id || index"
                  class="table-row"
                >
                  <td class="table-cell">{{ index + 1 }}</td>
                  <td class="table-cell">
                    {{ activity.activityName || activity.clubName || "-" }}
                  </td>
                  <td class="table-cell">
                    {{
                      activity.summary ||
                      activity.activityContent?.substring(0, 40) ||
                      "-"
                    }}
                  </td>
                </tr>
                <tr v-if="clubActivities.length === 0" class="table-row">
                  <td class="table-cell">-</td>
                  <td class="table-cell">동아리활동 데이터 없음</td>
                  <td class="table-cell">-</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 타임라인 그래프 -->
          <div class="timeline-wrapper">
            <div
              class="timeline-row"
              v-for="(item, index) in timelineData"
              :key="index"
            >
              <span class="timeline-year">{{ item.grade }}</span>
              <div class="timeline-bar" :class="`timeline-bar-${index + 1}`">
                <span class="timeline-label">{{ item.activityLevel }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="summary-info-box">
          <p class="summary-info-text">{{ growthPathSummary }}</p>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 2단계: 세부분석 -->
    <CollapsibleSection title="활동별 세부 분석" v-model="isDetailAnalysisOpen">
      <div class="step-content-wrapper">
        <div
          v-for="(activity, index) in clubActivities"
          :key="activity.id || index"
          class="detail-analysis-card"
        >
          <div class="activity-title-box">
            <p class="activity-title">
              {{
                activity.summary ||
                activity.activityContent?.substring(0, 40) ||
                "-"
              }}
            </p>
          </div>

          <div class="analysis-boxes-row">
            <!-- 역량 판정 -->
            <div class="analysis-box">
              <div class="analysis-badge">역량 판정</div>
              <div class="competency-rows">
                <div class="competency-row">
                  <p class="competency-label">학업</p>
                  <div class="competency-tag">
                    <span class="tag-label">전공관계성</span>
                    <span class="tag-value">{{
                      activity.majorRelevance || "보통"
                    }}</span>
                  </div>
                  <p
                    :class="[
                      'competency-status',
                      { 'competency-status-x': !activity.academicCompetency },
                    ]"
                  >
                    {{ activity.academicCompetency ? "O" : "X" }}
                  </p>
                  <p
                    v-if="
                      activity.academicCompetency && activity.academicReason
                    "
                    class="competency-detail"
                  >
                    ({{ activity.academicReason }})
                  </p>
                </div>
                <div class="competency-row">
                  <p class="competency-label">공동체</p>
                  <div class="competency-tag">
                    <span class="tag-label">전공관계성</span>
                    <span class="tag-value">{{
                      activity.majorRelevance || "보통"
                    }}</span>
                  </div>
                  <p
                    :class="[
                      'competency-status',
                      { 'competency-status-x': !activity.communityCompetency },
                    ]"
                  >
                    {{ activity.communityCompetency ? "O" : "X" }}
                  </p>
                  <p
                    v-if="
                      activity.communityCompetency && activity.communityReason
                    "
                    class="competency-detail"
                  >
                    ({{ activity.communityReason }})
                  </p>
                </div>
                <div class="competency-row">
                  <p class="competency-label">진로</p>
                  <div class="competency-tag">
                    <span class="tag-label">전공관계성</span>
                    <span class="tag-value">{{
                      activity.majorRelevance || "보통"
                    }}</span>
                  </div>
                  <p
                    :class="[
                      'competency-status',
                      { 'competency-status-x': !activity.careerCompetency },
                    ]"
                  >
                    {{ activity.careerCompetency ? "O" : "X" }}
                  </p>
                  <p
                    v-if="activity.careerCompetency && activity.careerReason"
                    class="competency-detail"
                  >
                    ({{ activity.careerReason }})
                  </p>
                </div>
              </div>
            </div>

            <!-- 분석근거 -->
            <div class="analysis-box">
              <div class="analysis-badge">분석근거</div>
              <div class="analysis-reason">
                <p v-for="(reason, idx) in activity.analysisReasons" :key="idx">
                  • {{ reason }}
                </p>
                <p v-if="!activity.analysisReasons?.length">
                  • 분석 데이터가 없습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
        <!-- 데이터 없을 때 기본 표시 -->
        <div v-if="clubActivities.length === 0" class="detail-analysis-card">
          <div class="activity-title-box">
            <p class="activity-title">
              애니메이션 제작 프로젝트에 참여하여 팀원과 역할 분담
            </p>
          </div>
          <div class="analysis-boxes-row">
            <div class="analysis-box">
              <div class="analysis-badge">역량 판정</div>
              <div class="competency-rows">
                <div class="competency-row">
                  <p class="competency-label">학업</p>
                  <div class="competency-tag">
                    <span class="tag-label">전공관계성</span
                    ><span class="tag-value">강함</span>
                  </div>
                  <p class="competency-status">O</p>
                  <p class="competency-detail">(문제 해결력, 자기주도성)</p>
                </div>
              </div>
            </div>
            <div class="analysis-box">
              <div class="analysis-badge">분석근거</div>
              <div class="analysis-reason">
                <p>• 단순 참여가 아니라 기획/실행에서 학업 역량 드러남</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 3단계: 점수 산출 -->
    <CollapsibleSection title="점수 산출" v-model="isScoreCalculationOpen">
      <div>
        <div class="score-content-wrapper">
          <div class="score-main-content">
            <!-- 5단계 평가기준 -->
            <div class="evaluation-criteria-box">
              <h3 class="criteria-title">5단계 평가기준</h3>
              <div class="criteria-list">
                <div class="criteria-item">
                  <div class="criteria-item-header">
                    <div class="criteria-color criteria-color-excellent"></div>
                    <p class="criteria-name">매우 우수</p>
                  </div>
                  <p class="criteria-description">
                    탐색 → 비교 → 방향 → 연결이 모두 이어져 전공 선택 서사가
                    완성되고, 교과·동아리·프로젝트 등으로 확장됨
                  </p>
                </div>
                <div class="criteria-item">
                  <div class="criteria-item-header">
                    <div class="criteria-color criteria-color-good"></div>
                    <p class="criteria-name">우수</p>
                  </div>
                  <p class="criteria-description">
                    비교·판단 과정을 통해 전공 적합성이 구체적으로 드러나고 일부
                    후속 활동과도 연결됨
                  </p>
                </div>
                <div class="criteria-item">
                  <div class="criteria-item-header">
                    <div class="criteria-color criteria-color-fair"></div>
                    <p class="criteria-name">양호</p>
                  </div>
                  <p class="criteria-description">
                    탐색과 비교 수준은 드러나며, 일부 진로 방향성이 확인되지만
                    심화나 연결은 부족함
                  </p>
                </div>
                <div class="criteria-item">
                  <div class="criteria-item-header">
                    <div
                      class="criteria-color criteria-color-needs-improvement"
                    ></div>
                    <p class="criteria-name">보완 필요</p>
                  </div>
                  <p class="criteria-description">
                    탐색 경험은 있으나 결과 해석·비교·판단 과정이 거의 없어 단순
                    참여 기록에 머묾
                  </p>
                </div>
                <div class="criteria-item">
                  <div class="criteria-item-header">
                    <div class="criteria-color criteria-color-poor"></div>
                    <p class="criteria-name">미흡</p>
                  </div>
                  <p class="criteria-description">
                    단순 체험 흔적만 있고, 진로 성찰·연계성이 전혀 드러나지 않음
                  </p>
                </div>
              </div>
            </div>

            <!-- 점수 산출 설명 -->
            <div class="score-summary-box">
              <p class="summary-description">
                본 표는 동아리활동 기록을 기반으로, 대학 평가의 주요 지표인
                학업·진로·공동체 역량과의 연계성을 분석하여
                단계별(우수·보통·미흡 등)로 점수화한 결과입니다.
              </p>

              <div class="overall-score-box">
                <h4 class="overall-score-title">종합 점수 산출</h4>
                <div class="overall-score-text">
                  <p>
                    미대입시 플랫폼 AI는 단순 참여 여부만 보는 것이 아니라, 기록을
                    다층적으로 평가합니다.<br />
                    1차로 활동 기록을 정량적으로 분석하고, 2차로 기록의
                    충실성(구체성·개인화·일관성·참여 깊이)을 반영하여 활동의
                    질적 평가까지 보정합니다.
                  </p>
                  <p>
                    이 과정을 통해 단순 참여 기록과 성과 중심 기록을 구분하여,
                    정량 + 정성 2단계에 걸친 더욱 정밀한 판단 분석을
                    제공합니다.<br />
                    이는 실제 입학사정관이나 교수진이 평가할 때와 유사한
                    관점으로, 학생부를 보다 입체적으로 해석하는 방식입니다.
                  </p>
                </div>
              </div>

              <!-- 역량별 슬라이더 -->
              <div class="competency-sliders">
                <!-- 학업 역량 -->
                <div class="slider-item">
                  <div class="slider-info">
                    <p class="slider-label">학업 역량</p>
                    <p class="slider-score">
                      점수: {{ activityScores.academicScore || "-" }}점/ 총100점
                    </p>
                  </div>
                  <div class="slider-bar-container">
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.academicScore, 0)
                          ? 'segment-active'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.academicScore, 0)
                      "
                    >
                      매우 우수
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.academicScore, 1)
                          ? 'segment-active-green'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.academicScore, 1)
                      "
                    >
                      우수
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.academicScore, 2)
                          ? 'segment-active-yellow'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.academicScore, 2)
                      "
                    >
                      양호
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.academicScore, 3)
                          ? 'segment-active-orange'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.academicScore, 3)
                      "
                    >
                      보완필요
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.academicScore, 4)
                          ? 'segment-active-red'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.academicScore, 4)
                      "
                    >
                      미흡
                    </div>
                  </div>
                </div>

                <!-- 진로 역량 -->
                <div class="slider-item">
                  <div class="slider-info">
                    <p class="slider-label">진로 역량</p>
                    <p class="slider-score">
                      점수: {{ activityScores.careerScore || "-" }}점/ 총100점
                    </p>
                  </div>
                  <div class="slider-bar-container">
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.careerScore, 0)
                          ? 'segment-active'
                          : 'segment-inactive',
                      ]"
                      :style="getSliderBarStyle(activityScores.careerScore, 0)"
                    >
                      매우 우수
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.careerScore, 1)
                          ? 'segment-active-green'
                          : 'segment-inactive',
                      ]"
                      :style="getSliderBarStyle(activityScores.careerScore, 1)"
                    >
                      우수
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.careerScore, 2)
                          ? 'segment-active-yellow'
                          : 'segment-inactive',
                      ]"
                      :style="getSliderBarStyle(activityScores.careerScore, 2)"
                    >
                      양호
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.careerScore, 3)
                          ? 'segment-active-orange'
                          : 'segment-inactive',
                      ]"
                      :style="getSliderBarStyle(activityScores.careerScore, 3)"
                    >
                      보완필요
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.careerScore, 4)
                          ? 'segment-active-red'
                          : 'segment-inactive',
                      ]"
                      :style="getSliderBarStyle(activityScores.careerScore, 4)"
                    >
                      미흡
                    </div>
                  </div>
                </div>

                <!-- 공동체 역량 -->
                <div class="slider-item">
                  <div class="slider-info">
                    <p class="slider-label">공동체 역량</p>
                    <p class="slider-score">
                      점수: {{ activityScores.communityScore || "-" }}점/
                      총100점
                    </p>
                  </div>
                  <div class="slider-bar-container">
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.communityScore, 0)
                          ? 'segment-active'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.communityScore, 0)
                      "
                    >
                      매우 우수
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.communityScore, 1)
                          ? 'segment-active-green'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.communityScore, 1)
                      "
                    >
                      우수
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.communityScore, 2)
                          ? 'segment-active-yellow'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.communityScore, 2)
                      "
                    >
                      양호
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.communityScore, 3)
                          ? 'segment-active-orange'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.communityScore, 3)
                      "
                    >
                      보완필요
                    </div>
                    <div
                      :class="[
                        'slider-bar-segment',
                        isSliderBarActive(activityScores.communityScore, 4)
                          ? 'segment-active-red'
                          : 'segment-inactive',
                      ]"
                      :style="
                        getSliderBarStyle(activityScores.communityScore, 4)
                      "
                    >
                      미흡
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 역량점수 연결 테이블 -->
    <CollapsibleSection
      title="동아리활동 → 대학 입시에서 어떻게 활용될까?"
      v-model="isCompetencyConnectionOpen"
    >
      <p class="connection-description">
        <strong
          >이 표는 학생이 참여한 동아리활동이 학종·면접·자소서·추천서·전공
          계열에서 어떻게 해석되고 입시에 활용되는지를 정리한
          내용입니다.</strong
        ><br />
        전공적합성·창의성·문제해결 과정 등 동아리활동만의 강점을 대학 평가
        기준에 맞춰 해석한 결과를 제공합니다.
      </p>

      <div class="connection-table-wrapper">
        <div class="connection-table">
          <div class="table-header-row">
            <div class="table-cell header-cell number-cell">활동번호</div>
            <div class="table-cell header-cell guide-cell">대학 입시 활용 가이드</div>
            <div class="table-cell header-cell content-cell">내용</div>
          </div>
          <!-- 활동별 5개 행 표시 -->
          <template v-for="(activity, actIndex) in clubActivities" :key="actIndex">
            <!-- 학종 -->
            <div class="table-row">
              <div class="table-cell number-cell row-first"><div class="activity-number-badge">{{ actIndex + 1 }}</div></div>
              <div class="table-cell guide-cell">학종에서는 이렇게 읽힙니다</div>
              <div class="table-cell content-cell">{{ activity.admissionGuide?.evaluationPerspective || '-' }}</div>
            </div>
            <!-- 면접 -->
            <div class="table-row">
              <div class="table-cell number-cell"></div>
              <div class="table-cell guide-cell">면접에서는 이렇게 질문됩니다</div>
              <div class="table-cell content-cell">{{ activity.admissionGuide?.interviewQuestions || '-' }}</div>
            </div>
            <!-- 자소서 -->
            <div class="table-row">
              <div class="table-cell number-cell"></div>
              <div class="table-cell guide-cell">자소서에서는 이렇게 활용하세요</div>
              <div class="table-cell content-cell">{{ activity.admissionGuide?.essayApplication || '-' }}</div>
            </div>
            <!-- 추천서 -->
            <div class="table-row">
              <div class="table-cell number-cell"></div>
              <div class="table-cell guide-cell">추천서에서는 이렇게 반영됩니다</div>
              <div class="table-cell content-cell">{{ activity.admissionGuide?.recommendationPoint || '-' }}</div>
            </div>
            <!-- 전공 계열별 -->
            <div class="table-row activity-last-row">
              <div class="table-cell number-cell"></div>
              <div class="table-cell guide-cell">전공 계열별 활용 포인트</div>
              <div class="table-cell content-cell">
                미대·디자인 → {{ activity.admissionGuide?.majorSpecificTips?.artDesign || '-' }} /
                인문사회 → {{ activity.admissionGuide?.majorSpecificTips?.humanities || '-' }} /
                자연공학 → {{ activity.admissionGuide?.majorSpecificTips?.scienceEngineering || '-' }}
              </div>
            </div>
          </template>
          <!-- 데이터 없을 때 -->
          <div v-if="clubActivities.length === 0" class="table-row">
            <div class="table-cell" style="width:100%; text-align:center; color:#888;">동아리활동 데이터가 없습니다.</div>
          </div>
        </div>
      </div>

      <!-- 컨설턴트 코멘트 -->
      <ConsultantComment>
        <template
          v-if="
            activityTypeAnalysis.strengths?.length ||
            activityTypeAnalysis.improvements?.length
          "
        >
          <p
            v-for="(strength, idx) in activityTypeAnalysis.strengths?.slice(
              0,
              2,
            )"
            :key="'s' + idx"
          >
            {{ strength }}
          </p>
          <p
            v-for="(
              improvement, idx
            ) in activityTypeAnalysis.improvements?.slice(0, 1)"
            :key="'i' + idx"
          >
            보완 힌트: {{ improvement }}
          </p>
        </template>
        <template v-else>
          <p>컨설턴트 코멘트 데이터가 없습니다.</p>
        </template>
      </ConsultantComment>
    </CollapsibleSection>

    <!-- 4단계: 비판적 컨설팅 -->
    <CollapsibleSection
      title="동아리활동 분석과 보완"
      v-model="isCriticalConsultingOpen"
    >
      <div class="step-content-wrapper">
        <div class="consulting-cards-grid">
          <!-- 동적 학년별 컨설팅 -->
          <div
            v-for="(consulting, index) in gradeConsulting"
            :key="index"
            class="consulting-card"
          >
            <h3 class="card-title">
              {{ consulting.title || `${consulting.grade} 동아리활동` }}
            </h3>
            <div class="card-evaluation-badge">개인 맞춤형 역량 평가</div>
            <p class="card-evaluation-text">
              "{{ consulting.quote || "활동 기록이 없습니다." }}"
            </p>
            <p
              class="card-description"
              v-html="
                consulting.evaluation?.replace(/\n/g, '<br />') ||
                '분석 데이터가 없습니다.'
              "
            ></p>
            <div class="hint-box">
              <p class="hint-title">보완힌트</p>
              <div class="hint-row">
                <span class="hint-label">강점</span>
                <span class="hint-description">{{
                  consulting.strength || "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="hint-row">
                <span class="hint-label">부족</span>
                <span class="hint-description">{{
                  consulting.weakness || "분석 데이터가 없습니다."
                }}</span>
              </div>
              <div class="summary-box">
                {{ consulting.summary || "보완 방향을 분석 중입니다." }}
              </div>
            </div>
          </div>

          <!-- 데이터 없을 때 기본 표시 -->
          <template v-if="gradeConsulting.length === 0">
            <div class="consulting-card">
              <h3 class="card-title">동아리활동 분석</h3>
              <div class="card-evaluation-badge">개인 맞춤형 역량 평가</div>
              <p class="card-evaluation-text" style="color: #888">
                "동아리활동 데이터가 없습니다."
              </p>
              <p class="card-description">-</p>
            </div>
          </template>
        </div>
      </div>
    </CollapsibleSection>

    <CollapsibleSection
      title="기록 작성 보완 가이드"
      v-model="isRecordGuideOpen"
    >
      <div class="tip-box">
        <div class="tip-header">
          <div class="tip-badge">TIP 👍</div>
          <p class="tip-text">
            좋은 동아리 활동 기록은 단순 참여 사실을 나열하는 것이 아니라, 배경
            → 행동 → 느낀 점 → 변화(BAER 구조)로 서술될 때 전공적합성과 공동체
            역량을 동시에 드러낼 수 있습니다.
          </p>
        </div>
        <div class="baer-structure-description">
          <p>
            <strong>배경(왜?)</strong> : 이 동아리에 참여하게 된 이유, 관심
            분야와의 연결, 개인 목표
          </p>
          <p>
            <strong>행동(무엇을?)</strong> : 구체적인 활동 과정(역할 분담,
            프로젝트 수행, 협업 방식)
          </p>
          <p>
            <strong>느낀 점(무엇을 깨달았나?)</strong> : 활동을 통해 배운 점,
            전공·진로와의 연계, 협력 속에서 얻은 성찰
          </p>
          <p>
            <strong>변화(어떻게 발전했나?)</strong> : 이후 대회 참가, 연구·전시,
            전공 탐구로의 확장, 지속적 활동으로의 발전
          </p>
        </div>
        <div class="final-description">
          <p>
            동아리 활동은 대학이 전공적합성과 공동체 역량을 동시에 평가하는 핵심
            항목입니다.
          </p>
          <p>
            단순 참여 기록으로는 차별화가 어렵기 때문에, 미대입시 플랫폼 추천 전문
            생기부 관리·학종 강사진과 함께 활동을 전공 탐구·협업 경험·지속
            서사로 연결하는 것이 효과적입니다.
          </p>
        </div>
      </div>
    </CollapsibleSection>

    <CollapsibleSection
      title="동아리활동 -> 배경,행동,느낀점,변화는 어떻게 드러났을까?"
      v-model="isBaerAnalysisOpen"
    >
      <p class="baer-description">
        학생의 동아리활동을 학업·진로·공동체 역량 관점에서 분석했습니다.<br />
        각 역량별로 활동이 어떻게 드러났는지, BAER(배경–행동–느낀 점–변화)
        구조에 따라 평가하고 보완 방향을 제시합니다.
      </p>

      <div class="competency-guide-cards">
        <!-- 학업 역량 -->
        <div class="guide-card">
          <div class="card-header">
            <div class="card-icon-box">
              <img
                src="@/assets/icons/academic-competency.svg"
                alt="학업 역량"
              />
            </div>
            <p class="card-title">학업 역량</p>
          </div>
          <div class="card-content-box">
            <div class="evaluation-badge">개인 맞춤형 역량 평가</div>
            <p class="evaluation-text">
              {{
                competencyConsulting.academicCompetency.weakness ||
                "단순히 \"과제를 했다, 보고서를 작성했다\" 수준으로 끝나 기록이 '참여 사실'에 머물러 있음."
              }}
            </p>
            <div class="guide-direction-badge">보완방향</div>
            <div class="baer-items">
              <div class="baer-item">
                <span class="baer-label">배경</span>
                <span class="baer-description-text">{{
                  competencyConsulting.academicCompetency.baerHints
                    ?.background || "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">행동</span>
                <span class="baer-description-text">{{
                  competencyConsulting.academicCompetency.baerHints?.action ||
                  "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">느낀 점</span>
                <span class="baer-description-text">{{
                  competencyConsulting.academicCompetency.baerHints?.emotion ||
                  "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">결정 · 변화</span>
                <span class="baer-description-text">{{
                  competencyConsulting.academicCompetency.baerHints?.result ||
                  "-"
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 진로 역량 -->
        <div class="guide-card">
          <div class="card-header">
            <div class="card-icon-box">
              <img src="@/assets/icons/career-competency.svg" alt="진로 역량" />
            </div>
            <p class="card-title">진로 역량</p>
          </div>
          <div class="card-content-box">
            <div class="evaluation-badge">개인 맞춤형 역량 평가</div>
            <p class="evaluation-text">
              {{
                competencyConsulting.careerCompetency.weakness ||
                "검사 결과·활동 결과만 나열되어, 학생의 내적 탐색 과정이 드러나지 않음."
              }}
            </p>
            <div class="guide-direction-badge">보완방향</div>
            <div class="baer-items">
              <div class="baer-item">
                <span class="baer-label">배경</span>
                <span class="baer-description-text">{{
                  competencyConsulting.careerCompetency.baerHints?.background ||
                  "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">행동</span>
                <span class="baer-description-text">{{
                  competencyConsulting.careerCompetency.baerHints?.action ||
                  "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">느낀 점</span>
                <span class="baer-description-text">{{
                  competencyConsulting.careerCompetency.baerHints?.emotion ||
                  "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">결정 · 변화</span>
                <span class="baer-description-text">{{
                  competencyConsulting.careerCompetency.baerHints?.result ||
                  "-"
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 공동체 역량 -->
        <div class="guide-card">
          <div class="card-header">
            <div class="card-icon-box">
              <img
                src="@/assets/icons/community-competency.svg"
                alt="공동체 역량"
              />
            </div>
            <p class="card-title">공동체 역량</p>
          </div>
          <div class="card-content-box">
            <div class="evaluation-badge">개인 맞춤형 역량 평가</div>
            <p class="evaluation-text">
              {{
                competencyConsulting.communityCompetency.weakness ||
                '"참여했다, 맡았다" 수준으로 협력과정·상호작용이 드러나지 않음.'
              }}
            </p>
            <div class="guide-direction-badge">보완방향</div>
            <div class="baer-items">
              <div class="baer-item">
                <span class="baer-label">배경</span>
                <span class="baer-description-text">{{
                  competencyConsulting.communityCompetency.baerHints
                    ?.background || "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">행동</span>
                <span class="baer-description-text">{{
                  competencyConsulting.communityCompetency.baerHints?.action ||
                  "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">느낀 점</span>
                <span class="baer-description-text">{{
                  competencyConsulting.communityCompetency.baerHints?.emotion ||
                  "-"
                }}</span>
              </div>
              <div class="baer-item">
                <span class="baer-label">결정 · 변화</span>
                <span class="baer-description-text">{{
                  competencyConsulting.communityCompetency.baerHints?.result ||
                  "-"
                }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 컨설턴트의 한 마디 -->
      <ConsultantComment>
        <template v-if="baerConsultantComment">
          <p v-html="baerConsultantComment.replace(/\n/g, '<br />')"></p>
        </template>
        <template v-else>
          <p>컨설턴트 코멘트 데이터가 없습니다.</p>
        </template>
      </ConsultantComment>
    </CollapsibleSection>
    <!-- 5단계: 기록 작성 보완 가이드 -->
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
const isActivitySummaryOpen = ref(true);
const isDetailAnalysisOpen = ref(true);
const isScoreCalculationOpen = ref(true);
const isCompetencyConnectionOpen = ref(true);
const isCriticalConsultingOpen = ref(true);
const isRecordGuideOpen = ref(true);
const isBaerAnalysisOpen = ref(true);

// 학생 이름
const studentName = ref("김아트");

// 동아리활동 유형 진단
const activityTypeAnalysis = ref({
  activityType: "",
  description: "",
  strengths: [],
  improvements: [],
});

// 동아리활동 데이터 (1단계, 2단계용)
const clubActivities = ref([]);

// 타임라인 그래프 데이터 (1단계용)
const timelineData = ref([
  { grade: "1학년", activityLevel: "기초활동" },
  { grade: "2학년", activityLevel: "전공심화" },
  { grade: "3학년", activityLevel: "기획,성과" },
]);

// 성장 경로 요약 (AI 생성)
const growthPathSummary = ref(
  "1학년 기초 활동 → 2학년 전공 심화 → 3학년 전시 기획으로 지속적 성장 경로가 드러납니다.",
);

// 역량 점수 (3단계용)
const activityScores = ref({
  academicScore: "",
  careerScore: "",
  communityScore: "",
});

// 학년별 컨설팅 (4단계용)
const gradeConsulting = ref([]);

// 역량별 컨설팅 (5단계 BAER 보완가이드용)
const competencyConsulting = ref({
  academicCompetency: {
    weakness: "",
    baerHints: {
      background: "왜 이 과제를 선택했는지 동기 밝히기",
      action: "자료 조사·분석 과정, 구체적 시도 언급",
      emotion: "탐구 과정에서 얻은 깨달음, 문제 해결 방식",
      result: "이후 과목·심화 탐구로의 연결",
    },
  },
  careerCompetency: {
    weakness: "",
    baerHints: {
      background: "활동/검사를 하게 된 이유 (진로 고민 배경)",
      action: "탐색→비교→판단 과정 기술",
      emotion: "결과와 내 성향의 일치/불일치에 대한 고민",
      result: "수업·동아리·진로 선택에 어떤 영향을 주었는지",
    },
  },
  communityCompetency: {
    weakness: "",
    baerHints: {
      background: "팀/집단 활동의 맥락",
      action: "본인의 역할, 협력 중 구체적 기여",
      emotion: "협력·소통에서 배운 점, 갈등 해결 경험",
      result: "이후 태도나 협력 방식의 발전",
    },
  },
});

// 컨설턴트의 한 마디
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

      // 동아리활동 데이터 바인딩 - AI 분석 결과 우선 사용
      const competencyList =
        data.clubActivityAnalysis?.activityCompetencyList ||
        data.report?.qualitativeAnalysis?.clubActivityAnalysis
          ?.activityCompetencyList ||
        [];

      if (competencyList.length > 0) {
        // AI가 생성한 활동 목록 사용 (활동명, 요약 포함)
        clubActivities.value = competencyList.map((activity) => ({
          activityName: activity.activityName || "",
          summary: activity.summary || "",
          academicCompetency: activity.academicCompetency || false,
          academicReason: activity.academicReason || "",
          careerCompetency: activity.careerCompetency || false,
          careerReason: activity.careerReason || "",
          communityCompetency: activity.communityCompetency || false,
          communityReason: activity.communityReason || "",
          majorRelevance: activity.majorRelevance || "보통",
          revealedElement: activity.revealedElement || "",
          analysisReasons: activity.analysisReasons || [],
          admissionGuide: activity.admissionGuide || {},
        }));
      } else if (data.activities?.club) {
        // AI 분석 결과가 없으면 원본 활동 데이터 사용
        clubActivities.value = data.activities.club.map((activity) => ({
          activityName: activity.activityName || activity.clubName || "",
          summary: activity.activityContent?.substring(0, 50) || "",
          academicCompetency: false,
          academicReason: "",
          careerCompetency: false,
          careerReason: "",
          communityCompetency: false,
          communityReason: "",
          majorRelevance: "보통",
          revealedElement: "",
          analysisReasons: [],
          admissionGuide: {},
        }));
      }

      // 역량 점수 바인딩
      if (data.evaluationScore) {
        activityScores.value = {
          academicScore: data.evaluationScore.academicScore || "",
          careerScore: data.evaluationScore.careerScore || "",
          communityScore: data.evaluationScore.communityScore || "",
        };
      }

      // 동아리활동 유형 분석 (AI 분석 결과에서 가져오기)
      const analysis =
        data.clubActivityAnalysis ||
        data.report?.qualitativeAnalysis?.clubActivityAnalysis;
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

        // 학년별 컨설팅 바인딩 (4단계용)
        if (analysis.gradeConsulting) {
          gradeConsulting.value = analysis.gradeConsulting;
        }

        // 타임라인 데이터 바인딩 (1단계용)
        if (analysis.timelineData && analysis.timelineData.length > 0) {
          timelineData.value = analysis.timelineData;
        }

        // 성장 경로 요약 바인딩
        if (analysis.growthPathSummary) {
          growthPathSummary.value = analysis.growthPathSummary;
        }

        // 역량별 컨설팅 바인딩 (5단계 BAER 보완가이드용)
        if (analysis.competencyConsulting) {
          const academic =
            analysis.competencyConsulting.academicCompetency || {};
          const career = analysis.competencyConsulting.careerCompetency || {};
          const community =
            analysis.competencyConsulting.communityCompetency || {};

          competencyConsulting.value = {
            academicCompetency: {
              weakness: academic.weakness || "",
              baerHints:
                academic.baerHints ||
                competencyConsulting.value.academicCompetency.baerHints,
            },
            careerCompetency: {
              weakness: career.weakness || "",
              baerHints:
                career.baerHints ||
                competencyConsulting.value.careerCompetency.baerHints,
            },
            communityCompetency: {
              weakness: community.weakness || "",
              baerHints:
                community.baerHints ||
                competencyConsulting.value.communityCompetency.baerHints,
            },
          };
        }

        // 컨설턴트의 한 마디 바인딩
        if (analysis.baerConsultantComment) {
          baerConsultantComment.value = analysis.baerConsultantComment.replace(
            /해당 학생/g,
            studentName.value + " 님",
          );
        }
      }
    }
  } catch (err) {
    console.error("Part3 동아리활동 데이터 로드 실패:", err);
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
.club-activity-page {
  display: flex;
  flex-direction: column;
  gap: 40px;
  max-width: 1728px;
  margin: 0 auto;
}

/* 동아리 활동 소개 */
.club-intro-section {
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.section-title-row {
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.section-title-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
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
}

.intro-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
}

.intro-description p {
  margin: 0 0 8px 0;
}

.intro-description p:last-child {
  margin-bottom: 0;
}

.white-box {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 8px;
  margin-top: 4px;
}

.info-list {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
  padding-left: 24px;
}

.info-list li {
  margin-bottom: 0;
}

.summary-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 4px 0 0 0;
}

/* 평가 기준 섹션 */
.evaluation-criteria-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.criteria-title-row {
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.criteria-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
}

.criteria-cards-row-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.criteria-card {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  gap: 20px;
}

.criteria-card-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.criteria-icon-placeholder {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.criteria-icon-placeholder img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.criteria-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

.criteria-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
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
  white-space: nowrap;
}

.example-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.5;
  letter-spacing: -1.26px;
  color: #505050;
}

.diagnosis-container {
  border: 1px solid #504ffb;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 40px;
  align-items: center;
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

.diagnosis-text-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.diagnosis-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.5;
  letter-spacing: -1.28px;
  color: #393939;
  margin: 0;
}

.diagnosis-title .highlight {
  color: #504ffb;
}

.diagnosis-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 300;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -0.4px;
  color: #0f0f0f;
}

.diagnosis-description p {
  margin: 0;
}

.diagnosis-description strong {
  font-weight: 700;
}

/* 1단계: 활동 요약 리스트 */
.activity-summary-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.summary-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
}

.toggle-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: none;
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

.summary-content-wrapper {
  display: flex;
  gap: 20px;
  width: 100%;
}

.summary-table-wrapper {
  flex-shrink: 0;
  width: 757px;
}

.summary-table {
  width: 100%;
  border-top: 2px solid #e8e8e8;
  border-collapse: collapse;
}

.table-header {
  background-color: #f7f8fb;
}

.table-header .table-cell {
  padding: 16px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  text-align: center;
  height: 56px;
}

.table-row .table-cell {
  padding: 16px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #0f0f0f;
  text-align: center;
  border-bottom: 1px solid #e8e8e8;
  height: 56px;
}

.timeline-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.timeline-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.timeline-year {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.32px;
  color: #8a8a8a;
  width: 50px;
  flex-shrink: 0;
}

.timeline-bar {
  height: 34px;
  border-radius: 0 99px 99px 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 10px;
}

.timeline-bar-1 {
  background: linear-gradient(90deg, #c8b7ff 0%, #9581ff 100%);
  width: 233px;
}

.timeline-bar-2 {
  background: linear-gradient(90deg, #b19fff 0%, #8064ff 100%);
  width: 533px;
}

.timeline-bar-3 {
  background: linear-gradient(90deg, #9a83ff 0%, #6747ff 100%);
  width: 738px;
}

.timeline-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.32px;
  color: #ffffff;
  white-space: nowrap;
}

.summary-info-box {
  background-color: #e6ebff;
  border-radius: 12px;
  padding: 20px;
}

.summary-info-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  color: #000000;
  text-align: center;
  margin: 0;
}

/* 2단계: 세부분석 */
.detail-analysis-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.analysis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.analysis-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
}

.detail-analysis-card {
  background-color: #f6f6ff;
  border: 1px solid #abaaff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.activity-title-box {
  width: 100%;
}

.activity-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

.analysis-boxes-row {
  display: flex;
  gap: 20px;
}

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
  width: fit-content;
}

.competency-rows {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.competency-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.competency-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  width: 100px;
  margin: 0;
}

.competency-tag {
  background-color: #dbe2ff;
  border-radius: 4px;
  padding: 4px 8px;
  display: flex;
  gap: 4px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
}

.tag-label {
  color: #4970ff;
}

.tag-value {
  color: #333333;
}

.competency-status {
  font-family: "Wanted Sans", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #1144ff;
  margin: 0;
}

.competency-status-x {
  color: #e85555;
}

.competency-detail {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
}

.analysis-reason {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.6;
  letter-spacing: 0;
  color: #0f0f0f;
}

.analysis-reason p {
  margin: 0;
}

/* 3단계: 점수 산출 */
.score-calculation-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.score-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.score-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
}

.score-content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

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

.criteria-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.criteria-item {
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

.criteria-color-excellent {
  background-color: #1144ff;
}

.criteria-color-good {
  background-color: #4aea86;
}

.criteria-color-fair {
  background-color: #ffd83c;
}

.criteria-color-needs-improvement {
  background-color: #ff9142;
}

.criteria-color-poor {
  background-color: #e85555;
}

.criteria-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.criteria-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

.score-summary-box {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.summary-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -0.96px;
  color: #8a8a8a;
  margin: 0;
}

.overall-score-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.overall-score-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.8;
  letter-spacing: -0.96px;
  color: #3a3a3a;
  margin: 0;
}

.overall-score-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
}

.overall-score-text p {
  margin: 0 0 8px 0;
}

.overall-score-text p:last-child {
  margin-bottom: 0;
}

.competency-sliders {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.slider-item {
  display: flex;
  gap: 80px;
  align-items: center;
}

.slider-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 180px;
  flex-shrink: 0;
}

.slider-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

.slider-score {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #1144ff;
  margin: 0;
}

.slider-bar-container {
  flex: 1;
  display: flex;
}

.slider-bar-segment {
  flex: 1;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  border-right: 2px solid #e8e8e8;
}

.slider-bar-segment:last-child {
  border-right: none;
}

.segment-inactive {
  background-color: #f3f3f3;
  color: #8a8a8a;
}

.segment-active {
  background-color: #ff922c;
  border-right: 2px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.segment-active-red {
  background-color: #ff5353;
  color: #ffffff;
}

.segment-active-green {
  background-color: #24dea0;
  border-right: 2px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

/* 역량점수 연결 테이블 */
.connection-table-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.connection-header {
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.connection-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  margin: 0;
}

.connection-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #000000;
  margin: 0;
  margin-bottom: 20px;
}

.connection-table {
  width: 100%;
  border-top: 2px solid #e8e8e8;
  display: flex;
  flex-direction: column;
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
  padding: 16px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #0f0f0f;
}

.connection-table .header-cell {
  background-color: #f7f8fb;
  font-size: 20px;
  letter-spacing: -0.4px;
  border-bottom: 1px solid #e8e8e8;
}

.connection-table .number-cell {
  width: 100px;
  flex-shrink: 0;
}

.connection-table .table-row .table-cell {
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
}

.activity-number-badge {
  width: 24px;
  height: 24px;
  background-color: #504ffb;
  border-radius: 99px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #ffffff;
  margin: 0 auto;
}

/* 대학 입시 활용 가이드 테이블 - 추가 스타일 */
.connection-table .guide-cell {
  width: 250px;
  flex-shrink: 0;
  text-align: left;
  background-color: #f7f8fb;
  font-weight: 500;
  white-space: nowrap;
}

.connection-table .table-row .guide-cell {
  background-color: #f7f8fb;
}

.connection-table .content-cell {
  flex: 1;
  text-align: left;
  line-height: 1.6;
  white-space: normal;
}

.connection-table .table-row .content-cell {
  height: auto;
  min-height: 56px;
  padding: 16px 20px;
}

.connection-table .activity-last-row {
  border-bottom: 2px solid #e8e8e8;
}

.connection-table .row-first .activity-number-badge {
  margin: 0 auto;
}

/* 4단계: 비판적 컨설팅 */
.critical-consulting-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.consulting-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
}

.consulting-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -1.28px;
  color: #000000;
  margin: 0;
}

.consulting-cards-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
}

.consulting-card {
  background-color: #f7f8fb;
  padding: 40px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  width: calc(50% - 20px);
}

.consulting-card:nth-child(3) {
  width: calc(50% - 20px);
}

.card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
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
  width: fit-content;
}

.card-evaluation-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -1.8px;
  color: #393939;
  margin: 0;
}

.card-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.6;
  letter-spacing: -1.44px;
  color: #393939;
  margin: 0;
}

.hint-box {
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
  margin: 0;
}

.hint-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.hint-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  width: 50px;
  flex-shrink: 0;
}

.hint-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  flex: 1;
}

.summary-box {
  background-color: #e6ebff;
  border-radius: 12px;
  padding: 20px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  color: #000000;
  text-align: center;
}

/* 5단계: 기록 작성 보완 가이드 */
.record-guide-section {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tip-box {
  background-color: #eafeff;
  border: 1px solid #a9e4e7;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tip-header {
  display: flex;
  gap: 20px;
  align-items: center;
  width: 100%;
}

.tip-badge {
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
}

.tip-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  flex: 1;
  margin: 0;
}

.baer-structure-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #0f0f0f;
}

.baer-structure-description p {
  margin: 0;
}

.baer-structure-description strong {
  font-weight: 700;
  color: #0f0f0f;
}

.baer-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 20px;
  margin: 0;
}

.baer-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: -1.62px;
  color: #000000;
  margin: 0;
}

.competency-guide-cards {
  display: flex;
  gap: 20px;
}

.guide-card {
  flex: 1;
  background-color: #f7f8fb;
  padding: 24px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  display: flex;
  gap: 20px;
  align-items: center;
}

.card-icon-box {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-icon-box img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.card-content-box {
  background-color: #ffffff;
  border: 1px solid #e1e7ec;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.evaluation-badge {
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
}

.evaluation-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.guide-direction-badge {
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
  width: 80px;
  flex-shrink: 0;
}

.baer-description-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -0.4px;
  color: #393939;
  flex: 1;
}

.final-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.final-description p {
  margin: 0 0 8px 0;
}

.final-description p:last-child {
  margin-bottom: 0;
}

.step-content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* 전체 페이지 */
  .club-activity-page {
    margin-top: 40px;
    gap: 20px;
  }

  /* 동아리 활동 소개 */
  .intro-box {
    padding: 16px;
    gap: 20px;
  }

  .intro-title {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .intro-description {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 180%;
    /* 25.2px */
    letter-spacing: -0.56px;
  }

  .intro-description p {
    margin: 0;
  }

  .white-box {
    padding: 8px;
  }

  .info-list {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 180%;
    /* 25.2px */
    letter-spacing: -0.56px;
  }

  .summary-text {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 180%;
    /* 25.2px */
    letter-spacing: -0.56px;
  }

  /* 평가 기준 카드 */
  .criteria-cards-row-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .criteria-card {
    width: 100%;
    padding: 12px;
    gap: 4px;
  }

  .criteria-card-content {
    gap: 4px;
  }

  .criteria-icon-placeholder {
    width: 60px;
    height: 60px;
  }

  /* 마지막 카드(기록의 구체성과 충실성)는 아이콘 크기 80px */

  .criteria-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 18px;
    line-height: 1.3;
    letter-spacing: -0.72px;
    color: #3a3a3a;
  }

  .criteria-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -1.35px;
    color: #0f0f0f;
  }

  .criteria-example {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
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
  }

  .example-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -1.26px;
    color: #505050;
  }

  /* 학생 유형 진단 */
  .student-type-diagnosis-section {
  }

  .diagnosis-container {
    padding: 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 16px;
  }

  .diagnosis-image-box {
    width: 120px;
    height: 120px;
  }

  .diagnosis-text-content {
    gap: 10px;
  }

  .diagnosis-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.5;
    letter-spacing: -1.92px;
    text-align: left;
  }

  .diagnosis-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 300;
    font-size: 15px;
    line-height: 1.6;
    letter-spacing: -0.3px;
  }

  /* 활동 요약 리스트 */
  .step-badge-container {
    gap: 6px;
  }

  .step-badge {
    padding: 4px 8px;
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .step-title {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .summary-content-wrapper {
    flex-direction: column;
    gap: 20px;
  }

  .summary-table-wrapper {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .summary-table-wrapper::-webkit-scrollbar {
    display: none;
  }

  .summary-table {
    min-width: 494px;
  }

  .table-header .table-cell {
    padding: 10px 8px;
    font-size: 13px;
    letter-spacing: -0.52px;
    height: auto;
  }

  .table-row .table-cell {
    padding: 10px 8px;
    font-size: 13px;
    letter-spacing: -0.52px;
    height: auto;
  }

  /* 타임라인 */
  .timeline-wrapper {
    display: none;
  }

  .timeline-year {
    font-size: 13px;
    letter-spacing: -0.52px;
    width: 40px;
  }

  .timeline-bar {
    height: 28px;
    padding-right: 8px;
  }

  .timeline-bar-1 {
    width: 120px;
  }

  .timeline-bar-2 {
    width: 200px;
  }

  .timeline-bar-3 {
    width: 280px;
  }

  .timeline-label {
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .summary-info-box {
    padding: 16px;
  }

  .summary-info-text {
    font-size: 15px;
    font-style: normal;
    font-weight: 500;
    line-height: 150%;
  }

  /* 세부분석 */
  .detail-analysis-card {
    padding: 20px;
    gap: 20px;
  }

  .activity-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3a3a3a;
  }

  .analysis-boxes-row {
    flex-direction: column;
    gap: 20px;
  }

  .analysis-box {
    padding: 16px;
    gap: 4px;
  }

  .analysis-badge {
    padding: 4px 12px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -1.44px;
    color: #ffffff;
  }

  .competency-rows {
    gap: 4px;
  }

  .competency-row {
    gap: 4px;
  }

  .competency-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.28px;
    color: #0f0f0f;
    width: 40px;
  }

  .competency-tag {
    padding: 4px 8px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .competency-status {
    font-family: "Wanted Sans", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .competency-detail {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -1.26px;
    color: #0f0f0f;
  }

  .analysis-reason {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: 0;
    color: #0f0f0f;
  }

  /* 평가기준 */
  .evaluation-criteria-box {
    gap: 20px;
  }

  .criteria-title {
    font-family: "Inter", "Noto Sans KR", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.6;
    letter-spacing: -0.8px;
    color: #000000;
  }

  .criteria-list {
    gap: 8px;
  }

  .criteria-item {
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
  }

  .criteria-item-header {
    display: flex;
    gap: 2px;
    align-items: center;
  }

  .criteria-color {
    width: 12px;
    height: 12px;
    border-radius: 6px;
  }

  .criteria-name {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #0f0f0f;
  }

  .criteria-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -0.56px;
    color: #0f0f0f;
  }

  /* 점수 산출 */
  .score-summary-box {
    gap: 20px;
  }

  .summary-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #8a8a8a;
  }

  .overall-score-box {
    padding: 16px;
    gap: 4px;
  }

  .overall-score-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.8;
    letter-spacing: -0.8px;
    color: #3a3a3a;
  }

  .overall-score-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #3a3a3a;
  }

  .competency-sliders {
    gap: 20px;
  }

  .slider-item {
    gap: 10px;
    align-items: center;
  }

  .slider-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100px;
    flex-shrink: 0;
    align-items: flex-start;
    justify-content: center;
  }

  .slider-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3a3a3a;
  }

  .slider-score {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #1144ff;
    white-space: nowrap;
  }

  .slider-bar-container {
    flex: 1;
    display: flex;
    min-width: 0;
    min-height: 1px;
  }

  .slider-bar-segment {
    flex: 1 0 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 0;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    white-space: nowrap;
    min-width: 0;
    min-height: 1px;
  }

  .slider-bar-segment.inactive {
    background-color: #f3f3f3;
    color: #8a8a8a;
    border-right: 2px solid #e8e8e8;
  }

  .slider-bar-segment.inactive:last-child {
    border-right: none;
  }

  .slider-bar-segment.active {
    color: #ffffff;
    border-right: 2px solid rgba(255, 255, 255, 0.2);
  }

  .slider-bar-segment.active:last-child {
    border-right: none;
  }

  /* 역량점수 연결 테이블 */
  .connection-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -1.26px;
    color: #000000;
    margin-bottom: 0px;
  }

  .connection-table-wrapper {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .connection-table {
    width: 100%;
    border-top: 2px solid #e8e8e8;
    display: flex;
    flex-direction: column;
    min-width: 700px;
  }

  .connection-table .table-header-row {
    display: flex;
    width: 100%;
  }

  .connection-table .table-row {
    display: flex;
    width: 100%;
    background-color: #ffffff;
  }

  .connection-table .table-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.28px;
    color: #0f0f0f;
    height: auto;
    min-height: 48px;
  }

  .connection-table .header-cell {
    background-color: #f7f8fb;
    border-bottom: 1px solid #e8e8e8;
  }

  .connection-table .table-row .table-cell {
    border-bottom: 1px solid #e8e8e8;
  }

  .connection-table .number-cell {
    width: 60px;
    flex-shrink: 0;
  }

  .connection-table .guide-cell {
    width: 180px;
    flex-shrink: 0;
    background-color: #f7f8fb;
    font-size: 13px;
  }

  .connection-table .content-cell {
    flex: 1;
    text-align: left;
    font-size: 13px;
  }


  .activity-number-badge {
    width: 24px;
    height: 24px;
    background-color: #504ffb;
    border-radius: 99px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
    color: #ffffff;
  }

  /* 비판적 컨설팅 */
  .consulting-cards-grid {
    flex-direction: column;
    gap: 20px;
  }

  .consulting-card {
    width: 100%;
    padding: 20px;
    gap: 20px;
  }

  .consulting-card:nth-child(3) {
    width: 100%;
  }

  .card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 18px;
    line-height: 1.2;
    letter-spacing: -0.9px;
    color: #0f0f0f;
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
  }

  .card-evaluation-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.6;
    letter-spacing: -1.44px;
    color: #393939;
  }

  .card-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -1.26px;
    color: #393939;
  }

  .hint-box {
    background-color: #ffffff;
    border: 1px solid #1144ff;
    border-radius: 8px;
    padding: 16px;
    gap: 4px;
  }

  .hint-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #504ffb;
  }

  .hint-row {
    flex-direction: row;
    gap: 20px;
    align-items: center;
  }

  .hint-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -0.6px;
    color: #0f0f0f;
    width: 34px;
    flex-shrink: 0;
  }

  .hint-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.56px;
    color: #0f0f0f;
    flex: 1;
  }

  .summary-box {
    background-color: #e6ebff;
    border-radius: 4px;
    padding: 12px;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -0.56px;
    color: #000000;
    text-align: center;
  }

  /* 기록 작성 보완 가이드 */
  .record-guide-section {
    padding: 20px;
    gap: 20px;
  }

  .tip-box {
    padding: 20px;
    gap: 10px;
  }

  .tip-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .tip-badge {
    padding: 4px 10px;
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .tip-text {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .baer-structure-description {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .baer-title {
    font-size: 20px;
    letter-spacing: -0.8px;
    padding-bottom: 16px;
  }

  .baer-description {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .competency-guide-cards {
    flex-direction: column;
    gap: 20px;
  }

  .guide-card {
    padding: 16px;
    gap: 10px;
  }

  .card-header {
    gap: 20px;
  }

  .card-icon-box {
    width: 60px;
    height: 60px;
  }

  .card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
  }

  .card-content-box {
    background-color: #ffffff;
    border: 1px solid #e1e7ec;
    border-radius: 20px;
    padding: 16px;
    gap: 10px;
  }

  .evaluation-badge {
    background-color: rgba(169, 228, 231, 0.44);
    border-radius: 8px;
    padding: 8px 0;
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.8px;
    color: #00aca5;
  }

  .evaluation-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -1.44px;
    color: #0f0f0f;
  }

  .guide-direction-badge {
    background-color: #e6ebff;
    border-radius: 8px;
    padding: 8px 0;
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.8px;
    color: #1144ff;
  }

  .baer-items {
    gap: 4px;
  }

  .baer-item {
    flex-direction: row;
    gap: 10px;
    align-items: flex-start;
  }

  .baer-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -1.28px;
    color: #1144ff;
    width: 60px;
    flex-shrink: 0;
  }

  .baer-description-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -0.32px;
    color: #393939;
    flex: 1;
  }

  .final-description {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .final-description p {
    margin: 0;
  }
}
</style>
