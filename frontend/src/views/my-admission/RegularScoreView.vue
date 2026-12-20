<template>
  <PageTitle title="AI 정시 분석" subtitle="설명을 입력해 주세요." />

  <div class="regular-score-view-content">
    <!-- Profile Section -->
    <div class="profile-section">
      <div class="profile-left">
        <div class="profile-avatar">
          <img :src="userProfile.profileImage || defaultAvatar" alt="프로필" />
        </div>
        <div class="profile-info-wrapper">
          <div class="profile-name-row">
            <div class="profile-name-group">
              <h3 class="profile-name">{{ userProfile.name }}</h3>
              <img
                src="@/assets/icons/icon-edit.svg"
                alt="edit"
                class="profile-edit-icon"
                @click="goToProfileEdit"
              />
            </div>
            <div class="profile-label">{{ userProfile.role }}</div>
          </div>
          <div class="profile-school-info">
            <span class="school-item">{{ userProfile.school?.name }}</span>
            <span class="separator"></span>
            <span class="school-item">{{ schoolTypeLabel }}</span>
            <span class="separator"></span>
            <span class="school-item">{{ userProfile.entryYear }}년 입학</span>
            <span class="separator"></span>
            <span class="school-item">{{ userProfile.grade }}학년</span>
          </div>
        </div>
      </div>
    </div>
    <!-- Action Buttons -->
    <div class="action-buttons">
      <button class="btn-upload" @click="handleUpload">
        <img
          src="@/assets/icons/icon-upload-white.svg"
          alt=""
          class="btn-icon"
        />
        업로드하기
      </button>
      <button class="btn-modify" @click="handleEdit">
        <img src="@/assets/icons/icon-edit-black.svg" alt="" class="btn-icon" />
        수정하기
      </button>
    </div>

    <!-- Warning Notice -->
    <div class="notice-box notice-warning">
      <img src="@/assets/icons/alert-circle.svg" alt="" class="notice-icon" />
      <div class="notice-content">
        <p class="notice-title">성적 입력 및 수정 안내</p>
        <ul class="notice-list">
          <li>
            입력된 성적은 AI 합격예측 분석에 직접 활용되며, 최초 입력 1회 + 수정
            1회(총 2회 저장)까지만 가능합니다.
          </li>
          <li>
            두 번째 저장 이후에는 수정이 불가능하니, 입력 전 반드시 내용을
            확인해주세요.
          </li>
          <li>
            입력된 정보는 분석의 정확도 향상과 데이터 보정에 활용될 수 있으며,
            개인식별이 불가능한 비식별 형태로 처리됩니다.
          </li>
          <li>
            입력된 성적은 사용자 계정 내에서만 확인되며, 타인에게는 공개되지
            않습니다.
          </li>
          <li>
            잘못된 정보를 입력하거나 타인의 정보를 무단으로 사용하는 경우, 분석
            결과가 제한되거나 서비스 이용이 정지될 수 있습니다.
          </li>
        </ul>
      </div>
    </div>

    <!-- Remaining Edit Count -->
    <div class="edit-count-box">
      <p class="edit-count-text">남은수정횟수 : {{ remainingEdits }}회 /없음</p>
    </div>

    <!-- Grade Form -->
    <div class="grade-form-container">
      <div class="grade-form">
        <!-- Form Header -->
        <div class="form-header" @click="toggleForm">
          <span class="form-title">{{ formTitle }}</span>
          <img
            src="@/assets/icons/icon-arrow-up.svg"
            alt=""
            class="dropdown-icon"
            :class="{ 'dropdown-icon--rotated': isFormExpanded }"
          />
        </div>

        <!-- Form Content -->
        <div v-if="isFormExpanded" class="form-content">
          <div class="grade-table">
            <!-- Header Row -->
            <div class="table-row header-row">
              <div class="cell header-cell category-cell">구분</div>
              <div class="cell header-cell korean-history-cell">한국사</div>
              <div class="cell header-cell subject-group">
                <div class="subject-header">국어</div>
                <div class="subject-value-wrapper">
                  <span class="subject-value">{{ gradeData.korean.type }}</span>
                </div>
              </div>
              <div class="cell header-cell subject-group">
                <div class="subject-header">수학</div>
                <div class="subject-value-wrapper">
                  <span class="subject-value">{{ gradeData.math.type }}</span>
                </div>
              </div>
              <div class="cell header-cell english-cell">영어</div>
              <div class="cell header-cell subject-group">
                <div class="subject-header">탐구 1</div>
                <div class="subject-value-wrapper">
                  <span class="subject-value">{{
                    gradeData.inquiry1.type
                  }}</span>
                </div>
              </div>
              <div class="cell header-cell subject-group">
                <div class="subject-header">탐구 2</div>
                <div class="subject-value-wrapper">
                  <span class="subject-value">{{
                    gradeData.inquiry2.type
                  }}</span>
                </div>
              </div>
              <div class="cell header-cell second-language-cell">
                제 2 외국어 / 한문
              </div>
            </div>

            <!-- Standard Score Row -->
            <div class="table-row data-row">
              <div class="cell label-cell">표준점수</div>
              <div class="cell empty-cell"></div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.korean.standardScore
                }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.math.standardScore
                }}</span>
              </div>
              <div class="cell empty-cell"></div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.inquiry1.standardScore
                }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.inquiry2.standardScore
                }}</span>
              </div>
              <div class="cell empty-cell"></div>
            </div>

            <!-- Percentile Row -->
            <div class="table-row data-row">
              <div class="cell label-cell">백분위</div>
              <div class="cell empty-cell"></div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.korean.percentile
                }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{ gradeData.math.percentile }}</span>
              </div>
              <div class="cell empty-cell"></div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.inquiry1.percentile
                }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.inquiry2.percentile
                }}</span>
              </div>
              <div class="cell empty-cell"></div>
            </div>

            <!-- Grade Row -->
            <div class="table-row data-row">
              <div class="cell label-cell">등급</div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.koreanHistory.grade
                }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{ gradeData.korean.grade }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{ gradeData.math.grade }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{ gradeData.english.grade }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{ gradeData.inquiry1.grade }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{ gradeData.inquiry2.grade }}</span>
              </div>
              <div class="cell data-cell">
                <span class="data-value">{{
                  gradeData.secondLanguage.grade
                }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Term Explanation Section -->
    <div class="term-explanation">
      <h3 class="term-title">주요 용어 설명</h3>

      <!-- 표준점수 -->
      <div class="term-section">
        <h4 class="term-subtitle">표준점수</h4>
        <p class="term-description">
          원점수(정답을 맞힌 문항의 배점을 합한 점수)의 분포를 영역의
          선택과목별로 정해진 평균과 표준편차를 같도록 변환한 분포에서 수험생이
          획득한 원점수가 어느 위치에 해당하는가를 나타낸 점수
        </p>
        <div class="formula-box">
          <p>
            표준점수 = 20 (또는 10) × (수험생의 원점수 – 수험생이 속한 집단의
            원점수 평균) ÷ (수험생이 속한 집단의 원점수 표준편차) + 100 (또는
            50)
          </p>
        </div>
        <ul class="term-list">
          <li>국어, 수학 영역의 표준점수는 평균 100, 표준편차 20으로 함.</li>
          <li>
            탐구(사회·과학·직업) 영역의 표준점수는 과목당 평균 50, 표준편차
            10으로 함.
          </li>
          <li>표준점수는 소수 첫째 자리에서 반올림한 점수로 표기함.</li>
        </ul>
        <p class="term-note">
          ※ 공통+선택과목 구조가 적용되는 국어, 수학 영역은 공통과목 점수를
          활용한 선택과목 점수 조정 방식을 거쳐 표준점수를 산출함.
        </p>
      </div>

      <!-- 백분위 -->
      <div class="term-section">
        <h4 class="term-subtitle">백분위</h4>
        <p class="term-description">
          수험생이 받은 표준점수보다 낮은 표준점수를 받은 수험생 집단의 비율을
          백분율로 나타낸 점수
        </p>
        <ul class="term-list">
          <li>
            백분위는 정수로 표기되며 표준점수에 근거하여 산출되며, 소수 첫째
            자리에서 반올림한 점수로 표기함.
          </li>
        </ul>
      </div>

      <!-- 등급 -->
      <div class="term-section">
        <h4 class="term-subtitle">등급</h4>
        <p class="term-description">
          점수의 분포를 9개 구간(1~9)으로 나누어 결정함.
        </p>
        <ul class="term-list">
          <li>
            국어, 수학, 탐구(사회·과학·직업) 영역: '점수로 코팅된 표준점수'를
            기준으로 수험생의 상위 4%까지를 1등급으로, 그 다음 7%를 2등급으로
            하여 아래와 같이 순차적으로 등급을 부여함.
          </li>
        </ul>

        <!-- Grade Table -->
        <div class="info-table-wrapper">
          <table class="info-table">
            <thead>
              <tr>
                <th>구분</th>
                <th>1등급</th>
                <th>2등급</th>
                <th>3등급</th>
                <th>4등급</th>
                <th>5등급</th>
                <th>6등급</th>
                <th>7등급</th>
                <th>8등급</th>
                <th>9등급</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>비율(%)</td>
                <td>4</td>
                <td>7</td>
                <td>12</td>
                <td>17</td>
                <td>20</td>
                <td>17</td>
                <td>12</td>
                <td>7</td>
                <td>4</td>
              </tr>
              <tr>
                <td>누적 비율(%)</td>
                <td>4</td>
                <td>11</td>
                <td>23</td>
                <td>40</td>
                <td>60</td>
                <td>77</td>
                <td>89</td>
                <td>96</td>
                <td>100</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="term-note">
          ※ 등급 구분 점수에 해당하는 동점자에게는 해당되는 등급 중 상위 등급을
          부여함.
        </p>
      </div>

      <!-- 한국사, 영어, 제2외국어/한문 -->
      <!-- <div class="term-section">
        <h4 class="term-subtitle">한국사, 영어, 제2외국어/한문 영역</h4>
        <p class="term-description">등급은 분할 '원점수'에 따라 아래와 같이 등급을 부여함.</p> -->

      <!-- Score Table -->
      <!-- <div class="info-table-wrapper">
          <table class="info-table">
            <thead>
              <tr>
                <th>구분</th>
                <th>1등급</th>
                <th>2등급</th>
                <th>3등급</th>
                <th>4등급</th>
                <th>5등급</th>
                <th>6등급</th>
                <th>7등급</th>
                <th>8등급</th>
                <th>9등급</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>한국사</td>
                <td>40~39</td>
                <td>38~34</td>
                <td>33~29</td>
                <td>28~25</td>
                <td>24~20</td>
                <td>19~15</td>
                <td>14~10</td>
                <td>9~4</td>
                <td>3~0</td>
              </tr>
              <tr>
                <td>영어</td>
                <td>100~90</td>
                <td>89~80</td>
                <td>79~70</td>
                <td>69~60</td>
                <td>59~50</td>
                <td>49~40</td>
                <td>39~30</td>
                <td>29~20</td>
                <td>19~0</td>
              </tr>
              <tr>
                <td>제2외국어/한문</td>
                <td>50~45</td>
                <td>44~40</td>
                <td>39~35</td>
                <td>34~30</td>
                <td>29~25</td>
                <td>24~20</td>
                <td>19~15</td>
                <td>14~9</td>
                <td>9~0</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="term-note">
          ※ 영역(과목)을 선택하지 않은 경우 '-'로, 선택 후 결시한 경우 'K'로 표기함.<br>
          ※ 자세한 사항은 수능 홈페이지(www.suneung.re.kr)를 참조하시기 바랍니다.
        </p>
      </div> -->
    </div>

    <!-- Navigation Buttons -->
    <div class="navigation-buttons">
      <Button
        padding="10px 18px 10px 15px"
        :fontSize="24"
        fontWeight="600"
        backgroundColor="#FFFFFF"
        textColor="#1144FF"
        borderStyle="solid"
        borderWidth="1px"
        borderColor="#1144FF"
        borderRadius="6px"
        iconPosition="left"
        iconType="arrow"
        iconColor="blue"
        :gap="8"
        @click="handlePrev"
      >
        이전으로
      </Button>
      <Button
        padding="10px 15px 10px 18px"
        :fontSize="24"
        fontWeight="600"
        backgroundColor="#FFFFFF"
        textColor="#1144FF"
        borderStyle="solid"
        borderWidth="1px"
        borderColor="#1144FF"
        borderRadius="6px"
        iconPosition="right"
        iconType="arrow"
        iconColor="blue"
        :gap="8"
        @click="handleNext"
      >
        다음으로
      </Button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import api from "@/utils/api";
import Button from "@/components/common/Button.vue";
import PageTitle from "@/components/common/PageTitle.vue";
import defaultAvatar from "@/assets/placeholder.svg";

const router = useRouter();
const route = useRoute();

// URL 쿼리 파라미터
const scoreId = computed(() => route.query.id);

// User Profile Data
const userProfile = ref({
  name: "",
  role: "학생",
  profileImage: null,
  school: {
    name: "",
    type: "",
  },
  entryYear: "",
  grade: "",
});

const loading = ref(true);
const remainingEdits = ref(1);
const isFormExpanded = ref(true);

// 성적 메타 정보
const scoreMeta = ref({
  year: "",
  grade: "",
  month: "",
  examType: "",
});

// 폼 타이틀 (동적)
const formTitle = computed(() => {
  if (scoreMeta.value.examType === "sat") {
    return `${scoreMeta.value.year}학년도 대학수학능력시험`;
  }
  if (scoreMeta.value.month) {
    return `${scoreMeta.value.year}년 ${scoreMeta.value.month}월 모의고사`;
  }
  return `${scoreMeta.value.year || ""} 수능 실채점`;
});

// 학교 유형 표시
const schoolTypeLabel = computed(() => {
  const types = {
    general: "일반고",
    special: "특목고",
    autonomous: "자율고",
    vocational: "특성화고",
    art: "예술고",
  };
  return (
    types[userProfile.value.school?.type] ||
    userProfile.value.school?.type ||
    ""
  );
});

// Grade Data
const gradeData = ref({
  koreanHistory: { grade: "" },
  korean: { type: "", standardScore: "", percentile: "", grade: "" },
  math: { type: "", standardScore: "", percentile: "", grade: "" },
  english: { grade: "" },
  inquiry1: { type: "", standardScore: "", percentile: "", grade: "" },
  inquiry2: { type: "", standardScore: "", percentile: "", grade: "" },
  secondLanguage: { grade: "" },
});

// 프로필 정보 가져오기
const fetchProfile = async () => {
  try {
    const response = await api.get("/student-profile");
    if (response.data.success) {
      const user = response.data.data.user;
      const student = response.data.data.student;

      userProfile.value = {
        name: user?.name || "",
        role: "학생",
        profileImage: user?.profileImageUrl || null,
        school: {
          name: student?.schoolName || "",
          type: student?.schoolType || "",
        },
        entryYear:
          student?.targetYear && student?.grade
            ? student.targetYear - 3 + student.grade
            : "",
        grade: student?.grade || "",
      };
    }
  } catch (err) {
    console.error("프로필 로딩 실패:", err);
  }
};

// 성적 데이터 가져오기
const fetchScoreData = async () => {
  if (!scoreId.value) return;

  try {
    const response = await api.get(
      `/student-profile/mock-exam-scores/${scoreId.value}`,
    );
    if (response.data.success && response.data.data) {
      const score = response.data.data;

      // 메타 정보 설정
      scoreMeta.value = {
        year: score.year,
        grade: score.grade,
        month: score.month,
        examType: score.examType,
      };

      remainingEdits.value = score.remainingEdits ?? 1;

      // 성적 데이터 설정
      if (score.scores) {
        gradeData.value = {
          koreanHistory: { grade: score.scores.koreanHistory?.grade || "" },
          korean: {
            type: score.scores.korean?.type || "",
            standardScore: score.scores.korean?.standardScore || "",
            percentile: score.scores.korean?.percentile || "",
            grade: score.scores.korean?.grade || "",
          },
          math: {
            type: score.scores.math?.type || "",
            standardScore: score.scores.math?.standardScore || "",
            percentile: score.scores.math?.percentile || "",
            grade: score.scores.math?.grade || "",
          },
          english: { grade: score.scores.english?.grade || "" },
          inquiry1: {
            type: score.scores.inquiry1?.type || "",
            standardScore: score.scores.inquiry1?.standardScore || "",
            percentile: score.scores.inquiry1?.percentile || "",
            grade: score.scores.inquiry1?.grade || "",
          },
          inquiry2: {
            type: score.scores.inquiry2?.type || "",
            standardScore: score.scores.inquiry2?.standardScore || "",
            percentile: score.scores.inquiry2?.percentile || "",
            grade: score.scores.inquiry2?.grade || "",
          },
          secondLanguage: { grade: score.scores.secondLanguage?.grade || "" },
        };
      }
    }
  } catch (err) {
    console.error("성적 데이터 로딩 실패:", err);
  }
};

// Methods
const toggleForm = () => {
  isFormExpanded.value = !isFormExpanded.value;
};

const handleUpload = () => {
  // 수정 페이지로 이동
  router.push({
    path: "/my-admission/regular-score-input",
    query: {
      year: scoreMeta.value.year,
      grade: scoreMeta.value.grade,
      month: scoreMeta.value.month,
      examKey:
        scoreMeta.value.examType === "sat" ? "sat" : scoreMeta.value.month,
    },
  });
};

const handleEdit = () => {
  // 수정 페이지로 이동
  router.push({
    path: "/my-admission/regular-score-input",
    query: {
      year: scoreMeta.value.year,
      grade: scoreMeta.value.grade,
      month: scoreMeta.value.month,
      examKey:
        scoreMeta.value.examType === "sat" ? "sat" : scoreMeta.value.month,
    },
  });
};

const handlePrev = () => {
  router.push("/my-admission/grade-management");
};

const handleNext = () => {
  router.push("/my-admission/grade-management");
};

const goToProfileEdit = () => {
  router.push("/student/mypage/edit");
};

onMounted(async () => {
  loading.value = true;
  await Promise.all([fetchProfile(), fetchScoreData()]);
  loading.value = false;
});
</script>

<style scoped>
.regular-score-view-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Profile Section */
.profile-section {
  width: 100%;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 30px;
}

.profile-left {
  display: flex;
  gap: 30px;
  align-items: center;
  flex: 1;
}

.profile-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-info-wrapper {
  display: flex;
  gap: 20px;
  flex: 1;
}

.profile-name-row {
  display: flex;
  gap: 20px;
  align-items: center;
}

.profile-name-group {
  display: flex;
  gap: 16px;
  align-items: center;
}

.profile-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.profile-edit-icon {
  width: 24px;
  height: 24px;
  cursor: pointer;
}

.profile-label {
  background-color: #e3e9ff;
  border-radius: 26px;
  padding: 5px 14px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #1144ff;
}

.profile-school-info {
  display: flex;
  gap: 10px;
  align-items: center;
}

.school-item {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #0f0f0f;
}

.separator {
  width: 6px;
  height: 6px;
  background-color: #e8e8e8;
  border-radius: 50%;
}

/* Progress Steps */
.progress-steps {
  display: flex;
  gap: 30px;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
}

.step-item {
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 24px;
  border-radius: 8px;
  width: 240px;
}

.step-active {
  background-color: #345ef8;
  border: 1px solid #345ef8;
  box-shadow: 0px 40px 40px 0px rgba(109, 140, 255, 0.4);
}

.step-active .step-number {
  border: 1px solid white;
  color: white;
}

.step-active .step-label {
  color: white;
}

.step-inactive {
  background-color: white;
  border: 1px solid #e8e8e8;
  box-shadow: 0px 10px 20px 0px rgba(0, 0, 0, 0.1);
}

.step-inactive .step-number {
  background-color: #f1f1f1;
  border: 1px solid #e8e8e8;
  color: #8a8a8a;
}

.step-inactive .step-label {
  color: #8a8a8a;
}

.step-number {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  flex-shrink: 0;
}

.step-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 20px;
  justify-content: flex-end;
}

