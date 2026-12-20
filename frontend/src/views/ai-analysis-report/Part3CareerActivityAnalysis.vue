<template>
  <PageContainer :gap="40" :mobile-gap="20">
    <!-- 진로 활동 소개 -->
    <CollapsibleSection title="진로 활동" :show-toggle="false">
      <!-- 진로활동이란? -->
      <div class="intro-box">
        <div class="intro-content">
          <p class="intro-title">진로활동이란?</p>
          <div class="intro-description">
            <p>
              진로활동은 학생이 자신의 적성과 흥미를 탐색하고, 전공과 직업에
              대한 이해를 구체화하는 과정입니다. 단순한 체험에 머무르는 것이
              아니라, 탐색 → 비교 → 판단 → 선택의 과정을 거쳐 진로 방향성을
              발전시키고 전공 적합성을 드러내는 것이 핵심입니다.
            </p>
            <p>
              대학은 진로활동을 통해 지원자가 스스로 탐색을 기획하며 주도성을
              발휘했는지, 관심 분야를 전공 및 진로와 연결하여 구체적으로
              탐구했는지, 탐색 과정을 통해 계획성과 실행력을 보여줬는지, 학년이
              올라갈수록 지속적이고 심화된 활동으로 발전했는지, 다른
              활동(자율·동아리·세특)과 연계되어 일관된 진로 스토리를 형성했는지
              를 종합적으로 확인합니다.
            </p>
            <p>
              즉, 진로활동은 단순한 직업 체험이 아니라, 학생이 전공과 진로를
              스스로 설계해 나가는 과정으로 평가됩니다.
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
            즉, 진로활동은 단순한 참여 기록이 아니라, 전공 관심과 학업 역량을
            증명하는 핵심 지표로서 평가됩니다.
          </p>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 진로활동 평가 기준 -->
    <CollapsibleSection
      title="진로활동 평가에서 중요한기준"
      :show-toggle="false"
    >
      <div class="criteria-cards-row-container">
        <div class="criteria-cards-row">
          <!-- 탐색의 주도성 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/career-criteria-1.svg"
                  alt="탐색의 주도성"
                />
              </div>
              <h3 class="criteria-title">탐색의 주도성</h3>
              <p class="criteria-description">
                교사의 안내에 따른 체험이 아니라, 스스로 탐구를 기획·실행했는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >미술관 학예사 직업 탐구를 위해 전시 담당자 인터뷰 진행</span
              >
            </div>
          </div>

          <!-- 전공 연계성 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/career-criteria-2.svg"
                  alt="전공 연계성"
                />
              </div>
              <h3 class="criteria-title">전공 연계성</h3>
              <p class="criteria-description">
                진로활동이 희망 학과와 직접적으로 연결되었는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >디자인학과 관심을 바탕으로 : 광고 포스터 기획 과정 체험</span
              >
            </div>
          </div>

          <!-- 실천 과정의 구체성 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/career-criteria-3.svg"
                  alt="실천 과정의 구체성"
                />
              </div>
              <h3 class="criteria-title">실천 과정의 구체성</h3>
              <p class="criteria-description">
                탐색 활동이 단순 견학에 그치지 않고 구체적 경험으로 이어졌는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >건축 직업 체험 후 건축 모형 설계 활동으로 발전</span
              >
            </div>
          </div>
        </div>

        <!-- 두 번째 row (2개) -->
        <div class="criteria-cards-row">
          <!-- 지속적 탐구와 발전 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/career-criteria-4.svg"
                  alt="지속적 탐구와 발전"
                />
              </div>
              <h3 class="criteria-title">지속적 탐구와 발전</h3>
              <p class="criteria-description">
                학년별·학기별로 꾸준히 진로 탐구가 이어졌는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >1학년 진로 검사 → 2학년 진로 캠프 → 3학년 전공 세미나
                발표</span
              >
            </div>
          </div>

          <!-- 연계성과 일관성 -->
          <div class="criteria-card">
            <div class="criteria-card-content">
              <div class="criteria-icon-placeholder">
                <img
                  src="@/assets/icons/career-criteria-5.svg"
                  alt="연계성과 일관성"
                />
              </div>
              <h3 class="criteria-title">연계성과 일관성</h3>
              <p class="criteria-description">
                자율·동아리·세특과 방향이 연결되어 일관된 스토리를 형성했는가?
              </p>
            </div>
            <div class="criteria-example">
              <span class="example-badge">예시</span>
              <span class="example-text"
                >진로활동에서 전시 기획 관심을 드러내고, 동아리·세특과
                연계</span
              >
            </div>
          </div>
        </div>
      </div>
      <!-- 첫 번째 row (3개) -->
    </CollapsibleSection>

    <!-- 학생 유형 진단 -->
    <section class="student-type-diagnosis-section">
      <div class="diagnosis-content-wrapper">
        <div class="diagnosis-image-box">
          <img
            src="@/assets/icons/student-character.svg"
            alt="학생 이미지"
            class="diagnosis-image"
          />
        </div>
        <div class="diagnosis-text-content">
          <div class="diagnosis-title">
            {{ studentName }} 님의 진로활동에서 보이는 모습은 <br />
            <span class="highlight" v-if="activityTypeAnalysis.activityType"
              >'{{ activityTypeAnalysis.activityType }}'</span
            >
            <span class="highlight" v-else>'분석 중'</span>
            입니다.
          </div>
          <div class="diagnosis-description">
            <p
              class="diagnosis-paragraph"
              v-if="activityTypeAnalysis.description"
            >
              {{ activityTypeAnalysis.description }}
            </p>
            <p class="diagnosis-paragraph" v-else>
              진로활동 분석 데이터가 없습니다.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- 진로활동 역량 진단 (토글) -->
    <CollapsibleSection
      title="진로활동 역량 진단"
      v-model="isActivitySummaryOpen"
    >
      <!-- 1단계: 활동 요약 리스트 -->
      <div>
        <div class="stage-badge-container">
          <div class="stage-badge">
            <span class="stage-number">1 단계</span>
          </div>
          <h3 class="stage-title">활동 요약 리스트</h3>
        </div>

        <!-- 표 -->
        <div class="summary-table-container">
          <div class="table-header">
            <div class="table-cell" style="width: 122px">학년</div>
            <div class="table-cell" style="flex: 1">활동명</div>
            <div class="table-cell" style="flex: 1">원문/활동번호</div>
          </div>
          <!-- 동적 데이터 -->
          <template v-if="activitySummaryByGrade.length > 0">
            <div
              class="table-row"
              v-for="(item, index) in activitySummaryByGrade"
              :key="index"
            >
              <div class="table-cell" style="width: 122px">
                {{ item.grade }}
              </div>
              <div class="table-cell" style="flex: 1">
                {{ item.activityNames }}
              </div>
              <div class="table-cell" style="flex: 1">
                {{ item.originalRecord }}
              </div>
            </div>
          </template>
          <!-- 폴백 데이터 -->
          <template v-else>
            <div class="table-row">
              <div class="table-cell" style="width: 122px">-</div>
              <div class="table-cell" style="flex: 1">
                진로활동 데이터가 없습니다.
              </div>
              <div class="table-cell" style="flex: 1; color: #888">
                -
              </div>
            </div>
          </template>
        </div>

        <!-- 요약 박스 -->
        <div class="summary-box-blue">
          <p class="summary-box-text" v-if="summaryComment">
            {{ summaryComment }}
          </p>
          <p class="summary-box-text" v-else>
            진로활동 요약 데이터가 없습니다.
          </p>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 세부분석 및 기록작성 보완 가이드 (토글) -->
    <CollapsibleSection
      title="세부분석 및 기록작성 보완 가이드"
      v-model="isDetailAnalysisOpen"
    >
      <div>
        <div class="stage-badge-container">
          <div class="stage-badge">
            <span class="stage-number">2 단계</span>
          </div>
          <h3 class="stage-title">세부분석 및 기록작성 보완 가이드</h3>
        </div>

        <!-- 세부 분석 카드 (동적) -->
        <template v-if="detailAnalysisCards.length > 0">
          <div
            class="detail-analysis-card"
            v-for="(card, index) in detailAnalysisCards"
            :key="index"
          >
            <h4 class="card-title">{{ card.activityTitle }}</h4>

            <div class="analysis-content-row">
              <!-- 역량 판정 -->
              <div class="competency-evaluation-box">
                <div class="evaluation-badge">역량 판정</div>

                <div class="competency-item">
                  <p class="competency-label">학업</p>
                  <div class="competency-tag">
                    <span class="tag-label-blue">전공관계성</span>
                    <span class="tag-label-black">{{
                      card.majorRelevance || "보통"
                    }}</span>
                  </div>
                  <p
                    :class="
                      card.academicCompetency
                        ? 'competency-status-o'
                        : 'competency-status-x'
                    "
                  >
                    {{ card.academicCompetency ? "O" : "X" }}
                  </p>
                  <p
                    v-if="card.academicCompetency && card.academicDetail"
                    class="competency-detail"
                  >
                    ({{ card.academicDetail }})
                  </p>
                </div>

                <div class="competency-item">
                  <p class="competency-label">공동체</p>
                  <div class="competency-tag">
                    <span class="tag-label-blue">전공관계성</span>
                    <span class="tag-label-black">{{
                      card.majorRelevance || "보통"
                    }}</span>
                  </div>
                  <p
                    :class="
                      card.communityCompetency
                        ? 'competency-status-o'
                        : 'competency-status-x'
                    "
                  >
                    {{ card.communityCompetency ? "O" : "X" }}
                  </p>
                  <p
                    v-if="card.communityCompetency && card.communityDetail"
                    class="competency-detail"
                  >
                    ({{ card.communityDetail }})
                  </p>
                </div>

                <div class="competency-item">
                  <p class="competency-label">진로</p>
                  <div class="competency-tag">
                    <span class="tag-label-blue">전공관계성</span>
                    <span class="tag-label-black">{{
                      card.majorRelevance || "보통"
                    }}</span>
                  </div>
                  <p
                    :class="
                      card.careerCompetency
                        ? 'competency-status-o'
                        : 'competency-status-x'
                    "
                  >
                    {{ card.careerCompetency ? "O" : "X" }}
                  </p>
                  <p
                    v-if="card.careerCompetency && card.careerDetail"
                    class="competency-detail"
                  >
                    ({{ card.careerDetail }})
                  </p>
                </div>
              </div>

              <!-- 분석근거 -->
              <div class="analysis-reason-box">
                <div class="evaluation-badge">분석근거</div>
                <div class="reason-text">
                  <p v-for="(reason, rIdx) in card.analysisReasons" :key="rIdx">
                    • {{ reason }}
                  </p>
                  <p v-if="!card.analysisReasons?.length">
                    • 분석 데이터가 없습니다.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- 폴백 데이터 -->
        <div v-else class="detail-analysis-card">
          <h4 class="card-title">세부분석 데이터가 없습니다.</h4>
          <div class="analysis-content-row">
            <div class="competency-evaluation-box">
              <div class="evaluation-badge">역량 판정</div>
              <p style="color: #888; padding: 10px">
                진로활동 데이터를 분석 중입니다.
              </p>
            </div>
            <div class="analysis-reason-box">
              <div class="evaluation-badge">분석근거</div>
              <div class="reason-text"><p>-</p></div>
            </div>
          </div>
        </div>

        <!-- TIP 박스 -->
        <div class="tip-box">
          <div class="tip-header">
            <div class="tip-badge">TIP 👍</div>
            <p class="tip-text">
              좋은 진로 활동 기록은 단순 체험 나열이 아니라, 탐색 → 비교 → 방향
              → 연결의 단계가 드러날 때 전공적합성과 탐구역량을 효과적으로
              보여줄 수 있습니다.
            </p>
          </div>
          <div class="tip-detail">
            <p>
              <strong>탐색(관심 갖기) </strong>: 왜 이 활동에 참여했는가? → 관심
              전공·직업군과의 연결, 참여 동기, 개인적 목표
            </p>
            <p>
              <strong>비교(살펴보기) </strong>: 활동을 통해 무엇을 접했는가? →
              강의·특강·멘토링·기관 탐방·인터뷰 등, 전공/직업군 비교 경험
            </p>
            <p>
              <strong>방향(판단하기)</strong> : 어떤 점을 깨달았는가? → 진로
              적합성에 대한 성찰, 나의 성향과 전공이 맞는지에 대한 판단
            </p>
            <p>
              <strong>연결(실천하기) </strong>: 이후 어떻게 확장했는가? → 과목
              선택, 동아리·프로젝트 참여, 자기소개서·면접 주제로 발전, 장기적
              진로 계획과 연계
            </p>
          </div>
          <div class="tip-summary">
            <p>
              진로활동은 대학이 전공적합성과 탐구심을 직접적으로 확인하는 핵심
              항목입니다.
            </p>
            <p>
              따라서 단순히 '참여했다'는 수준을 넘어서, 각 활동이
              탐색·비교·방향·연결 단계에서 어디까지 발전했는지를 기록으로
              보여주는 것이 차별화의 핵심입니다.
            </p>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 진로활동 → 탐색에서 진로 연결로 (토글) -->
    <CollapsibleSection
      title="진로활동 → 탐색에서 진로 연결로 얼마나 이어졌을까?"
      v-model="isConnectionOpen"
    >
      <div class="connection-description-box">
        <p class="connection-description-text">
          이 표는 진로활동에 기록된 개별 활동 원문을 바탕으로, 대학이 평가하는
          단계(관심 갖기 → 비교하기 → 방향 잡기 → 연결하기) 중 어디까지
          드러났는지를 시각적으로 표시한 것입니다. 이를 통해 각 활동이 단순
          체험에 머무는지, 아니면 전공 선택 서사로 발전했는지를 한눈에 확인할 수
          있습니다.
        </p>
      </div>

      <!-- 연결 테이블 -->
      <div class="connection-table-wrapper">
        <div class="connection-table">
          <!-- 테이블 헤더 -->
          <div class="connection-table-header">
            <div class="header-cell" style="width: 122px">학년</div>
            <div class="header-cell" style="width: 122px">활동 번호</div>
            <div class="header-cell" style="width: 288px">원문 기록</div>
            <div class="header-cell" style="flex: 1">
              단계 (관심→비교→방향→연결)
            </div>
            <div class="header-cell" style="width: 350px">세부 분석</div>
            <div class="header-cell" style="flex: 1">개인 맞춤형 역량평가</div>
            <div class="header-cell" style="flex: 1">보완 힌트</div>
          </div>

          <!-- 동적 데이터 -->
          <template v-if="connectionTable.length > 0">
            <div
              class="connection-table-grade-group"
              v-for="(gradeGroup, gIndex) in connectionTable"
              :key="gIndex"
            >
              <div class="grade-cell-wrapper">
                <div class="grade-cell">
                  {{ String(gradeGroup.grade).replace("학년", "") }}학년
                </div>
              </div>

              <div class="activities-wrapper">
                <div
                  class="activity-row"
                  v-for="(activity, aIndex) in gradeGroup.activities"
                  :key="aIndex"
                >
                  <div class="activity-number-cell">
                    <div class="number-badge">
                      {{ activity.activityNumber }}
                    </div>
                  </div>
                  <div class="record-cell">{{ activity.originalRecord }}</div>
                  <div class="stage-cell">
                    <div
                      class="stage-bar"
                      :class="{ active: activity.stages.interest }"
                    >
                      관심
                    </div>
                    <div
                      class="stage-bar"
                      :class="{ active: activity.stages.compare }"
                    >
                      비교
                    </div>
                    <div
                      class="stage-bar"
                      :class="{ active: activity.stages.direction }"
                    >
                      방향
                    </div>
                    <div
                      class="stage-bar"
                      :class="{ active: activity.stages.connection }"
                    >
                      연결
                    </div>
                  </div>
                  <div class="analysis-cell">
                    관심: {{ activity.stageAnalysis.interest }}<br />
                    비교: {{ activity.stageAnalysis.compare }}<br />
                    방향: {{ activity.stageAnalysis.direction }}<br />
                    연결: {{ activity.stageAnalysis.connection }}
                  </div>
                  <div class="evaluation-cell">{{ activity.evaluation }}</div>
                  <div class="hint-cell">{{ activity.hint }}</div>
                </div>
              </div>
            </div>
          </template>

          <!-- 폴백 데이터 (데이터 없을 때) -->
          <template v-else>
            <!-- 1학년 -->
            <div class="connection-table-grade-group">
              <div class="grade-cell-wrapper">
                <div class="grade-cell">1학년</div>
              </div>
              <div class="activities-wrapper">
                <div class="activity-row">
                  <div class="activity-number-cell">
                    <div class="number-badge">1</div>
                  </div>
                  <div class="record-cell">진로활동 데이터가 없습니다.</div>
                  <div class="stage-cell">
                    <div class="stage-bar">관심</div>
                    <div class="stage-bar">비교</div>
                    <div class="stage-bar">방향</div>
                    <div class="stage-bar">연결</div>
                  </div>
                  <div class="analysis-cell">-</div>
                  <div class="evaluation-cell">-</div>
                  <div class="hint-cell">-</div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 점수 산출 (토글) -->
    <CollapsibleSection title="점수 산출" v-model="isScoreCalculationOpen">
      <!-- 점수 산출 내용 -->
      <div class="score-calculation-content">
        <div class="score-content-border">
          <div class="stage-badge-container">
            <div class="stage-badge">
              <span class="stage-number">3 단계</span>
            </div>
            <h3 class="stage-title">점수 산출</h3>
          </div>

          <!-- 5단계 평가기준 타이틀 -->
          <div class="five-grade-title-wrapper">
            <h4 class="five-grade-title">5단계 평가기준</h4>
          </div>

          <!-- 5단계 평가기준 리스트 -->
          <div class="five-grade-criteria">
            <div class="criteria-item">
              <div
                class="criteria-color"
                style="background-color: #1144ff"
              ></div>
              <p class="criteria-name">매우 우수</p>
              <p class="criteria-description">
                탐색 → 비교 → 방향 → 연결이 모두 이어져 전공 선택 서사가
                완성되고, 교과·동아리·프로젝트 등으로 확장됨
              </p>
            </div>
            <div class="criteria-item">
              <div
                class="criteria-color"
                style="background-color: #4aea86"
              ></div>
              <p class="criteria-name">우수</p>
              <p class="criteria-description">
                비교·판단 과정을 통해 전공 적합성이 구체적으로 드러나고 일부
                후속 활동과도 연결됨
              </p>
            </div>
            <div class="criteria-item">
              <div
                class="criteria-color"
                style="background-color: #ffd83c"
              ></div>
              <p class="criteria-name">양호</p>
              <p class="criteria-description">
                탐색과 비교 수준은 드러나며, 일부 진로 방향성이 확인되지만
                심화나 연결은 부족함
              </p>
            </div>
            <div class="criteria-item">
              <div
                class="criteria-color"
                style="background-color: #ff9142"
              ></div>
              <p class="criteria-name">보완 필요</p>
              <p class="criteria-description">
                탐색 경험은 있으나 결과 해석·비교·판단 과정이 거의 없어 단순
                참여 기록에 머묾
              </p>
            </div>
            <div class="criteria-item">
              <div
                class="criteria-color"
                style="background-color: #e85555"
              ></div>
              <p class="criteria-name">미흡</p>
              <p class="criteria-description">
                단순 체험 흔적만 있고, 진로 성찰·연계성이 전혀 드러나지 않음
              </p>
            </div>
          </div>

          <!-- 종합 점수 산출 섹션 -->
          <div class="overall-score-section">
            <p class="score-description">
              본 표는 진로활동 기록을 기반으로, 대학 평가의 주요 지표인
              학업·진로·공동체 역량과의 연계성을 분석하여 단계별(우수·보통·미흡
              등)로 점수화한 결과입니다.
            </p>

            <div class="score-calculation-box">
              <h4 class="score-box-title">종합 점수 산출</h4>
              <div class="score-box-description">
                <p>
                  미대입시 플랫폼 AI는 단순 참여 여부만 보는 것이 아니라, 기록을
                  다층적으로 평가합니다.<br />
                  1차로 활동 기록을 정량적으로 분석하고, 2차로 기록의
                  충실성(구체성·개인화·일관성·참여 깊이)을 반영하여 활동의 질적
                  평가까지 보정합니다.
                </p>
                <p>
                  이 과정을 통해 단순 참여 기록과 성과 중심 기록을 구분하여,
                  정량 + 정성 2단계에 걸친 더욱 정밀한 판단 분석을
                  제공합니다.<br />
                  이는 실제 입학사정관이나 교수진이 평가할 때와 유사한 관점으로,
                  학생부를 보다 입체적으로 해석하는 방식입니다.
                </p>
              </div>
            </div>

            <!-- 역량 슬라이더 3개 -->
            <div class="competency-score-sliders">
              <!-- 학업 역량 -->
              <div class="slider-row">
                <div class="slider-info">
                  <p class="slider-label">학업 역량</p>
                  <p class="slider-score">
                    점수: {{ activityScores.academicScore }}점/ 총100점
                  </p>
                </div>
                <div class="slider-bar-container">
                  <div
                    class="slider-bar-segment"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.academicScore,
                        0,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 0)"
                  >
                    매우 우수
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-green': isSliderBarActive(
                        activityScores.academicScore,
                        1,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 1)"
                  >
                    우수
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-yellow': isSliderBarActive(
                        activityScores.academicScore,
                        2,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 2)"
                  >
                    양호
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-orange': isSliderBarActive(
                        activityScores.academicScore,
                        3,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.academicScore, 3)"
                  >
                    보완필요
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-red': isSliderBarActive(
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
              <div class="slider-row">
                <div class="slider-info">
                  <p class="slider-label">진로 역량</p>
                  <p class="slider-score">
                    점수: {{ activityScores.careerScore }}점/ 총100점
                  </p>
                </div>
                <div class="slider-bar-container">
                  <div
                    class="slider-bar-segment"
                    :class="{
                      active: isSliderBarActive(activityScores.careerScore, 0),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 0)"
                  >
                    매우 우수
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-green': isSliderBarActive(
                        activityScores.careerScore,
                        1,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 1)"
                  >
                    우수
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-yellow': isSliderBarActive(
                        activityScores.careerScore,
                        2,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 2)"
                  >
                    양호
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-orange': isSliderBarActive(
                        activityScores.careerScore,
                        3,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.careerScore, 3)"
                  >
                    보완필요
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-red': isSliderBarActive(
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
              <div class="slider-row">
                <div class="slider-info">
                  <p class="slider-label">공동체 역량</p>
                  <p class="slider-score">
                    점수: {{ activityScores.communityScore }}점/ 총100점
                  </p>
                </div>
                <div class="slider-bar-container">
                  <div
                    class="slider-bar-segment"
                    :class="{
                      active: isSliderBarActive(
                        activityScores.communityScore,
                        0,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 0)"
                  >
                    매우 우수
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-green': isSliderBarActive(
                        activityScores.communityScore,
                        1,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 1)"
                  >
                    우수
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-yellow': isSliderBarActive(
                        activityScores.communityScore,
                        2,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 2)"
                  >
                    양호
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-orange': isSliderBarActive(
                        activityScores.communityScore,
                        3,
                      ),
                    }"
                    :style="getSliderBarStyle(activityScores.communityScore, 3)"
                  >
                    보완필요
                  </div>
                  <div
                    class="slider-bar-segment"
                    :class="{
                      'active-red': isSliderBarActive(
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

    <!-- 진로활동 분석과 보완 섹션 -->
    <CollapsibleSection title="진로활동 분석과 보완" :show-toggle="false">
      <!-- 비판적 컨설팅 섹션 -->
      <section class="critical-consulting-section">
        <div class="stage-badge-container">
          <div class="stage-badge">
            <span class="stage-number">4 단계</span>
          </div>
          <h3 class="stage-title">비판적 컨설팅</h3>
        </div>
      </section>

      <!-- 비판적 컨설팅 타이틀 -->
      <div class="consulting-title-row">
        <h2 class="consulting-main-title">
          진로활동 → 학년마다 어떤 점이 잘 드러나고, 무엇이 부족했을까?
        </h2>
      </div>

      <!-- 비판적 컨설팅 설명 박스 -->
      <div class="consulting-description-box">
        <p class="consulting-description-text">
          탐색–비교–심화–연결 단계별로 분석했습니다. 각 단계별 활동이 전공
          탐구로 어떻게 확장되었는지를 평가하고,<br />
          진로 방향의 일관성과 보완 방향을 함께 제시합니다.
        </p>
      </div>

      <!-- 비판적 컨설팅 카드 (동적) -->
      <div class="consulting-cards-wrapper">
        <!-- 동적 데이터 -->
        <template v-if="gradeConsulting.length > 0">
          <div
            class="consulting-card"
            v-for="(item, index) in gradeConsulting"
            :key="index"
          >
            <h4 class="consulting-card-title">{{ item.title }}</h4>

            <div class="evaluation-badge-row">
              <div class="evaluation-badge-blue">개인 맞춤형 역량 평가</div>
            </div>

            <p class="evaluation-quote">"{{ item.quote }}"</p>

            <p
              class="evaluation-text"
              v-html="item.evaluation.replace(/\n/g, '<br />')"
            ></p>

            <div class="hint-wrapper">
              <p class="hint-title-blue">보완힌트</p>
              <div class="hint-row">
                <p class="hint-label">강점</p>
                <p class="hint-description">{{ item.strength }}</p>
              </div>
              <div class="hint-row">
                <p class="hint-label">부족</p>
                <p class="hint-description">{{ item.weakness }}</p>
              </div>
              <div class="summary-box-blue-small">
                <p class="summary-text-small">{{ item.summary }}</p>
              </div>
            </div>
          </div>
        </template>
        <!-- 폴백 데이터 (데이터 없을 때) -->
        <template v-else>
          <div class="consulting-card">
            <h4 class="consulting-card-title">
              진로활동 분석 데이터가 없습니다.
            </h4>
            <div class="evaluation-badge-row">
              <div class="evaluation-badge-blue">개인 맞춤형 역량 평가</div>
            </div>
            <p class="evaluation-text" style="color: #888">
              진로활동 데이터를 분석 중입니다. 잠시 후 다시 확인해 주세요.
            </p>
          </div>
        </template>
      </div>

      <!-- 독서 추천 섹션 -->
      <section class="book-recommendation-section">
        <!-- 섹션 타이틀 -->
        <div class="book-title-row">
          <h2 class="book-main-title">
            📘 진로활동 기반 독서추천 → 어떤 책으로 확장하고, 어떻게 깊이를
            더할까?
          </h2>
        </div>

        <!-- 독서 추천 카드 (동적) -->
        <div class="book-cards-wrapper">
          <!-- 동적 데이터 -->
          <template v-if="bookRecommendations.length > 0">
            <div
              class="book-card"
              v-for="(item, index) in bookRecommendations"
              :key="index"
            >
              <h4 class="book-card-title">
                {{ item.grade }} – {{ item.stageTitle }}
              </h4>

              <div class="book-card-content">
                <div class="book-direction-section">
                  <h5 class="book-direction-title">진로방향성 파악</h5>
                  <p class="book-direction-text">{{ item.careerDirection }}</p>
                </div>

                <div class="book-badge-wrapper">
                  <div class="book-badge">📖 추천 도서</div>
                </div>

                <div class="book-list">
                  <div class="book-list-numbers">
                    <p v-for="(book, bIndex) in item.books" :key="bIndex">
                      {{ bIndex + 1 }}
                    </p>
                  </div>
                  <div class="book-list-items">
                    <p v-for="(book, bIndex) in item.books" :key="bIndex">
                      <template v-if="book.title">
                        『{{ book.title }}』 – {{ book.author }} 저 | {{ book.publisher }}
                      </template>
                      <template v-else>
                        {{ book.author }} 저 | {{ book.publisher }} (제목 미확인)
                      </template>
                    </p>
                  </div>
                </div>

                <div class="book-summary-box">
                  <p class="book-summary-text">{{ item.summary }}</p>
                </div>
              </div>
            </div>
          </template>
          <!-- 폴백 데이터 (데이터 없을 때) -->
          <template v-else>
            <div class="book-card">
              <h4 class="book-card-title">독서 추천 데이터가 없습니다.</h4>
              <div class="book-card-content">
                <p style="color: #888; padding: 20px; text-align: center">
                  진로활동 분석을 바탕으로 맞춤형 독서 추천이 제공될 예정입니다.
                </p>
              </div>
            </div>
          </template>
        </div>
      </section>

      <!-- 컨설턴트 코멘트 -->
      <ConsultantComment>
        <p
          v-if="consultantComment"
          v-html="consultantComment.replace(/\n/g, '<br>')"
        ></p>
        <p v-else>
          컨설턴트 코멘트 데이터가 없습니다.
        </p>
      </ConsultantComment>
    </CollapsibleSection>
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
const isConnectionOpen = ref(true);
const isScoreCalculationOpen = ref(true);

// 학생 정보
const studentName = ref("김아트");

// 학생 유형 진단
const activityTypeAnalysis = ref({
  activityType: "",
  description: "",
  strengths: [],
  improvements: [],
});

// 1단계: 활동 요약 리스트
const activitySummaryByGrade = ref([]);
const summaryComment = ref("");

// 2단계: 세부 분석 카드
const detailAnalysisCards = ref([]);

// 연결 테이블 (탐색→비교→방향→연결)
const connectionTable = ref([]);

// 3단계: 점수 산출
const activityScores = ref({
  academicScore: 0,
  careerScore: 0,
  communityScore: 0,
});

// 4단계: 비판적 컨설팅 (학년별)
const gradeConsulting = ref([]);

// 독서 추천
const bookRecommendations = ref([]);

// 컨설턴트 코멘트
const consultantComment = ref("");

// 점수 → 등급 인덱스 변환 (0=매우우수, 1=우수, 2=양호, 3=보완필요, 4=미흡)
const getGradeIndex = (score) => {
  if (score >= 90) return 0;
  if (score >= 75) return 1;
  if (score >= 60) return 2;
  if (score >= 40) return 3;
  return 4;
};

// 등급별 색상
const gradeColors = ["#1144ff", "#4aea86", "#ffd83c", "#ff9142", "#e85555"];

// 슬라이더 바 스타일
const getSliderBarStyle = (score, barIndex) => {
  const gradeIndex = getGradeIndex(score);
  if (barIndex === gradeIndex) {
    return { backgroundColor: gradeColors[barIndex] };
  }
  return {};
};

// 슬라이더 바 활성화 여부
const isSliderBarActive = (score, barIndex) => {
  return getGradeIndex(score) === barIndex;
};

// 데이터 로드
const loadReportData = async () => {
  try {
    const reportId = route.params.id || route.query.reportId;
    if (!reportId) return;

    const response = await getFullReportData(reportId);
    if (response.data.success) {
      const data = response.data.data;

      // 학생 이름
      if (data.student?.name) {
        studentName.value = data.student.name;
      }

      // 진로활동 역량 분석 데이터 (API 직접 반환 또는 qualitativeAnalysis에서)
      const career =
        data.careerActivityAnalysis ||
        data.report?.qualitativeAnalysis?.careerActivityAnalysis;
      if (career) {
        // 학생 유형 진단
        activityTypeAnalysis.value = {
          activityType: career.activityType || "",
          description: career.description || "",
          strengths: career.strengths || [],
          improvements: career.improvements || [],
        };

        // 1단계: 활동 요약 리스트
        activitySummaryByGrade.value = career.activitySummaryByGrade || [];
        summaryComment.value = career.summaryComment || "";

        // 2단계: 세부 분석 카드
        detailAnalysisCards.value = career.detailAnalysisCards || [];

        // 연결 테이블
        connectionTable.value = career.connectionTable || [];

        // 3단계: 점수 산출
        if (career.activityScores) {
          activityScores.value = {
            academicScore: career.activityScores.academicScore || 0,
            careerScore: career.activityScores.careerScore || 0,
            communityScore: career.activityScores.communityScore || 0,
          };
        }

        // 4단계: 비판적 컨설팅
        gradeConsulting.value = career.gradeConsulting || [];

        // 독서 추천
        bookRecommendations.value = career.bookRecommendations || [];

        // 컨설턴트 코멘트
        consultantComment.value = career.consultantComment || "";
      }
    }
  } catch (err) {
    console.error("Part3 진로활동 데이터 로드 실패:", err);
  }
};

onMounted(() => {
  loadReportData();
});
</script>

<style scoped>
.intro-box {
  display: flex;
  flex-direction: column;
  gap: 40px;
  width: 100%;
}

.intro-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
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

.intro-description p:last-child {
  margin-bottom: 0;
}

.white-box {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 8px;
}

.info-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.info-list li {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  padding-left: 24px;
  position: relative;
}

.info-list li::before {
  content: "•";
  position: absolute;
  left: 8px;
}

.summary-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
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
  gap: 10px;
}

