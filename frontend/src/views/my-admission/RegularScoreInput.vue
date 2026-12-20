<template>
  <PageTitle
    title="AI 정시 분석"
    subtitle="설명을 입력해 주세요."
  />

  <div class="regular-score-input-content">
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
              <img src="@/assets/icons/icon-edit.svg" alt="edit" class="profile-edit-icon" @click="goToProfileEdit" />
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
          <!-- Action Buttons -->
    <div class="action-buttons">
      <button class="btn-upload" @click="handleUpload">
        <img src="@/assets/icons/icon-upload-white.svg" alt="" class="btn-icon" />
        업로드하기
      </button>
      <button class="btn-modify" @click="saveScore">
        <img src="@/assets/icons/icon-edit-black.svg" alt="" class="btn-icon" />
        저장하기
      </button>
    </div>
    </div>

    <!-- Alert Message -->
    <div class="alert-message">
      <img src="@/assets/icons/icon-alert-circle.svg" alt="" class="alert-icon" />
      <div class="alert-text">
        성적표는 최초입력 후 2회 수정 가능합니다.<br />
        수정 가능횟수가 0이 되면 더 이상 수정이 불가하니 성적 입력시 신중히 작성 하시기 바랍니다. 입력하신 성적표를 통해 수능 환산 점수가 계산 되므로 본인이 받은 수능 성적표 내용과 일치하도록 작성해 주세요.
      </div>
    </div>

    <!-- Grade Input Form -->
    <div class="grade-form">
      <div class="form-header" @click="toggleFormExpanded">
        <span class="form-title">{{ formTitle }}</span>
        <img 
          src="@/assets/icons/icon-arrow-up.svg" 
          alt="" 
          class="dropdown-icon" 
          :class="{ 'dropdown-icon--rotated': isFormExpanded }"
        />
      </div>

        <div v-if="isFormExpanded" class="form-content">
          <div class="grade-table grade-table-pc">
            <!-- Header Row -->
            <div class="table-row header-row">
              <div class="cell header-cell category-cell">구분</div>
              <div class="cell header-cell korean-history-cell">한국사</div>
              <div class="cell header-cell subject-group">
                <div class="subject-header">국어</div>
                <div class="subject-select-wrapper">
                  <select v-model="gradeData.korean.type" class="subject-select">
                    <option value="">선택</option>
                    <option value="화법과 작문">화법과 작문</option>
                    <option value="언어와 매체">언어와 매체</option>
                  </select>
                  <span class="reset-link" @click.stop="resetSubject('korean')">초기화</span>
                </div>
              </div>
              <div class="cell header-cell subject-group">
                <div class="subject-header">수학</div>
                <div class="subject-select-wrapper">
                  <select v-model="gradeData.math.type" class="subject-select">
                    <option value="">선택</option>
                    <option value="확률과 통계">확률과 통계</option>
                    <option value="미적분">미적분</option>
                    <option value="기하">기하</option>
                  </select>
                  <span class="reset-link" @click.stop="resetSubject('math')">초기화</span>
                </div>
              </div>
              <div class="cell header-cell english-cell">영어</div>
              <div class="cell header-cell subject-group">
                <div class="subject-header">탐구 1</div>
                <div class="subject-select-wrapper">
                  <select v-model="gradeData.inquiry1.type" class="subject-select">
                    <option value="">선택</option>
                    <optgroup label="사회탐구">
                      <option value="생활과 윤리">생활과 윤리</option>
                      <option value="윤리와 사상">윤리와 사상</option>
                      <option value="한국지리">한국지리</option>
                      <option value="세계지리">세계지리</option>
                      <option value="동아시아사">동아시아사</option>
                      <option value="세계사">세계사</option>
                      <option value="정치와 법">정치와 법</option>
                      <option value="경제">경제</option>
                      <option value="사회·문화">사회·문화</option>
                    </optgroup>
                    <optgroup label="과학탐구">
                      <option value="물리학Ⅰ">물리학Ⅰ</option>
                      <option value="물리학Ⅱ">물리학Ⅱ</option>
                      <option value="화학Ⅰ">화학Ⅰ</option>
                      <option value="화학Ⅱ">화학Ⅱ</option>
                      <option value="생명과학Ⅰ">생명과학Ⅰ</option>
                      <option value="생명과학Ⅱ">생명과학Ⅱ</option>
                      <option value="지구과학Ⅰ">지구과학Ⅰ</option>
                      <option value="지구과학Ⅱ">지구과학Ⅱ</option>
                    </optgroup>
                  </select>
                  <span class="reset-link" @click.stop="resetSubject('inquiry1')">초기화</span>
                </div>
              </div>
              <div class="cell header-cell subject-group">
                <div class="subject-header">탐구 2</div>
                <div class="subject-select-wrapper">
                  <select v-model="gradeData.inquiry2.type" class="subject-select">
                    <option value="">선택</option>
                    <optgroup label="사회탐구">
                      <option value="생활과 윤리">생활과 윤리</option>
                      <option value="윤리와 사상">윤리와 사상</option>
                      <option value="한국지리">한국지리</option>
                      <option value="세계지리">세계지리</option>
                      <option value="동아시아사">동아시아사</option>
                      <option value="세계사">세계사</option>
                      <option value="정치와 법">정치와 법</option>
                      <option value="경제">경제</option>
                      <option value="사회·문화">사회·문화</option>
                    </optgroup>
                    <optgroup label="과학탐구">
                      <option value="물리학Ⅰ">물리학Ⅰ</option>
                      <option value="물리학Ⅱ">물리학Ⅱ</option>
                      <option value="화학Ⅰ">화학Ⅰ</option>
                      <option value="화학Ⅱ">화학Ⅱ</option>
                      <option value="생명과학Ⅰ">생명과학Ⅰ</option>
                      <option value="생명과학Ⅱ">생명과학Ⅱ</option>
                      <option value="지구과학Ⅰ">지구과학Ⅰ</option>
                      <option value="지구과학Ⅱ">지구과학Ⅱ</option>
                    </optgroup>
                  </select>
                  <span class="reset-link" @click.stop="resetSubject('inquiry2')">초기화</span>
                </div>
              </div>
              <div class="cell header-cell second-language-cell">제 2 외국어</div>
            </div>

            <!-- Standard Score Row -->
            <div class="table-row data-row">
              <div class="cell label-cell">표준점수</div>
              <div class="cell empty-cell"></div>
              <div class="cell input-cell">
                <input v-model="gradeData.korean.standardScore" type="text" class="input-field" />
              </div>
              <div class="cell input-cell">
                <input v-model="gradeData.math.standardScore" type="text" class="input-field" />
              </div>
              <div class="cell empty-cell"></div>
              <div class="cell input-cell">
                <input v-model="gradeData.inquiry1.standardScore" type="text" class="input-field" />
              </div>
              <div class="cell input-cell">
                <input v-model="gradeData.inquiry2.standardScore" type="text" class="input-field" />
              </div>
              <div class="cell empty-cell"></div>
            </div>

            <!-- Percentile Row -->
            <div class="table-row data-row">
              <div class="cell label-cell">백분위</div>
              <div class="cell empty-cell"></div>
              <div class="cell input-cell">
                <input v-model="gradeData.korean.percentile" type="text" class="input-field" />
              </div>
              <div class="cell input-cell">
                <input v-model="gradeData.math.percentile" type="text" class="input-field" />
              </div>
              <div class="cell empty-cell"></div>
              <div class="cell input-cell">
                <input v-model="gradeData.inquiry1.percentile" type="text" class="input-field" />
              </div>
              <div class="cell input-cell">
                <input v-model="gradeData.inquiry2.percentile" type="text" class="input-field" />
              </div>
              <div class="cell empty-cell"></div>
            </div>

            <!-- Grade Row -->
            <div class="table-row data-row">
              <div class="cell label-cell">등급</div>
              <div class="cell select-cell">
                <select v-model="gradeData.koreanHistory.grade" class="grade-select">
                  <option value="">선택</option>
                  <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                </select>
              </div>
              <div class="cell select-cell">
                <select v-model="gradeData.korean.grade" class="grade-select">
                  <option value="">선택</option>
                  <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                </select>
              </div>
              <div class="cell select-cell">
                <select v-model="gradeData.math.grade" class="grade-select">
                  <option value="">선택</option>
                  <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                </select>
              </div>
              <div class="cell select-cell">
                <select v-model="gradeData.english.grade" class="grade-select">
                  <option value="">선택</option>
                  <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                </select>
              </div>
              <div class="cell select-cell">
                <select v-model="gradeData.inquiry1.grade" class="grade-select">
                  <option value="">선택</option>
                  <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                </select>
              </div>
              <div class="cell select-cell">
                <select v-model="gradeData.inquiry2.grade" class="grade-select">
                  <option value="">선택</option>
                  <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                </select>
              </div>
              <div class="cell select-cell">
                <select v-model="gradeData.secondLanguage.grade" class="grade-select">
                  <option value="">선택</option>
                  <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                </select>
              </div>
            </div>
          </div>

          <!-- 모바일 폼 -->
          <div class="grade-form-mobile">
            <!-- 한국사 -->
            <div class="subject-section-mobile">
              <div class="subject-title-mobile">한국사</div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">등급</div>
                <div class="form-input-wrapper-mobile">
                  <select v-model="gradeData.koreanHistory.grade" class="form-select-mobile">
                    <option value="">선택</option>
                    <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 국어 -->
            <div class="subject-section-mobile">
              <div class="subject-title-mobile">국어</div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">선택과목</div>
                <div class="form-input-wrapper-mobile subject-select-wrapper-mobile">
                  <select v-model="gradeData.korean.type" class="form-select-mobile form-select-subject-mobile">
                    <option value="">선택</option>
                    <option value="화법과 작문">화법과 작문</option>
                    <option value="언어와 매체">언어와 매체</option>
                  </select>
                  <span class="reset-link-mobile" @click="resetSubject('korean')">초기화</span>
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">표준점수</div>
                <div class="form-input-wrapper-mobile">
                  <input v-model="gradeData.korean.standardScore" type="text" class="form-input-mobile" placeholder="입력" />
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">백분위</div>
                <div class="form-input-wrapper-mobile">
                  <input v-model="gradeData.korean.percentile" type="text" class="form-input-mobile" placeholder="입력" />
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">등급</div>
                <div class="form-input-wrapper-mobile">
                  <select v-model="gradeData.korean.grade" class="form-select-mobile">
                    <option value="">선택</option>
                    <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 수학 -->
            <div class="subject-section-mobile">
              <div class="subject-title-mobile">수학</div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">선택과목</div>
                <div class="form-input-wrapper-mobile subject-select-wrapper-mobile">
                  <select v-model="gradeData.math.type" class="form-select-mobile form-select-subject-mobile">
                    <option value="">선택</option>
                    <option value="확률과 통계">확률과 통계</option>
                    <option value="미적분">미적분</option>
                    <option value="기하">기하</option>
                  </select>
                  <span class="reset-link-mobile" @click="resetSubject('math')">초기화</span>
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">표준점수</div>
                <div class="form-input-wrapper-mobile">
                  <input v-model="gradeData.math.standardScore" type="text" class="form-input-mobile" placeholder="입력" />
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">백분위</div>
                <div class="form-input-wrapper-mobile">
                  <input v-model="gradeData.math.percentile" type="text" class="form-input-mobile" placeholder="입력" />
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">등급</div>
                <div class="form-input-wrapper-mobile">
                  <select v-model="gradeData.math.grade" class="form-select-mobile">
                    <option value="">선택</option>
                    <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 영어 -->
            <div class="subject-section-mobile">
              <div class="subject-title-mobile">영어</div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">등급</div>
                <div class="form-input-wrapper-mobile">
                  <select v-model="gradeData.english.grade" class="form-select-mobile">
                    <option value="">선택</option>
                    <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 탐구 1 -->
            <div class="subject-section-mobile">
              <div class="subject-title-mobile">탐구 1</div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">선택과목</div>
                <div class="form-input-wrapper-mobile subject-select-wrapper-mobile">
                  <select v-model="gradeData.inquiry1.type" class="form-select-mobile form-select-subject-mobile">
                    <option value="">선택</option>
                    <optgroup label="사회탐구">
                      <option value="생활과 윤리">생활과 윤리</option>
                      <option value="윤리와 사상">윤리와 사상</option>
                      <option value="한국지리">한국지리</option>
                      <option value="세계지리">세계지리</option>
                      <option value="동아시아사">동아시아사</option>
                      <option value="세계사">세계사</option>
                      <option value="정치와 법">정치와 법</option>
                      <option value="경제">경제</option>
                      <option value="사회·문화">사회·문화</option>
                    </optgroup>
                    <optgroup label="과학탐구">
                      <option value="물리학Ⅰ">물리학Ⅰ</option>
                      <option value="물리학Ⅱ">물리학Ⅱ</option>
                      <option value="화학Ⅰ">화학Ⅰ</option>
                      <option value="화학Ⅱ">화학Ⅱ</option>
                      <option value="생명과학Ⅰ">생명과학Ⅰ</option>
                      <option value="생명과학Ⅱ">생명과학Ⅱ</option>
                      <option value="지구과학Ⅰ">지구과학Ⅰ</option>
                      <option value="지구과학Ⅱ">지구과학Ⅱ</option>
                    </optgroup>
                  </select>
                  <span class="reset-link-mobile" @click="resetSubject('inquiry1')">초기화</span>
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">표준점수</div>
                <div class="form-input-wrapper-mobile">
                  <input v-model="gradeData.inquiry1.standardScore" type="text" class="form-input-mobile" placeholder="입력" />
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">백분위</div>
                <div class="form-input-wrapper-mobile">
                  <input v-model="gradeData.inquiry1.percentile" type="text" class="form-input-mobile" placeholder="입력" />
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">등급</div>
                <div class="form-input-wrapper-mobile">
                  <select v-model="gradeData.inquiry1.grade" class="form-select-mobile">
                    <option value="">선택</option>
                    <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 탐구 2 -->
            <div class="subject-section-mobile">
              <div class="subject-title-mobile">탐구 2</div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">선택과목</div>
                <div class="form-input-wrapper-mobile subject-select-wrapper-mobile">
                  <select v-model="gradeData.inquiry2.type" class="form-select-mobile form-select-subject-mobile">
                    <option value="">선택</option>
                    <optgroup label="사회탐구">
                      <option value="생활과 윤리">생활과 윤리</option>
                      <option value="윤리와 사상">윤리와 사상</option>
                      <option value="한국지리">한국지리</option>
                      <option value="세계지리">세계지리</option>
                      <option value="동아시아사">동아시아사</option>
                      <option value="세계사">세계사</option>
                      <option value="정치와 법">정치와 법</option>
                      <option value="경제">경제</option>
                      <option value="사회·문화">사회·문화</option>
                    </optgroup>
                    <optgroup label="과학탐구">
                      <option value="물리학Ⅰ">물리학Ⅰ</option>
                      <option value="물리학Ⅱ">물리학Ⅱ</option>
                      <option value="화학Ⅰ">화학Ⅰ</option>
                      <option value="화학Ⅱ">화학Ⅱ</option>
                      <option value="생명과학Ⅰ">생명과학Ⅰ</option>
                      <option value="생명과학Ⅱ">생명과학Ⅱ</option>
                      <option value="지구과학Ⅰ">지구과학Ⅰ</option>
                      <option value="지구과학Ⅱ">지구과학Ⅱ</option>
                    </optgroup>
                  </select>
                  <span class="reset-link-mobile" @click="resetSubject('inquiry2')">초기화</span>
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">표준점수</div>
                <div class="form-input-wrapper-mobile">
                  <input v-model="gradeData.inquiry2.standardScore" type="text" class="form-input-mobile" placeholder="입력" />
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">백분위</div>
                <div class="form-input-wrapper-mobile">
                  <input v-model="gradeData.inquiry2.percentile" type="text" class="form-input-mobile" placeholder="입력" />
                </div>
              </div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">등급</div>
                <div class="form-input-wrapper-mobile">
                  <select v-model="gradeData.inquiry2.grade" class="form-select-mobile">
                    <option value="">선택</option>
                    <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- 제2외국어 -->
            <div class="subject-section-mobile">
              <div class="subject-title-mobile">제2외국어</div>
              <div class="form-row-mobile">
                <div class="form-label-mobile">등급</div>
                <div class="form-input-wrapper-mobile">
                  <select v-model="gradeData.secondLanguage.grade" class="form-select-mobile">
                    <option value="">선택</option>
                    <option v-for="n in 9" :key="n" :value="n">{{ n }}등급</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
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
            :gap="8"
            @click="handlePrevious"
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
            :gap="8"
            @click="handleNext"
          >
            다음으로
          </Button>
        </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/utils/api'
