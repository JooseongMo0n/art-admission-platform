<template>
  <PageContainer>
    <!-- Page Header -->
    <ReportHeader
      icon="@/assets/icons/report-index-4.svg"
      title="Part 4. 교과 · 세부능력 분석"
    />

    <!-- 세부능력 및 특기사항(세특) Section -->
    <CollapsibleSection
      title="세부능력 및 특기사항(세특)"
      :show-toggle="false"
      class="subject-intro-section"
    >
      <div class="intro-content">
        <div class="intro-box">
          <div class="intro-text-content">
            <p class="intro-title">세부능력 및 특기사항 (세특)이란?</p>
            <p class="intro-description">
              진로활동은 학생이 관심 분야를 바탕으로 스스로 탐구하고 심화 경험을
              쌓는 대표적인 영역입니다. 단순한 취미 활동에 머무는 것이 아니라,
              특정 전공과 연계된 실습·연구·창작 경험을 통해 지속적인 학업 역량과
              전공 적합성을 보여주는 것이 핵심입니다.
            </p>
            <p class="intro-description">
              대학은 동아리활동을 통해 지원자가 다음과 같은 역량을 갖추었는지를
              종합적으로 평가합니다.
            </p>
            <div class="intro-list-box">
              <ul class="intro-list">
                <li>
                  관심 분야를 꾸준히 탐구하며 전공에 대한 열의를 드러냈는가
                </li>
                <li>맡은 역할 속에서 책임감과 기여도를 발휘했는가</li>
                <li>팀과 함께 협력하며 문제를 해결한 경험이 있는가</li>
                <li>활동을 통해 성과와 발전 과정을 보여주었는가</li>
              </ul>
            </div>
            <p class="intro-summary">
              즉, 동아리활동은 단순한 참여 기록이 아니라, 전공 관심과 학업
              역량을 증명하는 핵심 지표로서 평가됩니다.
            </p>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 평가 기준 Section -->
    <CollapsibleSection
      title="세부능력 및 특기사항 평가에서 중요한 기준"
      :show-toggle="false"
      class="criteria-section-wrapper"
    >
      <div class="criteria-content">
        <div class="criteria-cards-container">
          <div class="criteria-card">
            <div class="card-icon-box">
              <img
                src="@/assets/icons/subject-details-criteria-1.svg"
                alt="지속성과 성장"
                class="card-icon"
              />
            </div>
            <p class="card-title">지속성과 성장</p>
            <p class="card-description">
              활동이 1학년부터 3학년까지 꾸준히 이어지며 점진적으로 발전했는가
            </p>
            <div class="example-row">
              <span class="example-badge">예시</span>
              <p class="example-text">
                예: 1학년 기초 드로잉 → 2학년 전공 연계 실습 → 3학년 전시 기획
              </p>
            </div>
          </div>

          <div class="criteria-card">
            <div class="card-icon-box">
              <img
                src="@/assets/icons/subject-details-criteria-2.svg"
                alt="전공 연계성과 심화 탐구"
                class="card-icon"
              />
            </div>
            <p class="card-title">전공 연계성과 심화 탐구</p>
            <p class="card-description">
              단순한 취미 활동이 아닌, 전공 및 진로와 직접적으로 연결되는
              활동인가
            </p>
            <div class="example-row">
              <span class="example-badge">예시</span>
              <p class="example-text">
                미술 동아리에서 포트폴리오 작품 제작을 통해 디자인학과 진로 탐색
              </p>
            </div>
          </div>

          <div class="criteria-card">
            <div class="card-icon-box">
              <img
                src="@/assets/icons/subject-details-criteria-3.svg"
                alt="협업과 리더십"
                class="card-icon"
              />
            </div>
            <p class="card-title">협업과 리더십</p>
            <p class="card-description">
              동아리에서 주도적인 역할을 하거나 팀워크 속에서 리더십을
              발휘했는가
            </p>
            <div class="example-row">
              <span class="example-badge">예시</span>
              <p class="example-text">
                동아리 부장으로서 활동 기획과 역할 분담을 주도
              </p>
            </div>
          </div>

          <div class="criteria-card">
            <div class="card-icon-box">
              <img
                src="@/assets/icons/subject-details-criteria-4.svg"
                alt="성과와 확장성"
                class="card-icon"
              />
            </div>
            <p class="card-title">성과와 확장성</p>
            <p class="card-description">
              단순한 활동을 넘어 전시·대회·발표 등 외부 결과물로 확장되었는가
            </p>
            <div class="example-row">
              <span class="example-badge">예시</span>
              <p class="example-text">교내 전시회 개최 후 지역 미술제 참가</p>
            </div>
          </div>

          <div class="criteria-card">
            <div class="card-icon-box">
              <img
                src="@/assets/icons/subject-details-criteria-5.svg"
                alt="기록의 구체성과 충실성"
                class="card-icon"
              />
            </div>
            <p class="card-title">기록의 구체성과 충실성</p>
            <p class="card-description">
              생활기록부에 단순히 '참여'라고만 기록된 것이 아니라, 활동
              과정·성과·역할이 구체적으로 서술되어 있는가
            </p>
            <div class="example-row">
              <span class="example-badge">예시</span>
              <p class="example-text">
                '참여' 대신 '전시 주제 선정·작품 구성·홍보물 제작 참여' 등으로
                기록
              </p>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 세특 역량 진단 Section -->
    <CollapsibleSection
      title="세특 역량 진단"
      v-model="isDiagnosisOpen"
      class="competency-diagnosis-section"
    >
      <div class="diagnosis-content">
        <div class="diagnosis-step">
          <div class="step-header">
            <div class="step-badge">1 단계</div>
            <h3 class="step-title">과목별 세특 기록과 역량 해석</h3>
          </div>
        </div>

        <p class="diagnosis-description">
          본 표는 생활기록부 전 교과를 대상으로, 국·영·수 주요 과목과 사회·과학
          탐구 과목, 그리고 미술·디자인 등 전공 관련 과목까지 종합적으로 분석한
          결과입니다.<br />
          이를 통해 단순 성적이 아니라, 대학이 주목하는 학업 기반 역량과 전공
          적합성이 각각 어떤 과목에서 드러나는지 균형 있게 확인할 수 있습니다.
        </p>

        <div v-if="isTableOpen" class="subject-table-container">
          <table class="subject-table">
            <thead>
              <tr class="table-header-row">
                <th class="table-header">학년/학기</th>
                <th class="table-header">과목명</th>
                <th class="table-header">성취도</th>
                <th class="table-header">원점수/평균/수강자수</th>
                <th class="table-header">석차등급</th>
                <th class="table-header table-header-wide">
                  세부능력 및 특기사항 요약
                </th>
                <th class="table-header">학업역량</th>
                <th class="table-header">진로역량</th>
                <th class="table-header">공동체역량</th>
                <th class="table-header table-header-wide">분석 코멘트</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="subject in subjectData"
                :key="subject.id"
                class="table-row"
              >
                <td class="table-cell">{{ subject.semester }}</td>
                <td class="table-cell">{{ subject.subject }}</td>
                <td class="table-cell">{{ subject.grade }}</td>
                <td class="table-cell">{{ subject.scores }}</td>
                <td class="table-cell">{{ subject.rank }}</td>
                <td class="table-cell table-cell-wide">
                  {{ subject.summary }}
                </td>
                <td
                  class="table-cell"
                  :style="{ color: getCompetencyColor(subject.academic) }"
                >
                  {{ subject.academic }}
                </td>
                <td
                  class="table-cell"
                  :style="{ color: getCompetencyColor(subject.career) }"
                >
                  {{ subject.career }}
                </td>
                <td
                  class="table-cell"
                  :style="{ color: getCompetencyColor(subject.community) }"
                >
                  {{ subject.community }}
                </td>
                <td class="table-cell table-cell-wide">
                  {{ subject.comment }}
                </td>
              </tr>
              <tr v-if="subjectData.length === 0" class="table-row">
                <td
                  class="table-cell"
                  colspan="10"
                  style="text-align: center; color: #999"
                >
                  데이터 없음
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 점수 산출 Section -->
    <CollapsibleSection
      title="점수 산출"
      v-model="isScoreCalculationOpen"
      class="score-calculation-section"
    >
      <div class="score-content">
        <div class="score-step">
          <div class="step-header">
            <div class="step-badge">2 단계</div>
            <h3 class="step-title">점수 산출</h3>
          </div>
        </div>

        <div class="score-content-wrapper">
          <!-- 5단계 평가기준 -->
          <div class="evaluation-criteria-left">
            <h4 class="criteria-subtitle">5단계 평가기준</h4>
            <div class="criteria-items">
              <div class="criteria-item">
                <div
                  class="criteria-color"
                  style="background-color: #1144ff"
                ></div>
                <div class="criteria-text">
                  <p class="criteria-name">매우 우수</p>
                  <p class="criteria-desc">
                    구체적이고 자기주도적 성찰까지 드러남
                  </p>
                </div>
              </div>
              <div class="criteria-item">
                <div
                  class="criteria-color"
                  style="background-color: #4aea86"
                ></div>
                <div class="criteria-text">
                  <p class="criteria-name">우수</p>
                  <p class="criteria-desc">
                    활동 내용과 결과가 구체적이며 연계성 뚜렷
                  </p>
                </div>
              </div>
              <div class="criteria-item">
                <div
                  class="criteria-color"
                  style="background-color: #ffd83c"
                ></div>
                <div class="criteria-text">
                  <p class="criteria-name">양호</p>
                  <p class="criteria-desc">
                    세부능력 및 특기사항 기록은 있으나 구체성이 부족
                  </p>
                </div>
              </div>
              <div class="criteria-item">
                <div
                  class="criteria-color"
                  style="background-color: #ff9142"
                ></div>
                <div class="criteria-text">
                  <p class="criteria-name">보완 필요</p>
                  <p class="criteria-desc">목표·성과가 모호하거나 일회성</p>
                </div>
              </div>
              <div class="criteria-item">
                <div
                  class="criteria-color"
                  style="background-color: #e85555"
                ></div>
                <div class="criteria-text">
                  <p class="criteria-name">미흡</p>
                  <p class="criteria-desc">참여 흔적만 있고 성찰·연계성 없음</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 점수 산출 설명 및 슬라이더 -->
          <div class="score-summary-right">
            <p class="summary-description">
              본 표는 세부능력 특기사항 기록을 기반으로, 대학 평가의 주요 지표인
              학업·진로·공동체 역량과의 연계성을 분석하여 단계별(우수·보통·미흡
              등)로 점수화한 결과입니다.
            </p>

            <div class="overall-score-box">
              <p class="overall-score-title">종합 점수 산출</p>
              <p class="overall-score-text">
                세부능력 및 특기사항(세특)은 교과 수업 속 활동을 기록하는
                영역으로 기본적으로 학업역량을 중심으로 평가되지만, 수업
                과정에서 전공 관련 주제를 탐구한 경우에는 진로역량, 조별
                과제·토론·발표 등이 드러난 경우에는 공동체역량까지 함께
                확인됩니다. 따라서 자율활동, 동아리활동과 마찬가지로 세특 역시
                학업·진로·공동체 3대 역량 프레임으로 분석하며, 다만 세특에서는
                학업역량의 비중이 상대적으로 크다는 점을 참고하시기 바랍니다.
              </p>
            </div>

            <!-- 역량 슬라이더 -->
            <div class="competency-sliders">
              <div
                v-for="competency in competencyScores"
                :key="competency.name"
                class="slider-item"
              >
                <div class="slider-info">
                  <p class="slider-label">{{ competency.name }}</p>
                  <p class="slider-score">
                    점수: {{ competency.score }}점/ 총100점
                  </p>
                </div>
                <div class="slider-bar-container">
                  <div
                    v-for="(segment, index) in competency.segments"
                    :key="index"
                    class="slider-bar-segment"
                    :class="{ active: segment.active }"
                    :style="{
                      backgroundColor: segment.active
                        ? segment.color
                        : '#f3f3f3',
                    }"
                  >
                    <p
                      class="segment-label"
                      :style="{ color: segment.active ? '#ffffff' : '#8a8a8a' }"
                    >
                      {{ segment.label }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 과목별 점수 테이블 -->
        <div class="subject-score-table-container">
          <table class="subject-score-table">
            <thead>
              <tr class="score-table-header-row">
                <th class="score-table-header">과목</th>
                <th class="score-table-header">학업 역량</th>
                <th class="score-table-header">진로역량</th>
                <th class="score-table-header">공동체 역량</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="score in subjectScores"
                :key="score.id"
                class="score-table-row"
              >
                <td class="score-table-cell">{{ score.subject }}</td>
                <td class="score-table-cell">{{ score.academic }}</td>
                <td class="score-table-cell">{{ score.career }}</td>
                <td class="score-table-cell">{{ score.community }}</td>
              </tr>
              <tr v-if="subjectScores.length === 0" class="score-table-row">
                <td
                  class="score-table-cell"
                  colspan="4"
                  style="text-align: center; color: #999"
                >
                  데이터가 없습니다
                </td>
              </tr>
              <tr class="score-table-summary-row">
                <td class="score-table-summary-cell">종합 평균</td>
                <td class="score-table-summary-cell">
                  <strong>{{ subjectScoreAverages.academic }}</strong>
                </td>
                <td class="score-table-summary-cell">
                  <strong>{{ subjectScoreAverages.career }}</strong>
                </td>
                <td class="score-table-summary-cell">
                  <strong>{{ subjectScoreAverages.community }}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 세특 분석과 보완 Section -->
    <CollapsibleSection
      title="세특 분석과 보완"
      v-model="isAnalysisOpen"
      class="analysis-補완-section"
    >
      <div class="analysis-content">
        <!-- 헤더 배지 -->
        <!-- <div class="analysis-header-badge-wrapper">
          <div class="analysis-header-badge">교과.세특 분석과 보완</div>
        </div> -->

        <div class="step-header">
          <div class="step-badge">3 단계</div>
          <h3 class="step-title">비판적 컨설팅</h3>
        </div>

        <!-- 메인 타이틀 -->
        <div class="consulting-title-section">
          <h3 class="consulting-title">
            세특 → 수업 속 탐구와 성장은 어떻게 드러났을까?
          </h3>
        </div>

        <div class="consulting-cards-wrapper">
          <!-- 기록의 충실성 -->
          <div class="consulting-card">
            <h4 class="consulting-card-title">기록의 충실성</h4>
            <div class="evaluation-badge-row">
              <div class="evaluation-badge-blue">개인 맞춤형 역량 평가</div>
            </div>
            <p class="evaluation-text">
              {{ subjectConsulting.recordFaithfulness.evaluation || "" }}
            </p>
            <div class="hint-wrapper">
              <p class="hint-title-blue">보완힌트</p>
              <div class="hint-row">
                <p class="hint-label">강점</p>
                <p class="hint-description">
                  {{ subjectConsulting.recordFaithfulness.strength || "-" }}
                </p>
              </div>
              <div class="hint-row">
                <p class="hint-label">부족</p>
                <p class="hint-description">
                  {{ subjectConsulting.recordFaithfulness.weakness || "-" }}
                </p>
              </div>
              <div class="summary-box-blue-small">
                <p class="summary-text-small">
                  {{
                    subjectConsulting.recordFaithfulness.summary ||
                    "데이터 없음"
                  }}
                </p>
              </div>
            </div>
          </div>

          <!-- 학업 역량 -->
          <div class="consulting-card">
            <h4 class="consulting-card-title">학업 역량</h4>
            <div class="evaluation-badge-row">
              <div class="evaluation-badge-blue">개인 맞춤형 역량 평가</div>
            </div>
            <p class="evaluation-text">
              {{ subjectConsulting.academicCompetency.evaluation || "" }}
            </p>
            <div class="hint-wrapper">
              <p class="hint-title-blue">보완힌트</p>
              <div class="hint-row">
                <p class="hint-label">강점</p>
                <p class="hint-description">
                  {{ subjectConsulting.academicCompetency.strength || "-" }}
                </p>
              </div>
              <div class="hint-row">
                <p class="hint-label">부족</p>
                <p class="hint-description">
                  {{ subjectConsulting.academicCompetency.weakness || "-" }}
                </p>
              </div>
              <div class="summary-box-blue-small">
                <p class="summary-text-small">
                  {{
                    subjectConsulting.academicCompetency.summary ||
                    "데이터 없음"
                  }}
                </p>
              </div>
            </div>
          </div>

          <!-- 진로 역량 -->
          <div class="consulting-card">
            <h4 class="consulting-card-title">진로 역량</h4>
            <div class="evaluation-badge-row">
              <div class="evaluation-badge-blue">개인 맞춤형 역량 평가</div>
            </div>
            <p class="evaluation-text">
              {{ subjectConsulting.careerCompetency.evaluation || "" }}
            </p>
            <div class="hint-wrapper">
              <p class="hint-title-blue">보완힌트</p>
              <div class="hint-row">
                <p class="hint-label">강점</p>
                <p class="hint-description">
                  {{ subjectConsulting.careerCompetency.strength || "-" }}
                </p>
              </div>
              <div class="hint-row">
                <p class="hint-label">부족</p>
                <p class="hint-description">
                  {{ subjectConsulting.careerCompetency.weakness || "-" }}
                </p>
              </div>
              <div class="summary-box-blue-small">
                <p class="summary-text-small">
                  {{
                    subjectConsulting.careerCompetency.summary || "데이터 없음"
                  }}
                </p>
              </div>
            </div>
          </div>

          <!-- 공동체 역량 -->
          <div class="consulting-card">
            <h4 class="consulting-card-title">공동체 역량</h4>
            <div class="evaluation-badge-row">
              <div class="evaluation-badge-blue">개인 맞춤형 역량 평가</div>
            </div>
            <p class="evaluation-text">
              {{ subjectConsulting.communityCompetency.evaluation || "" }}
            </p>
            <div class="hint-wrapper">
              <p class="hint-title-blue">보완힌트</p>
              <div class="hint-row">
                <p class="hint-label">강점</p>
                <p class="hint-description">
                  {{ subjectConsulting.communityCompetency.strength || "-" }}
                </p>
              </div>
              <div class="hint-row">
                <p class="hint-label">부족</p>
                <p class="hint-description">
                  {{ subjectConsulting.communityCompetency.weakness || "-" }}
                </p>
              </div>
              <div class="summary-box-blue-small">
                <p class="summary-text-small">
                  {{
                    subjectConsulting.communityCompetency.summary ||
                    "데이터 없음"
                  }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>

    <!-- 기록 작성 가이드 Section -->
    <CollapsibleSection
      title="기록 작성 가이드"
      v-model="isGuideOpen"
      class="record-guide-section"
    >
      <div class="guide-content">
        <div class="guide-step">
          <div class="step-header">
            <div class="step-badge">4 단계</div>
            <h3 class="step-title">기록 작성 가이드</h3>
          </div>
        </div>

        <!-- TIP 박스 -->
        <div class="tip-box">
          <div class="tip-header">
            <div class="tip-badge">TIP 👍</div>
            <p class="tip-text">
              세특은 교과 수업 속 활동이 단순 과제 수행으로만 보이지 않고, 배경
              → 행동 → 느낀 점 → 변화의 흐름이 드러날 때 대학이 높게 평가합니다.
            </p>
          </div>
          <div class="tip-description">
            <p>
              <strong>배경(왜?)</strong> : 수업 주제를 탐구하게 된 동기, 관심
              전공과의 연결성
            </p>
            <p>
              <strong>행동(무엇을?)</strong> : 발표, 토론, 실험, 조사·보고서 등
              구체적인 학습 과정
            </p>
            <p>
              <strong>느낀 점(무엇을 깨달았나?)</strong> : 배운 지식을 통해 얻은
              통찰, 전공 이해 확장
            </p>
            <p>
              <strong>변화(어떻게 발전했나?)</strong> : 이후 과목 선택, 탐구
              프로젝트, 자기소개서·면접 주제 등으로 확장
            </p>
          </div>
          <p class="tip-summary">
            👉 즉, 세특은 단순한 수업 참여 기록이 아니라 학업 역량을 중심으로,
            진로와 공동체 역량까지 확장될 수 있는 핵심 평가 자료입니다.
          </p>
        </div>

        <!-- 과목별 BAER 가이드 카드 (API 데이터) -->
        <div class="subject-guide-cards">
          <div
            v-for="(guide, index) in subjectWritingGuide.subjectGuides"
            :key="index"
            class="subject-guide-card"
          >
            <div class="card-header">
              <div class="card-icon-box">
                <img
                  :src="getSubjectIcon(guide.subjectName)"
                  :alt="guide.subjectName"
                  class="card-icon"
                />
              </div>
              <p class="card-title">{{ guide.subjectName }} 세특</p>
            </div>
            <div class="card-content-box">
              <div class="evaluation-badge">개인 맞춤형 역량 평가</div>
              <p class="evaluation-text">{{ guide.evaluationText || "-" }}</p>
              <div class="baer-items">
                <div class="baer-item">
                  <p class="baer-label">배경</p>
                  <p class="baer-description-text">
                    {{ guide.baer?.background || "-" }}
                  </p>
                </div>
                <div class="baer-item">
                  <p class="baer-label">행동</p>
                  <p class="baer-description-text">
                    {{ guide.baer?.action || "-" }}
                  </p>
                </div>
                <div class="baer-item">
                  <p class="baer-label">느낀 점</p>
                  <p class="baer-description-text">
                    {{ guide.baer?.emotion || "-" }}
                  </p>
                </div>
                <div class="baer-item">
                  <p class="baer-label">결정 · 변화</p>
                  <p class="baer-description-text">
                    {{ guide.baer?.result || "-" }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- API 데이터가 없을 때 기본 카드 표시 -->
          <template v-if="subjectWritingGuide.subjectGuides.length === 0">
            <div class="subject-guide-card">
              <div class="card-header">
                <div class="card-icon-box">
                  <img
                    src="@/assets/icons/subject-korean.svg"
                    alt="과목"
                    class="card-icon"
                  />
                </div>
                <p class="card-title">과목 세특</p>
              </div>
              <div class="card-content-box">
                <div class="evaluation-badge">개인 맞춤형 역량 평가</div>
                <p class="evaluation-text">데이터 없음</p>
              </div>
            </div>
          </template>
        </div>

        <!-- 컨설턴트의 한 마디 -->
        <ConsultantComment>
          <template v-if="subjectWritingGuide.consultantComment">
            <p>{{ subjectWritingGuide.consultantComment }}</p>
          </template>
          <template v-else>
            <p>데이터 없음</p>
          </template>
        </ConsultantComment>
      </div>
    </CollapsibleSection>
  </PageContainer>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import ConsultantComment from "./components/ConsultantComment.vue";
import ReportHeader from "./components/ReportHeader.vue";
import CollapsibleSection from "./components/CollapsibleSection.vue";
import PageContainer from "./components/PageContainer.vue";
import { getFullReportData } from "@/utils/api";

const route = useRoute();

// 점수 → 등급 변환 헬퍼 함수
const getGradeLevel = (score) => {
  if (score >= 90) return "매우우수";
  if (score >= 75) return "우수";
  if (score >= 60) return "양호";
  if (score >= 40) return "보완필요";
  return "미흡";
};

// 점수 + 등급 포맷팅 (예: "85점/우수")
const formatScoreWithGrade = (score) => {
  if (score === null || score === undefined) return "-";
  return `${score}점/${getGradeLevel(score)}`;
};

// Toggle states
const isIntroOpen = ref(true);
const isCriteriaOpen = ref(true);
const isDiagnosisOpen = ref(true);
const isTableOpen = ref(true);
const isScoreCalculationOpen = ref(true);
const isAnalysisOpen = ref(true);
const isGuideOpen = ref(true);

// 세특 역량 점수 데이터 (API에서 로드)
const evaluationScores = ref({
  academicScore: "",
  careerScore: "",
  communityScore: "",
  totalScore: "",
});

// 3단계 비판적 컨설팅 데이터 (API에서 로드)
const subjectConsulting = ref({
  recordFaithfulness: { strength: "", weakness: "", summary: "" },
  academicCompetency: { strength: "", weakness: "", summary: "" },
  careerCompetency: { strength: "", weakness: "", summary: "" },
  communityCompetency: { strength: "", weakness: "", summary: "" },
});

// 4단계 기록 작성 가이드 데이터 (API에서 로드)
const subjectWritingGuide = ref({
  subjectGuides: [],
  consultantComment: "",
});

// 데이터 로드
const loadReportData = async () => {
  try {
    const reportId = route.params.id || route.query.reportId;
    if (!reportId) return;

    const response = await getFullReportData(reportId);
    if (response.data.success) {
      const data = response.data.data;

      // 세특 데이터 바인딩
      if (data.subjectPerformances && data.subjectPerformances.length > 0) {
        subjectData.value = data.subjectPerformances.map((item, index) => ({
          id: index + 1,
          semester: item.semester || "",
          subject: item.subject || "",
          grade: item.grade || "",
          scores: item.scores || "",
          rank: item.rank || "",
          summary: item.summary || "",
          academic: item.academic || "",
          career: item.career || "",
          community: item.community || "",
          comment: item.comment || "",
        }));
      }

      // 세특 역량 점수 바인딩
      if (data.evaluationScore) {
        evaluationScores.value = {
          academicScore: data.evaluationScore.academicScore || "",
          careerScore: data.evaluationScore.careerScore || "",
          communityScore: data.evaluationScore.communityScore || "",
          totalScore: data.evaluationScore.totalScore || "",
        };
      }

      // 과목별 역량 점수 바인딩 (100점 만점 - 정량+정성)
      if (
        data.subjectCompetencyScores &&
        data.subjectCompetencyScores.length > 0
      ) {
        subjectScores.value = data.subjectCompetencyScores.map(
          (item, index) => ({
            id: index + 1,
            subject: item.subjectName,
            academic: formatScoreWithGrade(item.academicScore),
            academicScore: item.academicScore,
            career: formatScoreWithGrade(item.careerScore),
            careerScore: item.careerScore,
            community: formatScoreWithGrade(item.communityScore),
            communityScore: item.communityScore,
            comment: item.analysisComment || "",
          }),
        );

        // 2단계 점수 산출: 역량 슬라이더 업데이트 (평균 계산)
        const validScores = data.subjectCompetencyScores.filter(
          (s) => s.academicScore != null,
        );
        if (validScores.length > 0) {
          const avgAcademic = Math.round(
            validScores.reduce((sum, s) => sum + (s.academicScore || 0), 0) /
              validScores.length,
          );
          const avgCareer = Math.round(
            validScores.reduce((sum, s) => sum + (s.careerScore || 0), 0) /
              validScores.length,
          );
          const avgCommunity = Math.round(
            validScores.reduce((sum, s) => sum + (s.communityScore || 0), 0) /
              validScores.length,
          );
          updateCompetencySliders(avgAcademic, avgCareer, avgCommunity);
        }
      }

      // 3단계 비판적 컨설팅 데이터 바인딩
      if (data.subjectPerformanceConsulting) {
        const consulting = data.subjectPerformanceConsulting;
        subjectConsulting.value = {
          recordFaithfulness: consulting.recordFaithfulness || {
            strength: "",
            weakness: "",
            summary: "",
          },
          academicCompetency: consulting.academicCompetency || {
            strength: "",
            weakness: "",
            summary: "",
          },
          careerCompetency: consulting.careerCompetency || {
            strength: "",
            weakness: "",
            summary: "",
          },
          communityCompetency: consulting.communityCompetency || {
            strength: "",
            weakness: "",
            summary: "",
          },
        };
      }

      // 4단계 기록 작성 가이드 데이터 바인딩
      if (data.subjectWritingGuide) {
        subjectWritingGuide.value = {
          subjectGuides: data.subjectWritingGuide.subjectGuides || [],
          consultantComment: data.subjectWritingGuide.consultantComment || "",
        };
      }
    }
  } catch (err) {
    console.error("Part4 세특 데이터 로드 실패:", err);
  }
};

onMounted(() => {
  loadReportData();
});

// Subject data (API에서 로드)
const subjectData = ref([]);

const getCompetencyColor = (value) => {
  if (value === "○") return "#1144ff";
  if (value === "△") return "#00c77b";
  return "#0f0f0f";
};

// 과목명에 따른 아이콘 반환
const getSubjectIcon = (subjectName) => {
  const iconMap = {
    국어: "/src/assets/icons/subject-korean.svg",
    영어: "/src/assets/icons/subject-english.svg",
    수학: "/src/assets/icons/subject-math.svg",
    과학: "/src/assets/icons/subject-science.svg",
    사회: "/src/assets/icons/subject-social.svg",
    미술: "/src/assets/icons/subject-art.svg",
    음악: "/src/assets/icons/subject-music.svg",
    체육: "/src/assets/icons/subject-pe.svg",
  };
  // 과목명에 포함된 키워드로 매칭
  for (const [key, value] of Object.entries(iconMap)) {
    if (subjectName?.includes(key)) return value;
  }
  // 기본 아이콘
  return "/src/assets/icons/subject-korean.svg";
};

// 점수에 따른 활성 세그먼트 인덱스 계산 (0: 매우우수, 1: 우수, 2: 양호, 3: 보완필요, 4: 미흡)
// 테이블 셀 등급과 동일한 기준 사용
const getActiveSegmentIndex = (score) => {
  if (score >= 90) return 0; // 매우 우수
  if (score >= 75) return 1; // 우수
  if (score >= 60) return 2; // 양호
  if (score >= 40) return 3; // 보완필요
  return 4; // 미흡
};

// 역량 슬라이더 업데이트 함수
const updateCompetencySliders = (academicAvg, careerAvg, communityAvg) => {
  const scores = [
    { name: "학업 역량", score: academicAvg },
    { name: "진로 역량", score: careerAvg },
    { name: "공동체 역량", score: communityAvg },
  ];

  competencyScores.value = scores.map((item) => {
    const activeIndex = getActiveSegmentIndex(item.score);
    return {
      name: item.name,
      score: item.score,
      segments: [
        { label: "매우 우수", active: activeIndex === 0, color: "#1144ff" },
        { label: "우수", active: activeIndex === 1, color: "#4aea86" },
        { label: "양호", active: activeIndex === 2, color: "#ffd83c" },
        { label: "보완필요", active: activeIndex === 3, color: "#ff922c" },
        { label: "미흡", active: activeIndex === 4, color: "#ff5353" },
      ],
    };
  });
};

// Competency scores for sliders
const competencyScores = ref([
  {
    name: "학업 역량",
    score: 93,
    segments: [
      { label: "매우 우수", active: false, color: "#1144ff" },
      { label: "우수", active: false, color: "#4aea86" },
      { label: "양호", active: false, color: "#ffd83c" },
      { label: "보완필요", active: true, color: "#ff922c" },
      { label: "미흡", active: false, color: "#ff5353" },
    ],
  },
  {
    name: "진로 역량",
    score: 93,
    segments: [
      { label: "매우 우수", active: false, color: "#1144ff" },
      { label: "우수", active: false, color: "#4aea86" },
      { label: "양호", active: false, color: "#ffd83c" },
      { label: "보완필요", active: false, color: "#ff922c" },
      { label: "미흡", active: true, color: "#ff5353" },
    ],
  },
  {
    name: "공동체 역량",
    score: 93,
    segments: [
      { label: "매우 우수", active: false, color: "#1144ff" },
      { label: "우수", active: true, color: "#24dea0" },
      { label: "양호", active: false, color: "#ffd83c" },
      { label: "보완필요", active: false, color: "#ff922c" },
      { label: "미흡", active: false, color: "#ff5353" },
    ],
  },
]);

// Subject scores for table (API에서 로드)
const subjectScores = ref([]);

// 종합 평균 점수 계산 (computed)
const subjectScoreAverages = computed(() => {
  if (!subjectScores.value || subjectScores.value.length === 0) {
    return {
      academic: "-",
      career: "-",
      community: "-",
    };
  }

  const validScores = subjectScores.value.filter(
    (s) => s.academicScore != null,
  );
  if (validScores.length === 0) {
    return { academic: "-", career: "-", community: "-" };
  }

  const avgAcademic = Math.round(
    validScores.reduce((sum, s) => sum + (s.academicScore || 0), 0) /
      validScores.length,
  );
  const avgCareer = Math.round(
    validScores.reduce((sum, s) => sum + (s.careerScore || 0), 0) /
      validScores.length,
  );
  const avgCommunity = Math.round(
    validScores.reduce((sum, s) => sum + (s.communityScore || 0), 0) /
      validScores.length,
  );

  return {
    academic: formatScoreWithGrade(avgAcademic),
    career: formatScoreWithGrade(avgCareer),
    community: formatScoreWithGrade(avgCommunity),
  };
});
</script>

<style scoped>
/* Page Header */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 1728px;
  padding: 40px 0;
  border-bottom: 2px solid #e8e8e8;
}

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
  overflow: hidden;
}

.number-icon {
  width: 100%;
  height: 100%;
}

.page-number {
  position: absolute;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #ffffff;
  z-index: 1;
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
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  background-color: #d6d6f8;
  border-radius: 99px;
}

.badge-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #504ffb;
  white-space: nowrap;
}

