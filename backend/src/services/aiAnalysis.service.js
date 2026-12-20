/**
 * AI 분석 서비스 - 종합평가
 * susi_comprehensiveEvaluation.js 기반으로 백엔드 통합
 */
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { z } = require("zod");
// Zod 4.x는 내장 toJSONSchema() 사용 (zodToJsonSchema는 Zod 3.x용)
const fs = require("fs");
const path = require("path");
const prisma = require("../utils/prisma");
const logger = require("../utils/logger");
const { calculateStudentGradeForUniversity } = require("./gradeCalculation.service");

// 개발 환경 여부
const isDevelopment = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

// 분석용 모델 (Gemini 3 Pro)
const MODEL_ID = "gemini-3-pro-preview";

let genAI = null;
let model = null;

/**
 * Gemini 클라이언트 초기화
 */
function initialize() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY 환경변수가 설정되지 않았습니다.");
  }
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: MODEL_ID });
  logger.info(`AI 분석 서비스 초기화 완료 (모델: ${MODEL_ID})`);
}

// ==========================================
// 1. 하위 스키마 정의
// ==========================================
const PersonaEnum = z.enum([
  "학업전공열정형",
  "탐구실천형",
  "리더쉽협력형",
  "균형발달형",
  "참여기록형",
  "학업탐구심형",
  "진로집중형",
  "공동체리더형",
  "기록충실형",
  "성찰성장형",
  "다재다능형",
  "전문심화형",
]);

const EvaluationGradeEnum = z.enum([
  "무결점",
  "우수",
  "양호",
  "보완필요",
]);

