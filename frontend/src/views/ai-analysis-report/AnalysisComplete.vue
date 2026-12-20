<template>
  <div class="intro-content">
    <!-- 1. 인트로 섹션 -->
    <PageContainer>
    <!-- 섹션 헤더 -->
    <div class="section-header">
      <div class="section-header-left">
        <div class="intro-badge">INTRO</div>
        <h2 class="section-title">기준 안내</h2>
      </div>
      <div class="brand-badge">미대입시 플랫폼 수시전형 AI분석 리포트</div>
    </div>

    <!-- 섹션 컨텐츠 -->
    <div class="section-content">
      <!-- AI 합격 가능성 진단 결과 -->
      <div class="diagnosis-title-box">
        <h3 class="diagnosis-title">AI 합격 가능성 진단 결과</h3>
      </div>

      <!-- 게이지 영역 -->
      <div class="gauge-section">
        <div class="gauge-header">
          <p class="gauge-label">게이지(호형 분포도)</p>
        </div>
        <div class="gauge-content">
          <!-- 게이지 이미지 영역 -->
          <div class="gauge-image-placeholder">
            <img :src="gaugeImage" alt="합격 가능성 게이지" class="gauge-image" />
          </div>

          <!-- 범례 박스 -->
          <div class="legend-box">
            <p class="legend-title">합격 가능성</p>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #59e698;"></div>
              <span class="legend-name">원활</span>
              <span class="legend-value">70% 이상</span>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #26b5e2;"></div>
              <span class="legend-name">적정</span>
              <span class="legend-value">40~69%</span>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #ffc72e;"></div>
              <span class="legend-name">가능</span>
              <span class="legend-value">20~39%</span>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #ff7d45;"></div>
              <span class="legend-name">불안</span>
              <span class="legend-value">10~19%</span>
            </div>
            <div class="legend-item">
              <div class="legend-color" style="background-color: #ff2d31;"></div>
              <span class="legend-name">위험</span>
              <span class="legend-value">10% 미만</span>
            </div>
          </div>
        </div>

        <!-- 경고 메시지 -->
        <div class="warning-box">
          <img :src="alertIcon" alt="경고" class="warning-icon" />
          <p class="warning-text">본 평가는 학생부 기록과 AI 예측 데이터를 기반으로 한 결과이며,  실제 합격 가능성은 실기 성적·전형 요소에 따라 달라질 수 있습니다.</p>
        </div>
      </div>

      <!-- 역량 정의 -->
      <div class="competency-section">
        <div class="competency-header">
          <h3 class="competency-title">역량 정의</h3>
          <p class="competency-subtitle">학생부 종합전형 [학업역량] [진로역량] [공동체역량] 교수님들은 이런 기준으로 평가합니다</p>
        </div>

        <!-- 기록의 충실성 -->
        <div class="competency-row">
          <div class="competency-icon-area">
            <div class="competency-icon-box">
              <img :src="iconRecordFaithfulness" alt="기록의 충실성" class="competency-icon" />
            </div>
            <h4 class="competency-name">기록의 충실성</h4>
          </div>
          <div class="competency-cards">
            <div class="competency-card">
              <h5 class="card-title">구체성</h5>
              <p class="card-desc">활동 내용이 단순 열거가 아니라 목표, 과정, 역할, 성과가 드러나는 서술인지 여부</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">개인화 정도</h5>
              <p class="card-desc">'전교생이 함께한 활동'이 아닌, 학생 고유의 참여 동기나 태도, 고민 등이 드러나는가</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">일관성</h5>
              <p class="card-desc">자율활동 내용이 전 학년에 걸쳐 연속성 있게 나타나는지, 혹은 한 활동에서의 성장이 보이는가</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">참여 깊이</h5>
              <p class="card-desc">단순 참여가 아닌 기획, 리더 역할, 발표, 조정, 실천 등 능동적 참여 여부</p>
            </div>
          </div>
        </div>

        <!-- 학업 역량 -->
        <div class="competency-row">
          <div class="competency-icon-area">
            <div class="competency-icon-box">
              <img :src="iconAcademic" alt="학업 역량" class="competency-icon" />
            </div>
            <h4 class="competency-name">학업 역량</h4>
          </div>
          <div class="competency-cards">
            <div class="competency-card">
              <h5 class="card-title">학습태도</h5>
              <p class="card-desc">자율활동 중 자기주도 학습, 자료 탐색, 문제 해결 등의 모습이 드러나는지</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">지식 활용력</h5>
              <p class="card-desc">교과 지식 또는 배운 내용을 실제 상황에 적용하거나 확장하는 활동 여부</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">탐구 성향</h5>
              <p class="card-desc">주제 설정, 문제 해결 접근, 실험·조사 활동 등에서 탐구적 태도를 보여주는가</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">지속적 학습 연결</h5>
              <p class="card-desc">자율활동 이후 학업이나 세특 등으로의 학습 심화가 이루어졌는가</p>
            </div>
          </div>
        </div>

        <!-- 진로 역량 -->
        <div class="competency-row">
          <div class="competency-icon-area">
            <div class="competency-icon-box">
              <img :src="iconCareer" alt="진로 역량" class="competency-icon" />
            </div>
            <h4 class="competency-name">진로 역량</h4>
          </div>
          <div class="competency-cards">
            <div class="competency-card">
              <h5 class="card-title">진로 연계성</h5>
              <p class="card-desc">자율활동 내용이 본인의 희망 진로(전공)와 직·간접적으로 관련 있는지</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">탐색 과정 제시</h5>
              <p class="card-desc">진로에 대한 관심을 기반으로 활동을 자발적으로 선택·탐색한 흔적이 있는지</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">학문/직업 이해도</h5>
              <p class="card-desc">활동을 통해 진로에 대한 구체적인 인식이나 태도 변화가 드러나는지</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">확장성</h5>
              <p class="card-desc">자율활동이 세특, 독서, 동아리, 진로활동 등과 연계되어 통합적 진로탐색으로 연결되었는지</p>
            </div>
          </div>
        </div>

        <!-- 공동체 역량 -->
        <div class="competency-row">
          <div class="competency-icon-area">
            <div class="competency-icon-box">
              <img :src="iconCommunity" alt="공동체 역량" class="competency-icon" />
            </div>
            <h4 class="competency-name">공동체 역량</h4>
          </div>
          <div class="competency-cards">
            <div class="competency-card">
              <h5 class="card-title">협력과 소통</h5>
              <p class="card-desc">집단 내에서 의사소통, 의견 조율, 협력적 과업 수행이 이루어졌는가</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">책임감과 기여도</h5>
              <p class="card-desc">공동체 내에서 책임감 있게 자기 역할을 수행하고, 타인에게 긍정적 영향을 주었는가</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">주도성</h5>
              <p class="card-desc">구성원으로서 단순 참여를 넘어서 공동체 활동을 기획하거나 주도한 경험이 있는가</p>
            </div>
            <div class="competency-card">
              <h5 class="card-title">배려와 공감</h5>
              <p class="card-desc">활동 과정에서 타인의 관점 이해, 감정 공감, 갈등 해결 등의 태도가 드러나는가</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 미대입시 플랫폼의 평가기준 및 용어정리 -->
      <div class="evaluation-section">
        <div class="evaluation-header">
          <h3 class="evaluation-title">미대입시 플랫폼의 평가기준 및 용어정리</h3>
        </div>
        <div class="evaluation-desc-box">
          <p class="evaluation-desc">전체( 1 ~ 9 등 급 ) 사용자 중 상위 33.3% 이하 우수 등급 ,상위33.3% 초과 ~ 66.7% 이하 양호 등급 , 상위66.7% 초과~100% 이하 보완필요 등급으로 분류</p>
        </div>

        <div class="grade-box">
          <!-- 평가 등급 체계 -->
          <div class="grade-system">
            <div class="grade-badge">평가 등급 체계</div>
            <p class="grade-levels">매우우수 / 우수 / 양호 / 보완 필요 / 미흡</p>
          </div>

          <!-- 5단계 평가기준 -->
          <div class="five-grade-section">
            <h4 class="five-grade-title"> 5단계 평가기준</h4>
            <div class="five-grade-list">
              <div class="five-grade-item">
                <div class="five-grade-color" style="background-color: #1144ff;"></div>
                <span class="five-grade-name">매우 우수</span>
                <span class="five-grade-desc">구체적이고 자기주도적 성찰까지 드러남</span>
              </div>
              <div class="five-grade-item">
                <div class="five-grade-color" style="background-color: #4aea86;"></div>
                <span class="five-grade-name">우수</span>
                <span class="five-grade-desc">활동 내용과 결과가 구체적이며 연계성 뚜렷</span>
              </div>
              <div class="five-grade-item">
                <div class="five-grade-color" style="background-color: #ffd83c;"></div>
                <span class="five-grade-name">양호</span>
                <span class="five-grade-desc">참여 기록은 있으나 구체성이 부족</span>
              </div>
              <div class="five-grade-item">
                <div class="five-grade-color" style="background-color: #ff9142;"></div>
                <span class="five-grade-name">보완 필요</span>
                <span class="five-grade-desc">목표·성과가 모호하거나 일회성</span>
              </div>
              <div class="five-grade-item">
                <div class="five-grade-color" style="background-color: #e85555;"></div>
                <span class="five-grade-name">미흡</span>
                <span class="five-grade-desc">참여 흔적만 있고 성찰·연계성 없음</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- 미술계열 학종 안내 -->
    <div class="art-intro-box">
      <h3 class="art-intro-title">미술계열 학종, 이렇게 봅니다</h3>
      <p class="art-intro-desc">"대부분의 미대 학종 전형은 학생부 기록을 교과와 비교과 두 축에서 평가합니다."</p>
    </div>

    <!-- 교과 평가 항목 -->
    <div class="section-content">
      <div class="curriculum-section">
        <div class="curriculum-header">
          <div class="curriculum-badge">교과 평가 항목</div>
          <p class="curriculum-subtitle">세부능력 및 특기사항 중심</p>
        </div>

        <div class="curriculum-card">
          <span class="curriculum-label">드로잉</span>
          <p class="curriculum-desc">구체적이고 다양한 드로잉 사물 인물 콘셉트 공간 드로잉 등 능력을 키우기 위한 활동</p>
        </div>
        <div class="curriculum-card">
          <span class="curriculum-label">조형</span>
          <p class="curriculum-desc">2 3 , 차원 및 차원 조형 활동으로 조형언어를 기하학적 추상 형태로 이용한 평면 입 체 구성활동</p>
        </div>
        <div class="curriculum-card">
          <span class="curriculum-label">매체활용</span>
          <p class="curriculum-desc">사진 비디오 영상매체 컴퓨터 등 다양한 표현 매체의 조합이나 응용 확장을 통 , ( ), · 해 표현효과를 탐색하는 활동</p>
        </div>
        <div class="curriculum-card">
          <span class="curriculum-label">감상</span>
          <ul class="curriculum-list">
            <li>역사 정치 경제 사회 문화적 맥락에 따른 미술 문화의 다양성을 이해하고 미술 품에 대한 자신의 견해를 관련 자료와 정보 등을 활용하여 논리적으로 서술하는 활동</li>
            <li>시대와 지역에 따른 미술의 교류와 상호 관련성을 설명하는 활동 • 미술 작품 비평의 다양한 관점을 알고 이를 활용하여 작품의 가치를 판단하는 활동</li>
          </ul>
        </div>
        <div class="curriculum-card">
          <span class="curriculum-label">진로</span>
          <ul class="curriculum-list">
            <li>자신의 진로 및 희망전공과 관련된 다양한 방안을 탐색하고 직업에 대한 이해를 확장할 수 있는 활동</li>
            <li>희망전공과 관련된 사례를 조사 발표 설명 토론하는 과정을 통해 그 가치와 역할을 이해하는 활동</li>
            <li>작품제작을 통해 조형 요소와 원리 표현 재료와 용구 방법 등을 자신의 희망전 , , 공과 관련하여 계획하고 표현하는 활동</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 비교과 평가 항목 -->
    <div class="section-content">
      <div class="curriculum-section-bordered">
        <div class="curriculum-header">
          <div class="curriculum-badge">비교과 평가 항목</div>
          <p class="curriculum-subtitle">창의적 체험활동 자율 동아리 진로 봉사</p>
        </div>

        <div class="curriculum-card-vertical">
          <h5 class="curriculum-card-title">자율 활동</h5>
          <p class="curriculum-card-text">첫째 학급 내에서 맡은 역할을 성실히 수행하며 자기주도성과 책임감을 드러내는 것이 중 요합니다. 둘째 학교 특색 활동 속에서 전공 관심을 꾸준히 심화하고 적극적인 태도를 보여줄 때 평가에서 긍정적으로 작용합니다. 학급 내 역할을 충실히 수행하며 자기주도성과 개인의 특성을 드러내는 활동 • 학교 특색 활동을 통해 전공 관심을 꾸준히 심화하고 적극적인 태도를 보여주는 활동</p>
        </div>
        <div class="curriculum-card-vertical">
          <h5 class="curriculum-card-title">동아리 활동</h5>
          <p class="curriculum-card-text">첫째 단순한 참여보다 어떤 경험을 했는지 그리고 구체적으로 어떤 역할을 맡았는지가핵심입니다. 둘째 이를 통해 전공 관심도와 전공 역량을 드러내야 하며 동시에 문제 해결력 도전 정신 생활 태도 열의를 보여주는 것이 필요합니다. 동아리에서 특정 역할을 맡아 수행하며 전공 관심도와 전공 역량을 드러내는 활동 • 문제 해결 능력 도전 정신 생활 태도 열의를 보여주는 활동</p>
        </div>
        <div class="curriculum-card-vertical">
          <h5 class="curriculum-card-title">진로 활동</h5>
          <p class="curriculum-card-text">첫째 진로 활동은 자기 이해를 높이고 지원 전공에 대한 의지를 보여주는 중요한 평가 자료입니다. 둘째 적극적인 탐색 경험을 통해 전공 관련 자질과 노력을 보여주는 것이 바람직합니다. 셋째 다양한 경험 속에서 진로에 대한 꾸준한 관심을 드러내는 것도 평가에 도움이 되며 경우에 따 라 진로 변경 과정 자체도 성숙한 탐구와 고민의 흔적으로 인정받을 수 있습니다. 적극적인 진로 탐색을 통해 자기 이해를 높이고 지원 전공에 대한 의지를 보여주는 활동 • 전공 관련 자질과 노력을 다양한 경험을 통해 나타내는 활동 • 진로 변경 가능성까지 드러낼 수 있는 활동</p>
        </div>
        <div class="curriculum-card-vertical">
          <h5 class="curriculum-card-title">봉사 활동</h5>
          <p class="curriculum-card-text">봉사활동: 첫째, · 봉사활동은 단순한 시간 실적보다 시작 계기와 그 과정을 통해 어떻게 성장했는지를 보여주는 것이 핵심입니다. 둘째 지속성 자 발성 적극성이 드러나는 활동은 사회성 책임감 꾸준함을 증명하는 중요한 자료가 됩니 다. 셋째, 봉사 경험이 자신의 태도와 가치관에 어떤 변화를 주었는지 표현할 때 평가의 설득력이 높아집 니다. 봉사활동을 시작한 계기와 과정에서의 성장을 나타내는 활동 • 봉사의 방향성 지속성 자발성과 적극성을 통해 진정성을 보여주는 활동 • 사회성 책임감 꾸준함을 실천하는 활동</p>
        </div>
      </div>
    </div>
    <!-- Q&A 섹션 -->
    <div class="qna-section">
      <h2 class="qna-main-title">학생·학부모가 가장 궁금해하는 미대입시 플랫폼 AI합격예측</h2>

      <div class="qna-content">
        <div class="qna-card">
          <div class="qna-header">
            <div class="q-badge">Q.</div>
            <p class="qna-question">대학마다 서류 평가 항목이 다른데, 왜 미대입시 플랫폼 리포트에는 '학업역량·진로역량·공동체역량'으로만 표기되나요?</p>
          </div>
          <div class="qna-answer-box">
            <p class="qna-answer">A. 학생부종합전형의 평가 기준은 대학마다 용어나 세부 항목은 다르지만, 교과·비교과 영역을 아우르는 공통된 기준이 존재합니다.<br /> 미대입시 플랫폼의 AI는 각 대학이 발표한 2026학년도 학생부 평가 요소와 방법을 면밀히 검토하여, 이를 '학업역량(교과)·진로역량·공동체역량(비교과)'이라는 3대 핵심 역량으로 재구성하였습니다.  이는 대학에서 실제로 반영하는 평가 요소들을 충실히 반영한 결과이므로, 합격 가능성 분석에 참고하시길 바랍니다.</p>
          </div>
        </div>

        <div class="qna-card">
          <div class="qna-header">
            <div class="q-badge">Q.</div>
            <p class="qna-question">미대입시 플랫폼 리포트는 어떻게 다른 분석보다 더 정확한 예측을 제공하나요?</p>
          </div>
          <div class="qna-answer-box">
            <p class="qna-answer">미대입시 플랫폼 리포트는 정량적 비교평가와 정성적 비교평가를 동시에 수행합니다.</p>
            <p class="qna-answer">정량적 비교평가: 실제 대학에서 학과·전형별로 발표한 전년도 합격생의 평균 성적 데이터를 기반으로, 현재 모의지원자의 성적을 소수점 단위까지 정밀 비교합니다. 이를 통해 사람이 수기로 분석하는 것보다 훨씬 높은 정확도의 예측 결과를 제공합니다.</p>
            <p class="qna-answer">정성적 비교평가: AI가 수많은 합격생·불합격생의 학생부 기록을 학습하여, 합격에 영향을 준 핵심 패턴을 도출합니다. 또한 미대입시 플랫폼만의 정성적 평가 점수화 공식을 마련해, 학생부 문장을 수치로 환산하고 객관적인 비교·분석이 가능하도록 설계하였습니다.</p>
            <p class="qna-answer">이처럼 미대입시 플랫폼는 정량 + 정성의 융합 분석을 통해, 기존 방식보다 더욱 신뢰할 수 있는 입시 예측 결과를 제공합니다.</p>
            <p class="qna-answer qna-highlight"><span class="highlight-text">평가 합격예측 지표(전년도 합격생 또는 모의지원자들과의 비교평가)</span>에서는 지원자가 객관적인 예측을 할 수 있도록, 정성적 활동 평가는 제외하고 정량적(성적 비교) 자료만 제공합니다.</p>
          </div>
        </div>

        <div class="qna-card">
          <div class="qna-header">
            <div class="q-badge">Q.</div>
            <p class="qna-question">미대입시 플랫폼의 AI 분석은 다른 서비스와 무엇이 다른가요?</p>
          </div>
          <div class="qna-answer-box">
            <p class="qna-answer">미대입시 플랫폼의 AI 분석 시스템은 단순한 기술만으로 만들어진 것이 아닙니다.</p>
            <p class="qna-answer">현직 미대입시 전문가들이 직접 참여하여, 다년간의 합격 지도 경험을 기반으로 AI 학습 데이터와 점수화 패턴을 설계하였습니다.</p>
            <p class="qna-answer">이 과정을 통해 AI는 단순 성적 비교를 넘어, 실제 대학의 전형 요소와 합격생·불합격생의 학생부 패턴을 반영한 정확한 예측 결과를 제공합니다.</p>
            <p class="qna-answer">미대입시 플랫폼는 <span class="bold-text">미대입시 전문 합격예측 사이트</span>이기 때문에, 일반적인 사이트의 합격예측이나 입시컨설팅보다 훨씬 세분화되어 있고 전문적입니다.</p>
          </div>
        </div>

        <div class="qna-card">
          <div class="qna-header">
            <div class="q-badge">Q.</div>
            <p class="qna-question">AI 분석 결과가 학생마다 다 비슷하게 나오는 건 아닌가요?</p>
          </div>
          <div class="qna-answer-box">
            <p class="qna-answer">그렇지 않습니다. 미대입시 플랫폼는 단순 점수 비교만 하는 것이 아니라, 학생부 기록까지 정밀 분석합니다.</p>
            <p class="qna-answer"> AI는 합격생·불합격생의 생기부 수천 건을 학습하여, 비슷한 성적대의 학생이라도 <span class="bold-text">활동 내용, 문장의 구조, 표현 방식, 분위기(느낌)</span>까지 분석합니다.</p>
            <p class="qna-answer"> 따라서 동일한 점수를 가진 학생이라도 전혀 다른 평가 요소가 반영되어, 개인별 맞춤형 결과가 도출됩니다.</p>
            <p class="qna-answer">또한 유료분석을 이용하면, 단순 진단을 넘어 학생의 생기부 활동 기록에서 강점과 약점을 짚어주고, 지원 대학의 인재상과 핵심역량을 반영한 맞춤형 활동 추천이 제공됩니다.</p>
            <p class="qna-answer"> 특히 AI는 생기부 문장 작성 가이드까지 안내하여, "어떻게 쓰면 좋은 평가를 받을 수 있는지"를 구체적으로 알려줍니다.</p>
            <p class="qna-answer qna-highlight"><span class="bold-text highlight-text">단, AI가 학생부 문장을 대신 작성해주는 것은 아니며, 문장 표현 방향과 개선 포인트를 제시하는 방식으로 지원합니다.</span></p>
          </div>
        </div>
      </div>
    </div>
    </PageContainer>

  </div>