.intro-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 20px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  width: 100%;
}

.intro-text-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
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
  margin: 0;
}

.intro-list-box {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  background-color: #ffffff;
  border-radius: 4px;
  width: 100%;
}

.intro-list {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
  padding-left: 24px;
  width: 100%;
}

.intro-list li {
  margin: 0;
}

.intro-summary {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3a3a3a;
  margin: 0;
}

/* 평가 기준 카드 */
.criteria-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.criteria-title-border {
  display: flex;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
  width: 100%;
}

.criteria-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  margin: 0;
}

.criteria-cards-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  width: 100%;
}

.criteria-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  width: 536px;
}

.card-icon-box {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-icon {
  width: 100%;
  height: 100%;
}

.card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

.card-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  margin: 0;
}

.example-row {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
}

.example-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 6px;
  background-color: #1144ff;
  border-radius: 8px;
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
  letter-spacing: -1.26px;
  color: #505050;
  margin: 0;
  flex: 1;
}

/* 세특 역량 진단 Section */

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.toggle-icon {
  width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

.toggle-icon.rotated {
  transform: rotate(180deg);
}

.diagnosis-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.diagnosis-step {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  width: 100%;
}

.step-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.step-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 10px;
  background-color: #1144ff;
  border-radius: 4px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -1.44px;
  color: #ffffff;
  white-space: nowrap;
}