import PageTitle from '@/components/common/PageTitle.vue'
import Button from '@/components/common/Button.vue'
import defaultAvatar from '@/assets/placeholder.svg'

const router = useRouter()
const route = useRoute()

// 자동 등급 계산 타이머
let autoCalcTimers = {}

// URL 쿼리 파라미터
const queryYear = computed(() => route.query.year || new Date().getFullYear().toString())
const queryGrade = computed(() => route.query.grade || '1')
const queryMonth = computed(() => route.query.month || '')
const queryExamKey = computed(() => route.query.examKey || '')

// 폼 타이틀 (동적)
const formTitle = computed(() => {
  if (queryExamKey.value === 'sat') {
    return `${queryYear.value}학년도 대학수학능력시험`
  }
  if (queryMonth.value) {
    return `${queryYear.value}년 ${queryMonth.value}월 모의고사`
  }
  return `${queryYear.value} 수능 실채점`
})

// User Profile Data
const userProfile = ref({
  name: '',
  role: '학생',
  profileImage: null,
  school: {
    name: '',
    type: ''
  },
  entryYear: '',
  grade: ''
})

const loading = ref(true)
const saving = ref(false)
const existingScoreId = ref(null)

// 학교 유형 표시
const schoolTypeLabel = computed(() => {
  const types = {
    general: '일반고',
    special: '특목고',
    autonomous: '자율고',
    vocational: '특성화고',
    art: '예술고'
  }
  return types[userProfile.value.school?.type] || userProfile.value.school?.type || ''
})