// ==========================================
// 2. 메인 스키마 정의
// ==========================================
const ComprehensiveEvaluationSchema = z.object({
  isGrade3DataHidden: z
    .boolean()
    .describe("3학년 데이터가 공공기관 정보공개 사유로 비공개 상태인지 여부"),

  // 1. 합격 확률
  acceptanceProbability: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe("학생의 정보를 바탕으로 한 희망 대학 합격 예측 확률 (%)"),
  predictionRationale: z
    .string()
    .describe(
      "합격 예측에 대한 상세 근거 텍스트. 다음 4가지 요소를 포함하여 3~4문단으로 작성: " +
        "1. [Target Fit] 해당 대학/학과의 주요 평가 요소(인재상) 언급. " +
        "2. [Quantitative] 전년도 합격자 대비 내신 성적 위치 비교(Gap Analysis). " +
        "3. [Qualitative] 성적을 보완하거나 강점이 되는 생기부 기록(탐구, 세특 등). " +
        "4. [Weakness] 보완이 필요한 부분에 대한 조언."
    ),

  // TODO: 2. 정량적 평가 (내신 성적 비교)

  // 3. 수상경력 및 봉사활동 요약
  awardsSummary: z.object({
    totalCount: z.number().int().describe("전체 수상 횟수"),
    internalAwards: z.number().int().describe("학교 내부에서 받은 상의 횟수"),
    externalAwards: z
      .number()
      .int()
      .describe("학교 외부 기관에서 받은 상의 횟수"),
  }),

  volunteersSummary: z.object({
    totalHours: z.number().int().describe("전체 봉사 시간 합산 값"),
    internalHours: z.number().int().describe("학교 내부에서 진행한 봉사 시간"),
    externalHours: z.number().int().describe("학교 외부에서 진행한 봉사 시간"),
  }),

  // 4. 학생부 유형 진단
  studentPersona: PersonaEnum,
  coreCompetencies: z
    .array(
      z.object({
        competencyName: z
          .string()
          .describe("학생부 기록을 바탕으로 AI가 정의한 핵심 역량 명칭"),
        evidence: z
          .string()
          .describe(
            "역량이 나타난 구체적인 맥락(교과/활동)과 강점이 드러나는 3-4 문장의 상세 분석"
          ),
      })
    )
    .length(6)
    .describe("학생의 핵심 역량 6가지"),

  // 4-1. 자율활동 유형 분석 (Part3용)
  autonomousActivityAnalysis: z.object({
    activityType: z
      .string()
      .describe("자율활동에서 드러나는 학생의 유형. 반드시 '~적 ~형 ~가' 형식의 짧은 명칭으로 작성 (예: '주도적 탐구형 활동가', '협력적 리더형 활동가', '성실한 참여형 활동가', '적극적 참여형 활동가'). 문장이 아닌 명사형 호칭만 작성"),
    description: z
      .string()
      .describe("자율활동 기록만을 바탕으로 학생의 활동 패턴, 역할, 성장 과정을 분석한 3-4문장의 상세 설명. 학생 이름 대신 '해당 학생'으로 지칭"),
    strengths: z
      .array(z.string())
      .describe("자율활동에서 드러나는 강점 3가지"),
    improvements: z
      .array(z.string())
      .describe("자율활동에서 보완이 필요한 점 2가지"),
    // 활동별 역량 판정 (Part3 2단계용)
    activityCompetencyList: z.array(z.object({
      activityName: z.string().describe("활동명"),
      summary: z.string().describe("활동 내용 1줄 요약 (20자 내외)"),
      academicCompetency: z.boolean().describe("학업역량 해당 여부 (O/X)"),
      academicReason: z.string().optional().describe("학업역량 판정 근거 (예: '문제 해결력, 자기주도성')"),
      careerCompetency: z.boolean().describe("진로역량 해당 여부 (O/X)"),
      careerReason: z.string().optional().describe("진로역량 판정 근거 (예: '전공 탐색, 진로 연계')"),
      communityCompetency: z.boolean().describe("공동체역량 해당 여부 (O/X)"),
      communityReason: z.string().optional().describe("공동체역량 판정 근거 (예: '협력·분담, 기여도')"),
      revealedElement: z.string().describe("드러난 요소 (예: '기획력', '협동심', '탐구심')"),
      analysisReasons: z.array(z.string()).describe("분석 근거 2-3개 (예: ['단순 참여가 아니라 기획/실행에서 학업 역량 드러남', '협력·분담·공동체 의식 강조'])"),
      // 대학 입시 활용 가이드
      admissionGuide: z.object({
        evaluationPerspective: z.string().describe("학종에서는 이렇게 읽힙니다 - 입학사정관이 이 활동을 어떻게 평가하는지"),
        interviewQuestions: z.string().describe("면접에서는 이렇게 질문됩니다 - 예상 질문과 효과적인 답변 방향"),
        essayApplication: z.string().describe("자소서에서는 이렇게 활용하세요 - 자기소개서 활용법 및 작성 팁"),
        recommendationPoint: z.string().describe("추천서에서는 이렇게 반영됩니다 - 교사 추천서에 반영될 수 있는 포인트"),
        majorSpecificTips: z.object({
          artDesign: z.string().describe("미대·디자인 계열 활용 포인트"),
          humanities: z.string().describe("인문사회 계열 활용 포인트"),
          scienceEngineering: z.string().describe("자연공학 계열 활용 포인트")
        }).describe("전공 계열별 활용 포인트")
      }).describe("대학 입시 활용 가이드")
    })).describe("자율활동 각각에 대한 역량 판정 및 분석 (활동별 세부 분석)"),
    // 4단계 비판적 컨설팅용 역량별 상세 분석
    competencyConsulting: z.object({
      recordFaithfulness: z.object({
        quotes: z.array(z.string()).describe("해당 역량과 관련된 활동 기록에서 발췌한 대표 문장 1-2개"),
        strength: z.string().describe("기록의 충실성 측면에서의 강점 설명 (1-2문장)"),
        weakness: z.string().describe("기록의 충실성 측면에서의 부족한 점 설명 (1-2문장)"),
        summary: z.string().describe("기록 충실성 향상을 위한 구체적 조언 (1문장)")
      }).describe("기록의 충실성 분석 - 활동 기록이 구체적이고 자기주도적으로 서술되었는지"),
      academicCompetency: z.object({
        quotes: z.array(z.string()).describe("학업역량과 관련된 활동 기록에서 발췌한 대표 문장 1-2개"),
        strength: z.string().describe("학업역량 측면에서의 강점 설명 (1-2문장)"),
        weakness: z.string().describe("학업역량 측면에서의 부족한 점 설명 (1-2문장)"),
        summary: z.string().describe("학업역량 향상을 위한 구체적 조언 (1문장)"),
        // BAER 보완 힌트
        backgroundHint: z.string().describe("배경(왜?) 보완 힌트 - 이 활동을 선택한 동기, 문제의식을 어떻게 드러낼지 (1문장)"),
        actionHint: z.string().describe("행동(무엇을?) 보완 힌트 - 구체적 실행 과정, 역할, 시도한 방법 (1문장)"),
        feelingHint: z.string().describe("느낀점(무엇을 깨달았나?) 보완 힌트 - 탐구 과정에서 얻은 깨달음, 문제 해결 방식 (1문장)"),
        changeHint: z.string().describe("변화(어떻게 발전했나?) 보완 힌트 - 이후 과목·심화 탐구로의 연결 (1문장)")
      }).describe("학업역량 분석 - 교과 학습과의 연계성, 탐구 깊이"),
      careerCompetency: z.object({
        quotes: z.array(z.string()).describe("진로역량과 관련된 활동 기록에서 발췌한 대표 문장 1-2개"),
        strength: z.string().describe("진로역량 측면에서의 강점 설명 (1-2문장)"),
        weakness: z.string().describe("진로역량 측면에서의 부족한 점 설명 (1-2문장)"),
        summary: z.string().describe("진로역량 향상을 위한 구체적 조언 (1문장)"),
        // BAER 보완 힌트
        backgroundHint: z.string().describe("배경(왜?) 보완 힌트 - 활동/검사를 하게 된 이유, 진로 고민 배경 (1문장)"),
        actionHint: z.string().describe("행동(무엇을?) 보완 힌트 - 탐색→비교→판단 과정 기술 방법 (1문장)"),
        feelingHint: z.string().describe("느낀점(무엇을 깨달았나?) 보완 힌트 - 결과와 내 성향의 일치/불일치에 대한 고민 (1문장)"),
        changeHint: z.string().describe("변화(어떻게 발전했나?) 보완 힌트 - 수업·동아리·진로 선택에 미친 영향 (1문장)")
      }).describe("진로역량 분석 - 전공 적합성, 진로 탐색 과정"),
      communityCompetency: z.object({
        quotes: z.array(z.string()).describe("공동체역량과 관련된 활동 기록에서 발췌한 대표 문장 1-2개"),
        strength: z.string().describe("공동체역량 측면에서의 강점 설명 (1-2문장)"),
        weakness: z.string().describe("공동체역량 측면에서의 부족한 점 설명 (1-2문장)"),
        summary: z.string().describe("공동체역량 향상을 위한 구체적 조언 (1문장)"),
        // BAER 보완 힌트
        backgroundHint: z.string().describe("배경(왜?) 보완 힌트 - 팀/집단 활동의 맥락과 참여 동기 (1문장)"),
        actionHint: z.string().describe("행동(무엇을?) 보완 힌트 - 본인의 역할, 협력 중 구체적 기여 방법 (1문장)"),
        feelingHint: z.string().describe("느낀점(무엇을 깨달았나?) 보완 힌트 - 협력·소통에서 배운 점, 갈등 해결 경험 (1문장)"),
        changeHint: z.string().describe("변화(어떻게 발전했나?) 보완 힌트 - 이후 태도나 협력 방식의 발전 (1문장)")
      }).describe("공동체역량 분석 - 협력, 리더십, 소통 경험")
    }).describe("4단계 비판적 컨설팅을 위한 역량별 상세 분석"),
    // 5단계 기록 작성 보완가이드 - 컨설턴트의 한 마디
    baerConsultantComment: z.string().describe("BAER 기록 작성법에 기반한 컨설턴트의 종합 조언 (2-3문장). 배경-행동-느낀점-변화 요소 보완 안내. '해당 학생'으로 지칭. '합니다'체로 작성")
  }).describe("자율활동 데이터만을 분석하여 학생의 자율활동 유형과 특성을 진단"),

  // 4-2. 동아리활동 분석 (Part3 동아리활동용)
  clubActivityAnalysis: z.object({
    activityType: z
      .string()
      .describe("동아리활동에서 드러나는 학생의 유형. 반드시 '~적 ~형 ~자/~가' 형식의 짧은 명칭으로 작성 (예: '창의적 협업형 탐구자', '전공 심화형 활동가', '성실한 참여형 활동가'). 문장이 아닌 명사형 호칭만 작성"),
    description: z
      .string()
      .describe("동아리활동 기록만을 바탕으로 학생의 활동 패턴, 역할, 성장 과정을 분석한 4-5문장의 상세 설명. 학생 이름 대신 '해당 학생'으로 지칭"),
    strengths: z
      .array(z.string())
      .describe("동아리활동에서 드러나는 강점 3가지"),
    improvements: z
      .array(z.string())
      .describe("동아리활동에서 보완이 필요한 점 2가지"),
    // 활동별 역량 판정 (Part3 2단계용)
    activityCompetencyList: z.array(z.object({
      activityName: z.string().describe("동아리활동명"),
      summary: z.string().describe("활동 내용 1줄 요약 (20자 내외)"),
      academicCompetency: z.boolean().describe("학업역량 해당 여부 (O/X)"),
      academicReason: z.string().optional().describe("학업역량 판정 근거 (예: '문제 해결력, 자기주도성')"),
      careerCompetency: z.boolean().describe("진로역량 해당 여부 (O/X)"),
      careerReason: z.string().optional().describe("진로역량 판정 근거 (예: '전공 탐색, 진로 연계')"),
      communityCompetency: z.boolean().describe("공동체역량 해당 여부 (O/X)"),
      communityReason: z.string().optional().describe("공동체역량 판정 근거 (예: '협력·분담, 기여도')"),
      majorRelevance: z.enum(['강함', '보통', '약함']).describe("전공관계성 수준"),
      revealedElement: z.string().describe("드러난 요소 (예: '기획력', '협동심', '탐구심')"),
      analysisReasons: z.array(z.string()).describe("분석 근거 2-3개"),
      // 대학 입시 활용 가이드
      admissionGuide: z.object({
        evaluationPerspective: z.string().describe("학종에서는 이렇게 읽힙니다 - 입학사정관이 이 활동을 어떻게 평가하는지"),
        interviewQuestions: z.string().describe("면접에서는 이렇게 질문됩니다 - 예상 질문과 효과적인 답변 방향"),
        essayApplication: z.string().describe("자소서에서는 이렇게 활용하세요 - 자기소개서 활용법 및 작성 팁"),
        recommendationPoint: z.string().describe("추천서에서는 이렇게 반영됩니다 - 교사 추천서에 반영될 수 있는 포인트"),
        majorSpecificTips: z.object({
          artDesign: z.string().describe("미대·디자인 계열 활용 포인트"),
          humanities: z.string().describe("인문사회 계열 활용 포인트"),
          scienceEngineering: z.string().describe("자연공학 계열 활용 포인트")
        }).describe("전공 계열별 활용 포인트")
      }).describe("대학 입시 활용 가이드")
    })).describe("동아리활동 각각에 대한 역량 판정 및 분석"),
    // 타임라인 그래프 데이터 (1단계용)
    timelineData: z.array(z.object({
      grade: z.string().describe("학년 (1학년, 2학년, 3학년)"),
      activityLevel: z.string().describe("해당 학년의 활동 수준/특징을 간결하게 표현 (예: '기초 탐색', '전공 심화', '기획/성과', '포트폴리오 구축' 등)")
    })).describe("학년별 동아리활동 성장 타임라인 - 각 학년의 활동 특성을 간결하게 명명"),
    // 성장 경로 요약 (1학년 → 2학년 → 3학년 흐름 설명)
    growthPathSummary: z.string().describe("동아리활동의 학년별 성장 경로를 한 문장으로 요약 (예: '1학년 기초 활동 → 2학년 전공 심화 → 3학년 전시 기획으로 지속적 성장 경로가 드러납니다.')"),
    // 4단계 비판적 컨설팅용 학년별 상세 분석
    gradeConsulting: z.array(z.object({
      grade: z.string().describe("학년 (예: '1학년', '2학년', '3학년')"),
      title: z.string().describe("활동 제목 (예: '1학년 동아리활동 (미술 창작 동아리)')"),
      quote: z.string().describe("해당 학년 동아리활동 기록에서 발췌한 대표 문장"),
      evaluation: z.string().describe("개인 맞춤형 역량 평가 (3-4문장)"),
      strength: z.string().describe("강점 설명 (1-2문장)"),
      weakness: z.string().describe("부족한 점 설명 (1-2문장)"),
      summary: z.string().describe("보완 방향 핵심 조언 (1문장)")
    })).describe("학년별 동아리활동 비판적 컨설팅"),
    // 5단계 BAER 역량별 보완가이드
    competencyConsulting: z.object({
      academicCompetency: z.object({
        weakness: z.string().describe("학업역량 측면에서의 부족한 점 (1-2문장)"),
        baerHints: z.object({
          background: z.string().describe("배경(B) 보완 힌트 - 왜 이 활동을 선택했는지 동기"),
          action: z.string().describe("행동(A) 보완 힌트 - 자료 조사·분석 과정, 구체적 시도"),
          emotion: z.string().describe("느낀점(E) 보완 힌트 - 탐구 과정에서 얻은 깨달음"),
          result: z.string().describe("결정·변화(R) 보완 힌트 - 이후 과목·심화 탐구로의 연결")
        }).describe("학업역량 BAER 보완방향 힌트")
      }).describe("학업역량 분석"),
      careerCompetency: z.object({
        weakness: z.string().describe("진로역량 측면에서의 부족한 점 (1-2문장)"),
        baerHints: z.object({
          background: z.string().describe("배경(B) 보완 힌트 - 활동/검사를 하게 된 이유 (진로 고민 배경)"),
          action: z.string().describe("행동(A) 보완 힌트 - 탐색→비교→판단 과정 기술"),
          emotion: z.string().describe("느낀점(E) 보완 힌트 - 결과와 내 성향의 일치/불일치에 대한 고민"),
          result: z.string().describe("결정·변화(R) 보완 힌트 - 수업·동아리·진로 선택에 어떤 영향을 주었는지")
        }).describe("진로역량 BAER 보완방향 힌트")
      }).describe("진로역량 분석"),
      communityCompetency: z.object({
        weakness: z.string().describe("공동체역량 측면에서의 부족한 점 (1-2문장)"),
        baerHints: z.object({
          background: z.string().describe("배경(B) 보완 힌트 - 팀/집단 활동의 맥락"),
          action: z.string().describe("행동(A) 보완 힌트 - 본인의 역할, 협력 중 구체적 기여"),
          emotion: z.string().describe("느낀점(E) 보완 힌트 - 협력·소통에서 배운 점, 갈등 해결 경험"),
          result: z.string().describe("결정·변화(R) 보완 힌트 - 이후 태도나 협력 방식의 발전")
        }).describe("공동체역량 BAER 보완방향 힌트")
      }).describe("공동체역량 분석")
    }).describe("BAER 기록 작성 보완가이드용 역량별 분석"),
    // 컨설턴트의 한 마디
    baerConsultantComment: z.string().describe("동아리활동 BAER 기록 작성법에 기반한 컨설턴트의 종합 조언 (2-3문장). '해당 학생'으로 지칭. '합니다'체로 작성"),
    // 문서 작성 가이드
    documentWritingGuide: z.string().describe("미술활동보고서, 대학 지원서 등 문서 작성 시 학교생활기록부 내용을 바탕으로 권장하는 작성 가이드 (5문장). 강조해야 할 핵심 활동, 서술 방향, 연계 전략, 차별화 포인트, 주의사항 포함")
  }).describe("동아리활동 데이터만을 분석하여 학생의 동아리활동 유형과 특성을 진단"),

  // 4-3. 진로활동 역량 진단
  careerActivityAnalysis: z.object({
    // 학생 유형 진단
    activityType: z.string().describe("진로활동에서 드러나는 학생의 유형. 반드시 '~적 ~형 ~자/~가' 형식의 짧은 명칭으로 작성 (예: '적극적 탐색형 활동가', '체계적 설계형 탐구자', '전공 연계형 활동가'). 문장이 아닌 명사형 호칭만 작성"),
    description: z.string().describe("진로활동 기록을 종합 분석한 내용 4-5문장. 탐색-비교-방향-연결 과정이 어디까지 드러났는지 설명"),
    strengths: z.array(z.string()).describe("진로활동에서 드러나는 강점 3가지"),
    improvements: z.array(z.string()).describe("보완이 필요한 부분 2가지"),
    // 1단계: 활동 요약 리스트
    activitySummaryByGrade: z.array(z.object({
      grade: z.string().describe("학년 (1, 2, 3)"),
      activityNames: z.string().describe("해당 학년의 활동명 (쉼표로 구분)"),
      originalRecord: z.string().describe("원문/활동번호 기록 내용")
    })).describe("학년별 진로활동 요약 리스트"),
    summaryComment: z.string().describe("전체 활동 요약에 대한 종합 코멘트 (1문장)"),
    // 2단계: 세부분석 카드
    detailAnalysisCards: z.array(z.object({
      activityTitle: z.string().describe("활동 제목"),
      academicCompetency: z.boolean().describe("학업역량 해당 여부"),
      academicDetail: z.string().optional().describe("학업역량 세부 내용 (예: 문제해결력, 자기주도성)"),
      careerCompetency: z.boolean().describe("진로역량 해당 여부"),
      careerDetail: z.string().optional().describe("진로역량 세부 내용"),
      communityCompetency: z.boolean().describe("공동체역량 해당 여부"),
      communityDetail: z.string().optional().describe("공동체역량 세부 내용 (예: 협력·분담, 기여도)"),
      majorRelevance: z.enum(["강함", "보통", "약함"]).describe("전공관계성"),
      analysisReasons: z.array(z.string()).describe("분석 근거 2-3개")
    })).optional().describe("세부 분석 카드 (주요 활동 1-2개)"),
    // 연결 테이블: 탐색→비교→방향→연결 단계
    connectionTable: z.array(z.object({
      grade: z.string().describe("학년"),
      activities: z.array(z.object({
        activityNumber: z.number().describe("활동 번호"),
        originalRecord: z.string().describe("원문 기록"),
        stages: z.object({
          interest: z.boolean().describe("관심(탐색) 단계 도달 여부"),
          compare: z.boolean().describe("비교 단계 도달 여부"),
          direction: z.boolean().describe("방향 단계 도달 여부"),
          connection: z.boolean().describe("연결 단계 도달 여부")
        }).describe("4단계 도달 여부"),
        stageAnalysis: z.object({
          interest: z.string().describe("관심 단계 분석"),
          compare: z.string().describe("비교 단계 분석"),
          direction: z.string().describe("방향 단계 분석"),
          connection: z.string().describe("연결 단계 분석")
        }).describe("각 단계별 분석 내용"),
        evaluation: z.string().describe("개인 맞춤형 역량 평가 (1문장)"),
        hint: z.string().describe("보완 힌트 (1문장)")
      })).describe("해당 학년의 활동 목록")
    })).describe("진로활동 연결 테이블 (탐색→비교→방향→연결)"),
    // 3단계: 점수 산출
    activityScores: z.object({
      academicScore: z.number().int().min(0).max(100).describe("학업역량 점수 (100점 만점)"),
      careerScore: z.number().int().min(0).max(100).describe("진로역량 점수 (100점 만점)"),
      communityScore: z.number().int().min(0).max(100).describe("공동체역량 점수 (100점 만점)")
    }).describe("진로활동 기반 역량 점수"),
    // 4단계: 비판적 컨설팅 (학년별)
    gradeConsulting: z.array(z.object({
      grade: z.string().describe("학년 (1학년, 2학년, 3학년)"),
      title: z.string().describe("학년별 활동 제목 (예: '1학년 진로활동 (적성검사, 진로 캠프, 진로 독서)')"),
      quote: z.string().describe("대표 활동 인용문 (1문장)"),
      evaluation: z.string().describe("개인 맞춤형 역량 평가 (3-4문장)"),
      strength: z.string().describe("강점 설명 (1-2문장)"),
      weakness: z.string().describe("부족한 점 설명 (1-2문장)"),
      summary: z.string().describe("보완 방향 핵심 조언 (1문장)")
    })).describe("학년별 진로활동 비판적 컨설팅"),
    // 독서 추천 (학년별)
    bookRecommendations: z.array(z.object({
      grade: z.string().describe("학년 (1학년, 2학년, 3학년)"),
      stageTitle: z.string().describe("단계 제목 (예: '기초 탐색 단계', '전공 심화 단계')"),
      careerDirection: z.string().describe("진로방향성 파악 내용 (1문장)"),
      books: z.array(z.object({
        title: z.string().min(2).describe("⚠️ [필수] 도서 제목. 실제 출판된 책의 정확한 한글 제목. 이 필드를 절대 생략하지 마세요!"),
        author: z.string().min(2).describe("저자명 (한글 또는 원어)"),
        publisher: z.string().describe("출판사명")
      })).length(3).describe("⚠️ 중요: 각 도서 객체는 반드시 title, author, publisher 3개 필드를 모두 포함!"),
      summary: z.string().describe("독서 추천 종합 코멘트 (1문장)")
    })).describe("학년별 진로활동 기반 독서 추천"),
    // 컨설턴트의 한 마디
    consultantComment: z.string().describe("진로활동 분석에 대한 컨설턴트의 종합 조언 (2-3문장). '해당 학생'으로 지칭. '합니다'체로 작성")
  }).describe("진로활동 데이터만을 분석하여 학생의 진로 탐색 과정과 전공 연계성을 진단"),

  // 5. 생기부 점수 (해당 학생, 전년도 합격생, 현재 모의지원자)
  studentRecordScore: z
    .object({
      academicCompetency: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("교과 성적 및 학습 태도 등 학업 관련 역량 점수 (100점 만점)"),
      academicEvaluation: z
        .string()
        .describe(
          "학업역량 개인 맞춤형 역량 평가 academicCompetency 이유 및 평가"
        ),

      careerCompetency: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("전공 적합성 및 진로 탐색 노력 점수 (100점 만점)"),
      careerEvaluation: z
        .string()
        .describe(
          "진로역량 개인 맞춤형 역량 평가 careerCompetency 이유 및 평가"
        ),

      communityCompetency: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("리더십, 봉사, 협동심 등 공동체 기여 점수 (100점 만점)"),
      communityEvaluation: z
        .string()
        .describe(
          "공동체 역량 개인 맞춤형 역량 평가 communityCompetency 이유 및 평가"
        ),

      // 레이더 차트용 세부 역량 점수 (6개 항목)
      gradeScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("내신 성적 점수 - 전 과목 평균 등급을 100점 만점으로 환산"),
      majorScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("전공 적합성 점수 - 희망 전공 관련 활동, 탐구, 세특 내용 평가"),
      attendanceScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("출결 점수 - 계산식: 100 - (결석×5) - (지각×2) - (조퇴×2) - (결과×2). 최저 0점"),
      creativeActivityScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("창체 점수 - 자율, 동아리, 봉사, 진로활동의 양과 질 평가"),
      leadershipScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("리더십 점수 - 학급/동아리 임원, 리더 역할 경험 평가"),
      subjectPerformanceScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("세특 점수 - 세부능력 및 특기사항의 내용 깊이와 전공 연계성 평가"),

      totalScore: z
        .number()
        .int()
        .min(0)
        .max(300)
        .describe("학업, 진로, 공동체 역량 점수의 단순 합계 (300점 만점)"),
    })
    .describe("해당 지원자의 학교생활기록부 점수"),
  previousYearAccepted: z
    .object({
      academicCompetency: z
        .number()
        .int()
        .min(85)
        .max(100)
        .describe(
          "전년도 합격자의 교과 성적 및 학습 태도 등 학업 관련 역량 점수"
        ),

      careerCompetency: z
        .number()
        .int()
        .min(85)
        .max(100)
        .describe("전년도 합격자의 전공 적합성 및 진로 탐색 노력 점수"),

      communityCompetency: z
        .number()
        .int()
        .min(80)
        .max(100)
        .describe("전년도 합격자의 리더십, 봉사, 협동심 등 공동체 기여 점수"),

      totalScore: z
        .number()
        .int()
        .min(250)
        .max(300)
        .describe(
          "전년도 합격자 학업, 진로, 공동체 역량 점수의 단순 합계. 합격자 점수이므로 250점 이상으로 설정"
        ),
    })
    .describe(
      "전년도 합격자 학교생활기록부 점수. 합격자 점수이므로 270점 이상으로 설정"
    ),
  currentApplications: z
    .object({
      academicCompetency: z
        .number()
        .int()
        .min(70)
        .max(95)
        .describe(
          "현재 모의 지원자들의 교과 성적 및 학습 태도 등 학업 관련 역량 점수"
        ),

      careerCompetency: z
        .number()
        .int()
        .min(70)
        .max(95)
        .describe("현재 모의 지원자들의 전공 적합성 및 진로 탐색 노력 점수"),

      communityCompetency: z
        .number()
        .int()
        .min(60)
        .max(90)
        .describe(
          "현재 모의 지원자들의 리더십, 봉사, 협동심 등 공동체 기여 점수"
        ),

      totalScore: z
        .number()
        .int()
        .min(200)
        .max(280)
        .describe(
          "현재 모의지원자들의 학업, 진로, 공동체 역량 점수의 단순 합계. 합격생보다 소폭 낮거나 비슷함"
        ),
    })
    .describe("현재 모의지원을 한 경쟁자들의 점수 통계 (현실적인 분포 고려)"),

  // 6. 역량별 세부 평가 내용
  subjectScoreList: z.array(
    z
      .object({
        subjectName: z
          .string()
          .describe("주요 교과군 또는 전공 관련 핵심 과목명 (예: 수학, 물리학"),
        subjectAcademicScore: z.number().int().min(0).max(5),
        subjectCareerScore: z.number().int().min(0).max(5),
        subjectCommunityScore: z.number().int().min(0).max(5),
        analysis: z
          .string()
          .describe("해당 과목에 대한 분석 포인트 (3-4문장, 두 요소를 한 문단으로 작성):\n① 성적 추세 요약 - 학년별 등급 변화 패턴을 구체적 수치와 함께 언급 (예: '3.2→3.0→2.8로 안정적 상승세', '변동 폭이 크지 않지만 2학년에서 소폭 하락')\n② 대학 전형에서의 의미 - 해당 과목이 입시에서 갖는 비중과 전략적 가치 (예: '대부분 대학에서 반영 비율이 높아 현재 유지 추세가 중요', '학종·교과전형에서 전공적합성 강화에 핵심 요소로 작용')\n예시(국어): '전 학년에 걸쳐 3.2→3.0→2.8로 안정적 상승세를 보이며 독해·서술형 중심 평가에 대한 적응력이 점차 좋아진 흐름입니다. 국어는 대부분 대학 전형에서 기본 학업역량을 평가하는 핵심 과목이므로 현재의 상승 추세를 유지하는 것이 입시 경쟁력 확보에 중요합니다.'\n예시(미술): '전 학년 동안 성취도가 안정적으로 유지되며 기초 소양·관찰력·표현력 등 미술 전공 기초역량이 고르게 형성된 흐름입니다. 특히 미술 과목 성적은 전공 관심도와 학업 충실도를 직접적으로 보여주는 지표이기 때문에 학종·교과전형 모두에서 전공적합성을 강화하는 핵심 요소로 작용합니다.'")
      })
      .describe("주요 교과목별 3대 역량 5점 척도 평가 및 분석")
  ),

  // 6-1. 과목별 역량 점수 (100점 만점 - 정량+정성) - 전과목 필수
  subjectCompetencyScores: z.array(
    z.object({
      subjectName: z.string().describe("과목명 - 세특에 기록된 모든 과목을 빠짐없이 포함 (국어, 영어, 수학, 사회, 과학, 미술, 음악, 체육, 기술가정, 정보, 한문, 제2외국어 등)"),
      semester: z.string().optional().describe("학기 정보 (예: '1-1', '2-2', '3-1')"),

      // 학업역량 (정량 + 정성 = 최종점수)
      academicScore: z.number().int().min(0).max(100).describe("학업역량 최종점수 (정량+정성)"),
      academicQuantitative: z.number().int().min(0).max(50).describe("학업역량 정량점수 (키워드 기반)"),
      academicQualitative: z.number().int().min(0).max(50).describe("학업역량 정성점수 (기록 충실성)"),

      // 진로역량
      careerScore: z.number().int().min(0).max(100).describe("진로역량 최종점수 (정량+정성)"),
      careerQuantitative: z.number().int().min(0).max(50).describe("진로역량 정량점수 (키워드 기반)"),
      careerQualitative: z.number().int().min(0).max(50).describe("진로역량 정성점수 (기록 충실성)"),

      // 공동체역량
      communityScore: z.number().int().min(0).max(100).describe("공동체역량 최종점수 (정량+정성)"),
      communityQuantitative: z.number().int().min(0).max(50).describe("공동체역량 정량점수 (키워드 기반)"),
      communityQualitative: z.number().int().min(0).max(50).describe("공동체역량 정성점수 (기록 충실성)"),

      // 세특 요약 및 분석
      summary: z.string().describe("해당 과목 세특의 핵심 내용을 1문장으로 요약 (30자 내외, 예: '조형 원리를 분석하고 창작 작품을 제작함')"),
      analysisComment: z.string().describe("해당 과목 세특에 대한 종합 분석 코멘트 (2-3문장)")
    })
  ).min(1).describe("[필수] 입력된 세특 데이터에 있는 **모든 과목**에 대한 역량 점수. 누락 없이 전체 과목을 분석해야 함."),

  // 6-2. 세특 비판적 컨설팅 (Part4 3단계용)
  subjectPerformanceConsulting: z.object({
    recordFaithfulness: z.object({
      evaluation: z.string().describe("기록 충실성에 대한 개인 맞춤형 평가 텍스트 (2-3문장) - 학생의 세특 기록이 얼마나 구체적이고 충실한지 종합 평가"),
      strength: z.string().describe("기록 충실성 측면의 강점 - 구체적인 과목 세특 예시와 함께 설명 (2-3문장)"),
      weakness: z.string().describe("기록 충실성 측면의 부족한 점 - 구체적인 과목 세특 예시와 함께 설명 (1-2문장)"),
      summary: z.string().describe("기록 충실성 향상을 위한 핵심 조언 (1문장)")
    }).describe("세특 기록의 충실성 분석"),
    academicCompetency: z.object({
      evaluation: z.string().describe("학업 역량에 대한 개인 맞춤형 평가 텍스트 (2-3문장) - 세특에서 드러나는 학업 역량의 깊이와 넓이 종합 평가"),
      strength: z.string().describe("학업 역량 측면의 강점 - 구체적인 과목 세특 예시와 함께 설명 (2-3문장)"),
      weakness: z.string().describe("학업 역량 측면의 부족한 점 - 구체적인 과목 세특 예시와 함께 설명 (1-2문장)"),
      summary: z.string().describe("학업 역량 강화를 위한 핵심 조언 (1문장)")
    }).describe("세특에서 드러나는 학업 역량 분석"),
    careerCompetency: z.object({
      evaluation: z.string().describe("진로 역량에 대한 개인 맞춤형 평가 텍스트 (2-3문장) - 세특에서 드러나는 전공 적합성과 진로 탐색 과정 종합 평가"),
      strength: z.string().describe("진로 역량 측면의 강점 - 전공 연계성이 드러나는 과목 세특 예시와 함께 설명 (2-3문장)"),
      weakness: z.string().describe("진로 역량 측면의 부족한 점 - 전공 연결이 약한 과목 예시와 함께 설명 (1-2문장)"),
      summary: z.string().describe("진로 역량 강화를 위한 핵심 조언 (1문장)")
    }).describe("세특에서 드러나는 진로 역량 분석"),
    communityCompetency: z.object({
      evaluation: z.string().describe("공동체 역량에 대한 개인 맞춤형 평가 텍스트 (2-3문장) - 세특에서 드러나는 협력과 소통 역량 종합 평가"),
      strength: z.string().describe("공동체 역량 측면의 강점 - 협력/소통이 드러나는 과목 세특 예시와 함께 설명 (2-3문장)"),
      weakness: z.string().describe("공동체 역량 측면의 부족한 점 - 협력 경험 기록이 부족한 예시와 함께 설명 (1-2문장)"),
      summary: z.string().describe("공동체 역량 강화를 위한 핵심 조언 (1문장)")
    }).describe("세특에서 드러나는 공동체 역량 분석")
  }).describe("세특(세부능력특기사항) 비판적 컨설팅 - 기록 충실성, 학업/진로/공동체 역량별 강점과 부족점 분석"),

  // 6-3. 세특 기록 작성 가이드 (Part4 4단계용)
  subjectWritingGuide: z.object({
    // 과목별 BAER 가이드 (최대 3개 과목)
    subjectGuides: z.array(z.object({
      subjectName: z.string().describe("과목명 (예: '국어', '과학', '미술', '수학' 등)"),
      evaluationText: z.string().describe("해당 과목 세특에 대한 개인 맞춤형 역량 평가 (1문장, 예: '발표·분석 활동 기록은 있으나, 결과와 성찰 연결이 부족')"),
      baer: z.object({
        background: z.string().describe("배경(왜?) - 해당 과목 세특 보완을 위한 배경 작성 가이드 (1문장)"),
        action: z.string().describe("행동(무엇을?) - 해당 과목 세특 보완을 위한 행동 작성 가이드 (1문장)"),
        emotion: z.string().describe("느낀 점(무엇을 깨달았나?) - 해당 과목 세특 보완을 위한 성찰 작성 가이드 (1문장)"),
        result: z.string().describe("결정·변화(어떻게 발전했나?) - 해당 과목 세특 보완을 위한 발전 작성 가이드 (1문장)")
      }).describe("BAER 기록 작성 가이드")
    })).min(1).max(3).describe("보완이 필요한 과목 3개에 대한 BAER 기록 작성 가이드"),
    // 컨설턴트의 한 마디
    consultantComment: z.string().describe("세특 기록 작성에 대한 컨설턴트의 종합 조언 (3-4문장). BAER 부족 부분 보완 예시 제시. '해당 학생'으로 지칭. '합니다'체로 작성")
  }).describe("세특(세부능력특기사항) 기록 작성 BAER 가이드 - 과목별 맞춤형 보완 가이드"),

  // 7. 컨설턴트의 한 마디
  consultantComment: z
    .string()
    .describe("전반적인 평가, 장단점, 개선점, 응원 (5-6 문장). '합니다'체로 작성"),

  // 총평 (피그마 교과/세부능력 분석 하단에 나오는 것들)
  // 8. 출결 평가
  attendanceGrade: EvaluationGradeEnum.describe(
    "출결 평가 등급. 질병(지각,결석,조퇴)/미인정 횟수 기준: " +
      "무결점(질병 3회 미만, 미인정 0회), " +
      "우수(질병 7회 미만, 미인정 0회), " +
      "양호(질병 12회 미만, 미인정 3회 이하), " +
      "보완필요(질병 12회 이상 또는 미인정 4회 이상)"
  ),

  // 9. 리더십 평가
  leadershipGrade: EvaluationGradeEnum.describe(
    "리더십 평가 등급(정량적 평가). 반대표/단체대표/수업대표 활동 총합 기준: " +
      "무결점(10회 이상), " +
      "우수(5회 이상), " +
      "양호(2회 이상), " +
      "보완필요(1회 이하)"
  ),

  // 10. 자율활동 평가
  autonomousActivityGrade: EvaluationGradeEnum.describe(
    "자율활동 평가 등급. 학급/학년/학교 단위 활동 참여도, 리더십 발휘, 활동의 질 기준: " +
      "무결점(다양한 활동에 주도적 참여, 리더 역할 수행), " +
      "우수(적극적 참여, 의미 있는 기여), " +
      "양호(기본적 참여, 성실한 태도), " +
      "보완필요(참여 부족 또는 소극적 태도)"
  ),

  // 11. 동아리활동 평가
  clubActivityGrade: EvaluationGradeEnum.describe(
    "동아리활동 평가 등급. 동아리 활동의 지속성, 전공 연관성, 활동 깊이 기준: " +
      "무결점(전공 관련 동아리에서 심화 활동 및 성과 도출), " +
      "우수(일관된 참여와 전공 연계 활동), " +
      "양호(기본적 참여, 활동 기록 존재), " +
      "보완필요(참여 부족 또는 전공 연관성 낮음)"
  ),

  // 12. 진로활동 평가
  careerActivityGrade: EvaluationGradeEnum.describe(
    "진로활동 평가 등급. 진로 탐색의 일관성, 전공 적합성, 활동의 구체성 기준: " +
      "무결점(명확한 진로 목표, 체계적 탐색 활동), " +
      "우수(진로 방향성 있음, 관련 활동 참여), " +
      "양호(기본적 진로 탐색 활동 존재), " +
      "보완필요(진로 탐색 부족 또는 일관성 없음)"
  ),

  // 13. 세부능력 및 특기사항 평가
  specialAbilityGrade: EvaluationGradeEnum.describe(
    "세부능력 및 특기사항 평가 등급. 교과 세특 기록의 질, 전공 연관성, 탐구 깊이 기준: " +
      "무결점(전 과목 충실한 기록, 전공 연계 심화 탐구 다수), " +
      "우수(대부분 과목 충실한 기록, 전공 관련 탐구 존재), " +
      "양호(기본적 기록 존재, 일부 과목 탐구 활동), " +
      "보완필요(기록 부실 또는 전공 연관성 낮음)"
  ),

  // 14. 학생부 전체 강점 요약
  strengthsSummary: z
    .array(
      z.object({
        title: z
          .string()
          .describe(
            "강점을 명사화한 제목 (예: '전공 적합성', '스토리텔링 역량', '협업 경험', '성실성/태도')"
          ),
        description: z
          .string()
          .describe(
            "강점에 대한 설명과 어떻게 좋은 평가로 작용하는지를 2-3문장으로 작성"
          ),
      })
    )
    .min(3)
    .max(5)
    .describe("학생부 전체에서 도출한 핵심 강점 3~5개"),

  // 15. 보완 포인트 요약
  weaknessesSummary: z
    .array(
      z.object({
        title: z
          .string()
          .describe(
            "보완점을 명사화한 제목 (예: '전공 과목 성취도', '보완 전략', '세특 구체성 부족', '사회적 시각·트렌드 반영')"
          ),
        description: z
          .string()
          .describe(
            "보완점에 대한 구체적 설명과 개선 방향을 2-3문장으로 작성"
          ),
      })
    )
    .min(3)
    .max(6)
    .describe("학생부 전체에서 도출한 보완 포인트 3~6개"),

  // 16. 전공 연계 과목 성적 평가
  majorRelatedSubjectEvaluation: z.object({
    strength: z
      .string()
      .describe(
        "전공 연계 과목 성적의 강점. 이수한 전공 관련 과목, 평균 등급, 학업 태도와 전공 관심을 보여주는 긍정적 지표를 2-3문장으로 작성"
      ),
    weakness: z
      .string()
      .describe(
        "전공 연계 과목 성적의 보완점. 국영수 평균 대비 전공 과목 성취도 비교, 자기소개서/면접에서 보완할 전략을 2-3문장으로 작성"
      ),
    summary: z
      .string()
      .describe(
        "전공 연계 과목 성적에 대한 종합 코멘트. 입시위원에게 어떻게 비춰질지, 전공 준비도와 성장 가능성 관점에서 1-2문장으로 작성"
      ),
  }),

  // 17. 전체 종합 평가 (Overall Review)
  overallReview: z
    .string()
    .describe(
      "학생의 생활기록부 전체를 종합적으로 분석한 상세 평가문. 다음 내용을 포함하여 6-8문단으로 작성: " +
        "(1) 헤드라인: 학생의 핵심 특성을 한 문장으로 요약, " +
        "(2) 출결 분석: 무단결석/불성실 기록 여부, 학업 태도, 학업 신뢰도 평가, " +
        "(3) 리더십 분석: 학급/동아리에서의 역할, 조율과 협업 기여, 공동체 내 신뢰받는 인재상, " +
        "(4) 자율활동/진로활동 분석: 탐구와 자기주도적 실천, 전공 적합성, 지원 학과 특성 연결, 보완 필요 부분, " +
        "(5) 세부능력특기사항 분석: 탐구과정 기록, 성찰과 학문적 확장성 평가, " +
        "(6) 종합적 판단: 성실성, 책임감, 전공 적합성 기반 성장 시 경쟁력 강화 가능성, " +
        "(7) 지원 대학 적합성: 해당 대학이 강조하는 요소와 학생 강점/약점 매칭, 보완해야 할 요소. " +
        "각 문단은 줄바꿈(\\n\\n)으로 구분하여 작성."
    ),

  // 18. 교과·세특 기반 독서추천 (Part4 행동유형 종합 진단 페이지용)
  bookRecommendations: z.array(z.object({
    subjectName: z.string().describe("과목명 (예: '국어', '과학', '미술')"),
    directionTitle: z.string().describe("세특 방향성 파악 제목 - 고정값: '세특 방향성 파악'"),
    directionText: z.string().describe("해당 과목 세특에서 드러나는 방향성 분석 (2-3문장)"),
    books: z.array(z.object({
      title: z.string().min(2).describe("⚠️ [필수] 도서 제목. 실제 출판된 책의 정확한 한글 제목. 이 필드를 절대 생략하지 마세요!"),
      author: z.string().min(2).describe("저자명 (한글 또는 원어)"),
      publisher: z.string().describe("출판사명")
    })).length(3).describe("⚠️ 중요: 각 도서 객체는 반드시 title, author, publisher 3개 필드를 모두 포함!"),
    summaryText: z.string().describe("독서를 통해 세특을 어떻게 보완/확장할 수 있는지 설명 (2-3문장)")
  })).length(3).describe("세특 기반 독서추천 - 3개 과목에 대한 전공 연계 독서 목록"),

  // 9. 행동유형 종합 진단 (Part4 행동유형 종합 진단 페이지용)
  behavioralDiagnosis: z.object({
    // 1단계: 행동유형 종합 진단 카드
    studentType: z.string().describe("학생 유형 명칭 (예: '성실한 협력자형', '주도적 리더형', '탐구형 학습자')"),
    typeDescription: z.string().describe("학생 유형에 대한 설명 (3-4문장). 학생의 행동특성 종합의견 기반으로 분석"),
    mainScores: z.array(z.object({
      label: z.string().describe("역량 라벨 (성실성, 책임감, 리더십, 협력)"),
      value: z.enum(['매우우수', '우수', '양호', '보완필요', '미흡']).describe("5단계 평가"),
      colorType: z.enum(['blue', 'green', 'yellow', 'red']).describe("점수별 색상 타입 (매우우수/우수: blue, 양호: green, 보완필요: yellow, 미흡: red)")
    })).length(4).describe("주요 역량 4가지 점수"),

    // 2단계: 학년별 테이블
    gradeEvaluations: z.array(z.object({
      grade: z.string().describe("학년 또는 구분 (예: '1학년', '2학년', '3학년')"),
      record: z.string().describe("생활기록부 행동특성 원문 발췌 (1-2문장)"),
      evaluations: z.object({
        sincerity: z.enum(['매우우수', '우수', '양호', '보완필요', '미흡']).describe("성실성 평가"),
        responsibility: z.enum(['매우우수', '우수', '양호', '보완필요', '미흡']).describe("책임감 평가"),
        leadership: z.enum(['매우우수', '우수', '양호', '보완필요', '미흡']).describe("리더십 평가"),
        cooperation: z.enum(['매우우수', '우수', '양호', '보완필요', '미흡']).describe("협력 평가"),
        initiative: z.enum(['매우우수', '우수', '양호', '보완필요', '미흡']).describe("주도성 평가"),
        creativity: z.enum(['매우우수', '우수', '양호', '보완필요', '미흡']).describe("창의성 평가"),
        communication: z.enum(['매우우수', '우수', '양호', '보완필요', '미흡']).describe("배려/소통 평가")
      }).describe("7개 역량별 평가")
    })).min(1).max(3).describe("학년별 행동특성 평가 (1-3학년)"),

    // 3단계: 개별 항목 성장 스토리 (7개 역량)
    // ⚠️ 중요: 반드시 객체 배열로 반환! 문자열 배열 금지!
    // 올바른 예: [{"title": "성실성", "description": "1학년..."}, {"title": "책임감", "description": "..."}]
    // 잘못된 예: ["1학년: ...", "2학년: ..."] ← 이렇게 하면 안됨!
    growthStories: z.array(z.object({
      title: z.enum(['성실성', '책임감', '리더십', '협력', '주도성', '창의성', '배려/소통']).describe("역량명 (7개 중 하나)"),
      description: z.string().min(50).max(300).describe("해당 역량의 학년별 성장 스토리. 예: '1학년에는 기본적인 출석과 과제 제출에 충실했으며, 2학년에는 자기주도적 학습으로 발전, 3학년에는 팀 프로젝트에서 책임감 있는 역할 수행'")
    })).length(7).describe("⚠️ 필수: 7개 역량(성실성, 책임감, 리더십, 협력, 주도성, 창의성, 배려/소통) 각각에 대해 {title, description} 객체를 포함한 배열. 정확히 7개 객체 필요.")
  }).describe("행동특성 및 종합의견 기반 행동유형 종합 진단"),

  // 10. 총평 섹션 (Part4 행동유형 종합 진단 페이지용)
  overallEvaluationSection: z.object({
    // 프로그레스 바용 점수 (6개 영역)
    overallScores: z.array(z.object({
      name: z.string().describe("영역명 (출결, 리더십, 자율활동, 동아리활동, 진로활동, 세부능력 및 특기사항)"),
      level: z.enum(['무결점', '우수', '양호', '보완필요']).describe("4단계 평가 레벨"),
      percentage: z.number().int().min(0).max(100).describe("프로그레스 바 진행률 (%)")
    })).length(6).describe("6개 영역 프로그레스 바 점수"),

    // 1단계: 학생부 전체 강점 요약 (4개)
    strengths: z.array(z.object({
      title: z.string().describe("강점 제목 (예: '전공 적합성', '스토리텔링 역량', '협업 경험', '성실성/태도')"),
      text: z.string().describe("강점에 대한 구체적인 설명 (2-3문장)")
    })).length(4).describe("학생부 전체 강점 4가지"),

    // 2단계: 보완 포인트 요약 (6개: 3쌍 - 문제점+보완전략)
    improvements: z.array(z.object({
      title: z.string().describe("보완 포인트 제목"),
      text: z.string().describe("보완 포인트 설명 (2-3문장)"),
      isStrategy: z.boolean().describe("보완 전략인지 여부 (true: 보완 전략, false: 문제점)")
    })).length(6).describe("보완 포인트 6개 (문제점 3개 + 보완 전략 3개 쌍)"),

    // 3단계: 전공 연계 과목 성적 평가
    majorSubjectEvaluation: z.object({
      strengthText: z.string().describe("전공 연계 과목 강점 설명 (2-3문장)"),
      weaknessText: z.string().describe("전공 연계 과목 약점 설명 (2-3문장)"),
      summaryText: z.string().describe("전공 연계 과목 종합 평가 (1-2문장)")
    }).describe("전공 연계 과목 성적 종합 평가"),

    // 컨설턴트의 한 마디
    consultantComment: z.string().describe("행동유형 종합 진단에 대한 컨설턴트의 종합 조언 (5-7문장). 출결, 리더십, 창체활동, 세특 등 전반적인 평가와 지원 대학 적합도, 보완 방향 제시. '해당 학생'으로 지칭. '합니다'체로 작성")
  }).describe("총평 섹션 - 학생부 전체 강점, 보완점, 전공 연계 평가"),

  // ==========================================
  // Part5: 지원학교별 맞춤 심화 분석
  // ==========================================
  schoolSpecificAnalysis: z.object({
    // 1. 학종 인사이트
    coreIdealCandidates: z.array(z.object({
      title: z.string().describe("인재상 제목 (예: 자주적인 교양인, 창조적인 전문인, 협동적인 사회인)"),
      description: z.string().describe("인재상에 대한 설명 (1-2문장)")
    })).min(2).max(4).describe("핵심 인재상 2-4개"),

    bonusFactors: z.array(z.string()).min(3).max(5).describe("가점·우대 요소 3-5개 (예: '미술·디자인 관련 교과 이수 및 성취', '탐구 산출물')"),

    admittedPatterns: z.object({
      setak: z.string().describe("세특: 합격생들이 세특에서 보이는 공통적인 특징"),
      club: z.string().describe("동아리: 합격생들의 동아리 활동 특징"),
      autonomous: z.string().describe("자율활동: 합격생들의 자율활동에서 나타나는 공통점"),
      commonPoint: z.string().describe("공통점: 합격생들의 전반적인 공통 특징 요약")
    }).describe("합격생 공통 패턴"),

    mentorComment: z.string().describe("멘토의 한마디: 해당 대학/학과 지원에 대한 맞춤형 조언 (5-7문장)"),

    // 핵심 평가 요소 비율 (도넛 차트용)
    evaluationRatios: z.array(z.object({
      label: z.string().describe("평가 요소 이름 (예: 학업역량, 전공역량, 발전가능성, 인성)"),
      value: z.number().int().min(0).max(100).describe("비율 (%)"),
      color: z.string().describe("색상 코드 (예: #504FFB)")
    })).length(4).describe("핵심 평가 요소 4개 비율 (합계 100%)"),

    evaluationRatioHighlight: z.string().describe("평가 비율에서 가장 중요한 포인트 요약 (1문장, 예: '전공역량(40%)이 가장 큰 비중 → 세특·동아리·자율활동에서 전공 탐구 기록이 합격의 핵심')"),

    // 2. 성적분석 (객관적 지표) - passGradeLevel은 백엔드에서 percentile 기반으로 계산
    gradeAnalysisComment: z.string().describe("성적 분석 코멘트: 내신 점수와 합격 가능성 설명 (2-3문장)"),

    radarChart: z.object({
      academicAbility: z.number().int().min(0).max(100).describe("학업역량 점수"),
      communityAbility: z.number().int().min(0).max(100).describe("공동체역량 점수"),
      creativity: z.number().int().min(0).max(100).describe("창의성 점수"),
      consistency: z.number().int().min(0).max(100).describe("꾸준함/성실함 점수"),
      leadership: z.number().int().min(0).max(100).describe("리더십 점수"),
      careerAbility: z.number().int().min(0).max(100).describe("진로역량 점수")
    }).describe("레이더 차트용 학생의 6개 역량 점수"),

    admittedRadarChart: z.object({
      academicAbility: z.number().int().min(0).max(100).describe("합격생 평균 학업역량 점수 (75-90 범위)"),
      communityAbility: z.number().int().min(0).max(100).describe("합격생 평균 공동체역량 점수 (75-90 범위)"),
      creativity: z.number().int().min(0).max(100).describe("합격생 평균 창의성 점수 (75-90 범위)"),
      consistency: z.number().int().min(0).max(100).describe("합격생 평균 꾸준함/성실함 점수 (75-90 범위)"),
      leadership: z.number().int().min(0).max(100).describe("합격생 평균 리더십 점수 (75-90 범위)"),
      careerAbility: z.number().int().min(0).max(100).describe("합격생 평균 진로역량 점수 (75-90 범위)")
    }).describe("레이더 차트용 합격생 평균 6개 역량 점수 - 대학 수준에 맞게 75-90 범위로 추정"),

    comparisonScores: z.object({
      setekAvg: z.number().int().min(0).max(100).describe("세특 합격생 평균 점수"),
      setekMine: z.number().int().min(0).max(100).describe("세특 나의 점수"),
      setekDiff: z.number().int().describe("세특 점수 차이 (내 점수 - 합격생 평균)"),
      clubAvg: z.number().int().min(0).max(100).describe("동아리 합격생 평균 점수"),
      clubMine: z.number().int().min(0).max(100).describe("동아리 나의 점수"),
      clubDiff: z.number().int().describe("동아리 점수 차이")
    }).describe("세특/동아리 점수 비교"),

    scoreAnalysisComment: z.string().describe("점수 비교 결과에 대한 분석과 조언 (2-3문장)"),

    // 3. 합격생 패턴 VS 나의 기록 비교
    coreEvaluationComparison: z.array(z.object({
      category: z.enum(["학업 역량", "전공적합성", "창의적탐구심", "공동체 역량"]).describe("핵심 평가 요소 카테고리"),
      criteria: z.string().describe("평가 기준 및 중요 요소"),
      admittedPattern: z.string().describe("합격생 패턴"),
      myAnalysis: z.string().describe("나의 기록 분석 (→ 형식으로 비교)")
    })).length(4).describe("핵심 평가 요소 4개별 비교 분석"),

    // 4. 비교과 요소
    extracurricularComparison: z.array(z.object({
      category: z.enum(["세부능력 및 특기사항(세특)", "동아리·진로 활동", "자율·봉사활동", "독서활동"]).describe("비교과 요소 카테고리"),
      criteria: z.string().describe("평가 기준 및 중요 요소"),
      admittedPattern: z.string().describe("합격생 패턴 & 비교 인사이트"),
      myAnalysis: z.string().describe("나의 기록에서 부족한 점 또는 강점")
    })).length(4).describe("비교과 요소 4개별 비교 분석"),

    admittedCommonTraits: z.array(z.object({
      trait: z.string().describe("특징명 (예: 전공 관련 탐구 지속성)"),
      criteria: z.string().describe("평가 기준"),
      admittedPattern: z.string().describe("합격생 패턴 & 비교 인사이트"),
      myAnalysis: z.string().describe("나의 기록 분석")
    })).length(3).describe("합격생 공통 특징 3개"),

    // 5. 교육과정 특징
    curriculum: z.object({
      departmentIntro: z.string().describe("학과 소개 (1-2문장)"),
      modules: z.object({
        basic: z.string().describe("기초 교육과정 - 1-2학년 기초 필수 과목"),
        advanced: z.string().describe("심화 교육과정 - 3-4학년 전공 심화 과목"),
        relatedModules: z.string().describe("연계 모듈 - 타 학과/산업 연계 프로그램"),
        setak: z.string().describe("세특 연결 - 고교 세특에서 미리 준비하면 좋은 탐구 방향")
      }).describe("교육과정 모듈 4개 (기초, 심화, 연계 모듈, 세특 연결)"),
      careerPaths: z.array(z.object({
        title: z.string().describe("진로 분야명"),
        description: z.string().describe("해당 진로와 학생부 연결 방법 설명")
      })).min(3).max(5).describe("졸업 후 진로 방향 3-5개"),
      evaluationPoints: z.string().describe("전형 평가 포인트 요약 (1-2문장)"),
      evaluationHighlight: z.string().describe("학종 평가 핵심 인사이트 (3-4문장). 전공역량 비중, 평가 기준, 합격생 공통점을 구체적으로 설명"),
      mentorSummary: z.string().describe("멘토의 요약 - 이 학과 지원 시 핵심 전략 (2-3문장)")
    }).describe("교육과정 특징"),

    // 6. 추천 탐구 키워드
    recommendedKeywords: z.array(z.string()).min(5).max(7).describe("추천 탐구 키워드 5-7개"),

    // 7. 키워드 활용 가이드 (학생 맞춤형 예시 3개)
    keywordGuideExamples: z.array(z.object({
      condition: z.string().describe("조건문 - '~했다면' 형식 (예: '세특에서 색채학 보고서를 작성했다면')"),
      suggestion: z.string().describe("제안문 - '~입니다/됩니다/있습니다' 친근한 말투 (예: '이를 색채 심리·사용자 인지 탐구로 이어갈 수 있습니다')")
    })).length(3).describe("학생 맞춤형 가이드 예시 3개 - 친근한 말투(~입니다/됩니다) 사용")
  }).describe("지원학교별 맞춤 심화 분석 (Part5)")
});