.step-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.collapse-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.collapse-icon {
  width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

.collapse-icon.rotated {
  transform: rotate(180deg);
}

.diagnosis-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: -1.62px;
  color: #000000;
  margin: 0;
}

.subject-table-container {
  width: 100%;
  overflow-x: auto;
}

.subject-table {
  width: 100%;
  border-collapse: collapse;
  border-top: 2px solid #e8e8e8;
}

.table-header-row {
  background-color: #f7f8fb;
}

.table-header {
  padding: 16px 10px;
  text-align: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  white-space: nowrap;
  height: 56px;
}

.table-header-wide {
  min-width: 300px;
}

.table-row {
  border-bottom: 1px solid #e8e8e8;
}

.table-cell {
  padding: 10px;
  text-align: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #0f0f0f;
  background-color: #ffffff;
  vertical-align: middle;
}

.table-cell-wide {
  text-align: center;
  font-weight: 400;
  line-height: 1.6;
}

.score-content {
  display: flex;
  flex-direction: column;
  gap: 40px;
  width: 100%;
}

.score-step {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.score-content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 40px;
  width: 100%;
}

.evaluation-criteria-left {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex-shrink: 0;
}

.criteria-subtitle {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -0.96px;
  color: #000000;
  margin: 0;
}

.criteria-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.criteria-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.criteria-color {
  width: 12px;
  height: 12px;
  border-radius: 6px;
  flex-shrink: 0;
}