// Form State
const isFormExpanded = ref(true)

// Grade Data
const gradeData = ref({
  koreanHistory: {
    grade: ''
  },
  korean: {
    type: '',
    standardScore: '',
    percentile: '',
    grade: ''
  },
  math: {
    type: '',
    standardScore: '',
    percentile: '',
    grade: ''
  },
  english: {
    grade: ''
  },
  inquiry1: {
    type: '',
    standardScore: '',
    percentile: '',
    grade: ''
  },
  inquiry2: {
    type: '',
    standardScore: '',
    percentile: '',
    grade: ''
  },
  secondLanguage: {
    grade: ''
  }
})

// 프로필 정보 가져오기
const fetchProfile = async () => {
  try {
    const response = await api.get('/student-profile')
    if (response.data.success) {
      const user = response.data.data.user
      const student = response.data.data.student

      userProfile.value = {
        name: user?.name || '',
        role: '학생',
        profileImage: user?.profileImageUrl || null,
        school: {
          name: student?.schoolName || '',
          type: student?.schoolType || ''
        },
        entryYear: student?.targetYear && student?.grade
          ? student.targetYear - 3 + student.grade
          : '',
        grade: student?.grade || ''
      }
    }
  } catch (err) {
    console.error('프로필 로딩 실패:', err)
  }
}