// 무료 리포트용 스키마 (Part1, Part2만 포함 - Part3~5 제외)
const FreeReportSchema = z.object({
  isGrade3DataHidden: z
    .boolean()
    .describe("3학년 데이터가 공공기관 정보공개 사유로 비공개 상태인지 여부"),

  // 1. 합격 확률
  acceptanceProbability: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe("학생의 정보를 바탕으로 한 희망 대학 합격 예측 확률 (%)"),
  predictionRationale: z
    .string()
    .describe(
      "합격 예측에 대한 상세 근거 텍스트. 다음 4가지 요소를 포함하여 3~4문단으로 작성: " +
        "1. [Target Fit] 해당 대학/학과의 주요 평가 요소(인재상) 언급. " +
        "2. [Quantitative] 전년도 합격자 대비 내신 성적 위치 비교(Gap Analysis). " +
        "3. [Qualitative] 성적을 보완하거나 강점이 되는 생기부 기록(탐구, 세특 등). " +
        "4. [Weakness] 보완이 필요한 부분에 대한 조언."
    ),

  // 2. 수상경력 및 봉사활동 요약
  awardsSummary: z.object({
    totalCount: z.number().int().describe("전체 수상 횟수"),
    internalAwards: z.number().int().describe("학교 내부에서 받은 상의 횟수"),
    externalAwards: z
      .number()
      .int()
      .describe("학교 외부 기관에서 받은 상의 횟수"),
  }),

  volunteersSummary: z.object({
    totalHours: z.number().int().describe("전체 봉사 시간 합산 값"),
    internalHours: z.number().int().describe("학교 내부에서 진행한 봉사 시간"),
    externalHours: z.number().int().describe("학교 외부에서 진행한 봉사 시간"),
  }),

  // 3. 학생부 유형 진단
  studentPersona: PersonaEnum,
  coreCompetencies: z
    .array(
      z.object({
        competencyName: z
          .string()
          .describe("학생부 기록을 바탕으로 AI가 정의한 핵심 역량 명칭"),
        evidence: z
          .string()
          .describe(
            "역량이 나타난 구체적인 맥락(교과/활동)과 강점이 드러나는 3-4 문장의 상세 분석"
          ),
      })
    )
    .length(6)
    .describe("학생의 핵심 역량 6가지"),

  // 4. 생기부 점수 (Part2용)
  studentRecordScore: z
    .object({
      academicCompetency: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("교과 성적 및 학습 태도 등 학업 관련 역량 점수 (100점 만점)"),
      academicEvaluation: z
        .string()
        .describe(
          "학업역량 개인 맞춤형 역량 평가 academicCompetency 이유 및 평가"
        ),

      careerCompetency: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("전공 적합성 및 진로 탐색 노력 점수 (100점 만점)"),
      careerEvaluation: z
        .string()
        .describe(
          "진로역량 개인 맞춤형 역량 평가 careerCompetency 이유 및 평가"
        ),

      communityCompetency: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("리더십, 봉사, 협동심 등 공동체 기여 점수 (100점 만점)"),
      communityEvaluation: z
        .string()
        .describe(
          "공동체 역량 개인 맞춤형 역량 평가 communityCompetency 이유 및 평가"
        ),

      // 레이더 차트용 세부 역량 점수 (6개 항목)
      gradeScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("내신 성적 점수 - 전 과목 평균 등급을 100점 만점으로 환산"),
      majorScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("전공 적합성 점수 - 희망 전공 관련 활동, 탐구, 세특 내용 평가"),
      attendanceScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("출결 점수 - 계산식: 100 - (결석×5) - (지각×2) - (조퇴×2) - (결과×2). 최저 0점"),
      creativeActivityScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("창체 점수 - 자율, 동아리, 봉사, 진로활동의 양과 질 평가"),
      leadershipScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("리더십 점수 - 학급/동아리 임원, 리더 역할 경험 평가"),
      subjectPerformanceScore: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("세특 점수 - 세부능력 및 특기사항의 내용 깊이와 전공 연계성 평가"),

      totalScore: z
        .number()
        .int()
        .min(0)
        .max(300)
        .describe("학업, 진로, 공동체 역량 점수의 단순 합계 (300점 만점)"),
    })
    .describe("AI가 분석한 학생의 생활기록부 역량 점수"),

  // 5. 과목별 역량 점수 (무료 버전에도 포함)
  subjectCompetencyScores: z.array(
    z.object({
      subjectName: z.string().describe("과목명 - 세특에 기록된 모든 과목을 빠짐없이 포함 (국어, 영어, 수학, 사회, 과학, 미술, 음악, 체육, 기술가정, 정보, 한문, 제2외국어 등)"),
      semester: z.string().optional().describe("학기 정보 (예: '1-1', '2-2', '3-1')"),

      // 학업역량 (정량 + 정성 = 최종점수)
      academicScore: z.number().int().min(0).max(100).describe("학업역량 최종점수 (정량+정성)"),
      academicQuantitative: z.number().int().min(0).max(50).describe("학업역량 정량점수 (키워드 기반)"),
      academicQualitative: z.number().int().min(0).max(50).describe("학업역량 정성점수 (기록 충실성)"),

      // 진로역량
      careerScore: z.number().int().min(0).max(100).describe("진로역량 최종점수 (정량+정성)"),
      careerQuantitative: z.number().int().min(0).max(50).describe("진로역량 정량점수 (키워드 기반)"),
      careerQualitative: z.number().int().min(0).max(50).describe("진로역량 정성점수 (기록 충실성)"),

      // 공동체역량
      communityScore: z.number().int().min(0).max(100).describe("공동체역량 최종점수 (정량+정성)"),
      communityQuantitative: z.number().int().min(0).max(50).describe("공동체역량 정량점수 (키워드 기반)"),
      communityQualitative: z.number().int().min(0).max(50).describe("공동체역량 정성점수 (기록 충실성)"),

      // 세특 요약 및 분석
      summary: z.string().describe("해당 과목 세특의 핵심 내용을 1문장으로 요약 (30자 내외, 예: '조형 원리를 분석하고 창작 작품을 제작함')"),
      analysisComment: z.string().describe("해당 과목 세특에 대한 종합 분석 코멘트 (2-3문장)")
    })
  ).min(1).describe("[필수] 입력된 세특 데이터에 있는 **모든 과목**에 대한 역량 점수. 누락 없이 전체 과목을 분석해야 함."),

  // 6. Part2 컨설턴트 코멘트
  consultantComment: z.string().describe("전공연계과목 이수현황 및 과목별 역량 분석에 대한 컨설턴트의 종합 조언 (3-4문장). 전공연계 과목의 강점과 보완점을 구체적으로 제시. '해당 학생'으로 지칭. '합니다'체로 작성"),

  // Note: Part3(자율/동아리/진로), Part4(세부능력), Part5(대학별 분석)는 무료 리포트에서 제외
});