.criteria-text {
  display: flex;
  gap: 10px;
  align-items: center;
}

.criteria-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

.criteria-desc {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

.score-summary-right {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.summary-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.5;
  letter-spacing: -0.96px;
  color: #8a8a8a;
  margin: 0;
}

.overall-score-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 20px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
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
  margin: 0;
}

.competency-sliders {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.slider-item {
  display: flex;
  align-items: center;
  gap: 80px;
  width: 100%;
}

.slider-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
  justify-content: flex-start;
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
  display: flex;
  flex: 1;
  height: 60px;
}

.slider-bar-segment {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-right: 2px solid #e8e8e8;
  padding: 20px 0;
}

.slider-bar-segment:first-child {
  border-right-color: rgba(255, 255, 255, 0.2);
}

.slider-bar-segment:last-child {
  border-right: none;
}

.slider-bar-segment.active {
  border-right-color: rgba(255, 255, 255, 0.2);
}

.segment-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.8;
  letter-spacing: -0.64px;
  margin: 0;
  white-space: nowrap;
}

/* 과목별 점수 테이블 */
.subject-score-table-container {
  width: 100%;
  overflow-x: auto;
}

.subject-score-table {
  width: 100%;
  border-collapse: collapse;
  border-top: 2px solid #e8e8e8;
}