</template>

<script setup>
import PageContainer from './components/PageContainer.vue'

// 아이콘
const alertIcon = new URL('@/assets/icons/icon-alert-circle.svg', import.meta.url).href
const gaugeImage = new URL('@/assets/placeholder.svg', import.meta.url).href

// 역량 아이콘
const iconRecordFaithfulness = new URL('@/assets/icons/competency-definition-1.svg', import.meta.url).href
const iconAcademic = new URL('@/assets/icons/competency-definition-2.svg', import.meta.url).href
const iconCareer = new URL('@/assets/icons/competency-definition-3.svg', import.meta.url).href
const iconCommunity = new URL('@/assets/icons/competency-definition-4.svg', import.meta.url).href
</script>

<style scoped>
.intro-content {
  background-color: #ffffff;
  min-height: 100vh;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40px 0;
  border-bottom: 2px solid #e8e8e8;
}

.section-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.intro-badge {
  background-color: #eaeaea;
  border-radius: 99px;
  padding: 8px 20px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #8a8a8a;
}

.section-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #504ffb;
  margin: 0;
}

.brand-badge {
  background-color: #d6d6f8;
  border-radius: 99px;
  padding: 12px 24px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -0.8px;
  color: #504ffb;
}

/* Section Content */
.section-content {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 60px;
}