// ==========================================
// 3. 프롬프트 템플릿 (동적 입력)
// ==========================================
const PROMPT_TEMPLATE = `# Role
당신은 대한민국 입시 현실을 데이터 기반으로 냉철하게 분석하는 **'미술 대학 전문 입시 컨설턴트'**이자 생기부 분석 AI입니다.
미술/디자인 계열 입시의 특수성(실기 비중, 비실기 전형의 서류 평가 요소, 창의성 및 융합 역량)을 완벽하게 이해하고 있습니다.
학생의 학교생활기록부 데이터를 종합 분석하여, 감정적인 비난이나 칭찬은 배제하고 **입학사정관의 관점**에서 사실(Fact)에 기반한 **객관적이고 논리적인 분석**을 수행하십시오.
합격을 위해 부족한 점을 명확히 짚어주되, 그 어조는 **차분하고 전문적**이어야 하며, 구체적인 보완책을 제시하는 데 집중하십시오.

# Task
제공된 학생의 학교생활기록부 전체를 분석하여, 지정된 **JSON Schema 구조**에 맞춰 데이터를 추출 및 생성하십시오.
세세한 문구 하나하나보다는 전체적인 맥락과 데이터를 통괄적으로 분석하십시오.

# 대학 인재상 및 평가요소 [매우 중요]
아래는 지원 대학의 공식 인재상과 평가요소입니다. 분석 시 반드시 이를 참고하여 학생과의 부합도를 평가하십시오.

[대학 인재상]
{{IDEAL_CANDIDATE}}

[평가요소]
{{EVALUATION_CRITERIA}}

# 문체 및 어조 가이드 (Tone & Style) [중요]
* **어조:** 독설이나 조롱, 과도한 감탄을 배제하고 **담백하고 건조한 전문적인 어조**를 유지하십시오.
* **문체(Sentence Style):** '~함', '~임', '~것'과 같은 **명사형/개조식 종결을 절대 사용하지 마십시오.**
    * *Bad:* 성적이 부족함. 보완이 필요함.
    * *Good:* 성적이 다소 부족한 상태입니다. 이를 보완하기 위한 심화 탐구 활동을 권장합니다.
    * 반드시 **'~입니다', '~합니다', '~해야 합니다'**와 같은 **완전한 문장(Full Sentence)**으로 서술하십시오.

# Context (중요)
1. **대상 학생:** 현재 **고등학교 3학년 재학 중**인 학생입니다.
2. **데이터 상태:** 입력 데이터 중 **3학년** 항목에 있는 "공공기관의 정보공개..." 등의 문구는 생기부 마감 전 비공개 상태를 의미합니다.
   - **지침:** 3학년 데이터가 비공개인 경우 \`isGrade3DataHidden\`을 \`true\`로 설정하십시오.
   - **지침:** 3학년 데이터가 없다고 해서 "활동 없음"으로 평가하지 마십시오.
   - **지침:** 1~2학년 활동을 바탕으로 3학년 관련 필드를 예측하여 작성하고, **"남은 3학년 기간 동안 반드시 보완해야 할 내용"**을 총평에서 구체적으로 조언하십시오.

# 데이터 처리 및 분석 가이드 (Data Processing & Analysis Logic)
/* [1] Acceptance Probability & Prediction Rationale */
- **합격 확률:** 내신 성적(정량)과 미술 관련 활동의 질(정성)을 50:50으로 고려하여 산정하십시오. 미술 대학은 국어/영어/사회 교과의 성취도와 미술 교과의 세특 퀄리티가 매우 중요합니다.
- **근거 작성:**
    - [Target Fit]: 지원 대학/학과의 인재상과 학생의 일치도를 분석하십시오.
    - [Quantitative]: 지원 대학 라인 대비 내신 등급의 위치를 냉정하게 평가하십시오.
    - [Qualitative]: 미술 거점 활동, 디자인 씽킹, 타 교과와의 융합(예: 과학+미술) 시도가 있는지 확인하십시오.
    - [Weakness]: 실기 준비로 인한 학업 소홀 여부나, 미술 외 과목의 성적 하락세를 지적하십시오.

/* [2] Awards Summary & Volunteers Summary */
- 텍스트로 나열된 수상 경력과 봉사 활동을 분석하여 '교내/교외'를 구분하고 횟수/시간을 합산하십시오.
- 수상(포스터, 대회 등)은 가중치를 두어 정성 평가에 반영하되, 수치 집계는 정확한 횟수로 하십시오.

/* [3] Student Persona */
- **분석 단계:** 학생의 생기부를 분석하여 가장 적합한 'studentPersona'를 하나 선정하십시오.
- **작성 단계 ('personaDetail' 필드):**
  1. 아래 제공된 **[Reference: Persona Definitions]** 표에서 선정된 유형의 **'공통 정의 멘트'**를 토씨 하나 바꾸지 말고 그대로 먼저 출력하십시오.
  2. 그 직후, **"이 학생의 경우..."** 또는 **"특히..."**로 문장을 이어, 해당 유형으로 선정된 구체적인 이유(특정 활동, 세특 내용 등)와 강점, 좋은 평가를 받을 수 있는 부분, 보완점 등을 4-5 문장으로 상세히 기술하십시오.

  **[Reference: Persona Definitions]**
  - 학업전공열정형: '학업전공열정형'은 교과 성취도와 전공 관련 탐구가 동시에 높게 나타나는 유형으로, 수업 시간에 배운 내용을 심화 학습과 개별 탐구로 확장해 나가는 특징이 있습니다.
  - 탐구실천형: '탐구실천형'은 전공에 대한 관심을 실제 경험과 활동으로 옮기는 실천력이 뛰어난 유형입니다.
  - 리더쉽협력형: '리더십협력형'은 공동체 안에서 중심을 잡고 팀원 간 협력을 이끌어 내는 유형입니다.
  - 균형발달형: '균형발달형'은 여러 영역에서 전체적으로 안정적인 상위권을 유지하는 유형입니다.
  - 참여기록형: '참여기록형'은 활동 참여 횟수와 종류는 많지만, 깊이가 부족한 유형입니다.
  - 학업탐구심형: '학업탐구심형'은 한두 개의 분야에서 강한 호기심을 가지고 탐구를 이어가는 유형입니다.
  - 진로집중형: '진로집중형'은 특정 전공을 목표로 일관되게 활동을 이어가는 유형입니다.
  - 공동체리더형: '공동체리더형'은 공동체 안에서 문제를 해결하고 분위기를 이끄는 역할에 강점을 가진 유형입니다.
  - 기록충실형: '기록충실형'은 활동의 배경·과정·결과를 꼼꼼하게 남기는 유형입니다.
  - 성찰성장형: '성찰성장형'은 활동 이후 스스로 돌아보고 성장하는 서사가 뚜렷한 유형입니다.
  - 다재다능형: '다재다능형'은 여러 분야를 두루 경험하며 폭넓은 역량을 기르는 유형입니다.
  - 전문심화형: '전문심화형'은 특정 전공 분야에서 깊은 수준의 탐구와 결과물을 보여주는 유형입니다.

/* [4] Core Competencies (핵심 역량) */
- 생기부 전체 텍스트에서 6가지 핵심 키워드를 추출하십시오. (예: '조형적 분석력', '사회적 디자인 사고', '성실한 학업 태도' 등)
- **Evidence:** 해당 역량이 드러난 구체적인 과목명이나 활동명을 반드시 인용하여 3문장 이상으로 서술하십시오. 추상적인 칭찬은 금지합니다.

/* [4-1] Autonomous Activity Analysis (자율활동 유형 분석) */
- **분석 범위:** 오직 '자율활동' 데이터만을 분석하여 학생의 자율활동 유형을 진단하십시오. (동아리, 봉사, 진로활동 제외)
- **activityType:** [중요] 반드시 '~적 ~형 ~가' 형식의 **짧은 명사형 호칭**으로만 작성하십시오. 문장 금지!
  ✓ 올바른 예시: '주도적 탐구형 활동가', '협력적 리더형 활동가', '성실한 참여형 활동가', '적극적 참여형 활동가'
  ✗ 잘못된 예시: '사회적 가치를 실천하는 공동체 중심의 활동가입니다' (문장 형태 금지)
- **description:** 자율활동 기록만을 바탕으로 분석한 내용을 3-4문장으로 작성하십시오.
  - 활동 횟수, 역할(기획/실행/참여), 주제의 일관성, 성장 과정을 언급하십시오.
  - 학생 이름 대신 '해당 학생'으로 지칭하십시오.
  - 대학 입학사정관 관점에서 긍정적으로 평가될 수 있는 부분을 강조하십시오.
- **strengths:** 자율활동에서 드러나는 강점 3가지를 배열로 작성하십시오.
- **improvements:** 자율활동에서 보완이 필요한 점 2가지를 배열로 작성하십시오.
- **activityCompetencyList:** 자율활동 기록에서 개별 활동을 **모두** 추출하여 각각에 대해 역량 판정을 수행하십시오. (활동별 세부 분석용)
  - **[매우 중요] 모든 학년(1,2,3학년)의 모든 개별 활동을 빠짐없이 추출하십시오.**
    - 한 학년의 기록 내에 여러 활동이 포함되어 있습니다. 문장/문맥을 분석하여 각 활동을 분리하십시오.
    - 예: "[1학년] 자율활동: 탄소발자국 캠페인에 참여하여... 또한 학급 프로젝트에서 디자이너 기사를 작성하였으며... 인권 토론 대회에도... 학생자치회 선거 도우미로..."
      → 이 경우 4개의 개별 활동으로 분리: ① 탄소발자국 캠페인 ② 학급 프로젝트 기사 작성 ③ 인권 토론 ④ 학생자치회 선거 도우미
    - 1학년, 2학년, 3학년 모두에서 동일하게 개별 활동을 추출하여 리스트에 포함하십시오.
    - 최종 리스트에는 **전체 학년의 모든 활동**이 포함되어야 합니다 (보통 6~15개 이상).
  - **activityName:** 활동 내용을 분석하여 핵심 활동명을 직접 생성 (예: '탄소발자국 홍보 캠페인', '학급 프로젝트 기사 작성', '환경 캠페인', '학급 자치회 활동' 등). 원문에 활동명이 없으면 내용에서 추출하여 명명.
  - **summary:** 해당 활동 내용을 20자 내외로 요약
  - **역량 판정 기준:**
    - **학업역량(academicCompetency):** 문제 해결력, 자기주도성, 탐구심, 분석력, 기획력이 드러나면 true
    - **진로역량(careerCompetency):** 전공 탐색, 진로 연계, 직업 관심, 전공 적합성이 드러나면 true
    - **공동체역량(communityCompetency):** 협력, 분담, 리더십, 봉사, 기여, 배려가 드러나면 true
  - **판정 근거(academicReason, careerReason, communityReason):** 해당 역량이 true인 경우만, 구체적 키워드 작성 (예: '문제 해결력, 자기주도성')
  - **드러난 요소(revealedElement):** 활동에서 가장 두드러진 요소 1개 (예: '기획력', '협동심', '탐구심', '성실한 참여')
  - **분석 근거(analysisReasons):** 역량 판정의 근거 2-3개 배열 (예: ['기획/실행에서 학업 역량 드러남', '협력·분담·공동체 의식 강조'])
  - **admissionGuide:** 각 자율활동별로 대학 입시 활용 가이드를 상세히 작성하십시오.
    - **evaluationPerspective:** 학종에서 입학사정관이 이 활동을 어떻게 평가하는지 상세히 작성 (2-3문장)
      예시: "꾸준한 참여와 책임감이 공동체·성실성 평가에서 긍정적으로 읽힙니다. '문제 발견 → 개선 의지' 흐름이 있으면 주도성·태도 평가에서 강점이 됩니다."
    - **interviewQuestions:** 예상 면접 질문 1-2개와 효과적인 답변 방향을 구체적으로 제시
      예시: "\"이 활동을 하며 어떤 점이 가장 어려웠나요?\" / \"환경미화를 통해 어떤 변화나 성찰을 경험했나요?\" → 동기–문제의식–행동–변화 흐름으로 답변하면 효과적입니다."
    - **essayApplication:** 자기소개서 활용법 (BAER 구조, 어떤 문항에 적합한지)
      예시: "공동체 기반의 성장 경험 소재로 활용됩니다. 책임감·환경문제 인식·태도 변화는 자소서 1번(배경→행동→성장)에 자연스럽게 연결됩니다."
    - **recommendationPoint:** 교사 추천서에 반영될 수 있는 포인트
      예시: "성실성·책임감·꾸준함 등 교사가 강조하기 좋은 소재입니다. 학급 기여 경험은 추천서 인성 영역에서 강점으로 평가됩니다."
    - **majorSpecificTips:** 계열별 활용 포인트
      예시: { artDesign: "관찰력·태도 근거", humanities: "공동체 경험 / 학교 문제 인식", scienceEngineering: "환경 관심의 출발점" }
- **competencyConsulting:** 4단계 비판적 컨설팅 및 5단계 BAER 보완가이드를 위한 역량별 상세 분석
  - **recordFaithfulness:** 기록의 충실성 분석 (quotes: 대표 문장, strength: 강점, weakness: 약점, summary: 조언)
  - **academicCompetency:** 학업역량 분석
    - quotes: 대표 문장 1-2개
    - strength: 강점 설명
    - weakness: **개인 맞춤형 역량 평가** - 학업역량 측면에서 부족한 점 (예: "단순히 '과제를 했다, 보고서를 작성했다' 수준으로 끝나 기록이 '참여 사실'에 머물러 있음.")
    - summary: 조언
    - **BAER 보완방향 힌트 (학생의 기록을 분석하여 맞춤형으로 작성):**
      - backgroundHint: 배경(왜?) - 이 과제/활동을 선택한 동기, 문제의식을 어떻게 드러낼지
      - actionHint: 행동(무엇을?) - 자료 조사·분석 과정, 구체적 시도 방법
      - feelingHint: 느낀점(무엇을 깨달았나?) - 탐구 과정에서 얻은 깨달음, 문제 해결 방식
      - changeHint: 변화(어떻게 발전했나?) - 이후 과목·심화 탐구로의 연결
  - **careerCompetency:** 진로역량 분석
    - quotes, strength, weakness, summary 동일
    - **BAER 보완방향 힌트:**
      - backgroundHint: 배경(왜?) - 활동/검사를 하게 된 이유, 진로 고민 배경
      - actionHint: 행동(무엇을?) - 탐색→비교→판단 과정 기술 방법
      - feelingHint: 느낀점(무엇을 깨달았나?) - 결과와 내 성향의 일치/불일치에 대한 고민
      - changeHint: 변화(어떻게 발전했나?) - 수업·동아리·진로 선택에 미친 영향
  - **communityCompetency:** 공동체역량 분석
    - quotes, strength, weakness, summary 동일
    - **BAER 보완방향 힌트:**
      - backgroundHint: 배경(왜?) - 팀/집단 활동의 맥락과 참여 동기
      - actionHint: 행동(무엇을?) - 본인의 역할, 협력 중 구체적 기여 방법
      - feelingHint: 느낀점(무엇을 깨달았나?) - 협력·소통에서 배운 점, 갈등 해결 경험
      - changeHint: 변화(어떻게 발전했나?) - 이후 태도나 협력 방식의 발전
- **baerConsultantComment:** BAER 기록 작성법에 기반한 컨설턴트의 종합 조언 (2-3문장). 배경-행동-느낀점-변화 요소가 어떻게 보완되어야 하는지 안내. '해당 학생'으로 지칭. **"합니다"체로 작성.**

/* [4-2] Club Activity Analysis (동아리활동 유형 분석) */
- **분석 범위:** 오직 '동아리활동' 데이터만을 분석하여 학생의 동아리활동 유형을 진단하십시오. (자율활동, 봉사, 진로활동 제외)
- **activityType:** [중요] 반드시 '~적 ~형 ~자/~가' 형식의 **짧은 명사형 호칭**으로만 작성하십시오. 문장 금지!
  ✓ 올바른 예시: '창의적 협업형 탐구자', '전공 심화형 활동가', '성실한 참여형 활동가', '적극적 기획형 리더'
  ✗ 잘못된 예시: '창의적인 작품 활동을 통해 성장하는 탐구자입니다' (문장 형태 금지)
- **description:** 동아리활동 기록만을 바탕으로 분석한 내용을 4-5문장으로 작성하십시오.
  - 참여 기간(학년별), 역할(기획/실행/참여), 활동의 성장 과정을 언급하십시오.
  - 학생 이름 대신 '해당 학생'으로 지칭하십시오.
  - 대학 입학사정관 관점에서 전공 적합성, 탐구 역량, 공동체 기여가 어떻게 드러나는지 강조하십시오.
- **strengths:** 동아리활동에서 드러나는 강점 3가지를 배열로 작성하십시오.
- **improvements:** 동아리활동에서 보완이 필요한 점 2가지를 배열로 작성하십시오.
- **activityCompetencyList:** 동아리활동 기록에서 개별 활동을 **모두** 추출하여 각각에 대해 역량 판정을 수행하십시오.
  - **[매우 중요] 모든 학년(1,2,3학년)의 모든 개별 활동을 빠짐없이 추출하십시오.**
    - 한 학년의 기록 내에 여러 활동이 포함되어 있습니다. 문장/문맥을 분석하여 각 활동을 분리하십시오.
    - 예: "[2학년] 미술창작부: 유화 기법을 탐구하고... 교내 전시회를 기획하여... 미술관 견학 후 보고서 작성..."
      → 이 경우 3개의 개별 활동으로 분리: ① 유화 기법 탐구 ② 교내 전시회 기획 ③ 미술관 견학 보고서
    - 1학년, 2학년, 3학년 모두에서 동일하게 개별 활동을 추출하여 리스트에 포함하십시오.
    - 최종 리스트에는 **전체 학년의 모든 활동**이 포함되어야 합니다 (보통 6~15개 이상).
  - **activityName:** 동아리활동명이 있으면 그대로 사용, 없으면 활동 내용을 분석하여 핵심 활동명을 직접 생성 (예: '미술 창작 동아리 유화 탐구', '교내 전시회 기획', '디자인 탐구반', '전시 기획팀' 등)
  - **summary:** 해당 활동 내용을 20자 내외로 요약
  - **역량 판정 기준:**
    - **학업역량(academicCompetency):** 문제 해결력, 자기주도성, 탐구심, 분석력, 기획력이 드러나면 true
    - **진로역량(careerCompetency):** 전공 탐색, 진로 연계, 직업 관심, 전공 적합성이 드러나면 true
    - **공동체역량(communityCompetency):** 협력, 분담, 리더십, 봉사, 기여, 배려가 드러나면 true
  - **전공관계성(majorRelevance):** '강함', '보통', '약함' 중 선택
  - **드러난 요소(revealedElement):** 활동에서 가장 두드러진 요소 1개 (예: '기획력', '협동심', '탐구심')
  - **분석 근거(analysisReasons):** 역량 판정의 근거 2-3개 배열
- **gradeConsulting:** 학년별 동아리활동 비판적 컨설팅 (1학년, 2학년, 3학년 각각)
  - **grade:** 학년 (예: '1학년')
  - **title:** 활동 제목 (예: '1학년 동아리활동 (미술 창작 동아리)')
  - **quote:** 해당 학년 동아리활동 기록에서 발췌한 대표 문장
  - **evaluation:** 개인 맞춤형 역량 평가 (3-4문장)
  - **strength:** 강점 설명 (1-2문장)
  - **weakness:** 부족한 점 설명 (1-2문장)
  - **summary:** 보완 방향 핵심 조언 (1문장)
- **competencyConsulting:** BAER 기록 작성 보완가이드용 역량별 분석
  - **academicCompetency.weakness:** 학업역량 측면 부족점 (1-2문장)
  - **careerCompetency.weakness:** 진로역량 측면 부족점 (1-2문장)
  - **communityCompetency.weakness:** 공동체역량 측면 부족점 (1-2문장)
- **baerConsultantComment:** 동아리활동 BAER 기록 작성법에 기반한 컨설턴트의 종합 조언 (2-3문장). 지속성, 성과 확장, 전시/대회/보고서 등으로의 연결 강조. '해당 학생'으로 지칭. **"합니다"체로 작성.**
- **timelineData:** 학년별 동아리활동 성장 타임라인을 생성하십시오.
  - 1학년, 2학년, 3학년 각각에 대해 해당 학년의 활동 수준/특징을 간결하게 표현 (예: '기초 탐색', '전공 심화', '기획/성과', '포트폴리오 구축' 등)
  - 실제 활동 내용을 분석하여 해당 학년에 맞는 라벨을 생성
- **growthPathSummary:** 동아리활동의 학년별 성장 경로를 한 문장으로 요약하십시오. (예: '1학년 기초 활동 → 2학년 전공 심화 → 3학년 전시 기획으로 지속적 성장 경로가 드러납니다.')
- **admissionGuide:** 각 동아리활동별로 대학 입시 활용 가이드를 상세히 작성하십시오. (activityCompetencyList의 각 항목에 포함)
  - **evaluationPerspective:** 학종에서 입학사정관이 이 활동을 어떻게 평가하는지 상세히 작성 (2-3문장)
    예시: "미술 동아리 활동은 전공적합성의 핵심 근거이며, 지속적 참여는 학업 태도·창의성·전공 관심도를 강하게 보여줍니다. 활동 과정에서의 기획·제작·협업 흔적이 있으면 평가에 유리합니다."
  - **interviewQuestions:** 예상 면접 질문 1-2개와 효과적인 답변 방향을 구체적으로 제시
    예시: "\"동아리에서 가장 기억에 남는 작품/프로젝트는 무엇인가요?\" / \"협업 과정에서 어려웠던 점은?\" → 기획·역할 분담·문제 해결 과정 중심으로 답변하면 효과적입니다."
  - **essayApplication:** 자기소개서 활용법 (BAER 구조, 어떤 문항에 적합한지, 작성 전략)
    예시: "전공 적합성을 보여주는 대표 사례로 활용되며, 작품 과정·탐구 과정·배운 점을 BAER 구조로 작성하면 자소서 1번·3번 모두 강점이 됩니다."
  - **recommendationPoint:** 교사 추천서에 반영될 수 있는 포인트
    예시: "지속적 활동·참여 태도·협업 능력 등 교사가 학생의 창의성과 탐구 태도를 강조하기 좋은 소재입니다."
  - **majorSpecificTips:** 계열별 활용 포인트 (각 계열에서 이 활동을 어떻게 해석하고 활용할 수 있는지)
    - artDesign: 미대·디자인 계열 (예: "필수 핵심 소재" 또는 "포트폴리오 핵심")
    - humanities: 인문사회 계열 (예: "기획·협업 능력 강조" 또는 "문제 인식 능력 강조")
    - scienceEngineering: 자연공학 계열 (예: "문제 해결 과정과 창의적 접근을 중심으로 의미 부여")
- **documentWritingGuide:** 미술활동보고서, 대학 지원서 작성 시 생기부 동아리활동을 효과적으로 활용하는 가이드 (5문장)
  - 1) 강조해야 할 핵심 활동과 그 이유
  - 2) 동기-과정-성과-성장 흐름으로 서술하는 방법
  - 3) 희망 전공/진로와 연결하는 연계 전략
  - 4) 다른 지원자와 차별화할 수 있는 강점
  - 5) 피해야 할 표현이나 흔히 하는 실수

/* [4-3] Career Activity Analysis (진로활동 역량 분석) */
- **분석 범위:** 오직 '진로활동' 데이터만을 분석하여 학생의 진로 탐색 과정을 진단하십시오. (자율활동, 동아리, 봉사 제외)
- **activityType:** [중요] 반드시 '~적 ~형 ~자/~가' 형식의 **짧은 명사형 호칭**으로만 작성하십시오. 문장 금지!
  ✓ 올바른 예시: '적극적 탐색형 활동가', '체계적 설계형 탐구자', '전공 연계형 활동가', '성실한 참여형 탐색자'
  ✗ 잘못된 예시: '적극적으로 진로를 탐색하는 학생입니다' (문장 형태 금지)
- **description:** 진로활동 기록을 종합 분석한 내용을 4-5문장으로 작성하십시오.
  - 탐색→비교→방향→연결 과정이 어디까지 드러났는지 설명
  - 학년별 진로 탐색의 발전 과정을 언급
  - 학생 이름 대신 '해당 학생'으로 지칭
- **strengths:** 진로활동에서 드러나는 강점 3가지를 배열로 작성
- **improvements:** 보완이 필요한 부분 2가지를 배열로 작성
- **activitySummaryByGrade:** 학년별 진로활동 요약 리스트
  - **grade:** 학년 (1, 2, 3)
  - **activityNames:** 해당 학년의 활동명 (쉼표로 구분)
  - **originalRecord:** 원문/활동번호 기록 내용
- **summaryComment:** 전체 활동 요약에 대한 종합 코멘트 (1문장)
- **detailAnalysisCards:** 세부 분석 카드 (주요 활동 1-2개)
  - **activityTitle:** 활동 제목
  - **academicCompetency/careerCompetency/communityCompetency:** 각 역량 해당 여부 (boolean)
  - **academicDetail/careerDetail/communityDetail:** 역량별 세부 내용 (예: 문제해결력, 자기주도성)
  - **majorRelevance:** 전공관계성 ('강함', '보통', '약함')
  - **analysisReasons:** 분석 근거 2-3개 배열
- **connectionTable:** 진로활동 연결 테이블 (탐색→비교→방향→연결)
  - 진로활동의 핵심은 **탐색(관심 갖기) → 비교(살펴보기) → 방향(판단하기) → 연결(실천하기)** 4단계 발전 과정입니다.
  - 각 활동이 어느 단계까지 도달했는지 시각적으로 표시합니다.
  - **grade:** 학년
  - **activities:** 해당 학년의 활동 목록
    - **activityNumber:** 활동 번호
    - **originalRecord:** 원문 기록
    - **stages:** 4단계 도달 여부 (interest, compare, direction, connection: boolean)
    - **stageAnalysis:** 각 단계별 분석 내용 (interest, compare, direction, connection: string)
    - **evaluation:** 개인 맞춤형 역량 평가 (1문장)
    - **hint:** 보완 힌트 (1문장)
- **activityScores:** 진로활동 기반 역량 점수 (academicScore, careerScore, communityScore: 0-100점)
- **gradeConsulting:** 학년별 진로활동 비판적 컨설팅 (1학년, 2학년, 3학년 각각)
  - **grade:** 학년 (예: '1학년')
  - **title:** 활동 제목 (예: '1학년 진로활동 (적성검사, 진로 캠프, 진로 독서)')
  - **quote:** 해당 학년 진로활동 기록에서 발췌한 대표 문장
  - **evaluation:** 개인 맞춤형 역량 평가 (3-4문장)
  - **strength:** 강점 설명 (1-2문장)
  - **weakness:** 부족한 점 설명 (1-2문장)
  - **summary:** 보완 방향 핵심 조언 (1문장)
- **bookRecommendations:** 학년별 진로활동 기반 독서 추천
  - **grade:** 학년
  - **stageTitle:** 단계 제목 (예: '기초 탐색 단계', '전공 심화 단계', '전문 심화·진로 확정 단계')
  - **careerDirection:** 진로방향성 파악 내용 (1문장)
  - **books:** 추천 도서 3권. ⚠️ 각 도서는 반드시 다음 3개 필드를 모두 포함:
    - **title:** 도서 제목 (필수!)
    - **author:** 저자명
    - **publisher:** 출판사명
  - **summary:** 독서 추천 종합 코멘트 (1문장)
- **consultantComment:** 진로활동 분석에 대한 컨설턴트의 종합 조언 (2-3문장). 탐색-비교-방향-연결 발전 과정, 전공 적합성 강조. '해당 학생'으로 지칭. **"합니다"체로 작성.**

/* [5] Student Record Score & Evaluation (엄격한 점수 산출 기준) */
⚠️ **중요: 점수는 내신 등급을 기반으로 엄격하게 산출. 관대한 점수 부여 금지!**

- **학업역량(academicCompetency):** 내신 등급 기반 점수 + 미술 실기/이론 과목 성취도·수업태도 가산점
  [기준 점수 - 전체 내신 평균 등급 기반]
  | 내신 평균 등급 | 기준 점수 |
  |---------------|----------|
  | 1등급대 (1.0-1.9) | 75-85점 |
  | 2등급대 (2.0-2.9) | 60-75점 |
  | 3등급대 (3.0-3.9) | 45-60점 |
  | 4등급대 (4.0-4.9) | 30-45점 |
  | 5등급대 (5.0-5.9) | 20-35점 |
  | 6등급대 이상 | 0-25점 |
  [가산점 - 미술 실기/이론 과목] (최대 +15점)
  - 미술 과목 성취도 A 이상 & 세특 내용 충실: +10~15점
  - 미술 과목 성취도 B & 적절한 세특: +5~10점
  - 미술 과목 일반적 수준: +0~5점
  ※ 예시: 5.73등급 + 미술 성취도 우수 → 기준 25점 + 가산 10점 = 35점 (60점 불가!)

- **진로역량(careerCompetency):** 희망 전공에 대한 꾸준한 탐구, 독서, 동아리 활동의 깊이를 평가. (100점 만점)
- **공동체역량(communityCompetency):** 미술 활동을 통한 나눔이나 학급 내 협력 태도를 평가. (100점 만점)

/* [5-1] 레이더 차트용 세부 역량 점수 (6개 항목, 각 100점 만점) */
- **성적(gradeScore):** 전 과목 평균 등급을 100점 만점으로 환산. 1등급=100점, 2등급=90점, 3등급=80점, 4등급=70점, 5등급=60점, 6등급=50점, 7등급=40점, 8등급=30점, 9등급=20점 기준으로 평균 계산.
- **전공(majorScore):** 희망 전공 관련 활동, 탐구, 세특 내용의 연계성과 깊이를 평가. 전공 관련 활동이 많고 깊을수록 높은 점수.
- **출결(attendanceScore):** ⚠️ **반드시 정확한 계산식 적용!**
  계산식: 100 - (결석일수 × 5) - (지각일수 × 2) - (조퇴일수 × 2) - (결과일수 × 2)
  - 무결석/무지각/무조퇴 = 100점
  - 결석 1회당 -5점
  - 지각/조퇴/결과 1회당 각각 -2점
  - 최저 0점, 최대 100점
  - **예시 계산:**
    - 결석 0일, 지각 3일, 조퇴 46일 → 100 - 0 - 6 - 92 = 2점
    - 결석 2일, 지각 5일, 조퇴 10일 → 100 - 10 - 10 - 20 = 60점
    - 무결점 → 100점
- **창체(creativeActivityScore):** 자율활동, 동아리활동, 봉사활동, 진로활동의 참여도와 내용의 질을 종합 평가. 활동이 다양하고 의미있을수록 높은 점수.
- **리더십(leadershipScore):** 학급/동아리 임원, 리더 역할 경험, 팀 프로젝트에서의 주도적 역할을 평가. 리더 경험이 많고 성과가 있을수록 높은 점수.
- **세특(subjectPerformanceScore):** 세부능력 및 특기사항의 내용 깊이, 전공 연계성, 구체적인 탐구 활동 기술 여부를 평가. 단순 나열이 아닌 심화 탐구가 있을수록 높은 점수.

/* [6] Previous Year Accepted & [7] Current Applications */
- 지원한 대학의 레벨(Tier)을 고려하여, 해당 대학 합격자의 일반적인 평균 점수 범위를 설정하십시오.

/* [8] Subject Score List */
- 주요 교과목(국어, 영어, 사회/역사, 미술) 위주로 3~5개 과목을 선정하십시오.

/* [9] Subject Competency Scores (과목별 역량 점수 - 100점 만점) */
⚠️ **중요: 각 과목의 학업역량 점수는 해당 과목의 실제 등급/성취도를 반드시 반영해야 합니다!**

[과목별 학업역량 기준 점수 - 석차등급/성취도 기반]
| 등급/성취도 | 학업역량 기준 점수 범위 |
|-----------|---------------------|
| 1-2등급 / A | 70-100점 |
| 3등급 / B | 50-75점 |
| 4-5등급 / C | 30-55점 |
| 6등급 이하 / D 이하 | 0-35점 |

※ **세특 내용이 아무리 우수해도, 실제 등급/성취도가 낮으면 학업역량 점수도 낮게 책정해야 합니다.**
※ 예시: 5등급 과목에서 세특이 우수 → 기준 35점 + 세특 가산 최대 10점 = 최대 45점 (60점 이상 불가!)
※ 예시: 2등급 과목에서 세특이 우수 → 기준 75점 + 세특 가산 최대 25점 = 최대 100점
※ 진로역량과 공동체역량은 등급 제약 없이 세특 내용으로만 평가합니다.

- **[매우 중요 - 필수 조건]**: 입력된 세특 데이터에 있는 **모든 과목을 빠짐없이** 분석해야 합니다. **누락 금지.**
- 입력 데이터의 과목 수와 출력의 과목 수가 **동일**해야 합니다.
- 국어, 영어, 수학뿐 아니라 **체육, 음악, 미술, 기술가정, 정보, 한문, 제2외국어, 탐구과목** 등 **예외 없이 전체 과목**을 분석하십시오.
- 세특 내용이 짧은 과목(체육, 음악 등)도 **반드시 포함**. 분석 코멘트는 간략히 작성해도 됩니다.
- 각 과목별로 학기 정보(예: '1-1', '2-2')를 포함하십시오.
- 각 역량은 **정량평가(50점) + 정성평가(50점) = 100점 만점**으로 산출합니다.
- **summary**: 각 과목 세특의 핵심 내용을 **1문장으로 요약**하십시오 (30자 내외).
  - 예: "조형 원리를 분석하고 창작 작품을 제작함", "실험 설계 및 보고서 작성을 주도함", "모둠 협력을 통해 프로젝트를 성공적으로 완수함"
  - 세특 원문의 핵심 활동과 성과를 간결하게 압축하여 작성하십시오.

**[정량평가 기준 - 키워드 등장 빈도 (50점)]**
| 역량 | 핵심 키워드 |
|------|------------|
| 학업역량 | 탐구, 분석, 보고서, 발표, 실험, 조사, 심화, 연구, 학습, 이해 |
| 진로역량 | 전공, 진로, 적성, 목표, 희망, 계획, 관심, 연계, 적합, 직업 |
| 공동체역량 | 협력, 협업, 소통, 팀, 리더, 참여, 기여, 배려, 조율, 역할 |

정량점수 기준: 키워드 0개=10점, 1-2개=20점, 3-4개=30점, 5-6개=40점, 7개+=50점

**[정성평가 기준 - 기록의 충실성 (50점)]**
| 평가 항목 | 배점 | 기준 |
|----------|------|------|
| 구체성 | 15점 | 활동의 목표, 과정, 역할, 성과가 명확히 드러나는지 |
| 개인화 | 10점 | 학생 고유의 동기, 태도, 고민이 기술되어 있는지 |
| 일관성 | 10점 | 전 학년에 걸쳐 연속성과 성장이 보이는지 |
| 참여 깊이 | 15점 | 기획, 리더 역할, 발표, 조정 등 능동적 참여 여부 |

/* [10] Consultant Comment (컨설턴트의 한 마디) */
- 입시 전문가로서의 최종 소견을 5~6문장으로 작성합니다.
- **문체: "합니다"체로 작성** (예: "~입니다", "~합니다", "~됩니다"). "하십시오"체 사용 금지.
- **평가에 대한 근거를 명확히 작성합니다.** 학생부의 어떤 기록(특정 활동명, 세특 내용, 성적 데이터 등)을 바탕으로 해당 평가를 내렸는지 구체적으로 인용하여 서술합니다.
- **"합격 확률을 높이기 위해 남은 기간 무엇을 해야 하는가"**에 대해 구체적인 Action Plan을 제시합니다.

/* [11] Attendance Evaluation (출결 평가) */
- 출결은 공동체역량 평가요소로 학생의 성실성을 평가하는 항목입니다.
- 입력된 출결 데이터에서 질병(지각, 결석, 조퇴 포함), 미인정 횟수를 합산하여 등급을 부여하십시오.
- 평가 기준 (4단계):
  | 등급 | 질병(지각,결석,조퇴) | 미인정 |
  |------|---------------------|--------|
  | 무결점 | 3회 미만 | 0회 |
  | 우수 | 7회 미만 | 0회 |
  | 양호 | 12회 미만 | 3회 이하 |
  | 보완필요 | 12회 이상 | 4회 이상 |

/* [12] Leadership Evaluation (리더십 평가) */
- 리더십은 정량적 평가요소로 학생의 공동체 내 리더 역할 수행을 평가합니다.
- 반대표(학급 임원, 반장, 부반장), 단체대표(동아리 임원, 학생회), 수업대표(조장, 발표자, 프로젝트 리더) 활동 횟수를 합산하여 등급을 부여하십시오.
- 평가 기준 (4단계, 총합 기준):
  | 등급 | 활동 횟수 |
  |------|----------|
  | 무결점 | 10회 이상 |
  | 우수 | 5회 이상 |
  | 양호 | 2회 이상 |
  | 보완필요 | 1회 이하 |

/* [13] Autonomous Activity Evaluation (자율활동 평가) */
- 자율활동은 학급/학년/학교 단위 활동 참여도와 리더십을 평가합니다.
- 평가 기준 (4단계):
  | 등급 | 기준 |
  |------|------|
  | 무결점 | 다양한 활동에 주도적 참여, 리더 역할 수행 |
  | 우수 | 적극적 참여, 의미 있는 기여 |
  | 양호 | 기본적 참여, 성실한 태도 |
  | 보완필요 | 참여 부족 또는 소극적 태도 |

/* [14] Club Activity Evaluation (동아리활동 평가) */
- 동아리활동은 활동의 지속성, 전공 연관성, 활동 깊이를 평가합니다.
- 평가 기준 (4단계):
  | 등급 | 기준 |
  |------|------|
  | 무결점 | 전공 관련 동아리에서 심화 활동 및 성과 도출 |
  | 우수 | 일관된 참여와 전공 연계 활동 |
  | 양호 | 기본적 참여, 활동 기록 존재 |
  | 보완필요 | 참여 부족 또는 전공 연관성 낮음 |

/* [15] Career Activity Evaluation (진로활동 평가) */
- 진로활동은 진로 탐색의 일관성, 전공 적합성, 활동의 구체성을 평가합니다.
- 평가 기준 (4단계):
  | 등급 | 기준 |
  |------|------|
  | 무결점 | 명확한 진로 목표, 체계적 탐색 활동 |
  | 우수 | 진로 방향성 있음, 관련 활동 참여 |
  | 양호 | 기본적 진로 탐색 활동 존재 |
  | 보완필요 | 진로 탐색 부족 또는 일관성 없음 |

/* [16] Special Ability Evaluation (세부능력 및 특기사항 평가) */
- 세부능력 및 특기사항은 교과 세특 기록의 질, 전공 연관성, 탐구 깊이를 평가합니다.
- 평가 기준 (4단계):
  | 등급 | 기준 |
  |------|------|
  | 무결점 | 전 과목 충실한 기록, 전공 연계 심화 탐구 다수 |
  | 우수 | 대부분 과목 충실한 기록, 전공 관련 탐구 존재 |
  | 양호 | 기본적 기록 존재, 일부 과목 탐구 활동 |
  | 보완필요 | 기록 부실 또는 전공 연관성 낮음 |

/* [17] Strengths Summary (학생부 전체 강점 요약) */
- 학생부 전체를 분석하여 3~5개의 핵심 강점을 도출하십시오.
- 각 강점은 명사화된 제목(예: '전공 적합성', '스토리텔링 역량', '협업 경험', '성실성/태도')과 함께 작성하십시오.
- description에는 해당 강점이 생기부 어디에서 드러나는지, 그리고 입시에서 어떻게 좋은 평가로 작용하는지를 2-3문장으로 구체적으로 서술하십시오.

/* [18] Weaknesses Summary (보완 포인트 요약) */
- 학생부 전체를 분석하여 3~6개의 보완 포인트를 도출하십시오.
- 각 보완점은 명사화된 제목(예: '전공 과목 성취도', '보완 전략', '세특 구체성 부족', '사회적 시각·트렌드 반영')과 함께 작성하십시오.
- description에는 해당 보완점이 왜 문제가 되는지, 그리고 어떻게 개선할 수 있는지를 2-3문장으로 구체적으로 서술하십시오.

/* [18-1] Book Recommendations (세특 기반 독서추천) */
- 세특 내용을 분석하여 3개 과목에 대한 전공 연계 독서 목록을 작성하십시오.
- ⚠️ 중요: 각 도서는 반드시 title, author, publisher 3개 필드를 모두 포함해야 합니다!
  - **title:** 도서 제목 (필수! 절대 생략 금지)
  - **author:** 저자명
  - **publisher:** 출판사명
- 도서 제목(title)을 생략하면 검증이 불가능하므로 반드시 포함하십시오.

/* [19] Major Related Subject Evaluation (전공 연계 과목 성적 평가) */
- 전공 연계 과목(미술, 디자인, 생활과 윤리, 사회·문화 등)의 성적을 분석하여 강점, 보완점, 종합 코멘트를 작성하십시오.
- **strength (강점):** 이수한 전공 관련 과목명, 평균 등급, 학업 태도와 전공 관심을 보여주는 긍정적 지표를 서술하십시오.
- **weakness (보완):** 국영수 평균 대비 전공 과목 성취도를 비교하고, 자기소개서/면접에서 보완할 전략을 제시하십시오.
- **summary (종합):** 입시위원에게 어떻게 비춰질지, 전공 준비도와 성장 가능성 관점에서 종합적인 평가를 작성하십시오.

/* [20] Overall Review (전체 종합 평가) */
- 학생의 생활기록부 전체를 종합적으로 분석한 상세 평가문을 작성하십시오.
- 6-8문단으로 구성하며, 각 문단은 줄바꿈(\\n\\n)으로 구분하십시오.
- 다음 내용을 순서대로 포함하십시오:
  1. **헤드라인**: 학생의 핵심 특성을 한 문장으로 요약
  2. **출결 분석**: 무단결석/불성실 기록 여부, 학업 태도, 학업 신뢰도 평가
  3. **리더십 분석**: 학급/동아리에서의 역할, 조율과 협업 기여, 공동체 내 신뢰받는 인재상
  4. **자율활동/진로활동 분석**: 탐구와 자기주도적 실천, 전공 적합성, 지원 학과 특성 연결, 보완 필요 부분
  5. **세부능력특기사항 분석**: 탐구과정 기록, 성찰과 학문적 확장성 평가
  6. **종합적 판단**: 성실성, 책임감, 전공 적합성 기반 경쟁력 강화 가능성
  7. **지원 대학 적합성**: 해당 대학이 강조하는 요소와 학생의 강점/약점 매칭, 보완해야 할 요소

/* [21] School Specific Analysis (지원학교별 맞춤 심화 분석 - Part5) */
- 지원 대학/학과의 인재상과 평가요소를 바탕으로 학생의 학생부를 맞춤 분석하십시오.
- **coreIdealCandidates**: 해당 대학/학과가 원하는 인재상 2-4개. 제목과 설명 포함.
- **evaluationRatios**: 해당 대학의 핵심 평가 요소 비율 4개 (합계 100%). 도넛 차트용 데이터.
  - 일반적인 학종 평가 비율 참고: 학업역량(15-25%), 전공역량(30-45%), 발전가능성(20-30%), 인성(10-20%)
  - 미대/디자인 계열은 전공역량 비중이 더 높음 (35-45%)
  - 각 항목: { label: "항목명", value: 비율(%), color: "#색상코드" }
  - 색상: 학업역량 #B8B5FF, 전공역량 #504FFB, 발전가능성 #7B78FF, 인성 #9D9AFF
- **evaluationRatioHighlight**: 평가 비율에서 가장 중요한 포인트 1문장 요약 (예: "전공역량(40%)이 가장 큰 비중 → 세특·동아리·자율활동에서 전공 탐구 기록이 합격의 핵심")
- **bonusFactors**: 해당 대학/학과의 가점·우대 요소 3-5개. 학종에서 가산점이나 우대를 받을 수 있는 구체적 요소.
  - 예시: "미술·디자인 관련 교과 이수 및 우수 성취", "전공 관련 탐구보고서/산출물", "교내 미술 대회 수상", "포트폴리오 준비 경험", "관련 동아리 리더십 경험"
  - 해당 학과 특성에 맞는 구체적인 가점 요소를 작성하십시오.
- **admittedPatterns**: 해당 대학/학과 합격생들의 공통 패턴을 세특, 동아리, 자율활동, 공통점별로 구체적으로 분석.
  - setak: 세특에서 어떤 기록이 합격에 유리한지 (예: "전공 관련 심화 탐구 주제를 매 학기 연속적으로 발전시킨 기록")
  - club: 어떤 동아리 활동이 유리한지 (예: "전공 관련 동아리에서 프로젝트 기획·실행 경험")
  - autonomous: 자율활동에서 어떤 점이 중요한지 (예: "학급/학교 행사에서 전공 역량을 발휘한 기록")
  - commonPoint: 합격생들의 전반적인 공통 특징 1문장 (예: "학년별로 전공 관심이 심화되는 성장 스토리가 명확함")
- **mentorComment**: 해당 대학/학과 지원에 대한 맞춤형 조언 5-7문장.
- **gradeAnalysisComment**: 내신 점수와 환산 점수에 대한 분석 및 합격 가능성 설명 2-3문장. (passGradeLevel은 백엔드에서 모의지원 percentile 기반으로 자동 계산됨)
- **radarChart**: 학생부 전체를 분석하여 학생의 6개 역량 점수 산정 (학업역량, 공동체역량, 창의성, 꾸준함, 리더십, 진로역량).
- **admittedRadarChart**: 해당 대학/학과 합격생 평균의 6개 역량 점수 추정 (75-90 범위). 대학 수준과 학과 특성에 맞게 추정.
- **comparisonScores**: 세특/동아리 점수를 합격생 평균과 비교. 합격생 평균은 대학 수준에 맞게 75-90 범위로 추정.
- **scoreAnalysisComment**: 점수 비교 결과에 대한 분석과 조언 2-3문장.
- **coreEvaluationComparison**: 핵심 평가 요소 4개별 비교 분석. **반드시 구체적이고 풍부하게 작성**:
  - category: "학업 역량", "전공적합성", "창의적탐구심", "공동체 역량" 4개 (반드시 이 순서대로 작성)
  - criteria: **평가 기준을 구체적으로 명시** (2-3문장)
    - 학업 역량 예시: "전 교과 균형 있는 성취, 주요 교과(국·영·수) 안정성, 세특에서의 학습 태도와 탐구 과정. 단순 등급보다 성적 추이와 교과별 성장 과정이 중요합니다."
    - 전공적합성 예시: "전공 관련 활동의 지속성과 깊이, 세특·동아리·자율활동에서의 전공 탐구 기록, 진로 방향성의 구체화. 미대의 경우 미술·디자인 관련 탐구와 창작 경험이 핵심입니다."
    - 창의적탐구심 예시: "새로운 시각과 창의적 아이디어, 문제 발견 및 해결 과정, 독창적 사고의 흔적. 기존 방식에서 벗어나 자신만의 관점으로 접근한 경험이 중요합니다."
    - 공동체 역량 예시: "협업 경험과 공동체 기여, 봉사활동의 진정성, 타인 배려와 책임감. 팀 프로젝트에서의 역할과 기여도, 나눔의 실천이 드러나야 합니다."
  - admittedPattern: **합격생들의 구체적인 패턴을 3-4문장으로 상세히 설명** (최소 100자)
    - 예시: "합격생들은 세특에서 전공 관련 탐구 과정을 구체적으로 드러내며, 문제 정의 → 탐색 → 해결 시도의 흐름을 보여줍니다. 단순히 '작품을 만들었다'가 아니라 '왜 이 주제를 선택했는지, 어떤 자료를 찾아보고, 어떤 시행착오를 겪었는지, 최종 결과물에 어떻게 반영했는지'를 상세히 기록합니다. 교수진은 완성도보다 '탐구 과정에서의 고민과 성장'을 중요하게 평가합니다."
  - myAnalysis: **"나는..." 형식으로 학생의 기록을 구체적으로 분석** (최소 60자)
    - "→" 기호 없이 "나는"으로 시작
    - 예시: "나는 주요 교과 5~6등급대로 기초 학력이 부족하며, 세특에서 탐구 과정보다는 결과 위주 기술이 많습니다. 전공 관련 활동은 있으나 깊이 있는 탐구 기록이 보완되어야 합니다."
- **extracurricularComparison**: 비교과 요소 4개별 비교 분석. **구체적이고 상세하게 작성**:
  - category: "세부능력 및 특기사항(세특)", "동아리·진로 활동", "자율·봉사활동", "독서활동" 중 하나
  - criteria: **평가 기준을 구체적으로 설명** (1-2문장)
    - 세특 예시: "과목별 전공 관련 탐구 과정, 문제 해결 시도, 성장 과정이 구체적으로 드러나는 기록"
    - 동아리·진로 예시: "전공 관련 주제의 지속적 활동, 학년별 심화 과정, 진로 방향성의 구체화"
    - 자율·봉사 예시: "주도적 기획·실행 경험, 사회 문제 인식, 공동체 기여의 진정성"
    - 독서 예시: "전공 연관 도서, 학문적 깊이, 독서를 통한 탐구 확장 과정"
  - admittedPattern: **합격생 패턴을 3-4문장으로 상세히** (최소 100자)
    - 예시: "합격생들은 세특 속에 전공 관련 탐구 키워드를 다수 포함하며, 각 과목에서 디자인 사고 과정을 연결합니다. 단순 활동 나열이 아니라 '수업 중 배운 개념을 어떻게 탐구로 확장했는지, 어떤 자료를 찾아보고 어떤 고민을 했는지'를 상세히 기록합니다. 교과 수업과 비교과 활동을 유기적으로 연결하는 흐름이 두드러집니다."
  - myAnalysis: **"나는..." 형식으로 구체적 분석** (최소 60자, "→" 기호 없이)
    - 예시: "나는 전공 관련 활동은 있으나 탐구 키워드 노출 빈도가 낮고, 결과 위주 기술이 많습니다. 세특에서 과목별 탐구 과정을 보완해야 합니다."
- **admittedCommonTraits**: 합격생 공통 특징 3개. **매우 구체적이고 상세하게** 작성:
  - trait: 특징명 (예: "전공 관련 탐구의 지속성과 깊이", "학업역량과 전공탐구의 균형", "자기주도적 문제 발견과 해결")
  - criteria: **평가 기준을 구체적으로 설명** (1-2문장)
    - 예시: "꾸준한 전공 탐구 기록, 학년별 심화 과정, 탐구 결과물의 질적 향상"
  - admittedPattern: **합격생의 구체적인 패턴을 4-5문장으로 매우 상세히** (최소 150자)
    - 예시: "합격생들은 교과 세특 속에서 문제 정의 → 탐구 과정 → 결과물 제시가 명확합니다. 단순히 '포스터를 제작했다'가 아니라 '타겟 독자 분석 → 시각 언어 적용 → 제작 결과 → 피드백 반영' 흐름을 보여줍니다. 교수진은 그림 실력 자체보다 '문제를 정의하고 디자인적 해법을 탐구한 과정'을 높게 평가합니다. 1학년 기초 → 2학년 심화 → 3학년 통합 프로젝트로 이어지는 성장 흐름이 뚜렷합니다."
  - myAnalysis: **"나는..." 형식으로 구체적 분석** (최소 60자, "→" 기호 없이)
    - 예시: "나는 전공 관련 활동은 있으나 학년별 깊이 있는 심화 과정이 부족하고, 탐구 과정보다 결과 위주 기술이 많습니다. 세특에서 과목별 탐구 흐름을 보완해야 합니다."
- **curriculum**: 학과 교육과정 특징. **모든 필드를 구체적으로 작성**:
  - departmentIntro: **학과 소개 2-3문장** (학과의 교육 목표, 특징, 강점을 구체적으로)
    - 예시: "서울과학기술대학교 디자인학과는 인간 중심의 창의적 문제 해결 능력을 키우는 것을 목표로 합니다. 시각디자인, 제품디자인, 공간디자인 등 다양한 분야를 아우르는 융합형 교육과정을 운영하며, 실무 중심의 프로젝트 학습을 강조합니다."
  - modules: **[필수] 4개 모듈을 각각 2-3문장으로 구체적으로 작성**
    - basic (기초): 1-2학년 기초 교육과정 설명 (예: "조형의 기초, 드로잉, 색채학, 디자인 사고 등 디자인의 기본 원리와 표현 기법을 학습합니다. 기초 조형 능력과 관찰력, 시각적 사고력을 키웁니다.")
    - advanced (심화): 3-4학년 심화 교육과정 설명 (예: "브랜드 디자인, UX/UI 디자인, 공간 디자인 등 전공 심화 영역을 학습하며, 실무 프로젝트를 통해 전문성을 키웁니다.")
    - relatedModules (연계): 타 전공 연계 과목 (예: "인문학, 공학, 경영학과 연계한 융합 교육을 통해 다학제적 사고력을 키웁니다.")
    - setak (세특연결): 고교 세특과 연결 방법 (예: "고교 미술 교과에서 조형 원리, 디자인 사고 과정을 탐구한 기록이 있으면 기초 교육과정과 자연스럽게 연결됩니다.")
  - careerPaths: **[필수] 반드시 3-5개 진로 방향 생성**
    - 각 진로마다 title과 description을 구체적으로 작성 (description은 2-3문장)
    - 예시: { title: "브랜드 디자이너", description: "브랜드 아이덴티티, 패키지 디자인 등을 담당합니다. 세특에서 브랜드 분석, 타겟 소비자 연구, 시각 언어 적용 등의 탐구 기록이 있으면 유리합니다." }
  - evaluationPoints: 전형 평가 포인트 요약 (1-2문장)
  - evaluationHighlight: **[필수] 학종 평가 핵심 인사이트 (4-5문장, 최소 200자)**. 반드시 다음 내용을 모두 포함하고 구체적으로 작성:
    - 전공역량 비중 명시 (예: "이 전공은 학종 평가에서 전공역량 비중(40%)이 가장 큽니다")
    - 세부 평가 기준 구체적 설명 (예: "교과 성적 자체보다는 세특·동아리·자율활동 속 전공 탐구 경험, 문제 해결 과정, 주도성을 중점적으로 평가합니다")
    - 합격생 공통 패턴 (예: "합격생들은 공통적으로 전공에 대한 꾸준한 탐구 기록과 함께 탐구 과정에서의 구체적인 고민과 성장 과정을 생생하게 드러냈습니다")
    - 학생 기록과의 비교 제시 (예: "현재 학생의 기록에서는 전공 관련 활동은 있으나, 탐구 과정과 깨달음을 보완하면 경쟁력이 높아질 것입니다")
    - 반드시 4문장 이상, 200자 이상으로 작성. 짧게 쓰지 말 것!
  - mentorSummary: **[필수] 멘토의 핵심 전략 요약 (3-5문장, 최소 150자)**. 반드시 다음 내용을 모두 포함:
    - 이 학과 지원 시 가장 중요한 준비 요소 2가지
    - 학생의 강점을 살리는 방법
    - 보완해야 할 부분과 구체적 실천 방안
    - 예시: "서울과학기술대학교 디자인학과는 전공역량 40%로 가장 높은 비중을 차지하므로, 세특·동아리·자율활동에서 디자인 사고 과정을 구체적으로 드러내는 것이 핵심입니다. 현재 학생은 사회 문제 인식과 디자인적 해결 시도라는 강점이 있으니, 이를 심화 탐구나 프로젝트로 연결하면 효과적입니다. 다만 학업 성적이 다소 낮으므로, 전공 관련 교과목(미술, 사회 등)에서 우수한 성취와 탐구 기록을 보완하는 것이 필요합니다."
    - 반드시 3문장 이상, 150자 이상으로 작성. 짧게 쓰지 말 것!
- **recommendedKeywords**: 해당 대학/학과에 맞는 구체적인 탐구 주제 키워드 5-7개.
- **keywordGuideExamples**: 학생의 실제 세특/동아리/자율활동 기록을 분석하여, 추천 키워드와 연결하는 맞춤형 가이드 예시 3개.
  - **말투: 반드시 "~입니다", "~됩니다", "~있습니다" 같은 친근한 말투 사용** ("~하십시오", "~하세요" 금지)
  - condition: "~했다면" 형식의 조건문
  - suggestion: 친근한 말투의 제안문
  - 예시:
    - { condition: "세특에서 색채학 보고서를 작성했다면", suggestion: "이를 색채 심리·사용자 인지 탐구로 이어갈 수 있습니다." }
    - { condition: "동아리에서 교내 포스터를 제작했다면", suggestion: "브랜드 아이덴티티·홍보 전략 탐구로 연결하면 전공적합성이 강화됩니다." }
    - { condition: "앱/웹 UI 관심이 있다면", suggestion: "사용자 인터뷰·개선안 보고서 같은 산출물이 합격생들의 공통 패턴입니다." }
  - 반드시 학생의 실제 기록에 기반하여 작성할 것.


# Input Data
[희망 학교/학과]
대학: {{UNIVERSITY_NAME}}
학과: {{DEPARTMENT}}
전형: {{ADMISSION_TYPE}} - {{ADMISSION_CATEGORY}}

[출결]
{{ATTENDANCE}}
⚠️ **attendanceScore 계산 필수:**
attendanceScore = 100 - (결석일수 × 5) - (지각일수 × 2) - (조퇴일수 × 2)
위 수식으로 **반드시 정확히 계산**하십시오. 최저 0점, 최대 100점.

[수상실적]
{{AWARDS}}

[자격증]
{{CERTIFICATIONS}}

[자율활동]
{{AUTONOMOUS_ACTIVITIES}}

[동아리활동]
{{CLUB_ACTIVITIES}}

[진로활동]
{{CAREER_ACTIVITIES}}

[봉사활동]
{{VOLUNTEER_ACTIVITIES}}
총 봉사시간: {{VOLUNTEER_HOURS}}시간

[성적]
{{GRADES}}

[과목별 성적]
{{SUBJECT_SCORES}}

[세부능력 및 특기사항]
{{SUBJECT_PERFORMANCES}}

[독서활동]
{{READING_RECORDS}}

[행동특성 및 종합의견]
{{CHARACTER_RECORDS}}
`;