.score-table-header-row {
  background-color: #f7f8fb;
}

.score-table-header {
  padding: 16px 10px;
  text-align: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.4px;
  color: #0f0f0f;
  white-space: nowrap;
  height: 56px;
  width: 586px;
}

.score-table-header:first-child {
  width: 232px;
}

.score-table-row {
  border-bottom: 1px solid #e8e8e8;
}

.score-table-cell {
  padding: 16px 10px;
  text-align: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #0f0f0f;
  background-color: #ffffff;
  height: 56px;
  width: 586px;
}

.score-table-cell:first-child {
  width: 232px;
}

.score-table-summary-row {
  background-color: #f8f8ff;
  border-bottom: 1px solid #e8e8e8;
}

.score-table-summary-cell {
  padding: 16px 10px;
  text-align: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.32px;
  color: #0f0f0f;
  height: 56px;
  width: 586px;
}

.score-table-summary-cell:first-child {
  color: #1144ff;
  width: 232px;
}

.analysis-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.analysis-step {
  display: flex;
  align-items: center;
  width: 100%;
}

.consulting-title-section {
  display: flex;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
  width: 100%;
}

.consulting-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  margin: 0;
}

/* 비판적 컨설팅 카드 (Part3 스타일) */
.consulting-cards-wrapper {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 40px;
  width: 100%;
  margin-top: 20px;
  margin-bottom: 40px;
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

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-icon {
  width: 100%;
  height: 100%;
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

.evaluation-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 24px;
  background-color: rgba(169, 228, 231, 0.44);
  border-radius: 30px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -0.64px;
  color: #1144ff;
  align-self: flex-start;
}

.card-content-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  background-color: #ffffff;
  border: 1px solid #1144ff;
  border-radius: 8px;
}