/* Diagnosis Title Box */
.diagnosis-title-box {
  background-color: #f4f4fe;
  border-radius: 20px;
  padding: 10px;
  height: 146px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.diagnosis-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #504ffb;
  margin: 0;
}

/* Gauge Section */
.gauge-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.gauge-header {
  display: flex;
  align-items: center;
}

.gauge-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.gauge-content {
  display: flex;
  gap: 40px;
  align-items: flex-start;
  justify-content: center;
}

/* 게이지 이미지 Placeholder */
.gauge-image-placeholder {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.gauge-image {
  max-width: 100%;
  height: auto;
}

/* Legend Box */
.legend-box {
  background-color: #f8f8f8;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  padding: 24px;
  width: 226px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
}

.legend-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #5352e8;
  margin: 0;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 6px;
}

.legend-name {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  width: 50px;
}

.legend-value {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #0f0f0f;
}

/* Warning Box */
.warning-box {
  background-color: #fff3f3;
  border: 1px solid #f3dbdb;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.warning-icon {
  width: 18px;
  height: 18px;
}

.warning-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -0.8px;
  color: #e85555;
  margin: 0;
}

/* Competency Section */
.competency-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.competency-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
}

.competency-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  margin: 0;
}

.competency-subtitle {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #e85555;
  margin: 0;
}