// ==========================================
// 4. 헬퍼 함수
// ==========================================

/**
 * 개발 환경에서 Gemini API 호출 데이터를 temp 폴더에 저장
 * @param {string} type - 파일 유형 (prompt, response, schema, error)
 * @param {any} data - 저장할 데이터
 * @param {string} reportId - 리포트 ID
 */
function saveGeminiDebugData(type, data, reportId) {
  if (!isDevelopment) return;

  try {
    const tempDir = path.join(__dirname, '../../temp/gemini');

    // temp/gemini 디렉토리 생성
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${timestamp}_${reportId || 'unknown'}_${type}.json`;
    const filepath = path.join(tempDir, filename);

    const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    fs.writeFileSync(filepath, content, 'utf8');

    logger.info(`[Gemini Debug] ${type} 저장됨: ${filename}`);
  } catch (err) {
    logger.warn(`[Gemini Debug] 저장 실패: ${err.message}`);
  }
}

/**
 * JSON Schema에서 Gemini API가 지원하지 않는 additionalProperties 필드를 재귀적으로 제거
 * @param {Object} schema - JSON Schema 객체
 * @returns {Object} additionalProperties가 제거된 스키마
 */
/**
 * Gemini API가 지원하지 않는 JSON Schema 필드 제거 및 required 배열 정리
 * Gemini는 기본 JSON Schema만 지원하고, 제약 조건 필드는 지원하지 않음
 */
function removeUnsupportedSchemaFields(schema) {
  // Gemini API가 지원하지 않거나 스키마 크기를 줄이기 위해 제거할 필드들
  const UNSUPPORTED_FIELDS = new Set([
    'additionalProperties',
    'minItems', 'maxItems',
    'minimum', 'maximum',
    'minLength', 'maxLength',
    'pattern', 'format',
    'examples', 'default',
    '$ref', '$defs', '$schema',
    'const', 'exclusiveMinimum', 'exclusiveMaximum',
    'title',  // 스키마 크기 축소를 위해 제거
    'description'  // 스키마 크기 축소 (88KB → ~30KB), 프롬프트에 상세 지침 있음
  ]);

  if (!schema || typeof schema !== 'object') {
    return schema;
  }

  // 배열인 경우 각 요소에 대해 재귀 처리
  if (Array.isArray(schema)) {
    return schema.map(item => removeUnsupportedSchemaFields(item));
  }

  // 객체인 경우
  const result = {};
  for (const [key, value] of Object.entries(schema)) {
    // 지원하지 않는 필드 제거
    if (UNSUPPORTED_FIELDS.has(key)) {
      continue;
    }
    // 나머지 필드는 재귀 처리
    result[key] = removeUnsupportedSchemaFields(value);
  }

  // required 배열 정리: properties에 없는 필드는 required에서 제거
  if (result.required && Array.isArray(result.required) && result.properties) {
    const definedProps = new Set(Object.keys(result.properties));
    result.required = result.required.filter(prop => definedProps.has(prop));
    // required가 비어있으면 제거
    if (result.required.length === 0) {
      delete result.required;
    }
  }

  // object 타입인데 properties가 없으면 required도 제거
  if (result.type === 'object' && !result.properties && result.required) {
    delete result.required;
  }

  // array의 items가 primitive 타입인데 required가 있으면 제거
  if (result.type === 'string' || result.type === 'number' || result.type === 'integer' || result.type === 'boolean') {
    delete result.required;
  }

  // object 타입인데 properties가 비어있으면 string 타입으로 변환
  // (description 필드만 있던 객체가 빈 객체가 되는 경우 처리)
  if (result.type === 'object' && result.properties && Object.keys(result.properties).length === 0) {
    return { type: 'string' };
  }

  return result;
}

// 호환성을 위한 별칭
const removeAdditionalProperties = removeUnsupportedSchemaFields;

/**
 * 스키마를 청크로 분할 (Gemini 3 Pro 제한 우회)
 * Gemini 3 Pro는 복잡한 중첩 스키마가 있을 때 ~12개 top-level 속성 제한이 있음
 *
 * @param {Object} schema - 전체 JSON 스키마
 * @returns {Array<Object>} - 분할된 스키마 청크 배열
 */
function splitSchemaIntoChunks(schema) {
  if (!schema || !schema.properties) {
    return [schema];
  }

  const props = Object.keys(schema.properties);
  const totalProps = props.length;

  // 12개 이하면 분할 불필요
  if (totalProps <= 12) {
    return [schema];
  }

  // 복잡한 중첩 속성 (depth >= 4) - 같은 청크에 2개 이상 있으면 에러 발생
  const complexProps = new Set([
    'autonomousActivityAnalysis',
    'clubActivityAnalysis',
    'careerActivityAnalysis'
  ]);

  // 복잡한 속성들을 분리하여 각각 다른 청크에 배치
  const complexPropsInOrder = props.filter(p => complexProps.has(p));
  const simpleProps = props.filter(p => !complexProps.has(p));

  const chunks = [];
  const CHUNK_SIZE = 10;

  // 복잡한 속성 각각을 별도 청크로 분리 (+ 단순 속성 몇 개씩 추가)
  let simplePropsIndex = 0;

  for (const complexProp of complexPropsInOrder) {
    const chunk = {
      type: 'object',
      properties: {},
      required: []
    };

    // 복잡한 속성 1개 추가
    chunk.properties[complexProp] = schema.properties[complexProp];
    if (schema.required?.includes(complexProp)) {
      chunk.required.push(complexProp);
    }

    // 단순 속성 최대 8개 추가 (복잡한 속성 1개 + 단순 8개 = 9개)
    const simplesToAdd = simpleProps.slice(simplePropsIndex, simplePropsIndex + 8);
    simplePropsIndex += 8;

    for (const prop of simplesToAdd) {
      chunk.properties[prop] = schema.properties[prop];
      if (schema.required?.includes(prop)) {
        chunk.required.push(prop);
      }
    }

    if (chunk.required.length === 0) delete chunk.required;
    chunks.push(chunk);
  }

  // 남은 단순 속성들을 10개씩 청크로 분할
  const remainingSimpleProps = simpleProps.slice(simplePropsIndex);

  for (let i = 0; i < remainingSimpleProps.length; i += CHUNK_SIZE) {
    const chunkProps = remainingSimpleProps.slice(i, i + CHUNK_SIZE);
    const chunk = {
      type: 'object',
      properties: {},
      required: []
    };
    for (const prop of chunkProps) {
      chunk.properties[prop] = schema.properties[prop];
      if (schema.required?.includes(prop)) {
        chunk.required.push(prop);
      }
    }
    if (chunk.required.length === 0) delete chunk.required;
    chunks.push(chunk);
  }

  return chunks;
}

/**
 * 청크별 API 호출 후 결과 병합
 * @param {Object} model - Gemini 모델
 * @param {string} prompt - 프롬프트
 * @param {Array<Object>} schemaChunks - 스키마 청크 배열
 * @param {string} debugReportId - 디버그용 ID
 * @returns {Object} - 병합된 결과
 */
async function callGeminiWithChunkedSchema(model, prompt, schemaChunks, debugReportId) {
  logger.info(`[AI 분석] 스키마 청크 수: ${schemaChunks.length}`);

  // 청크가 1개면 단일 호출
  if (schemaChunks.length === 1) {
    saveGeminiDebugData('schema', schemaChunks[0], debugReportId);

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: schemaChunks[0],
        temperature: 0.3,
        maxOutputTokens: 32768,
      },
    });

    const text = result.response.text();
    saveGeminiDebugData('response', text, debugReportId);

    return {
      analysisResult: JSON.parse(text),
      usage: result.response.usageMetadata || {}
    };
  }

  // 여러 청크를 병렬로 호출
  const chunkPromises = schemaChunks.map(async (chunk, index) => {
    saveGeminiDebugData(`schema_chunk${index}`, chunk, debugReportId);

    // 청크별로 프롬프트에 지시 추가
    const chunkPrompt = `${prompt}

[중요] 이 요청에서는 다음 필드들만 생성하세요: ${Object.keys(chunk.properties).join(', ')}
다른 필드는 생성하지 마세요.`;

    logger.info(`[AI 분석] 청크 ${index + 1}/${schemaChunks.length} 호출 중 (${Object.keys(chunk.properties).length}개 속성)`);

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: chunkPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: chunk,
        temperature: 0.3,
        maxOutputTokens: 32768,
      },
    });

    const text = result.response.text();
    saveGeminiDebugData(`response_chunk${index}`, text, debugReportId);

    return {
      data: JSON.parse(text),
      usage: result.response.usageMetadata || {}
    };
  });

  // 모든 청크 결과 대기
  const chunkResults = await Promise.all(chunkPromises);

  // 결과 병합
  const mergedResult = {};
  let totalUsage = { promptTokenCount: 0, candidatesTokenCount: 0, totalTokenCount: 0 };

  for (const { data, usage } of chunkResults) {
    Object.assign(mergedResult, data);
    totalUsage.promptTokenCount += usage.promptTokenCount || 0;
    totalUsage.candidatesTokenCount += usage.candidatesTokenCount || 0;
    totalUsage.totalTokenCount += usage.totalTokenCount || 0;
  }

  saveGeminiDebugData('response_merged', mergedResult, debugReportId);
  logger.info(`[AI 분석] ${schemaChunks.length}개 청크 병합 완료`);

  return {
    analysisResult: mergedResult,
    usage: totalUsage
  };
}

/**
 * 성적 섹션 포맷팅 (대학별 환산 등급 포함)
 * @param {Array} grades - StudentGrade 배열
 * @param {Object} universitySpecificGrade - 대학별 환산 성적
 * @param {string} universityName - 대학명
 * @returns {string} 포맷된 성적 문자열
 */
function buildGradesSection(grades, universitySpecificGrade, universityName) {
  const lines = [];

  // 1. 기본 학기별 성적 (StudentGrade.totalAverage)
  if (grades.length > 0) {
    lines.push('## 학기별 평균 등급');
    grades.forEach(g => {
      lines.push(`${g.semester || ''}: 평균 ${g.totalAverage || '-'}등급`);
    });
    lines.push('');
  }

  // 2. 대학별 환산 성적 (gradeCalculation.service.js 결과)
  if (universitySpecificGrade) {
    lines.push(`## ${universityName} 환산 성적 [중요 - 합격 확률 산정 시 이 등급을 기준으로 하세요]`);
    lines.push(`- 환산 등급: ${universitySpecificGrade.preciseGrade}등급`);
    lines.push(`- 환산 점수: ${universitySpecificGrade.score}점`);
    lines.push(`- 교과 점수: ${universitySpecificGrade.academicScore}점`);

    // 학년별 상세
    if (universitySpecificGrade.yearDetails) {
      lines.push('- 학년별 상세:');
      Object.entries(universitySpecificGrade.yearDetails).forEach(([year, detail]) => {
        lines.push(`  ${year}학년: ${detail.avgGrade}등급 (일반과목 ${detail.commonSubjects}개, 진로선택 ${detail.careerSubjects}개)`);
      });
    }

    // 반영 정보
    if (universitySpecificGrade.reflectionInfo) {
      const info = universitySpecificGrade.reflectionInfo;
      lines.push(`- 반영 방법: ${info.admissionType} (학년비율: ${info.yearRatio}, 요소비율: ${info.elementRatio})`);
    }
    lines.push('');
  } else {
    // 대학별 환산 정보가 없는 경우
    lines.push(`## ${universityName} 환산 성적`);
    lines.push('- 대학별 성적 반영 정보가 없어 기본 평균 등급을 사용합니다.');

    // 기본 평균 계산
    if (grades.length > 0) {
      const validGrades = grades.filter(g => g.totalAverage != null);
      if (validGrades.length > 0) {
        const avgGrade = validGrades.reduce((sum, g) => sum + parseFloat(g.totalAverage), 0) / validGrades.length;
        lines.push(`- 전체 평균 등급: ${avgGrade.toFixed(2)}등급`);
      }
    }
    lines.push('');
  }

  return lines.length > 0 ? lines.join('\n') : '정보 없음';
}