.btn-upload,
.btn-modify {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 14px 18px 14px 16px;
  border-radius: 8px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-upload {
  background-color: #1144ff;
  border: none;
  color: #ffffff;
}

.btn-upload:hover {
  background-color: #0d35cc;
}

.btn-modify {
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  color: #1e1e1e;
}

.btn-modify:hover {
  background-color: #f9f9f9;
}

.btn-icon {
  width: 24px;
  height: 24px;
}

/* Warning Notice */
.notice-box {
  display: flex;
  gap: 10px;
  padding: 24px;
  border-radius: 12px;
}

.notice-warning {
  background-color: #fff3f3;
  border: 1px solid #f3dbdb;
}

.notice-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.notice-content {
  flex: 1;
}

.notice-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #e85555;
  margin: 0 0 8px 0;
}

.notice-list {
  list-style: none;
  padding: 0;
  margin: 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #e85555;
}

.notice-list li {
  position: relative;
  padding-left: 12px;
}

.notice-list li::before {
  content: "•";
  position: absolute;
  left: 0;
}

/* Edit Count Box */
.edit-count-box {
  background-color: #f7f8fb;
  border: 1px solid #e1e3e9;
  border-radius: 4px;
  padding: 10px 24px;
  text-align: center;
}

.edit-count-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #345ef8;
  margin: 0;
}