.criteria-icon-placeholder {
  width: 80px;
  height: 80px;
  overflow: hidden;
  flex-shrink: 0;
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
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
}

.criteria-example {
  display: flex;
  gap: 4px;
  align-items: center;
  width: 100%;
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
}

.example-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.5;
  letter-spacing: -0.56px;
  color: #505050;
  flex: 1;
}

/* 학생 유형 진단 섹션 */
.student-type-diagnosis-section {
  display: flex;
  gap: 40px;
  padding: 20px;
  border: 1px solid #504ffb;
  border-radius: 12px;
  width: 100%;
}

.diagnosis-content-wrapper {
  display: flex;
  gap: 40px;
  align-items: flex-start;
  width: 100%;
}

.diagnosis-image-box {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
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
}

.diagnosis-title .highlight {
  color: #504ffb;
}

.diagnosis-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 300;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -1px;
  color: #0f0f0f;
}

.diagnosis-paragraph {
  margin: 0;
}

.diagnosis-paragraph strong {
  font-weight: 700;
}

/* 섹션 헤더 (토글) */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
  width: 100%;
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
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-btn img {
  width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

.toggle-btn img.rotated {
  transform: rotate(180deg);
}

/* 스테이지 배지 */
.stage-badge-container {
  display: flex;
  gap: 8px;
  align-items: center;
}

.stage-badge {
  background-color: #1144ff;
  border-radius: 4px;
  padding: 6px 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stage-number {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -1.44px;
  color: #ffffff;
}

.stage-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

/* 요약 테이블 */
.summary-table-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-top: 2px solid #e8e8e8;
  margin-top: 20px;
}

.table-header {
  display: flex;
  background-color: #f7f8fb;
  height: 56px;
}

.table-header .table-cell {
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

.table-row {
  display: flex;
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
}

.table-row .table-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.6;
  letter-spacing: -0.32px;
  color: #0f0f0f;
}

/* 요약 박스 (파란색) */
.summary-box-blue {
  background-color: #e6ebff;
  border-radius: 12px;
  padding: 20px;
  margin-top: 20px;
}

.summary-box-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  color: #000000;
  text-align: center;
  margin: 0;
}