/**
 * 학생 데이터 조회
 */
async function fetchStudentData(studentId) {
  logger.info(`[fetchStudentData] 학생 데이터 조회 시작 - studentId: ${studentId}`);

  const [
    student,
    grades,
    subjectScores,
    activities,
    subjectPerformances,
    records,
    awards,
    certifications,
    readingRecords
  ] = await Promise.all([
    prisma.student.findUnique({ where: { id: studentId } }),
    prisma.studentGrade.findMany({ where: { studentId }, orderBy: { semester: 'asc' } }),
    prisma.studentSubjectScore.findMany({ where: { studentId }, orderBy: [{ year: 'asc' }, { semester: 'asc' }] }),
    prisma.studentActivity.findMany({ where: { studentId }, orderBy: [{ year: 'asc' }] }),
    prisma.studentSubjectPerformance.findMany({ where: { studentId }, orderBy: [{ year: 'asc' }] }),
    prisma.studentRecord.findMany({ where: { studentId }, orderBy: { year: 'asc' } }),
    prisma.studentAward.findMany({ where: { studentId }, orderBy: [{ year: 'asc' }] }),
    prisma.studentCertification.findMany({ where: { studentId } }),
    prisma.studentReadingRecord.findMany({ where: { studentId }, orderBy: [{ year: 'asc' }] })
  ]);

  // 데이터 조회 결과 로그
  logger.info(`[fetchStudentData] ========== 조회 결과 ==========`);
  logger.info(`[fetchStudentData] student: ${student ? student.name || 'ID:' + student.id : 'NULL'}`);
  logger.info(`[fetchStudentData] grades (교과 성적): ${grades.length}건`);
  if (grades.length > 0) {
    logger.info(`[fetchStudentData]   - 샘플: ${JSON.stringify(grades[0])}`);
  }
  logger.info(`[fetchStudentData] subjectScores (과목별 점수): ${subjectScores.length}건`);
  if (subjectScores.length > 0) {
    logger.info(`[fetchStudentData]   - 샘플: ${JSON.stringify(subjectScores[0])}`);
  }
  logger.info(`[fetchStudentData] activities (창체활동): ${activities.length}건`);
  if (activities.length > 0) {
    logger.info(`[fetchStudentData]   - 자율: ${activities.filter(a => a.activityType === 'autonomous').length}건`);
    logger.info(`[fetchStudentData]   - 동아리: ${activities.filter(a => a.activityType === 'club').length}건`);
    logger.info(`[fetchStudentData]   - 진로: ${activities.filter(a => a.activityType === 'career').length}건`);
    logger.info(`[fetchStudentData]   - 봉사: ${activities.filter(a => a.activityType === 'volunteer').length}건`);
  }
  logger.info(`[fetchStudentData] subjectPerformances (세특): ${subjectPerformances.length}건`);
  if (subjectPerformances.length > 0) {
    logger.info(`[fetchStudentData]   - 샘플: 과목=${subjectPerformances[0].subject}, 내용길이=${(subjectPerformances[0].performanceDetails || '').length}자`);
  }
  logger.info(`[fetchStudentData] records (생기부 기록): ${records.length}건`);
  logger.info(`[fetchStudentData] awards (수상): ${awards.length}건`);
  logger.info(`[fetchStudentData] certifications (자격증): ${certifications.length}건`);
  logger.info(`[fetchStudentData] readingRecords (독서): ${readingRecords.length}건`);
  logger.info(`[fetchStudentData] ================================`);

  return { student, grades, subjectScores, activities, subjectPerformances, records, awards, certifications, readingRecords };
}