// 기존 성적 데이터 가져오기
const fetchExistingScore = async () => {
  try {
    const response = await api.get('/student-profile/mock-exams', {
      params: {
        year: queryYear.value,
        grade: queryGrade.value,
        examType: queryExamKey.value === 'sat' ? 'sat' : 'mock'
      }
    })
    if (response.data.success && response.data.data) {
      // 배열로 올 경우 해당 월 데이터 찾기
      const examList = Array.isArray(response.data.data) ? response.data.data : [response.data.data]
      const score = examList.find(exam => {
        if (queryExamKey.value === 'sat') {
          return exam.examType === 'sat'
        }
        // 모의고사의 경우 examDate에서 월 추출하여 비교
        if (exam.examDate && queryMonth.value) {
          const examMonth = new Date(exam.examDate).getMonth() + 1
          return examMonth === parseInt(queryMonth.value)
        }
        return false
      })

      if (score) {
        existingScoreId.value = score.id

        // 백엔드 형식을 프론트엔드 형식으로 변환
        gradeData.value = {
          koreanHistory: {
            grade: score.koreanHistoryGrade || ''
          },
          korean: {
            type: '', // 백엔드에서 선택과목 정보 제공하지 않음
            standardScore: score.koreanScore || '',
            percentile: score.koreanPercentile || '',
            grade: score.koreanGrade || ''
          },
          math: {
            type: '',
            standardScore: score.mathScore || '',
            percentile: score.mathPercentile || '',
            grade: score.mathGrade || ''
          },
          english: {
            grade: score.englishGrade || ''
          },
          inquiry1: {
            type: score.elective1Subject || '',
            standardScore: score.elective1Score || '',
            percentile: score.elective1Percentile || '',
            grade: score.elective1Grade || ''
          },
          inquiry2: {
            type: score.elective2Subject || '',
            standardScore: score.elective2Score || '',
            percentile: score.elective2Percentile || '',
            grade: score.elective2Grade || ''
          },
          secondLanguage: {
            grade: score.secondLanguageGrade || ''
          }
        }
      }
    }
  } catch (err) {
    // 기존 데이터가 없는 경우 무시
    console.log('기존 성적 없음')
  }
}