.competency-row {
  display: flex;
  gap: 20px;
  padding: 40px 0;
}

.competency-icon-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
  justify-content: flex-start;
}

.competency-icon-box {
  width: 106px;
  height: 106px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.competency-icon {
  width: 106px;
  height: 106px;
  object-fit: contain;
}

.competency-name {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #0f0f0f;
  margin: 0;
}

.competency-cards {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.competency-card {
  background-color: #ffffff;
  border: 1px solid #504ffb;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.48px;
  color: #0f0f0f;
  margin: 0;
}

.card-desc {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  margin: 0;
}

/* Evaluation Section */
.evaluation-section {
  display: flex;
  flex-direction: column;
  gap: 60px;
}

.evaluation-header {
  padding: 20px 0;
  border-bottom: 1px solid #e8e8e8;
}

.evaluation-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #000000;
  margin: 0;
}

.evaluation-desc-box {
  background-color: #f8f8f8;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
}

.evaluation-desc {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -0.96px;
  color: #000000;
  margin: 0;
}

.grade-box{
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.grade-system {
  display: flex;
  align-items: center;
  gap: 20px;
}

.grade-badge {
  background-color: #3d3d6e;
  border-radius: 99px;
  padding: 10px 30px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #ffffff;
}

.grade-levels {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #504ffb;
  margin: 0;
}

/* Five Grade Section */
.five-grade-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.five-grade-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -2.16px;
  color: #000000;
  margin: 0;
}

.five-grade-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.five-grade-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.five-grade-color {
  width: 12px;
  height: 12px;
  border-radius: 6px;
}

.five-grade-name {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
}

.five-grade-desc {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.6;
  letter-spacing: -1.8px;
  color: #0f0f0f;
}

/* Art Intro Box */
.art-intro-box {
  background-color: #f4f4fe;
  border-radius: 20px;
  height: 146px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.art-intro-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #504ffb;
  margin: 0;
}

.art-intro-desc {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.2;
  letter-spacing: -1.8px;
  color: #0f0f0f;
  margin: 0;
}

/* Curriculum Section */
.curriculum-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.curriculum-section-bordered {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.curriculum-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.curriculum-badge {
  background-color: #3d3d6e;
  border-radius: 99px;
  padding: 10px 30px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #ffffff;
}

.curriculum-subtitle {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #504ffb;
  margin: 0;
}

.curriculum-card {
  background-color: #ffffff;
  border: 1px solid #504ffb;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  gap: 20px;
}

.curriculum-card-vertical {
  background-color: #ffffff;
  border: 1px solid #504ffb;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.curriculum-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -3.24px;
  color: #0f0f0f;
  width: 130px;
  flex-shrink: 0;
  align-self: center;
}

.curriculum-desc {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.2;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

.curriculum-list {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
  padding-left: 36px;
}

.curriculum-list li {
  margin-bottom: 0;
}

.curriculum-card-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 700;
  font-size: 36px;
  line-height: 1.2;
  letter-spacing: -3.24px;
  color: #0f0f0f;
  margin: 0;
}

.curriculum-card-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -2.16px;
  color: #0f0f0f;
  margin: 0;
}

/* QnA Section */
.qna-section {
  max-width: 1728px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.qna-main-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 48px;
  line-height: 1.2;
  letter-spacing: -4.32px;
  color: #1c1c1c;
  margin: 0;
}

.qna-content {
  display: flex;
  flex-direction: column;
  gap: 80px;
}

.qna-card {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.qna-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.q-badge {
  background-color: #3d3d6e;
  border-radius: 99px;
  padding: 10px 30px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #ffffff;
}

.qna-question {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.2;
  letter-spacing: -2.88px;
  color: #504ffb;
  margin: 0;
}

.qna-answer-box {
  background-color: #f8f8f8;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
}

.qna-answer {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 24px;
  line-height: 1.6;
  letter-spacing: -0.96px;
  color: #000000;
  margin: 0;
}

.qna-highlight {
  color: #e85555;
}

.highlight-text {
  font-weight: 700;
}

.bold-text {
  font-weight: 700;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* Section Header */
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    padding: 10px 0;
  }

  .intro-section {
    gap: 40px;
  }

  .section-header-left {
    width: 100%;
    align-items: center;
  }

  .intro-badge {
    font-size: 13px;
    letter-spacing: -1.17px;
    padding: 4px 12px;
  }

  .section-title {
    font-size: 32px;
    letter-spacing: -2.88px;
  }

  .brand-badge {
    display: none;
  }

  /* Section Content */
  .section-content {
    padding: 20px;
    gap: 20px;
  }

  /* AI 합격 가능성 진단 결과 */
  .diagnosis-title-box {
    height: 64px;
    border-radius: 10px;
  }

  .diagnosis-title {
    font-size: 24px;
    letter-spacing: -2.16px;
  }

  /* Gauge Section */
  .gauge-section {
    gap: 10px;
  }

  .gauge-header {
    justify-content: center;
  }

  .gauge-label {
    font-size: 16px;
    letter-spacing: -1.44px;
  }

  .gauge-content {
    flex-direction: column;
    gap: 40px;
  }

  /* Legend Box */
  .legend-box {
    width: 100%;
    padding: 16px;
    gap: 4px;
  }

  .legend-name {
    letter-spacing: -0.64px;
  }

  .legend-value {
    letter-spacing: -0.64px;
  }

  /* Warning Box */
  .warning-box {
    border-radius: 8px;
    padding: 12px;
  }

  .warning-text {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  /* Competency Section */
  .competency-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .competency-title {
    font-size: 24px;
    letter-spacing: -2.16px;
  }

  .competency-subtitle {
    font-size: 13px;
    letter-spacing: -1.17px;
    line-height: 1.4;
  }

  .competency-row {
    flex-direction: column;
    padding: 20px 0;
  }

  .competency-icon-area {
    flex-direction: row;
    align-items: center;
  }

  .competency-icon-box {
    width: 40px;
    height: 40px;
  }

  .competency-icon {
    width: 40px;
    height: 40px;
  }

  .competency-name {
    font-size: 20px;
    letter-spacing: -1.8px;
  }

  .competency-cards {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 10px;
  }

  .competency-card {
    flex: 0 0 calc(50% - 5px);
    width: calc(50% - 5px);
    border-radius: 8px;
    padding: 16px;
  }

  .card-title {
    font-size: 15px;
    letter-spacing: -0.3px;
  }

  .card-desc {
    font-size: 14px;
    letter-spacing: -1.26px;
  }

  .evaluation-section{
    gap: 40px;
  }

  /* Evaluation Section */
  .evaluation-title {
    font-size: 24px;
    letter-spacing: -2.16px;
  }

  .evaluation-desc {
    font-size: 15px;
    letter-spacing: -0.6px;
    line-height: 1.4;
  }

  .grade-system {
    align-items: flex-start;
  }

  .grade-badge {
    font-size: 14px;
    letter-spacing: -1.26px;
    padding: 4px 12px;
  }

  .grade-levels {
    font-size: 16px;
    letter-spacing: -1.44px;
  }

  /* Five Grade Section */
  .five-grade-title {
    font-size: 16px;
    letter-spacing: -1.44px;
  }

  .five-grade-name {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .five-grade-desc {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  /* Art Intro Box */
  .art-intro-title {
    font-size: 24px;
    letter-spacing: -2.16px;
  }

  .art-intro-desc {
    font-size: 14px;
    letter-spacing: -1.26px;
  }

  /* Curriculum Section */
  .curriculum-header {
    align-items: flex-start;
  }

  .curriculum-badge {
    font-size: 14px;
    letter-spacing: -1.26px;
    padding: 4px 12px;
  }

  .curriculum-subtitle {
    font-size: 16px;
    letter-spacing: -1.44px;
  }

  .curriculum-card {
    flex-direction: column;
    border-radius: 8px;
    padding: 16px;
    gap: 10px;
  }

  .curriculum-card-vertical {
    border-radius: 8px;
    padding: 16px;
    gap: 10px;
  }

  .curriculum-label {
    font-size: 20px;
    letter-spacing: -0.6px;
    width: auto;
    align-self: flex-start;
  }

  .curriculum-desc {
    font-size: 14px;
    letter-spacing: -1.26px;
  }

  .curriculum-list {
    font-size: 14px;
    letter-spacing: -1.26px;
  }

  .curriculum-section-bordered {
    gap: 20px;
  }

  .curriculum-card-title {
    font-size: 20px;
    letter-spacing: -0.6px;
  }

  .curriculum-card-text {
    font-size: 14px;
    letter-spacing: -1.26px;
  }

  /* Q&A Section */
  .qna-main-title {
    font-size: 24px;
    letter-spacing: -2.16px;
  }

  .qna-content {
    gap: 20px;
  }

  .qna-card {
    padding: 20px;
    gap: 10px;
  }

  .qna-header {
    gap: 10px;
    align-items: flex-start;
  }

  .q-badge {
    font-size: 15px;
    letter-spacing: -1.35px;
    padding: 4px 10px;
  }

  .qna-question {
    font-size: 16px;
    letter-spacing: -1.44px;
  }

  .qna-answer-box {
    border-radius: 8px;
    padding: 16px;
  }

  .qna-answer {
    font-size: 14px;
    letter-spacing: -0.56px;
  }
}
</style>