/* 세부 분석 카드 */
.detail-analysis-card {
  background-color: #f6f6ff;
  border: 1px solid #abaaff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
  width: 100%;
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

.analysis-content-row {
  display: flex;
  gap: 20px;
}

.competency-evaluation-box {
  flex: 1;
  background-color: #ffffff;
  border: 1px solid rgba(80, 79, 251, 0.34);
  border-radius: 10px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.evaluation-badge {
  background-color: #3d3d6e;
  border-radius: 99px;
  padding: 4px 12px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
}

.competency-item {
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
  display: flex;
  gap: 4px;
  align-items: center;
  background-color: #dbe2ff;
  border-radius: 4px;
  padding: 4px 8px;
}

.tag-label-blue {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #4970ff;
}

.tag-label-black {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #333333;
}

.competency-status-o {
  font-family: "Wanted Sans", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #1144ff;
  margin: 0;
}

.competency-status-x {
  font-family: "Wanted Sans", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #e85555;
  margin: 0;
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

.analysis-reason-box {
  flex: 1;
  background-color: #ffffff;
  border: 1px solid rgba(80, 79, 251, 0.34);
  border-radius: 10px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.reason-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.6;
  color: #0f0f0f;
}

.reason-text p {
  margin: 0;
}

/* TIP 박스 */
.tip-box {
  background-color: #eafeff;
  border: 1px solid #a9e4e7;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
}

.tip-header {
  display: flex;
  gap: 20px;
  align-items: center;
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
  flex-shrink: 0;
}

.tip-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

.tip-detail {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #0f0f0f;
}

.tip-detail p {
  margin: 0 0 8px 0;
}

.tip-detail p:last-child {
  margin-bottom: 0;
}

.tip-detail strong {
  font-weight: 700;
}

.tip-summary {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.tip-summary p {
  margin: 0 0 8px 0;
}

.tip-summary p:last-child {
  margin-bottom: 0;
}

/* 연결 섹션 */
.connection-description-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  height: 94px;
  display: flex;
  align-items: center;
  width: 100%;
  margin-top: 20px;
}

.connection-description-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.62px;
  color: #000000;
  margin: 0;
  flex: 1;
}

/* 연결 테이블 */
.connection-table-wrapper {
  width: 100%;
  margin-top: 20px;
}

.connection-table {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #e8e8e8;
}

.connection-table-header {
  display: flex;
  background-color: #f7f8fb;
  height: 56px;
  width: 100%;
}

.header-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  text-align: center;
}

.connection-table-grade-group {
  display: flex;
}

.grade-cell-wrapper {
  width: 122px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
}

.grade-cell {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  padding: 10px 0;
  text-align: center;
}

.activities-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.activity-row {
  display: flex;
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
  width: 100%;
}

.activity-number-cell {
  width: 122px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.number-badge {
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
}

.record-cell {
  width: 288px;
  padding: 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.4;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  display: flex;
  align-items: center;
}

.stage-cell {
  flex: 1;
  display: flex;
  padding: 10px;
  align-items: center;
  gap: 0;
}

.stage-bar {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f3f3;
  border-right: 2px solid rgba(255, 255, 255, 0.2);
  padding: 4px 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #8a8a8a;
}

.stage-bar.active {
  background-color: #504ffb;
  color: #ffffff;
}

.stage-bar:last-child {
  border-right: none;
}

.analysis-cell {
  width: 350px;
  padding: 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.4;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  display: flex;
  align-items: center;
}

.evaluation-cell {
  flex: 1;
  padding: 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.4;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  display: flex;
  align-items: center;
}

.hint-cell {
  flex: 1;
  padding: 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.4;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  display: flex;
  align-items: center;
}

/* 점수 산출 섹션 */
.score-calculation-section-header {
  width: 100%;
}

.score-calculation-content {
  width: 100%;
  margin-top: 20px;
}

.score-content-border {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.five-grade-title-wrapper {
  margin-top: 0;
}

.five-grade-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -0.96px;
  color: #000000;
  margin: 0;
}

.five-grade-criteria {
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

.criteria-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
  flex-shrink: 0;
}

.criteria-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

.overall-score-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.score-calculation-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.score-box-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.8;
  letter-spacing: -0.96px;
  color: #3a3a3a;
  margin: 0;
}

.score-box-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
}