/* Grade Form */
.grade-form-container {
  width: 100%;
}

.grade-form {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.form-header {
  background-color: #f4f4fe;
  padding: 30px 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  border-radius: 20px;
}

.form-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #0f0f0f;
}

.dropdown-icon {
  width: 32px;
  height: 32px;
  transition: transform 0.3s;
}

.dropdown-icon--rotated {
  transform: rotate(180deg);
}

.form-content {
  display: flex;
  flex-direction: column;
  border-top: 2px solid #e8e8e8;
  margin-top: 20px;
}

/* Grade Table */
.grade-table {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.table-row {
  display: grid;
  grid-template-columns: 101px 120px 1fr 1fr 120px 1fr 1fr 140px;
  width: 100%;
}

.cell {
  border-right: 1px solid #e8e8e8;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.cell:last-child {
  border-right: none;
}

/* Header Row */
.header-row {
  background-color: #f9f9f9;
}

.header-cell {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
  padding: 16px 20px;
}

.subject-group {
  display: flex;
  flex-direction: column;
  padding: 0;
}

.subject-header {
  width: 100%;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
  padding: 16px 20px;
  border-bottom: 1px solid #e8e8e8;
  background-color: #f9f9f9;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.subject-value-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px 20px 16px;
  background-color: #f9f9f9;
  flex: 1;
}

.subject-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
}

