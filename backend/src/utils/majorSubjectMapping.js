/**
 * 전공핵심/권장과목 매핑 유틸리티
 * 고객 제공 "전공핵심,권장과목 최종.pdf" 규칙 기반
 */

// 1. 핵심과목 상수 (모든 미대 공통)
// 표시용: UI에 보여주는 핵심과목 목록
const CORE_SUBJECTS_DISPLAY = ['국어', '영어', '사회', '미술', '예술'];
// 분류용: 연계중요도 분류 시 사용 (사회는 권장과목이 우선하므로 제외)
const CORE_SUBJECTS = ['국어', '영어', '미술', '예술'];

// 2. 전공 계열 분류 키워드 (우선순위 순서대로 매칭)
const MAJOR_CATEGORY_KEYWORDS = {
  // A. 시각·영상·콘텐츠 디자인 계열
  VISUAL_MEDIA: [
    '시각', '영상', '멀티', '콘텐츠', '미디어', '커뮤니케이션', '광고', '그래픽',
    '웹툰', '만화', '애니메이션', '게임', '사진', 'VR', 'AR', 'AI디자인',
    '디지털', '인터랙션', '뉴미디어'
  ],
  // B. 산업·제품·공업 디자인 계열
  INDUSTRIAL: [
    '산업', '제품', '공업', 'UX', '서비스', '자동차', '운송',
    '가구', '리빙', '생활', '텍스타일', '섬유', '패션', '의상', '의류',
    '금속', '도자', '도예', '공예', '주얼리', '귀금속', '보석'
  ],
  // C. 공간·환경·건축 디자인 계열
  SPATIAL: [
    '공간', '실내', '환경', '건축', '전시', '인테리어', '무대'
  ],
  // D. 순수미술·조형 계열
  FINE_ART: [
    '회화', '조소', '순수', '조형예술', '미술학', '동양화', '서양화', '한국화',
    '판화', '입체', '현대미술', '미술교육', '예술학', '큐레이터', '문화예술'
  ]
};

// 3. 예외 매핑 (키워드로 분류 안 되는 특수 케이스)
// 주의: 정확히 일치하는 경우에만 적용 (부분 매칭 X)
const EXACT_EXCEPTION_MAPPING = {
  '디자인학부': 'VISUAL_MEDIA',
  '디자인학과': 'VISUAL_MEDIA',
  '디자인대학': 'VISUAL_MEDIA',
  '예술학부': 'FINE_ART',
  '미술학부': 'FINE_ART',
  '미술대학자율전공': 'FINE_ART',
  '자율전공': 'VISUAL_MEDIA',
  '융합디자인학과': 'VISUAL_MEDIA'
};

// 4. 계열별 권장과목 매핑
const RECOMMENDED_BY_CATEGORY = {
  VISUAL_MEDIA: ['사회'],
  INDUSTRIAL: ['수학', '사회', '과학'],
  SPATIAL: ['수학', '사회', '과학'],
  FINE_ART: ['사회']
};

// 5. 과목군별 해석 문구 (이수 현황 테이블용)
// 주의: 매칭 순서가 중요함 - 영어를 먼저 체크해야 "영어 독해와 작문" 같은 과목이 국어로 잘못 분류되지 않음
const SUBJECT_INTERPRETATION = {
  영어: {
    keywords: ['영어', 'English'],
    phrase: '글로벌 소통·자료 이해력',
    priority: 1  // 가장 먼저 체크
  },
  국어: {
    keywords: ['국어', '독서', '문학', '화법과 작문', '언어와 매체', '고전 읽기', '현대문학', '고전문학'],
    phrase: '사고 정리·자료 해석·표현력',
    priority: 2
  },
  사회: {
    keywords: ['사회', '윤리', '정치', '경제', '한국사', '세계사', '지리', '법', '문화', '역사', '동아시아사'],
    phrase: '사회·문화 맥락 이해',
    priority: 3
  },
  수학: {
    keywords: ['수학', '미적분', '확률', '통계', '기하'],
    phrase: '논리적 사고·구조 이해',
    priority: 4
  },
  과학: {
    keywords: ['과학', '물리', '화학', '생명', '지구', '탐구실험'],
    phrase: '재료·기술·현상 이해',
    priority: 5
  },
  미술: {
    keywords: ['미술', '조형', '드로잉', '미술 창작', '미술 감상'],
    phrase: '시각적 표현·조형 감각',
    priority: 6
  },
  예술: {
    keywords: ['예술', '음악', '연극', '영화', '무용'],
    phrase: '작품 해석·미학적 사고',
    priority: 7
  }
};

