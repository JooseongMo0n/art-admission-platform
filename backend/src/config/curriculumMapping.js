/**
 * 2015 개정 교육과정 기준 교과-과목 매핑
 * 대학별 성적 반영 시 교과 필터링에 사용
 */

const CURRICULUM_MAPPING = {
  '국어': {
    common: ['국어'],
    general: ['독서', '문학', '화법과 작문', '언어와 매체'],
    career: ['실용 국어', '심화 국어', '고전 읽기'],
    keywords: ['국어'] // 과목명에 포함된 키워드
  },
  '영어': {
    common: ['영어'],
    general: ['영어 I', '영어 II', '영어I', '영어II', '영어 회화', '영어 독해와 작문'],
    career: ['실용 영어', '영어권 문화', '진로 영어', '영미 문학 읽기'],
    keywords: ['영어', 'English']
  },
  '수학': {
    common: ['수학'],
    general: ['수학 I', '수학 II', '수학I', '수학II', '확률과 통계', '미적분'],
    career: ['기하', '경제 수학', '수학과제 탐구', '인공지능 수학'],
    keywords: ['수학', '미적분', '확률', '통계', '기하']
  },
  '사회': {
    common: ['통합사회'],
    general: [
      '한국지리', '세계지리', '세계사', '동아시아사',
      '경제', '정치와 법', '사회·문화', '사회문화',
      '생활과 윤리', '윤리와 사상'
    ],
    career: ['여행지리', '사회문제 탐구', '고전과 윤리'],
    keywords: ['사회', '지리', '경제', '정치', '윤리'],
    // 일부 대학에서 사회교과에 포함하는 과목
    includes: ['역사', '도덕']
  },
  '한국사': {
    common: ['한국사'],
    general: [],
    career: [],
    keywords: ['한국사']
  },
  '과학': {
    common: ['통합과학', '과학탐구실험'],
    general: [
      '물리학 I', '물리학 II', '물리학I', '물리학II',
      '화학 I', '화학 II', '화학I', '화학II',
      '생명과학 I', '생명과학 II', '생명과학I', '생명과학II',
      '지구과학 I', '지구과학 II', '지구과학I', '지구과학II'
    ],
    career: ['과학사', '생활과 과학', '융합과학'],
    keywords: ['물리', '화학', '생명', '지구', '과학']
  },
  '체육': {
    common: [],
    general: ['체육', '운동과 건강'],
    career: ['스포츠 생활', '체육 탐구'],
    keywords: ['체육', '운동', '스포츠']
  },
  '예술': {
    common: [],
    general: ['음악', '미술', '연극'],
    career: ['음악 감상과 비평', '미술 감상과 비평', '음악 연주', '미술 창작'],
    keywords: ['음악', '미술', '연극', '예술']
  },
  '기술가정': {
    common: [],
    general: ['기술·가정', '기술가정', '정보'],
    career: ['농업 생명 과학', '공학 일반', '창의 경영', '해양 문화와 기술', '가정과학', '지식 재산 일반'],
    keywords: ['기술', '가정', '정보']
  },
  '제2외국어': {
    common: [],
    general: [
      '독일어 I', '프랑스어 I', '스페인어 I', '중국어 I', '일본어 I',
      '러시아어 I', '아랍어 I', '베트남어 I',
      '독일어 II', '프랑스어 II', '스페인어 II', '중국어 II', '일본어 II',
      '러시아어 II', '아랍어 II', '베트남어 II'
    ],
    career: [],
    keywords: ['독일어', '프랑스어', '스페인어', '중국어', '일본어', '러시아어', '아랍어', '베트남어']
  },
  '한문': {
    common: [],
    general: ['한문 I', '한문 II', '한문I', '한문II'],
    career: [],
    keywords: ['한문']
  }
};

/**
 * 과목명으로 해당 교과 찾기
 * @param {string} subjectName - 과목명 (예: "문학", "영어I")
 * @returns {string|null} - 교과명 (예: "국어", "영어") 또는 null
 */