/* Data Rows */
.data-row {
  height: 72px;
}

.label-cell {
  background-color: #f9f9f9;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
}

.empty-cell {
  background-color: transparent;
}

.data-cell {
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.data-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
}

/* Term Explanation */
.term-explanation {
  background-color: #f7f8fb;
  border: 1px solid #e1e3e9;
  border-radius: 4px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.term-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -0.8px;
  color: #345ef8;
  margin: 0 0 10px 0;
}

.term-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.term-subtitle {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
}

.term-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #0f0f0f;
  margin: 0;
}

.formula-box {
  background-color: white;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  padding: 8px;
  margin: 4px 0;
}

.formula-box p {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #0f0f0f;
  margin: 0;
}

.term-list {
  list-style: disc;
  padding-left: 22.5px;
  margin: 4px 0;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #0f0f0f;
}

.term-note {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1.5;
  letter-spacing: -0.56px;
  color: #8a8a8a;
  margin: 4px 0 0 0;
}

/* Info Table */
.info-table {
  width: 100%;
  border-collapse: collapse;
  border-top: 2px solid #b1b5be;
  margin: 4px 0;
  background-color: white;
}

.info-table th,
.info-table td {
  border: 1px solid #e8e8e8;
  text-align: center;
  font-family: "Pretendard", sans-serif;
  padding: 16px 20px;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
}