// 6. 기본 계열 (매칭 실패 시)
const DEFAULT_CATEGORY = 'VISUAL_MEDIA';

// 7. UI 고정 설명 문구
const UI_DESCRIPTIONS = {
  coreSubjects: '전공 이해와 학업을 위해 공통적으로 중요한 과목입니다.',
  recommendedSubjects: '전공 특성에 따라 학업 준비에 도움이 될 수 있는 과목입니다. 이수 여부에 따른 불이익은 없습니다.'
};

/**
 * 학과명으로 전공 계열 분류
 * @param {string} departmentName 학과명
 * @returns {string} 계열 코드 (VISUAL_MEDIA, INDUSTRIAL, SPATIAL, FINE_ART)
 */
function classifyMajorCategory(departmentName) {
  if (!departmentName) return DEFAULT_CATEGORY;

  const normalized = departmentName.replace(/\s+/g, '');

  // 1. 정확한 예외 매핑 확인 (정확히 일치하는 경우만)
  if (EXACT_EXCEPTION_MAPPING[normalized]) {
    return EXACT_EXCEPTION_MAPPING[normalized];
  }

  // 2. 키워드 매칭 (우선순위: SPATIAL > INDUSTRIAL > FINE_ART > VISUAL_MEDIA)
  const checkOrder = ['SPATIAL', 'INDUSTRIAL', 'FINE_ART', 'VISUAL_MEDIA'];
  for (const category of checkOrder) {
    const keywords = MAJOR_CATEGORY_KEYWORDS[category];
    if (keywords.some(kw => normalized.includes(kw))) {
      return category;
    }
  }

  return DEFAULT_CATEGORY;
}

/**
 * 학과명에 따른 핵심/권장과목 반환
 * @param {string} departmentName 학과명
 * @returns {{ coreSubjects: string[], recommendedSubjects: string[], category: string, descriptions: object }}
 */
function getMajorSubjects(departmentName) {
  const category = classifyMajorCategory(departmentName);
  return {
    coreSubjects: CORE_SUBJECTS_DISPLAY,  // UI 표시용
    coreSubjectsForClassification: CORE_SUBJECTS,  // 분류용 (사회 제외)
    recommendedSubjects: RECOMMENDED_BY_CATEGORY[category],
    category: category,
    descriptions: UI_DESCRIPTIONS
  };
}

/**
 * 과목명에서 과목군 분류 반환
 * @param {string} subjectName 과목명
 * @returns {string|null} 과목군 (국어, 영어, 사회, 수학, 과학, 미술, 예술) 또는 null
 */
function getSubjectGroup(subjectName) {
  if (!subjectName) return null;

  // priority 순서로 정렬하여 체크 (영어 먼저 → 국어 등)
  const sortedEntries = Object.entries(SUBJECT_INTERPRETATION)
    .sort((a, b) => (a[1].priority || 99) - (b[1].priority || 99));

  for (const [group, data] of sortedEntries) {
    if (data.keywords.some(kw => subjectName.includes(kw))) {
      return group;
    }
  }
  return null;
}

/**
 * 과목명에서 해석 문구 반환
 * @param {string} subjectName 과목명
 * @returns {string|null} 해석 문구 (없으면 null)
 */
function getSubjectInterpretation(subjectName) {
  if (!subjectName) return null;

  // priority 순서로 정렬하여 체크
  const sortedEntries = Object.entries(SUBJECT_INTERPRETATION)
    .sort((a, b) => (a[1].priority || 99) - (b[1].priority || 99));

  for (const [_, data] of sortedEntries) {
    if (data.keywords.some(kw => subjectName.includes(kw))) {
      return data.phrase;
    }
  }
  return null;
}

/**
 * 과목 리스트에 해석 문구 추가
 * @param {Array<{subjectName: string, ...}>} subjects 과목 리스트
 * @returns {Array<{subjectName: string, interpretation: string|null, ...}>}
 */
function addInterpretationToSubjects(subjects) {
  return subjects.map(subject => ({
    ...subject,
    interpretation: getSubjectInterpretation(subject.subjectName),
    subjectGroup: getSubjectGroup(subject.subjectName)
  }));
}

module.exports = {
  CORE_SUBJECTS,
  CORE_SUBJECTS_DISPLAY,
  MAJOR_CATEGORY_KEYWORDS,
  RECOMMENDED_BY_CATEGORY,
  SUBJECT_INTERPRETATION,
  UI_DESCRIPTIONS,
  classifyMajorCategory,
  getMajorSubjects,
  getSubjectGroup,
  getSubjectInterpretation,
  addInterpretationToSubjects
};