function findCurriculumBySubject(subjectName) {
  if (!subjectName) return null;

  const normalizedName = subjectName.trim();

  for (const [curriculum, subjects] of Object.entries(CURRICULUM_MAPPING)) {
    // 1. 정확한 과목명 매칭
    const allSubjects = [
      ...(subjects.common || []),
      ...(subjects.general || []),
      ...(subjects.career || []),
      ...(subjects.includes || [])
    ];

    for (const subject of allSubjects) {
      // 정확히 일치하거나 공백/특수문자 제거 후 일치
      if (normalizedName === subject ||
          normalizedName.replace(/\s/g, '') === subject.replace(/\s/g, '')) {
        return curriculum;
      }
    }

    // 2. 키워드 매칭 (과목명에 키워드 포함)
    const keywords = subjects.keywords || [];
    for (const keyword of keywords) {
      if (normalizedName.includes(keyword)) {
        return curriculum;
      }
    }
  }

  return null;
}

/**
 * 교과에 속하는 모든 과목명 가져오기
 * @param {string} curriculumName - 교과명 (예: "국어")
 * @returns {string[]} - 해당 교과의 모든 과목명
 */
function getSubjectsByCurriculum(curriculumName) {
  const subjects = CURRICULUM_MAPPING[curriculumName];
  if (!subjects) return [];

  return [
    ...(subjects.common || []),
    ...(subjects.general || []),
    ...(subjects.career || [])
  ];
}

/**
 * 과목이 특정 교과에 속하는지 확인
 * @param {string} subjectName - 과목명
 * @param {string} curriculumName - 교과명
 * @returns {boolean}
 */
function isSubjectInCurriculum(subjectName, curriculumName) {
  const foundCurriculum = findCurriculumBySubject(subjectName);
  return foundCurriculum === curriculumName;
}

/**
 * 반영 교과 문자열에서 교과 목록 추출
 * @param {string} reflectionMethod - 반영방법 텍스트 (예: "국어, 영어, 수학 교과")
 * @returns {string[]} - 교과명 배열
 */
function parseCurriculumsFromText(reflectionMethod) {
  if (!reflectionMethod) return null; // null = 전교과

  const curriculums = [];
  const curriculumNames = Object.keys(CURRICULUM_MAPPING);

  for (const name of curriculumNames) {
    if (reflectionMethod.includes(name)) {
      curriculums.push(name);
    }
  }

  // "전 교과" 또는 "전교과" 패턴
  if (reflectionMethod.includes('전 교과') || reflectionMethod.includes('전교과')) {
    return null; // 전교과 반영
  }

  return curriculums.length > 0 ? curriculums : null;
}

/**
 * 과목이 진로선택과목인지 확인
 * @param {string} subjectName - 과목명
 * @returns {boolean}
 */
function isCareerSubject(subjectName) {
  if (!subjectName) return false;

  const normalizedName = subjectName.trim().replace(/\s+/g, ' ');

  for (const subjects of Object.values(CURRICULUM_MAPPING)) {
    const careerSubjects = subjects.career || [];
    for (const career of careerSubjects) {
      const normalizedCareer = career.trim().replace(/\s+/g, ' ');
      // 정확한 매칭 또는 과목명이 진로선택과목명을 포함하는 경우만
      // (역방향 포함은 제외 - "국어"가 "실용 국어"에 포함되는 케이스 방지)
      if (normalizedName === normalizedCareer ||
          normalizedName.includes(normalizedCareer)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * 모든 교과명 가져오기
 * @returns {string[]}
 */
function getAllCurriculumNames() {
  return Object.keys(CURRICULUM_MAPPING);
}

module.exports = {
  CURRICULUM_MAPPING,
  findCurriculumBySubject,
  getSubjectsByCurriculum,
  isSubjectInCurriculum,
  parseCurriculumsFromText,
  isCareerSubject,
  getAllCurriculumNames
};