.score-box-description p {
  margin: 0 0 8px 0;
}

.score-box-description p:last-child {
  margin-bottom: 0;
}

.competency-score-sliders {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
}

.slider-row {
  display: flex;
  gap: 80px;
  align-items: center;
}

.slider-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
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
  gap: 0;
}

.slider-bar-segment {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f3f3;
  border-right: 2px solid #e8e8e8;
  padding: 20px 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #8a8a8a;
}

.slider-bar-segment:last-child {
  border-right: none;
}

.slider-bar-segment.active {
  background-color: #ff922c;
  color: #ffffff;
}

.slider-bar-segment.active-red {
  background-color: #ff5353;
  color: #ffffff;
}

.slider-bar-segment.active-green {
  background-color: #24dea0;
  color: #ffffff;
}

/* 진로활동 분석과 보완 */
.career-analysis-consulting-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.purple-badge-title {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.purple-badge {
  background-color: #3d3d6e;
  border-radius: 99px;
  padding: 10px 30px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -2.16px;
  color: #ffffff;
  text-align: center;
}

/* 비판적 컨설팅 */
.consulting-title-row {
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
  width: 100%;
}

.consulting-main-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  margin: 0;
}

.consulting-description-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
  margin-top: 20px;
}

.consulting-description-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.62px;
  color: #000000;
  margin: 0;
  flex: 1;
}