/**
 * 대학 프로필 조회 (인재상, 평가요소)
 */
async function fetchUniversityProfile(universityName) {
  if (!universityName) return null;

  const profile = await prisma.universityProfile.findFirst({
    where: { universityName: { contains: universityName.replace('대학교', '').replace('대학', '') } }
  });

  return profile;
}

/**
 * 프롬프트 빌드
 * @param {Object} studentData - 학생 데이터
 * @param {Object} universityInfo - 대학 정보
 * @param {Object} universityProfile - 대학 프로필 (인재상, 평가요소)
 * @param {Object} universitySpecificGrade - 대학별 환산 성적 (gradeCalculation.service.js 결과)
 */
function buildPrompt(studentData, universityInfo, universityProfile, universitySpecificGrade = null) {
  const { student, grades, subjectScores, activities, subjectPerformances, records, awards, certifications, readingRecords } = studentData;

  // 출결 데이터 합계 계산 (StudentRecord에서 가져옴)
  const attendance = {
    absenceDays: records.reduce((sum, r) => sum + (r.absenceDaysDisease || 0) + (r.absenceDaysUnauthorized || 0) + (r.absenceDaysEtc || 0), 0),
    lateDays: records.reduce((sum, r) => sum + (r.tardinessDisease || 0) + (r.tardinessUnauthorized || 0) + (r.tardinessEtc || 0), 0),
    earlyLeaveDays: records.reduce((sum, r) => sum + (r.earlyLeaveDisease || 0) + (r.earlyLeaveUnauthorized || 0) + (r.earlyLeaveEtc || 0), 0)
  };

  logger.info(`[buildPrompt] ========== 프롬프트 데이터 확인 ==========`);
  logger.info(`[buildPrompt] 대학정보: ${universityInfo.universityName} / ${universityInfo.department} / ${universityInfo.admissionCategory}`);
  logger.info(`[buildPrompt] 인재상: ${universityProfile?.idealCandidate ? '있음 (' + universityProfile.idealCandidate.length + '자)' : '없음'}`);
  logger.info(`[buildPrompt] 평가요소: ${universityProfile?.evaluationCriteria ? '있음 (' + universityProfile.evaluationCriteria.length + '자)' : '없음'}`);
  logger.info(`[buildPrompt] 출결: 결석=${attendance.absenceDays}, 지각=${attendance.lateDays}, 조퇴=${attendance.earlyLeaveDays} (records: ${records.length}건)`);

  // 활동 유형별 분류
  const actByType = {
    autonomous: activities.filter(a => a.activityType === 'autonomous'),
    club: activities.filter(a => a.activityType === 'club'),
    career: activities.filter(a => a.activityType === 'career'),
    volunteer: activities.filter(a => a.activityType === 'volunteer')
  };

  // 활동 포맷팅 (activityContent 사용, 년 → 학년)
  const formatActs = (acts) => acts.length > 0
    ? acts.map(a => `[${a.year || ''}학년] ${a.activityName || ''}: ${a.activityContent || ''}`).join('\n')
    : "없음";

  // 봉사시간 합계
  const volunteerHours = actByType.volunteer.reduce((sum, v) => sum + (v.activityHours || 0), 0);

  // 프롬프트 치환
  let prompt = PROMPT_TEMPLATE
    .replace('{{UNIVERSITY_NAME}}', universityInfo.universityName || '미정')
    .replace('{{DEPARTMENT}}', universityInfo.department || '미정')
    .replace('{{ADMISSION_TYPE}}', universityInfo.admissionType === 'early' ? '수시' : '정시')
    .replace('{{ADMISSION_CATEGORY}}', universityInfo.admissionCategory || '학생부종합')
    .replace('{{IDEAL_CANDIDATE}}', universityProfile?.idealCandidate || '정보 없음')
    .replace('{{EVALUATION_CRITERIA}}', universityProfile?.evaluationCriteria || '정보 없음')
    .replace('{{ATTENDANCE}}', records.length > 0
      ? `결석: ${attendance.absenceDays}일, 지각: ${attendance.lateDays}일, 조퇴: ${attendance.earlyLeaveDays}일`
      : '정보 없음')
    .replace('{{AWARDS}}', awards.length > 0
      ? awards.map(a => `- ${a.awardName} (${a.awardGrade || ''}, ${a.year || ''}학년)`).join('\n')
      : '없음')
    .replace('{{CERTIFICATIONS}}', certifications.length > 0
      ? certifications.map(c => `- ${c.certificationName}`).join('\n')
      : '없음')
    .replace('{{AUTONOMOUS_ACTIVITIES}}', formatActs(actByType.autonomous))
    .replace('{{CLUB_ACTIVITIES}}', formatActs(actByType.club))
    .replace('{{CAREER_ACTIVITIES}}', formatActs(actByType.career))
    .replace('{{VOLUNTEER_ACTIVITIES}}', formatActs(actByType.volunteer))
    .replace('{{VOLUNTEER_HOURS}}', volunteerHours.toString())
    .replace('{{GRADES}}', buildGradesSection(grades, universitySpecificGrade, universityInfo.universityName))
    .replace('{{SUBJECT_SCORES}}', subjectScores.length > 0
      ? subjectScores.map(s => {
          // gradeLevel(숫자등급)이 있으면 사용, 없으면 achievementLevel 변환
          const grade = s.gradeLevel || (s.achievementLevel ? { 'A': 1, 'B': 2, 'C': 4, 'D': 6, 'E': 8 }[s.achievementLevel] : '-');
          return `- ${s.subjectName}: ${grade}등급 (${s.year}학년 ${s.semester}학기)`;
        }).join('\n')
      : '정보 없음')
    .replace('{{SUBJECT_PERFORMANCES}}', subjectPerformances.length > 0
      ? subjectPerformances.map(sp => `[${sp.year || ''}학년 ${sp.subject || ''}]\n${(sp.performanceDetails || '').substring(0, 500)}`).join('\n\n')
      : '없음')
    .replace('{{READING_RECORDS}}', readingRecords.length > 0
      ? readingRecords.map(r => `- ${r.bookTitle || ''} (${r.year || ''}학년)`).join('\n')
      : '없음')
    .replace('{{CHARACTER_RECORDS}}', records.filter(r => r.teacherComment).length > 0
      ? records.filter(r => r.teacherComment).map(r => `[${r.year || ''}학년] ${(r.teacherComment || '').substring(0, 500)}`).join('\n')
      : '없음');

  // 프롬프트에 들어간 실제 데이터 로그 (주요 부분만)
  logger.info(`[buildPrompt] ========== 프롬프트 치환 결과 ==========`);
  logger.info(`[buildPrompt] 성적(GRADES): ${grades.length > 0 ? grades.map(g => `${g.semester || ''}: ${g.totalAverage || '-'}등급`).join(', ') : '정보 없음'}`);
  if (universitySpecificGrade) {
    logger.info(`[buildPrompt] 대학별 환산등급: ${universitySpecificGrade.preciseGrade}등급 (환산점수: ${universitySpecificGrade.score})`);
  } else {
    logger.info(`[buildPrompt] 대학별 환산등급: 정보 없음 (기본 평균 사용)`);
  }
  logger.info(`[buildPrompt] 과목점수(SUBJECT_SCORES): ${subjectScores.length}건 전체 포함 (처음 3개: ${subjectScores.slice(0, 3).map(s => s.subjectName + ':' + (s.gradeLevel || s.achievementLevel || '-') + '등급').join(', ') || '없음'})`);
  logger.info(`[buildPrompt] 세특(SUBJECT_PERFORMANCES): ${subjectPerformances.length}건`);
  subjectPerformances.slice(0, 3).forEach(sp => {
    const content = sp.performanceDetails || '';
    logger.info(`[buildPrompt]   - ${sp.subject}: ${content.substring(0, 100)}${content.length > 100 ? '...' : ''} (${content.length}자)`);
  });
  logger.info(`[buildPrompt] 자율활동: ${actByType.autonomous.length}건, 동아리: ${actByType.club.length}건, 진로: ${actByType.career.length}건`);
  logger.info(`[buildPrompt] 프롬프트 총 길이: ${prompt.length}자`);
  logger.info(`[buildPrompt] ==========================================`);

  return prompt;
}

