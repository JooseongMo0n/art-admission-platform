/**
 * studentType(PersonaEnum) → 자율활동 유형 매핑
 * 백엔드 AI 분석 결과의 studentType을 친근한 자율활동 유형으로 변환
 */

export const STUDENT_TYPE_MAPPING = {
  '학업전공열정형': {
    activityType: '학업 중심 탐구자',
    description: (name) => `${name} 님은 학업과 전공에 대한 깊은 열정을 바탕으로 자율활동에 참여하는 유형입니다. 교과 학습에서 얻은 지식을 자율활동으로 확장하여 탐구하며, 전공 관련 프로젝트나 학술 활동에서 두각을 나타냅니다. 이러한 활동들은 학업역량과 전공적합성을 동시에 보여주는 강점이 됩니다.`
  },
  '탐구실천형': {
    activityType: '주도적 탐구형 활동가',
    description: (name) => `${name} 님은 고등학교 재학 중 다수의 교내 프로젝트·자율기획 활동에 참여하며, 단순한 참여자가 아니라 활동의 기획·실행 단계부터 주도적으로 관여한 사례가 다수 확인됩니다. 활동의 결과뿐 아니라 과정 속에서 전공 연계성과 사회적 의미를 찾아내려는 시도가 돋보이며, 이는 대학이 요구하는 자기주도성·탐구심·전공 적합성을 모두 보여주는 긍정적 신호입니다.`
  },
  '리더쉽협력형': {
    activityType: '협력적 리더형 활동가',
    description: (name) => `${name} 님은 자율활동에서 리더십과 협력 능력을 동시에 발휘하는 유형입니다. 팀 프로젝트에서 구성원들의 의견을 조율하고, 공동의 목표를 향해 이끄는 역할을 자연스럽게 수행합니다. 갈등 상황에서도 중재자 역할을 하며, 결과물의 완성도를 높이는 데 기여하는 모습이 기록에서 확인됩니다.`
  },
  '균형발달형': {
    activityType: '균형 잡힌 다방면 활동가',
    description: (name) => `${name} 님은 학업, 진로, 공동체 역량을 골고루 발전시키는 균형 잡힌 활동 패턴을 보입니다. 특정 영역에 치우치지 않고 다양한 분야의 자율활동에 참여하며, 각 활동에서 의미 있는 성과를 도출합니다. 이러한 균형 잡힌 발전은 대학에서 다양한 환경에 적응할 수 있는 잠재력을 보여줍니다.`
  },
  '참여기록형': {
    activityType: '성실한 참여형 활동가',
    description: (name) => `${name} 님은 학교에서 제공하는 다양한 자율활동에 성실하게 참여하는 유형입니다. 꾸준한 참여를 통해 경험을 축적하고, 활동 과정에서 배운 점을 기록으로 남기는 태도가 돋보입니다. 주어진 역할에 책임감을 갖고 임하며, 점진적인 성장의 모습을 보여줍니다.`
  },
  '학업탐구심형': {
    activityType: '학문 탐구형 활동가',
    description: (name) => `${name} 님은 학업에 대한 강한 탐구심을 자율활동으로 연결하는 유형입니다. 수업에서 배운 내용을 심화 탐구하거나, 관심 분야의 학술적 주제를 자율활동으로 발전시킵니다. 질문하고 답을 찾아가는 과정을 즐기며, 이를 통해 전공에 대한 깊은 이해를 보여줍니다.`
  },
  '진로집중형': {
    activityType: '진로 탐색형 활동가',
    description: (name) => `${name} 님은 명확한 진로 목표를 가지고 관련 자율활동에 집중적으로 참여하는 유형입니다. 진로와 연계된 활동을 선택하고, 활동 과정에서 전공 관련 역량을 쌓아갑니다. 이러한 일관된 진로 탐색 과정은 전공적합성을 강력하게 어필하는 요소가 됩니다.`
  },
  '공동체리더형': {
    activityType: '공동체 중심 리더',
    description: (name) => `${name} 님은 공동체의 발전과 구성원들의 성장에 관심을 갖고 활동하는 유형입니다. 학급, 학교 행사에서 적극적으로 봉사하고 기여하며, 타인을 배려하고 협력하는 모습이 자율활동 기록 전반에서 확인됩니다. 이는 대학 생활에서도 긍정적인 영향력을 발휘할 잠재력을 보여줍니다.`
  },
  '기록충실형': {
    activityType: '꼼꼼한 기록형 활동가',
    description: (name) => `${name} 님은 자율활동의 과정과 결과를 충실하게 기록하는 유형입니다. 활동의 배경, 본인의 역할, 느낀 점, 변화된 점을 구체적으로 정리하며, 이를 통해 성장의 궤적을 명확하게 보여줍니다. 체계적인 기록 습관은 대학에서의 학술 활동에도 큰 자산이 됩니다.`
  },
  '성찰성장형': {
    activityType: '성찰적 성장형 활동가',
    description: (name) => `${name} 님은 자율활동 경험을 깊이 있게 성찰하고, 이를 통해 지속적으로 성장하는 유형입니다. 활동 후 무엇을 배웠는지, 어떻게 변화했는지를 스스로 돌아보며, 다음 활동에 적용합니다. 이러한 성찰적 태도는 대학이 높이 평가하는 자기주도적 학습 역량의 증거입니다.`
  },
  '다재다능형': {
    activityType: '다재다능 융합형 활동가',
    description: (name) => `${name} 님은 다양한 분야에 관심을 갖고 폭넓게 활동하는 유형입니다. 여러 영역의 자율활동에 참여하며 다양한 경험을 쌓고, 이를 융합하여 새로운 가치를 창출합니다. 창의성과 적응력이 돋보이며, 학제간 협력이 중요한 현대 사회에서 강점이 될 수 있습니다.`
  },
  '전문심화형': {
    activityType: '전문 심화형 활동가',
    description: (name) => `${name} 님은 특정 분야에 깊이 있게 몰입하여 전문성을 쌓아가는 유형입니다. 관심 분야의 자율활동을 지속적으로 심화하며, 해당 분야에서 두각을 나타냅니다. 이러한 집중적인 탐구는 전공 분야에 대한 진정성과 열정을 보여주는 강력한 증거가 됩니다.`
  }
}

/**
 * studentType을 자율활동 유형으로 변환
 * @param {string} studentType - PersonaEnum 값
 * @returns {{ activityType: string, getDescription: (name: string) => string }}
 */
export function getActivityTypeInfo(studentType) {
  const mapping = STUDENT_TYPE_MAPPING[studentType]

  if (!mapping) {
    // 기본값 반환
    return {
      activityType: '성실한 참여형 활동가',
      getDescription: (name) => `${name} 님은 다양한 자율활동에 성실하게 참여하며 꾸준히 성장하는 모습을 보여줍니다.`
    }
  }

  return {
    activityType: mapping.activityType,
    getDescription: mapping.description
  }
}

/**
 * studentType과 학생 이름으로 자율활동 분석 텍스트 생성
 * @param {string} studentType - PersonaEnum 값
 * @param {string} studentName - 학생 이름
 * @returns {{ activityType: string, description: string }}
 */
export function getAutonomousActivityAnalysis(studentType, studentName = '학생') {
  const info = getActivityTypeInfo(studentType)
  return {
    activityType: info.activityType,
    description: info.getDescription(studentName)
  }
}