.consulting-cards-wrapper {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 40px;
  width: 100%;
  margin-top: 20px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.consulting-card {
  background-color: #f7f8fb;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.consulting-card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.evaluation-badge-row {
  display: flex;
  align-items: center;
}

.evaluation-badge-blue {
  background-color: rgba(169, 228, 231, 0.44);
  border-radius: 30px;
  padding: 6px 24px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.64px;
  color: #1144ff;
}

.evaluation-quote {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -1.8px;
  color: #393939;
  margin: 0;
}

.evaluation-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.6;
  letter-spacing: -1.44px;
  color: #393939;
  margin: 0;
}

.hint-wrapper {
  background-color: #ffffff;
  border: 1px solid #1144ff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hint-title-blue {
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
  margin: 0;
  flex-shrink: 0;
}

.hint-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

.summary-box-blue-small {
  background-color: #e6ebff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.summary-text-small {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  color: #000000;
  text-align: center;
  margin: 0;
}

/* 독서 추천 섹션 */
.book-recommendation-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 20px;
}

.book-title-row {
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
  width: 100%;
}

.book-main-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  margin: 0;
}

.book-cards-wrapper {
  display: flex;
  gap: 20px;
  width: 100%;
}

.book-card {
  background-color: #f7f8fb;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
  min-width: 320px;
  flex-shrink: 0;
}