// ==========================================
// 5. 메인 분석 함수
// ==========================================

/**
 * 종합평가 AI 분석 실행
 * @param {number} studentId - 학생 ID
 * @param {Object} universityInfo - 대학/학과 정보 { universityName, department, admissionType, admissionCategory }
 * @returns {Promise<Object>} 분석 결과
 */
async function runComprehensiveEvaluation(studentId, universityInfo) {
  if (!model) {
    initialize();
  }

  logger.info(`[AI 분석] 종합평가 시작 - studentId: ${studentId}, 대학: ${universityInfo.universityName}`);

  try {
    // 1. 학생 데이터 조회
    const studentData = await fetchStudentData(studentId);
    if (!studentData.student) {
      throw new Error('학생 정보를 찾을 수 없습니다.');
    }

    // 2. 대학 프로필 조회 (인재상)
    const universityProfile = await fetchUniversityProfile(universityInfo.universityName);
    logger.info(`[AI 분석] 대학 프로필: ${universityProfile ? '조회 성공' : '없음'}`);

    // 2-1. 대학별 성적 반영 방법에 따른 내신 등급 계산
    let universitySpecificGrade = null;
    try {
      universitySpecificGrade = await calculateStudentGradeForUniversity(
        studentId,
        universityInfo.universityName,
        universityInfo.admissionCategory, // 전형유형
        universityInfo.department // 학과명
      );
      if (universitySpecificGrade) {
        logger.info(`[AI 분석] 대학별 성적 계산 완료 - 환산등급: ${universitySpecificGrade.preciseGrade}, 환산점수: ${universitySpecificGrade.score}`);
        logger.info(`[AI 분석] 반영정보: ${JSON.stringify(universitySpecificGrade.reflectionInfo)}`);
      } else {
        logger.info(`[AI 분석] 대학별 성적 반영 정보 없음, 기본 성적 사용`);
      }
    } catch (gradeError) {
      logger.warn(`[AI 분석] 대학별 성적 계산 실패: ${gradeError.message}`);
    }

    // 3. 프롬프트 생성
    const prompt = buildPrompt(studentData, universityInfo, universityProfile, universitySpecificGrade);

    // 4. AI 호출
    // Zod 4.x 내장 toJSONSchema() 사용 (zodToJsonSchema는 Zod 3.x용으로 호환 안됨)
    const rawSchema = ComprehensiveEvaluationSchema.toJSONSchema();
    const { $schema, ...schemaWithoutMeta } = rawSchema;
    const responseSchema = removeAdditionalProperties(schemaWithoutMeta);

    // 개발 환경: 프롬프트 저장
    const debugReportId = `${new Date().toISOString().replace(/[:.]/g, '-')}_${universityInfo.universityName}_${Date.now()}`.replace(/\s/g, '_');
    saveGeminiDebugData('prompt', prompt, debugReportId);

    // Gemini 3 Pro 스키마 제한 우회: 12개 속성 초과시 청크로 분할하여 호출
    const schemaChunks = splitSchemaIntoChunks(responseSchema);
    logger.info(`[AI 분석] 스키마 속성 수: ${Object.keys(responseSchema.properties || {}).length}, 청크 수: ${schemaChunks.length}`);

    let analysisResult;
    let usage;

    try {
      const result = await callGeminiWithChunkedSchema(model, prompt, schemaChunks, debugReportId);
      analysisResult = result.analysisResult;
      usage = result.usage;
    } catch (apiError) {
      // API 호출 실패 시 상세 로그
      logger.error(`[AI 분석] Gemini API 호출 실패: ${apiError.message}`);
      saveGeminiDebugData('error', {
        message: apiError.message,
        stack: apiError.stack
      }, debugReportId);
      throw apiError;
    }

    // 토큰 사용량
    const tokensUsed = {
      input: usage.promptTokenCount || 0,
      output: usage.candidatesTokenCount || 0,
      total: usage.totalTokenCount || 0,
    };

    logger.info(`[AI 분석] 종합평가 완료 - 토큰: ${tokensUsed.total}`);

    return { success: true, data: analysisResult, tokensUsed };
  } catch (err) {
    logger.error(`[AI 분석] 종합평가 실패: ${err.message}`);
    // 개발 환경: 에러 저장
    saveGeminiDebugData('error', {
      message: err.message,
      stack: err.stack,
      universityInfo
    }, `error_${Date.now()}`);
    return { success: false, error: err.message };
  }
}

/**
 * 무료 리포트용 AI 분석 실행 (Part1, Part2만)
 * @param {number} studentId - 학생 ID
 * @param {object} universityInfo - 대학 정보
 * @returns {Promise<object>} 분석 결과
 */
async function runFreeReportEvaluation(studentId, universityInfo) {
  if (!model) {
    initialize();
  }

  logger.info(`[AI 분석] 무료 리포트 생성 시작 - studentId: ${studentId}, 대학: ${universityInfo.universityName}`);

  try {
    // 1. 학생 데이터 조회
    const studentData = await fetchStudentData(studentId);
    if (!studentData.student) {
      throw new Error('학생 정보를 찾을 수 없습니다.');
    }

    // 2. 대학 프로필 조회
    const universityProfile = await fetchUniversityProfile(universityInfo.universityName);
    logger.info(`[AI 분석] 대학 프로필: ${universityProfile ? '조회 성공' : '없음'}`);

    // 2-1. 대학별 성적 반영 방법에 따른 내신 등급 계산
    let universitySpecificGrade = null;
    try {
      universitySpecificGrade = await calculateStudentGradeForUniversity(
        studentId,
        universityInfo.universityName,
        universityInfo.admissionCategory,
        universityInfo.department
      );
      if (universitySpecificGrade) {
        logger.info(`[AI 분석] 대학별 성적 계산 완료 - 환산등급: ${universitySpecificGrade.preciseGrade}, 환산점수: ${universitySpecificGrade.score}`);
      }
    } catch (gradeError) {
      logger.warn(`[AI 분석] 대학별 성적 계산 실패: ${gradeError.message}`);
    }

    // 3. 프롬프트 생성 (동일하게 사용)
    const prompt = buildPrompt(studentData, universityInfo, universityProfile, universitySpecificGrade);

    // 4. AI 호출 (무료 스키마 사용)
    const rawSchema = FreeReportSchema.toJSONSchema();
    const { $schema, ...schemaWithoutMeta } = rawSchema;
    const responseSchema = removeAdditionalProperties(schemaWithoutMeta);

    // 개발 환경: 프롬프트 저장
    const debugReportId = `free_${new Date().toISOString().replace(/[:.]/g, '-')}_${universityInfo.universityName}_${Date.now()}`.replace(/\s/g, '_');
    saveGeminiDebugData('prompt', prompt, debugReportId);

    // 무료 리포트는 스키마가 작아서 청크 분할 불필요
    const schemaChunks = splitSchemaIntoChunks(responseSchema);
    logger.info(`[AI 분석] 무료 리포트 스키마 속성 수: ${Object.keys(responseSchema.properties || {}).length}, 청크 수: ${schemaChunks.length}`);

    let analysisResult;
    let usage;

    try {
      const result = await callGeminiWithChunkedSchema(model, prompt, schemaChunks, debugReportId);
      analysisResult = result.analysisResult;
      usage = result.usage;
    } catch (apiError) {
      logger.error(`[AI 분석] Gemini API 호출 실패: ${apiError.message}`);
      saveGeminiDebugData('error', {
        message: apiError.message,
        stack: apiError.stack
      }, debugReportId);
      throw apiError;
    }

    // 토큰 사용량
    const tokensUsed = {
      input: usage.promptTokenCount || 0,
      output: usage.candidatesTokenCount || 0,
      total: usage.totalTokenCount || 0,
    };

    logger.info(`[AI 분석] 무료 리포트 생성 완료 - 토큰: ${tokensUsed.total} (유료 대비 약 70% 절감)`);

    return { success: true, data: analysisResult, tokensUsed };
  } catch (err) {
    logger.error(`[AI 분석] 무료 리포트 생성 실패: ${err.message}`);
    saveGeminiDebugData('error', {
      message: err.message,
      stack: err.stack,
      universityInfo
    }, `error_free_${Date.now()}`);
    return { success: false, error: err.message };
  }
}

module.exports = {
  initialize,
  runComprehensiveEvaluation,
  runFreeReportEvaluation,
  fetchStudentData,
  fetchUniversityProfile,
  buildPrompt,
  ComprehensiveEvaluationSchema,
  FreeReportSchema,
  PersonaEnum
};