// 성적 저장
const saveScore = async () => {
  saving.value = true
  try {
    // 백엔드 API 형식에 맞게 데이터 변환
    // ExamType enum: pyeongwon(평가원), private(사설), suneung(수능)
    const examTypeMap = {
      'sat': 'suneung',
      'mock': 'pyeongwon'
    }
    const payload = {
      year: parseInt(queryYear.value),
      grade: parseInt(queryGrade.value),
      examType: examTypeMap[queryExamKey.value] || 'pyeongwon',
      examName: formTitle.value,
      examDate: queryMonth.value ? `${queryYear.value}-${String(queryMonth.value).padStart(2, '0')}-01` : `${queryYear.value}-01-01`,

      // 국어
      koreanScore: gradeData.value.korean.standardScore ? parseInt(gradeData.value.korean.standardScore) : null,
      koreanGrade: gradeData.value.korean.grade ? parseInt(gradeData.value.korean.grade) : null,
      koreanPercentile: gradeData.value.korean.percentile ? parseInt(gradeData.value.korean.percentile) : null,

      // 수학
      mathScore: gradeData.value.math.standardScore ? parseInt(gradeData.value.math.standardScore) : null,
      mathGrade: gradeData.value.math.grade ? parseInt(gradeData.value.math.grade) : null,
      mathPercentile: gradeData.value.math.percentile ? parseInt(gradeData.value.math.percentile) : null,

      // 영어 (등급만)
      englishScore: null,
      englishGrade: gradeData.value.english.grade ? parseInt(gradeData.value.english.grade) : null,
      englishPercentile: null,

      // 한국사
      koreanHistoryGrade: gradeData.value.koreanHistory.grade ? parseInt(gradeData.value.koreanHistory.grade) : null,

      // 탐구1 -> elective1
      elective1Subject: gradeData.value.inquiry1.type || null,
      elective1Score: gradeData.value.inquiry1.standardScore ? parseInt(gradeData.value.inquiry1.standardScore) : null,
      elective1Grade: gradeData.value.inquiry1.grade ? parseInt(gradeData.value.inquiry1.grade) : null,
      elective1Percentile: gradeData.value.inquiry1.percentile ? parseInt(gradeData.value.inquiry1.percentile) : null,

      // 탐구2 -> elective2
      elective2Subject: gradeData.value.inquiry2.type || null,
      elective2Score: gradeData.value.inquiry2.standardScore ? parseInt(gradeData.value.inquiry2.standardScore) : null,
      elective2Grade: gradeData.value.inquiry2.grade ? parseInt(gradeData.value.inquiry2.grade) : null,
      elective2Percentile: gradeData.value.inquiry2.percentile ? parseInt(gradeData.value.inquiry2.percentile) : null,

      // 제2외국어
      secondLanguageGrade: gradeData.value.secondLanguage.grade ? parseInt(gradeData.value.secondLanguage.grade) : null
    }

    if (existingScoreId.value) {
      await api.put(`/student-profile/mock-exams/${existingScoreId.value}`, payload)
    } else {
      await api.post('/student-profile/mock-exams', payload)
    }

    alert('성적이 저장되었습니다.')
    router.push('/my-admission/grade-management')
  } catch (err) {
    console.error('성적 저장 실패:', err)
    alert('성적 저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

// Methods
const handleUpload = () => {
  saveScore()
}

const handleModify = () => {
  console.log('수정하기')
}

const toggleFormExpanded = () => {
  isFormExpanded.value = !isFormExpanded.value
}

const resetSubject = (subject) => {
  if (gradeData.value[subject]) {
    gradeData.value[subject] = {
      type: '',
      standardScore: '',
      percentile: '',
      grade: ''
    }
  }
}

// 자동 등급 계산 함수
const autoCalculateGrade = async (subject, score, subjectDetail = null) => {
  if (!score || isNaN(parseInt(score))) return

  // 수능 연도 계산 (queryYear가 2026이면 2026학년도 수능)
  const year = parseInt(queryYear.value)

  try {
    const params = {
      year,
      subject,
      score: parseInt(score)
    }
    if (subjectDetail) {
      params.subjectDetail = subjectDetail
    }

    const response = await api.get('/suneung-cutoffs/calculate', { params })
    if (response.data.success && response.data.data) {
      const result = response.data.data
      return {
        grade: result.grade,
        percentile: result.percentile
      }
    }
  } catch (err) {
    // 등급컷 데이터가 없는 경우 조용히 실패
    console.log('자동 등급 계산 불가:', err.response?.data?.message || err.message)
  }
  return null
}

// 디바운스된 자동 계산 핸들러
const debouncedAutoCalc = (subject, apiSubject) => {
  return (newScore) => {
    // 기존 타이머 취소
    if (autoCalcTimers[subject]) {
      clearTimeout(autoCalcTimers[subject])
    }

    // 빈 값이면 계산하지 않음
    if (!newScore) return

    // 500ms 후 자동 계산
    autoCalcTimers[subject] = setTimeout(async () => {
      const subjectDetail = gradeData.value[subject]?.type || null
      const result = await autoCalculateGrade(apiSubject, newScore, subjectDetail)
      if (result) {
        // 등급과 백분위 자동 입력
        if (result.grade && !gradeData.value[subject].grade) {
          gradeData.value[subject].grade = result.grade
        }
        if (result.percentile && !gradeData.value[subject].percentile) {
          gradeData.value[subject].percentile = result.percentile
        }
      }
    }, 500)
  }
}

// 각 과목별 표준점수 변경 감지
watch(() => gradeData.value.korean.standardScore, debouncedAutoCalc('korean', 'korean'))
watch(() => gradeData.value.math.standardScore, debouncedAutoCalc('math', 'math'))
watch(() => gradeData.value.inquiry1.standardScore, debouncedAutoCalc('inquiry1', 'inquiry'))
watch(() => gradeData.value.inquiry2.standardScore, debouncedAutoCalc('inquiry2', 'inquiry'))

const handlePrevious = () => {
  router.push('/my-admission/grade-management')
}

const handleNext = () => {
  router.push('/my-admission/grade-management')
}

const goToProfileEdit = () => {
  router.push('/student/mypage/edit')
}

onMounted(async () => {
  loading.value = true
  await Promise.all([fetchProfile(), fetchExistingScore()])
  loading.value = false
})
</script>

<style scoped>

.regular-score-input-content {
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
  font-family: 'Pretendard', sans-serif;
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
  font-family: 'Pretendard', sans-serif;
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
  font-family: 'Pretendard', sans-serif;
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
  background-color: #E8E8E8;
  border-radius: 50%;
}

.profile-ticket-section {
  display: flex;
  align-items: flex-end;
  gap: 40px;
  background-color: rgba(217, 217, 255, 0.5);
  border-radius: 12px;
  padding: 20px;
  height: 100%;
}

.ticket-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
  height: 100%;
}

.ticket-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.ticket-count {
  display: flex;
  align-items: flex-end;
  gap: 6px;
}

.count-number {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 36px;
  line-height: 1;
  letter-spacing: -1.44px;
  text-transform: uppercase;
  color: #1144ff;
}

.count-unit {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.6;
  letter-spacing: -0.64px;
  text-transform: uppercase;
  color: #0f0f0f;
}

.count-usage {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1.6;
  letter-spacing: -0.56px;
  text-transform: uppercase;
  color: #929dc5;
}

.btn-purchase {
  background-color: #1144ff;
  border: none;
  border-radius: 6px;
  padding: 11px 18px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #ffffff;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.2s;
}

.btn-purchase:hover {
  background-color: #0d35cc;
}

/* Step Progress */
.step-progress {
  display: flex;
  gap: 30px;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  box-shadow: 0px 10px 20px 0px rgba(0, 0, 0, 0.1);
  width: 240px;
}

.step-item--active {
  background-color: #345ef8;
  border-color: #345ef8;
  box-shadow: 0px 40px 40px 0px rgba(109, 140, 255, 0.4);
}

.step-number {
  width: 24px;
  height: 24px;
  border: 1px solid #e8e8e8;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  background-color: #f1f1f1;
  flex-shrink: 0;
}

.step-item--active .step-number {
  border-color: #ffffff;
  background-color: transparent;
  color: #ffffff;
}

.step-label {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #8a8a8a;
  white-space: nowrap;
}

.step-item--active .step-label {
  color: #ffffff;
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
  font-family: 'Pretendard', sans-serif;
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

/* Alert Message */
.alert-message {
  display: flex;
  gap: 10px;
  padding: 24px;
  background-color: #fff3f3;
  border: 1px solid #f3dbdb;
  border-radius: 12px;
}

.alert-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  margin-top: 2px;
}

.alert-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #e85555;
}

/* Grade Form */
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
  font-family: 'Pretendard', sans-serif;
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
  border-top: none;
  border-top: 2px solid #e8e8e8;
  margin-top: 20px;
}