.strength-weakness-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sw-row {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.sw-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
  flex-shrink: 0;
}

.sw-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

.summary-box {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: #e6ebff;
  border-radius: 12px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.5;
  letter-spacing: 0;
  color: #000000;
  text-align: center;
}

.guide-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
}

.guide-step {
  display: flex;
  align-items: center;
  width: 100%;
}

.tip-box {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  background-color: #eafeff;
  border: 1px solid #a9e4e7;
  border-radius: 12px;
  width: 100%;
}

.tip-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 20px;
}

.tip-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 12px;

  background-color: #4cecde;
  border-radius: 12px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.2;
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
  color: #0f0f0f;
  margin: 0;
}

.tip-description {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tip-description p {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

.tip-description p strong {
  font-weight: 700;
}

.tip-summary {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

.subject-guide-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  width: 100%;
}

.subject-guide-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
}

.subject-guide-card .card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.subject-guide-card .card-icon-box {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.subject-guide-card .card-icon {
  width: 100%;
  height: 100%;
}

.subject-guide-card .card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

.subject-guide-card .card-content-box {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 30px;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
}

.subject-guide-card .evaluation-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 24px;
  background-color: rgba(169, 228, 231, 0.44);
  border-radius: 30px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.2;
  letter-spacing: -0.56px;
  color: #1144ff;
  align-self: flex-start;
}

.subject-guide-card .evaluation-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
}