.info-table thead th {
  background-color: #f7f7f7;
  font-weight: 600;
  color: #0f0f0f;
}

.info-table tbody td {
  font-weight: 500;
  color: #585858;
}

.info-table tbody tr td:first-child {
  background-color: #f7f7f7;
}

/* Navigation Buttons */
.navigation-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

/* 모바일 반응형 */
@media (max-width: 768px) {
  .regular-score-view-content {
    margin-top: 40px;
    gap: 20px;
  }

  /* Profile Section */
  .profile-section {
    flex-direction: column;
    gap: 20px;
  }

  .profile-left {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    width: 100%;
  }

  .profile-avatar {
    width: 72px;
    height: 72px;
  }

  .profile-info-wrapper {
    flex-direction: column;
    gap: 12px;
    width: 100%;
  }

  .profile-name-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .profile-name-group {
    gap: 16px;
  }

  .profile-name {
    font-size: 32px;
    letter-spacing: -1.28px;
  }

  .profile-edit-icon {
    width: 24px;
    height: 24px;
  }

  .profile-label {
    padding: 5px 14px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .profile-school-info {
    flex-wrap: wrap;
    gap: 10px;
  }

  .school-item {
    font-size: 18px;
    font-weight: 500;
    letter-spacing: -0.72px;
  }

  .separator {
    width: 6px;
    height: 6px;
  }

  /* Action Buttons */
  .action-buttons {
    width: 100%;
    gap: 10px;
  }

  .btn-upload,
  .btn-modify {
    flex: 1;
    justify-content: center;
    padding: 10px 18px 10px 16px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .btn-icon {
    width: 24px;
    height: 24px;
  }

  /* Warning Notice */
  .notice-box {
    padding: 16px;
    gap: 10px;
    align-items: center;
  }

  .notice-icon {
    width: 18px;
    height: 18px;
    margin-top: 0;
  }

  .notice-title {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }

  .notice-list {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }

  /* Edit Count Box */
  .edit-count-box {
    padding: 10px 20px;
  }

  .edit-count-text {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.64px;
  }

  /* Grade Form */
  .form-header {
    padding: 30px 24px;
  }

  .form-title {
    font-size: 20px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.8px;
  }

  .dropdown-icon {
    width: 32px;
    height: 32px;
  }

  /* Grade Table - 가로 스크롤 */
  .form-content {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .grade-table {
    min-width: 800px;
  }

  /* Term Explanation */
  .term-explanation {
    padding: 20px;
    gap: 10px;
  }

  .term-title {
    font-size: 18px;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.72px;
  }

  .term-subtitle {
    font-size: 16px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: -0.64px;
  }

  .term-description {
    font-size: 15px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }

  .formula-box p {
    font-size: 15px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }

  .term-list {
    font-size: 15px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }

  .term-note {
    font-size: 14px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.56px;
  }

  /* Info Tables - 가로 스크롤 */
  .info-table-wrapper {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .info-table {
    min-width: 800px;
    width: 100%;
  }

  .info-table th,
  .info-table td {
    font-size: 14px;
    padding: 12px 10px;
    letter-spacing: -0.56px;
    white-space: nowrap;
  }

  /* Navigation Buttons */
  .navigation-buttons {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    width: 100%;
    margin-top: 20px;
  }

  .navigation-buttons :deep(button) {
    font-family: "Pretendard", sans-serif;
    padding: 10px 18px 10px 15px !important;
    font-size: 16px !important;
    font-weight: 600 !important;
    line-height: 1 !important;
    letter-spacing: -0.64px !important;
    border-radius: 6px !important;
    gap: 8px !important;
  }

  .navigation-buttons :deep(button:first-child) {
    padding: 10px 18px 10px 15px !important;
  }

  .navigation-buttons :deep(button:last-child) {
    padding: 10px 15px 10px 18px !important;
  }
}
</style>