/* Table Styles */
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
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
  padding: 16px 20px;
}

/* category-cell, korean-history-cell, english-cell, second-language-cell use default header-cell styles */

.subject-group {
  display: flex;
  flex-direction: column;
  padding: 0;
}

.subject-header {
  width: 100%;
  font-family: 'Pretendard', sans-serif;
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

.subject-select-wrapper {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 15px 20px 16px;
  background-color: #f9f9f9;
  flex: 1;
}

.subject-select {
  flex: 1;
  height: 52px;
  padding: 0 10px;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
  cursor: pointer;
  appearance: none;
  background-image: url('@/assets/icons/dropdown.svg');
  background-repeat: no-repeat;
  background-position: right 16px center;
  background-size: 20px;
  padding-right: 46px;
}

.reset-link {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #e85555;
  text-decoration: underline;
  cursor: pointer;
  white-space: nowrap;
}

/* Data Rows */
.data-row {
  height: 72px;
}

.label-cell {
  background-color: #f9f9f9;
  font-family: 'Pretendard', sans-serif;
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

.input-cell {
  padding: 10px;
}

.input-field {
  width: 100%;
  height: 52px;
  padding: 16px 20px;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
}

.select-cell {
  padding: 10px;
}

.grade-select {
  width: 100%;
  height: 52px;
  padding: 0 10px;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  text-align: center;
  color: #0f0f0f;
  cursor: pointer;
  appearance: none;
  background-image: url('@/assets/icons/dropdown.svg');
  background-repeat: no-repeat;
  background-position: right 16px center;
  background-size: 20px;
  padding-right: 46px;
}

/* Navigation Buttons */
.navigation-buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.btn-nav {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px 10px 15px;
  border: 1px solid #1144ff;
  border-radius: 6px;
  background-color: transparent;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1;
  letter-spacing: -0.96px;
  color: #1144ff;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-nav:hover {
  background-color: rgba(17, 68, 255, 0.05);
}

.btn-nav--prev {
  padding: 10px 18px 10px 15px;
}

.btn-nav--next {
  padding: 10px 15px 10px 18px;
}

.nav-icon {
  width: 24px;
  height: 24px;
}

/* 데스크톱에서 모바일 폼 숨김 */
.grade-form-mobile {
  display: none;
}

/* 모바일 반응형 */
@media (max-width: 768px) {
  .regular-score-input-content {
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

  /* Alert Message */
  .alert-message {
    padding: 16px;
    gap: 10px;
    align-items: center;
  }

  .alert-icon {
    width: 18px;
    height: 18px;
    margin-top: 0;
  }

  .alert-text {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.6px;
  }

  /* Form Header */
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

  /* Grade Table - PC 테이블 숨김, 모바일 폼 표시 */
  .grade-table-pc {
    display: none;
  }

  .grade-form-mobile {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: 20px;
  }

  /* 모바일 폼 스타일 */
  .subject-section-mobile {
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    background-color: #ffffff;
  }

  .subject-title-mobile {
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.8px;
    color: #0f0f0f;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e8e8e8;
  }

  .form-row-mobile {
    display: flex;
    align-items: flex-start;
    padding: 10px 0;
  }

  .form-label-mobile {
    width: 120px;
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: left;
    padding: 16px 0;
    flex-shrink: 0;
  }

  .form-input-wrapper-mobile {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .form-input-mobile,
  .form-select-mobile {
    width: 100%;
    height: 52px;
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    padding: 16px 20px;
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    background-color: #ffffff;
    color: #0f0f0f;
    box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
    text-align: left;
  }

  .form-input-mobile::placeholder {
    color: #8a8a8a;
  }

  .form-select-mobile {
    width: 153px;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M5 7.5L10 12.5L15 7.5' stroke='%238A8A8A' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 20px center;
  }

  /* 선택과목 + 초기화 링크 */
  .subject-select-wrapper-mobile {
    flex-direction: row;
    align-items: center;
    gap: 12px;
  }

  .form-select-subject-mobile {
    flex: 1;
    width: auto;
  }

  .reset-link-mobile {
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #e85555;
    text-decoration: underline;
    cursor: pointer;
    white-space: nowrap;
  }

  /* Navigation Buttons */
  .navigation-buttons {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    width: 100%;
  }

  .navigation-buttons :deep(button) {
    font-family: 'Pretendard', sans-serif;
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