.subject-guide-card .baer-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.subject-guide-card .baer-item {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.subject-guide-card .baer-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
  flex-shrink: 0;
  width: 90px;
}

.subject-guide-card .baer-description-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
  flex: 1;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* 소개 박스 */
  .intro-box {
    background-color: #f7f8fb;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    gap: 4px;
  }

  .intro-text-content {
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
  }

  .intro-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3a3a3a;
  }

  .intro-list-box {
    background-color: #ffffff;
    border-radius: 4px;
    padding: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .intro-list {
    margin: 0;
    padding: 0;
    padding-left: 0;
    list-style-position: inside;
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 0;
    letter-spacing: -0.56px;
    color: #3a3a3a;
    width: 100%;
  }

  .intro-list li {
    margin-left: 21px;
    margin-bottom: 0;
    line-height: 1.8;
  }

  .intro-summary {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3a3a3a;
  }

  /* 평가 기준 섹션 */
  .criteria-section {
    gap: 20px;
  }

  .criteria-title-border {
    padding: 20px 0;
    border-bottom: 1px solid #e8e8e8;
  }

  .criteria-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -2.16px;
    color: #000000;
  }

  .criteria-cards-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    align-items: flex-start;
    justify-content: flex-start;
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
    object-fit: contain;
  }

  .card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -2.16px;
    color: #3a3a3a;
  }

  .card-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -1.35px;
    color: #0f0f0f;
  }

  .example-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
    justify-content: center;
    width: 100%;
  }

  .example-badge {
    background-color: #1144ff;
    border-radius: 8px;
    padding: 4px 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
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

  /* 세특 역량 진단 섹션 */
  .competency-diagnosis-section {
    gap: 20px;
  }

  .diagnosis-content {
    gap: 10px;
  }

  .diagnosis-step {
    padding: 20px 0;
  }

  .step-header {
    gap: 8px;
  }

  .step-badge {
    padding: 6px 10px;
    border-radius: 4px;
    font-size: 16px;
    font-style: normal;
    font-weight: 600;
    line-height: 100%; /* 16px */
    letter-spacing: -1.44px;
  }

  .step-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
  }

  .diagnosis-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -1.35px;
    color: #000000;
  }

  /* 테이블 - 가로 스크롤 */
  .subject-table-container {
    width: 100%;
    overflow-x: auto;
  }

  .subject-table {
    width: 1578px;
    border-collapse: collapse;
    border-top: 2px solid #e8e8e8;
  }

  .table-header-row {
    background-color: #f7f8fb;
  }

  .table-header {
    padding: 0 10px;
    text-align: center;
    color: #0f0f0f;
    white-space: nowrap;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
    height: 56px;
  }

  /* 각 헤더별 너비 지정 */
  .table-header:nth-child(1) {
    width: 80px;
  } /* 학년/학기 */
  .table-header:nth-child(2) {
    width: 80px;
  } /* 과목명 */
  .table-header:nth-child(3) {
    width: 80px;
  } /* 성취도 */
  .table-header:nth-child(4) {
    width: 200px;
  } /* 원점수/평균/수강자수 */
  .table-header:nth-child(5) {
    width: 122px;
  } /* 석차등급 */
  .table-header:nth-child(7) {
    width: 100px;
  } /* 학업역량 */
  .table-header:nth-child(8) {
    width: 100px;
  } /* 진로역량 */
  .table-header:nth-child(9) {
    width: 100px;
  } /* 공동체역량 */

  .table-row {
    border-bottom: 1px solid #e8e8e8;
  }

  .table-cell {
    padding: 10px;
    text-align: center;
    color: #0f0f0f;
    background-color: #ffffff;
    vertical-align: middle;
  }

  /* 각 셀별 너비 지정 */
  .table-cell:nth-child(1) {
    width: 80px;
  } /* 학년/학기 */
  .table-cell:nth-child(2) {
    width: 80px;
  } /* 과목명 */
  .table-cell:nth-child(3) {
    width: 80px;
  } /* 성취도 */
  .table-cell:nth-child(4) {
    width: 200px;
  } /* 원점수/평균/수강자수 */
  .table-cell:nth-child(5) {
    width: 122px;
  } /* 석차등급 */
  .table-cell:nth-child(7) {
    width: 100px;
  } /* 학업역량 */
  .table-cell:nth-child(8) {
    width: 100px;
  } /* 진로역량 */
  .table-cell:nth-child(9) {
    width: 100px;
  } /* 공동체역량 */

  .table-cell-wide {
    font-weight: 400;
    line-height: 1.6;
  }

  .score-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .score-content-wrapper {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  /* 5단계 평가 기준 */
  .evaluation-criteria-left {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .criteria-subtitle {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.6;
    letter-spacing: -0.96px;
    color: #000000;
    margin: 0;
  }

  .criteria-items {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
  }

  .criteria-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
  }

  .criteria-color {
    width: 12px;
    height: 12px;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .criteria-text {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
  }

  .criteria-name {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.56px;
    color: #0f0f0f;
    margin: 0;
    flex-shrink: 0;
  }

  .criteria-desc {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -0.56px;
    color: #0f0f0f;
    margin: 0;
    flex: 1;
  }

  /* 점수 산출 설명 및 슬라이더 */
  .score-summary-right {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .summary-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #8a8a8a;
    margin: 0;
  }

  /* 종합 점수 산출 박스 */
  .overall-score-box {
    background-color: #f7f8fb;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 100%;
  }

  .overall-score-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3a3a3a;
    margin: 0;
  }

  .overall-score-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3a3a3a;
    margin: 0;
  }

  /* 역량 슬라이더 */
  .competency-sliders {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .slider-item {
    gap: 20px;
    width: 100%;
  }

  .slider-info {
    display: flex;
    gap: 4px;
    justify-content: flex-start;
  }

  .slider-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3a3a3a;
    margin: 0;
    flex-shrink: 0;
  }

  .slider-score {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #1144ff;
    margin: 0;
  }

  .slider-bar-container {
    display: flex;
    align-items: stretch;
    width: 100%;
    gap: 0;
  }

  .slider-bar-segment {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    height: auto;
    min-height: 56px;
    border-right: 2px solid #e8e8e8;
  }

  .slider-bar-segment:last-child {
    border-right: none;
  }

  .slider-bar-segment.active {
    border-right-color: rgba(255, 255, 255, 0.2);
  }

  .segment-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 13px;
    line-height: 1.8;
    letter-spacing: -0.52px;
    margin: 0;
    padding: 20px 0;
  }

  /* 과목별 점수 테이블 */
  .subject-score-table-container {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .subject-score-table {
    border-top: 2px solid #e8e8e8;
    border-collapse: collapse;
    min-width: 800px;
  }

  .score-table-header-row {
    background-color: #f7f8fb;
  }

  .score-table-header {
    padding: 0;
    text-align: center;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -0.4px;
    color: #0f0f0f;
    height: 56px;
    vertical-align: middle;
  }

  .score-table-row {
    background-color: #ffffff;
  }

  .score-table-cell {
    padding: 0;
    text-align: center;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
    color: #0f0f0f;
    height: 56px;
    border-bottom: 1px solid #e8e8e8;
    vertical-align: middle;
  }

  .score-table-summary-row {
    background-color: #f8f8ff;
  }

  .score-table-summary-cell {
    padding: 0;
    text-align: center;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.32px;
    height: 56px;
    border-bottom: 1px solid #e8e8e8;
    vertical-align: middle;
  }

  .score-table-summary-cell:first-child {
    color: #1144ff;
    font-weight: 600;
  }

  .score-table-summary-cell strong {
    font-weight: 700;
    color: #0f0f0f;
  }

  /* 테이블 컬럼 고정 너비 */
  .score-table-header:nth-child(1),
  .score-table-cell:nth-child(1),
  .score-table-summary-cell:nth-child(1) {
    width: 122px;
    flex-shrink: 0;
  }

  .score-table-header:nth-child(2),
  .score-table-cell:nth-child(2),
  .score-table-summary-cell:nth-child(2) {
    width: 189.33px;
    flex-shrink: 0;
  }

  .score-table-header:nth-child(3),
  .score-table-cell:nth-child(3),
  .score-table-summary-cell:nth-child(3) {
    width: 189.33px;
    flex-shrink: 0;
  }

  .score-table-header:nth-child(4),
  .score-table-cell:nth-child(4),
  .score-table-summary-cell:nth-child(4) {
    width: 189.33px;
    flex-shrink: 0;
  }

  .analysis-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  /* 헤더 배지 */
  .analysis-header-badge-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
  }

  .analysis-header-badge {
    background-color: #3d3d6e;
    padding: 10px 30px;
    border-radius: 99px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -1.44px;
    color: #ffffff;
    text-align: center;
  }

  /* 비판적 컨설팅 */
  .critical-consulting-title {
    display: flex;
    align-items: center;
    width: 100%;
  }

  .consulting-subtitle {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
    margin: 0;
  }

  /* 메인 타이틀 */
  .consulting-title-section {
    border-bottom: 1px solid #e8e8e8;
    padding: 0 0 20px 0;
    width: 100%;
  }

  .consulting-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: -2.16px;
    color: #000000;
    margin: 0;
  }

  /* 비판적 컨설팅 카드 (모바일) */
  .consulting-cards-wrapper {
    margin-top: 0px;
    display: flex !important;
    grid-template-columns: unset;
    flex-direction: row;
    overflow-x: auto;
    gap: 16px;
    padding-bottom: 10px;
    -ms-overflow-style: none;
    scrollbar-width: none;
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
    gap: 16px;
  }

  .consulting-card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -1.44px;
    color: #0f0f0f;
    margin: 0;
  }

  .evaluation-badge-row {
    display: flex;
    align-items: center;
  }

  .evaluation-badge-blue {
    background-color: rgba(169, 228, 231, 0.44);
    padding: 6px 24px;
    border-radius: 30px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #1144ff;
  }

  .evaluation-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -1.26px;
    color: #393939;
  }

  .hint-wrapper {
    background-color: #ffffff;
    border: 1px solid #1144ff;
    border-radius: 8px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .hint-title-blue {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #504ffb;
    margin: 0;
  }

  .hint-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .hint-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 14px;
    line-height: 1.2;
    letter-spacing: -0.56px;
    color: #0f0f0f;
    margin: 0;
  }

  .hint-description {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -0.56px;
    color: #0f0f0f;
    margin: 0;
  }

  .summary-box-blue-small {
    background-color: #e6ebff;
    border-radius: 8px;
    padding: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .summary-text-small {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 13px;
    line-height: 1.8;
    letter-spacing: -0.52px;
    color: #000000;
    text-align: center;
    margin: 0;
  }

  /* 기록 작성 가이드 섹션 */
  .record-guide-section {
  }

  .guide-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .guide-step .step-badge {
    padding: 6px 10px;
    border-radius: 4px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -1.44px;
    color: #ffffff;
  }

  .guide-step .step-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
  }

  /* TIP 박스 */
  .tip-box {
    background-color: #eafeff;
    border: 1px solid #a9e4e7;
    border-radius: 12px;
    padding: 16px;
    gap: 10px;
  }

  .tip-header {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    width: 100%;
  }

  .tip-badge {
    background-color: #4cecde;
    padding: 4px 12px;
    border-radius: 12px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #ffffff;
  }

  .tip-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3a3a3a;
    margin: 0;
  }

  .tip-description {
    display: flex;
    flex-direction: column;
    gap: 0;
    width: 100%;
  }

  .tip-description p {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #0f0f0f;
    margin: 0;
  }

  .tip-description p strong {
    font-weight: 700;
  }

  .tip-summary {
    font-family: "Pretendard", sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #0f0f0f;
    margin: 0;
  }

  /* 과목 가이드 카드 */
  .subject-guide-cards {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .subject-guide-card {
    background-color: #f7f8fb;
    padding: 16px;
    gap: 10px;
    border: none;
  }

  .subject-guide-card .card-header {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .subject-guide-card .card-icon-box {
    width: 60px;
    height: 60px;
    flex-shrink: 0;
  }

  .subject-guide-card .card-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: -1.8px;
    color: #0f0f0f;
  }

  .subject-guide-card .card-content-box {
    background-color: #ffffff;
    border: 1px solid #e1e7ec;
    border-radius: 20px;
    padding: 16px;
    gap: 10px;
  }

  .subject-guide-card .evaluation-badge {
    padding: 6px 24px;
    border-radius: 30px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.2;
    letter-spacing: -0.64px;
    color: #1144ff;
  }

  .subject-guide-card .evaluation-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.2;
    letter-spacing: -1.35px;
    color: #0f0f0f;
  }

  .subject-guide-card .baer-items {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .subject-guide-card .baer-item {
    display: flex;
    align-items: flex-start;
    gap: 20px;
  }

  .subject-guide-card .baer-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -0.28px;
    color: #1144ff;
    width: 60px;
    flex-shrink: 0;
  }

  .subject-guide-card .baer-description-text {
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -0.28px;
    color: #393939;
    flex: 1;
  }
}
</style>