.book-card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.book-card-content {
  background-color: #ffffff;
  border: 1px solid #e1e7ec;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.book-direction-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.book-direction-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.book-direction-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.book-badge-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #e6ebff;
  border-radius: 8px;
  padding: 8px 0;
}

.book-badge {
  font-family: "Pretendard", sans-serif;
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

.book-list-numbers {
  display: flex;
  flex-direction: column;
  gap: 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.08px;
  color: #1144ff;
  width: 15px;
  flex-shrink: 0;
}

.book-list-numbers p {
  margin: 0;
}

.book-list-items {
  display: flex;
  flex-direction: column;
  gap: 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.08px;
  color: #393939;
  flex: 1;
}

.book-list-items p {
  margin: 0;
}

.book-summary-box {
  background-color: #f7f8fb;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.book-summary-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  color: #000000;
  text-align: center;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* 진로 활동 소개 섹션 */
  .intro-box {
    gap: 20px;
  }

  .intro-content {
    padding: 20px;
    gap: 4px;
  }

  .intro-title {
    font-size: 18px;
    font-style: normal;
    font-weight: 600;
    line-height: 180%; /* 32.4px */
    letter-spacing: -0.72px;
  }

  .intro-description {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 180%; /* 25.2px */
    letter-spacing: -0.56px;
  }

  .white-box {
    padding: 8px;
  }

  .info-list li {
    font-size: 14px;
    letter-spacing: -0.6px;
  }

  .summary-text {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 180%; /* 25.2px */
    letter-spacing: -0.56px;
  }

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
    padding: 12px;
    gap: 4px;
  }

  .criteria-card-content {
    gap: 4px;
  }

  .criteria-icon-placeholder {
    width: 50px;
    height: 50px;
  }

  .criteria-title {
    font-size: 18px;
    font-weight: 700;
    line-height: 1.8;
    letter-spacing: -0.72px;
  }

  .criteria-description {
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -1.35px;
  }

  .criteria-example {
    gap: 4px;
    flex-direction: column;
    align-items: flex-start;
  }

  .example-badge {
    font-size: 12px;
    line-height: 1;
    letter-spacing: -1.08px;
    padding: 4px 6px;
    border-radius: 8px;
  }

  .example-text {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -1.26px;
  }

  /* 학생 유형 진단 섹션 */
  .student-type-diagnosis-section {
    padding: 20px;
    gap: 20px;
    flex-direction: column;
  }

  .diagnosis-content-wrapper {
    flex-direction: column;
    gap: 20px;
  }

  .diagnosis-image-box {
    width: 120px;
    height: 120px;
  }

  .diagnosis-text-content {
    gap: 10px;
  }

  .diagnosis-title {
    font-size: 24px;
    line-height: 1.5;
    letter-spacing: -0.96px;
  }

  .diagnosis-description {
    font-size: 15px;
    line-height: 1.6;
    letter-spacing: -0.3px;
  }

  /* 스테이지 배지 */
  .stage-badge-container {
    gap: 8px;
  }

  .stage-badge {
    padding: 6px 10px;
    border-radius: 4px;
  }

  .stage-number {
    font-size: 16px;
    line-height: 1;
    letter-spacing: -1.44px;
  }

  .stage-title {
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  /* 요약 테이블 - 가로 스크롤 */
  .summary-table-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .summary-table-container::-webkit-scrollbar {
    display: none;
  }

  .table-header {
    min-width: 795px;
    height: 56px;
  }

  .table-header .table-cell {
    font-size: 20px;
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: -0.4px;
  }

  .table-header .table-cell:nth-child(1) {
    width: 91px;
  }

  .table-header .table-cell:nth-child(2) {
    width: 319px;
  }

  .table-header .table-cell:nth-child(3) {
    width: 385px;
  }

  .table-row {
    min-width: 795px;
  }

  .table-row .table-cell {
    padding: 10px;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
  }

  .table-row .table-cell:nth-child(1) {
    width: 91px;
    padding: 10px 0;
  }

  .table-row .table-cell:nth-child(2) {
    width: 319px;
    padding: 10px 0;
  }

  .table-row .table-cell:nth-child(3) {
    width: 385px;
    padding: 10px;
    font-weight: 400;
    line-height: 1.6;
  }

  .number-badge {
    width: 24px;
    height: 24px;
    font-size: 16px;
    letter-spacing: -0.32px;
  }

  /* 요약 박스 (파란색) */
  .summary-box-blue {
    padding: 16px;
    border-radius: 12px;
  }

  .summary-box-text {
    font-size: 14px;
    line-height: 1.5;
    text-align: center;
  }

  /* 세부 분석 카드 */
  .detail-analysis-card {
    padding: 20px;
    gap: 4px;
    border-radius: 12px;
  }

  .card-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .analysis-content-row {
    flex-direction: column;
    gap: 10px;
  }

  .competency-evaluation-box {
    padding: 16px;
    gap: 4px;
    border-radius: 10px;
  }

  .evaluation-badge {
    padding: 4px 12px;
    border-radius: 99px;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -1.44px;
  }

  .competency-item {
    gap: 4px;
    align-items: center;
  }

  .competency-label {
    font-size: 14px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.28px;
    width: 43px;
  }

  .competency-tag {
    padding: 4px 8px;
    border-radius: 4px;
    gap: 4px;
  }

  .tag-label-blue {
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .tag-label-black {
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .competency-status-o,
  .competency-status-x {
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
  }

  .competency-detail {
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -1.26px;
  }

  .analysis-reason-box {
    padding: 16px;
    gap: 4px;
    border-radius: 10px;
  }

  .reason-text {
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -0.42px;
  }

  /* TIP 박스 */
  .tip-box {
    padding: 16px;
    gap: 10px;
    border-radius: 12px;
  }

  .tip-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .tip-badge {
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
  }

  .tip-text {
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }

  .tip-detail {
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .tip-detail strong {
    font-weight: 700;
  }

  .tip-summary {
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  /* 진로활동 → 탐색에서 진로 연결로 섹션 */
  .connection-description-box {
    padding: 16px;
    height: auto;
    margin-top: 0px;
  }

  .connection-description-text {
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -1.26px;
  }

  /* 연결 테이블 - 가로 스크롤 */
  .connection-table-wrapper {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
    margin-top: 0px;
  }

  .connection-table-wrapper::-webkit-scrollbar {
    display: none;
  }

  .connection-table {
    min-width: 1440px;
    width: 1440px;
    border-top: 2px solid #e8e8e8;
  }

  .connection-table-header {
    display: flex;
    background-color: #f7f8fb;
    min-width: 1440px;
    width: 1440px;
    height: 56px;
  }

  .header-cell {
    padding: 0;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.4px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }

  .header-cell:nth-child(1) {
    width: 122px !important;
    flex: none !important;
  }

  .header-cell:nth-child(2) {
    width: 122px !important;
    flex: none !important;
  }

  .header-cell:nth-child(3) {
    width: 288px !important;
    flex: none !important;
  }

  .header-cell:nth-child(4) {
    width: 186px !important;
    flex: none !important;
  }

  .header-cell:nth-child(5) {
    width: 350px !important;
    flex: none !important;
    padding: 0 20px;
    box-sizing: border-box;
  }

  .header-cell:nth-child(6) {
    width: 186px !important;
    flex: none !important;
  }

  .header-cell:nth-child(7) {
    width: 186px !important;
    flex: none !important;
  }

  .connection-table-grade-group {
    display: flex;
    min-width: 1440px;
    width: 1440px;
  }

  .grade-cell-wrapper {
    width: 122px;
    flex-shrink: 0;
    box-sizing: border-box;
  }

  .grade-cell {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.4px;
    padding: 0;
    box-sizing: border-box;
  }

  .activity-row {
    display: flex;
    min-width: 1440px;
    width: 1440px;
  }

  .activity-number-cell {
    width: 122px;
    flex-shrink: 0;
    padding: 10px;
    box-sizing: border-box;
  }

  .number-badge {
    width: 24px;
    height: 24px;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
  }

  .record-cell {
    width: 288px;
    flex-shrink: 0;
    padding: 10px;
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 20px;
    line-height: 1.4;
    letter-spacing: -0.4px;
    box-sizing: border-box;
  }

  .stage-cell {
    width: 186px;
    flex-shrink: 0;
    padding: 10px;
    box-sizing: border-box;
  }

  .stage-bar {
    flex: 1 0 0;
    min-width: 0;
    padding: 4px 0;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
  }

  .analysis-cell {
    width: 350px;
    flex-shrink: 0;
    padding: 10px;
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 20px;
    line-height: 1.4;
    letter-spacing: -0.4px;
    box-sizing: border-box;
  }

  .evaluation-cell {
    width: 186px;
    flex-shrink: 0;
    padding: 10px;
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 20px;
    line-height: 1.4;
    letter-spacing: -0.4px;
    box-sizing: border-box;
  }

  .hint-cell {
    width: 186px;
    flex-shrink: 0;
    padding: 10px;
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 20px;
    line-height: 1.4;
    letter-spacing: -0.4px;
    box-sizing: border-box;
  }

  /* 점수 산출 */
  .score-content-border {
    border: none;
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 0;
  }

  .five-grade-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.6;
    letter-spacing: -0.8px;
    color: #000000;
    margin: 0;
  }

  .five-grade-criteria {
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
    font-size: 16px;
    line-height: 1.6;
    letter-spacing: -0.64px;
    color: #0f0f0f;
  }

  .overall-score-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .score-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #8a8a8a;
    margin: 0;
  }

  .score-calculation-box {
    background-color: #f7f8fb;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .score-box-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
    margin: 0;
  }

  .score-box-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3a3a3a;
  }

  .score-box-description p {
    margin: 0;
  }

  .competency-score-sliders {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .slider-row {
    display: flex;
    gap: 20px;
    align-items: flex-start;
  }

  .slider-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
    justify-content: center;
  }

  .slider-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3a3a3a;
  }

  .slider-score {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #1144ff;
  }

  .slider-bar-container {
    display: flex;
    width: 100%;
    min-width: 0;
  }

  .slider-bar-segment {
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
    min-width: 0;
  }

  .slider-bar-segment:last-child {
    border-right: none;
  }

  .slider-bar-segment.active {
    border-right: 2px solid rgba(255, 255, 255, 0.2);
  }

  .slider-bar-segment.active:last-child {
    border-right: none;
  }

  .slider-bar-segment.inactive {
    background-color: #f3f3f3;
    color: #8a8a8a;
  }

  .consulting-main-title {
    font-size: 24px;
    font-style: normal;
    font-weight: 600;
    line-height: 120%; /* 28.8px */
    letter-spacing: -2.16px;
  }

  .consulting-description-box {
    margin-top: 0px;
    padding: 16px;
  }

  .consulting-description-text {
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 150%; /* 21px */
    letter-spacing: -1.26px;
  }

  .consulting-cards-wrapper {
    margin-top: 0px;
    display: flex !important;
    grid-template-columns: unset;
    flex-direction: row;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
    gap: 10px;
    flex-wrap: nowrap;
  }

  .consulting-cards-wrapper::-webkit-scrollbar {
    display: none;
  }

  .consulting-card {
    background-color: #f7f8fb;
    padding: 20px;
    flex-shrink: 0;
    width: 320px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .consulting-card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -1.44px;
    color: #0f0f0f;
  }

  .consulting-card-badge {
    background-color: rgba(169, 228, 231, 0.44);
    padding: 6px 24px;
    border-radius: 30px;
    align-self: flex-start;
  }

  .consulting-card-badge-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #000000;
  }

  .consulting-card-quote {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.6;
    letter-spacing: -1.44px;
    color: #000000;
  }

  .consulting-card-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -1.26px;
    color: #000000;
  }

  .consulting-card-hint-wrapper {
    background-color: #ffffff;
    border: 1px solid #1144ff;
    border-radius: 8px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .consulting-card-hint-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #504ffb;
  }

  .consulting-card-hint-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .consulting-card-hint-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.56px;
    color: #0f0f0f;
  }

  .consulting-card-hint-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -0.56px;
    color: #000000;
  }

  .consulting-card-summary-box {
    background-color: #e6ebff;
    border-radius: 8px;
    padding: 8px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
  }

  .consulting-card-summary-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 13px;
    line-height: 1.8;
    letter-spacing: -0.52px;
    color: #000000;
  }

  .evaluation-quote {
    font-size: 16px;
    font-style: normal;
    font-weight: 500;
    line-height: 160%; /* 25.6px */
    letter-spacing: -1.44px;
  }

  .evaluation-text {
    font-size: 14px;
    font-style: normal;
    font-weight: 500;
    line-height: 160%; /* 22.4px */
    letter-spacing: -1.26px;
  }

  .hint-wrapper {
    padding: 16px;
  }

  .hint-title-blue {
    font-size: 16px;
    font-style: normal;
    font-weight: 700;
    line-height: 120%; /* 19.2px */
    letter-spacing: -0.64px;
  }

  .hint-label {
    font-size: 14px;
    font-style: normal;
    font-weight: 700;
    line-height: 120%; /* 16.8px */
    letter-spacing: -0.56px;
  }

  .hint-description {
    font-size: 14px;
    font-style: normal;
    line-height: 120%; /* 16.8px */
    letter-spacing: -0.56px;
  }

  .summary-box-blue-small {
    padding: 8px;
  }

  .summary-text-small {
    font-size: 13px;
    font-style: normal;
    font-weight: 500;
    line-height: 120%; /* 15.6px */
    letter-spacing: -0.52px;
  }

  /* 독서 추천 섹션 */
  .book-recommendation-section {
    margin-bottom: 0px;
  }

  .book-title-row {
    padding: 20px 0;
  }

  .book-main-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -2.16px;
  }

  .book-cards-wrapper {
    display: flex;
    flex-direction: row;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
    gap: 10px;
    flex-wrap: nowrap;
  }

  .book-cards-wrapper::-webkit-scrollbar {
    display: none;
  }

  .book-card {
    background-color: #f7f8fb;
    padding: 16px;
    width: 320px;
    flex-shrink: 0;
    gap: 20px;
  }

  .book-card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -1.44px;
  }

  .book-card-content {
    padding: 16px;
    gap: 10px;
  }

  .book-direction-section {
    gap: 4px;
  }

  .book-direction-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -1.44px;
  }

  .book-direction-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -1.35px;
  }

  .book-badge-wrapper {
    padding: 8px 0;
  }

  .book-badge {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
  }

  .book-list {
    gap: 10px;
  }

  .book-list-numbers {
    width: 15px;
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -0.84px;
  }

  .book-list-items {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -0.84px;
  }

  .book-summary-box {
    padding: 12px;
  }

  .book-summary-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 13px;
    line-height: 1.2;
    letter-spacing: -0.52px;
    text-align: center;
  }
}
</style>
