<template>
  <PageTitle
    title="이용권"
    subtitle="선택하신 이용권의 결제를 진행해 주세요."
  />

      <!-- Loading -->
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <span>이용권 정보를 불러오는 중...</span>
      </div>

      <!-- Error -->
      <div v-else-if="!plan" class="error-message">
        <p>이용권 정보를 찾을 수 없습니다.</p>
        <button class="btn-back" @click="goBack">이전으로 돌아가기</button>
      </div>

      <div v-else class="payment-form-container">
        <!-- Course Info Header -->
        <div class="section-header">
          <h2 class="section-header__title">결제 강의 정보</h2>
          <p class="section-header__notice">
            구매하신 [AI 리포트 분석 이용권]은 마이페이지 > 이용권 현황에서 사용
            여부를 확인하실 수 있습니다.
          </p>
        </div>

        <!-- Course Card -->
        <div class="course-card">
          <p class="course-card__name">{{ plan.name }}</p>
          <div class="course-card__price">
            <span class="price-label">결제금액</span>
            <span class="price-value"
              >{{ formatPrice(plan.currentPrice) }}원</span
            >
          </div>
          <div class="course-card__details">
            <div class="detail-row detail-row--period">
              <span class="detail-label">이용기간/횟수</span>
              <span class="detail-value">{{
                formatPeriod(plan.validDays, plan.creditCount)
              }}</span>
            </div>
            <div class="detail-row detail-row--features">
              <span class="detail-label">AI분석 서비스</span>
              <div class="detail-features">
                <div
                  class="feature-item"
                  v-for="(feature, index) in plan.features"
                  :key="index"
                >
                  <img
                    src="@/assets/icons/icon-check-primary.svg"
                    alt="check"
                    class="feature-icon"
                  />
                  <span class="feature-text">{{ feature }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Info Section -->
        <div class="order-info-section">
          <div class="section-header">
            <h2 class="section-header__title">주문 정보</h2>
            <div class="help-notice">
              <img
                src="@/assets/icons/alert-circle.svg"
                alt="info"
                class="help-icon"
              />
              <span class="help-text"
                >학생 정보를 입력하면, 가장 적합한 선생님이 매칭됩니다.</span
              >
            </div>
          </div>

          <div class="form-fields">
            <div class="form-field">
              <label class="form-field__label">이름</label>
              <input
                type="text"
                class="form-field__input"
                v-model="formData.name"
                placeholder="이름을 입력하세요"
              />
            </div>
            <div class="form-field">
              <label class="form-field__label">연락처</label>
              <input
                type="text"
                class="form-field__input"
                v-model="formData.phone"
                placeholder="010-0000-0000"
              />
            </div>
            <div class="form-field">
              <label class="form-field__label">학교명</label>
              <input
                type="text"
                class="form-field__input"
                v-model="formData.schoolName"
                placeholder="현재 재학 중인 학교명"
              />
            </div>
            <div class="form-field">
              <label class="form-field__label">학년</label>
              <select
                class="form-field__input form-field__select"
                v-model="formData.grade"
              >
                <option value="">선택하세요</option>
                <option value="1">1학년</option>
                <option value="2">2학년</option>
                <option value="3">3학년</option>
                <option value="졸업">졸업</option>
                <option value="N수">N수</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-field__label">희망 전공</label>
              <input
                type="text"
                class="form-field__input"
                v-model="formData.desiredMajor"
                placeholder="예: 시각디자인, 회화, 조소 등"
              />
            </div>
            <div class="form-field">
              <label class="form-field__label">지원 희망 대학</label>
              <input
                type="text"
                class="form-field__input"
                v-model="formData.targetUniversity"
                placeholder="예: 홍익대, 서울대, 국민대 등"
              />
            </div>
            <div class="form-field">
              <label class="form-field__label">현재 준비 상황</label>
              <input
                type="text"
                class="form-field__input"
                v-model="formData.currentStatus"
                placeholder="예: 실기 1년차, 포트폴리오 준비 중 등"
              />
            </div>
            <div class="form-field">
              <label class="form-field__label">추가 요청사항</label>
              <textarea
                class="form-field__input form-field__textarea"
                v-model="formData.additionalInfo"
                placeholder="분석 시 참고할 내용이나 궁금한 점을 적어주세요"
                rows="3"
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Coupon Section -->
        <div class="coupon-section">
          <div class="section-header">
            <h2 class="section-header__title">쿠폰</h2>
          </div>

          <div class="coupon-input-wrapper">
            <div class="coupon-input-group">
              <input
                type="text"
                class="form-field__input coupon-input"
                v-model="couponCode"
                placeholder="쿠폰 코드 입력"
                :disabled="appliedCoupon"
              />
              <Button
                v-if="!appliedCoupon"
                :padding="'12px 24px'"
                :fontSize="16"
                :fontWeight="600"
                backgroundColor="#1144FF"
                textColor="#FFFFFF"
                borderRadius="6px"
                @click="applyCoupon"
                :disabled="couponLoading || !couponCode"
              >
                {{ couponLoading ? '확인 중...' : '적용' }}
              </Button>
              <Button
                v-else
                :padding="'12px 24px'"
                :fontSize="16"
                :fontWeight="600"
                backgroundColor="#ef4444"
                textColor="#FFFFFF"
                borderRadius="6px"
                @click="removeCoupon"
              >
                취소
              </Button>
            </div>
            <p v-if="couponError" class="coupon-error">{{ couponError }}</p>
            <div v-if="appliedCoupon" class="coupon-applied">
              <span class="coupon-applied__name">{{ appliedCoupon.name }}</span>
              <span class="coupon-applied__discount"
                >-{{ formatPrice(discountAmount) }}원 할인</span
              >
            </div>

            <!-- 보관함 쿠폰 목록 -->
            <div v-if="savedCoupons.length > 0 && !appliedCoupon" class="wallet-coupons">
              <p class="wallet-coupons__title">보관함 쿠폰</p>
              <div class="wallet-coupons__list">
                <div
                  v-for="userCoupon in savedCoupons"
                  :key="userCoupon.id"
                  class="wallet-coupon-item"
                  :class="{ 'wallet-coupon-item--selected': selectedWalletCouponId === userCoupon.id }"
                  @click="selectWalletCoupon(userCoupon.id)"
                >
                  <div class="wallet-coupon-item__radio">
                    <span class="radio-circle" :class="{ 'radio-circle--checked': selectedWalletCouponId === userCoupon.id }"></span>
                  </div>
                  <div class="wallet-coupon-item__info">
                    <span class="wallet-coupon-item__name">{{ userCoupon.coupon.name }}</span>
                    <span class="wallet-coupon-item__discount">{{ formatCouponDiscount(userCoupon.coupon) }}</span>
                  </div>
                </div>
              </div>
            </div>
            <p v-else-if="!appliedCoupon && !walletCouponsLoading" class="wallet-coupons__empty">
              보관함에 저장된 쿠폰이 없습니다. 마이페이지에서 쿠폰을 등록해주세요.
            </p>
          </div>
        </div>

        <!-- Payment Amount Section -->
        <div class="payment-amount-section">
          <div class="section-header">
            <h2 class="section-header__title">결제 금액</h2>
          </div>

          <div class="payment-summary">
            <div class="summary-row" v-if="plan.discountRate">
              <span class="summary-label">정가</span>
              <span class="summary-value summary-value--strike"
                >{{ formatPrice(plan.originalPrice) }}원</span
              >
            </div>
            <div class="summary-row" v-if="plan.discountRate">
              <span class="summary-label">상품 할인</span>
              <span class="summary-value summary-value--discount"
                >-{{ formatPrice(plan.originalPrice - plan.currentPrice) }}원
                ({{ plan.discountRate }}%)</span
              >
            </div>
            <div class="summary-row" v-if="appliedCoupon">
              <span class="summary-label">쿠폰 할인</span>
              <span class="summary-value summary-value--discount"
                >-{{ formatPrice(discountAmount) }}원</span
              >
            </div>
            <div class="summary-divider" v-if="plan.discountRate || appliedCoupon"></div>
            <div class="summary-row summary-row--total">
              <span class="summary-total-label">최종 결제 금액</span>
              <span class="summary-total-value"
                >{{ formatPrice(finalAmount) }}원</span
              >
            </div>
          </div>
        </div>

        <!-- Payment Method Section -->
        <div class="payment-method-section">
          <div class="section-header">
            <h2 class="section-header__title">결제 수단</h2>
          </div>

          <div class="payment-methods">
            <div
              class="payment-logo payment-logo--kakao"
              :class="{
                'payment-logo--selected': selectedPaymentMethod === 'kakao',
              }"
              @click="selectPaymentMethod('kakao')"
            >
              <img
                src="@/assets/icons/icon-kakaopay.svg"
                alt="kakao-pay"
                draggable="false"
              />
            </div>
            <div
              class="payment-logo payment-logo--naver"
              :class="{
                'payment-logo--selected': selectedPaymentMethod === 'naver',
              }"
              @click="selectPaymentMethod('naver')"
            >
              <img
                src="@/assets/icons/icon-naverpay.svg"
                alt="naver-pay"
                draggable="false"
              />
            </div>
            <Button
              :padding="'4px 18px'"
              :fontSize="20"
              :fontWeight="600"
              :backgroundColor="
                selectedPaymentMethod === 'card' ? '#1144FF' : '#FFFFFF'
              "
              borderStyle="solid"
              :borderColor="
                selectedPaymentMethod === 'card' ? '#1144FF' : '#C2C2C2'
              "
              :textColor="
                selectedPaymentMethod === 'card' ? '#FFFFFF' : '#C2C2C2'
              "
              borderRadius="6px"
              @click="selectPaymentMethod('card')"
            >
              카드결제
            </Button>
            <Button
              :padding="'4px 18px'"
              :fontSize="20"
              :fontWeight="600"
              :backgroundColor="
                selectedPaymentMethod === 'transfer' ? '#1144FF' : '#FFFFFF'
              "
              borderStyle="solid"
              :borderColor="
                selectedPaymentMethod === 'transfer' ? '#1144FF' : '#C2C2C2'
              "
              :textColor="
                selectedPaymentMethod === 'transfer' ? '#FFFFFF' : '#C2C2C2'
              "
              borderRadius="6px"
              @click="selectPaymentMethod('transfer')"
            >
              실시간 계좌이체
            </Button>
            <Button
              :padding="'4px 18px'"
              :fontSize="20"
              :fontWeight="600"
              :backgroundColor="
                selectedPaymentMethod === 'deposit' ? '#1144FF' : '#FFFFFF'
              "
              borderStyle="solid"
              :borderColor="
                selectedPaymentMethod === 'deposit' ? '#1144FF' : '#C2C2C2'
              "
              :textColor="
                selectedPaymentMethod === 'deposit' ? '#FFFFFF' : '#C2C2C2'
              "
              borderRadius="6px"
              @click="selectPaymentMethod('deposit')"
            >
              무통장입금
            </Button>
          </div>
        </div>

        <!-- Terms Agreement Section -->
        <div class="terms-section">
          <div class="section-header">
            <h2 class="section-header__title">약관 동의</h2>
          </div>

          <div class="terms-all">
            <Checkbox v-model="allAgreed" label="전체 동의" />
          </div>

          <div class="terms-list">
            <div class="term-item">
              <Checkbox
                v-model="terms.privacy"
                label="(필수)개인정보수집에 대한 동의"
              />
              <button class="term-item__view">보기</button>
            </div>
            <div class="term-item">
              <Checkbox v-model="terms.refund" label="(필수)환불규정" />
              <button class="term-item__view">보기</button>
            </div>
            <div class="term-item">
              <Checkbox
                v-model="terms.service"
                label="(필수)개인정보수집에 대한 동의"
              />
              <button class="term-item__view">보기</button>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="action-buttons">
          <Button
            :padding="'13px 18px 13px 16px'"
            :gap="7"
            :fontSize="20"
            :fontWeight="600"
            borderStyle="solid"
            borderColor="#C2C2C2"
            textColor="#1E1E1E"
            backgroundColor="#FFFFFF"
            borderRadius="8px"
            iconPosition="left"
            iconType="chevron"
            iconColor="primary"
            @click="goBack"
          >
            <span>이전으로</span>
          </Button>
          <Button
            :padding="'13px 18px 13px 16px'"
            :gap="7"
            :fontSize="20"
            :fontWeight="600"
            backgroundColor="#1144FF"
            textColor="#FFFFFF"
            borderRadius="8px"
            iconPosition="left"
            iconType="chevron"
            iconColor="white"
            @click="handlePayment"
          >
            <span>결제하기</span>
          </Button>
          <!-- 테스트 결제 버튼 (개발 환경 전용) -->
          <Button
            v-if="isDev"
            :padding="'13px 18px 13px 16px'"
            :gap="7"
            :fontSize="20"
            :fontWeight="600"
            backgroundColor="#ef4444"
            textColor="#FFFFFF"
            borderRadius="8px"
            @click="handleTestPayment"
          >
            <span>테스트 결제</span>
          </Button>
        </div>
      </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import api from "@/utils/api";
import Button from "@/components/common/Button.vue";
import Checkbox from "@/components/common/Checkbox.vue";
import PageTitle from "@/components/common/PageTitle.vue";

const TOSS_CLIENT_KEY =
  import.meta.env.VITE_TOSS_CLIENT_KEY;

// 개발 환경 여부
const isDev = import.meta.env.DEV;

const router = useRouter();
const route = useRoute();

const plan = ref(null);
const loading = ref(false);
const isProcessing = ref(false);
const selectedPaymentMethod = ref("card");
let tossPayments = null;

// 쿠폰 관련 상태
const couponCode = ref("");
const appliedCoupon = ref(null);
const discountAmount = ref(0);
const couponLoading = ref(false);
const couponError = ref("");

// 보관함 쿠폰 상태
const savedCoupons = ref([]);
const selectedWalletCouponId = ref(null);
const walletCouponsLoading = ref(false);

// 최종 결제 금액 계산
const finalAmount = computed(() => {
  if (!plan.value) return 0;
  return plan.value.currentPrice - discountAmount.value;
});

const formData = ref({
  name: "",
  phone: "",
  schoolName: "",
  grade: "",
  desiredMajor: "",
  targetUniversity: "",
  currentStatus: "",
  additionalInfo: "",
});

// 사용자 프로필 정보 가져오기
const fetchUserProfile = async () => {
  try {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    // 사용자 기본 정보 (GET /api/v1/auth/me)
    const userResponse = await api.get("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (userResponse.data.success) {
      const user = userResponse.data.data;
      formData.value.name = user.name || "";
      formData.value.phone = user.phone || "";
    }

    // 학생 프로필 정보 (학생인 경우)
    try {
      const studentResponse = await api.get("/student-profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (studentResponse.data.success && studentResponse.data.data.student) {
        const student = studentResponse.data.data.student;
        formData.value.schoolName = student.schoolName || "";
        if (student.grade) {
          formData.value.grade = String(student.grade);
        }
        // 지원 희망 대학 (첫 번째 목표 대학)
        if (
          student.targetUniversities &&
          student.targetUniversities.length > 0
        ) {
          formData.value.targetUniversity = student.targetUniversities
            .map((u) => u.universityName)
            .join(", ");
        }
      }
    } catch (e) {
      // 학생 프로필 없으면 무시
    }
  } catch (error) {
    console.error("Failed to fetch user profile:", error);
  }
};

// 선생님 목록 (더미 데이터)
const availableTeachers = ref([
  { id: 1, name: '강사 이아트' },
  { id: 2, name: '강사 김아트' },
  { id: 3, name: '강사 박아트' },
  { id: 4, name: '강사 최아트' },
  { id: 5, name: '강사 정아트' }
])

// 선생님 선택 가능 여부 (최대 3명)
const isTeacherSelectable = computed(() => (teacherId) => {
  return formData.value.preferredTeachers.length < 3 ||
         formData.value.preferredTeachers.includes(teacherId)
})

// 선생님 선택 상태 확인
const isTeacherSelected = (teacherId) => {
  return formData.value.preferredTeachers.includes(teacherId)
}

// 선생님 선택 토글
const toggleTeacherSelection = (teacherId, value) => {
  if (value) {
    if (formData.value.preferredTeachers.length < 3) {
      formData.value.preferredTeachers.push(teacherId)
    }
  } else {
    const index = formData.value.preferredTeachers.indexOf(teacherId)
    if (index > -1) {
      formData.value.preferredTeachers.splice(index, 1)
    }
  }
}

const terms = ref({
  privacy: false,
  refund: false,
  service: false,
});

const allAgreed = computed({
  get: () => terms.value.privacy && terms.value.refund && terms.value.service,
  set: (value) => {
    terms.value.privacy = value;
    terms.value.refund = value;
    terms.value.service = value;
  },
});

// 토스페이먼츠 SDK 로드
const loadTossPaymentsSDK = () => {
  return new Promise((resolve, reject) => {
    if (window.TossPayments) {
      resolve(window.TossPayments);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://js.tosspayments.com/v1/payment";
    script.onload = () => resolve(window.TossPayments);
    script.onerror = () => reject(new Error("토스페이먼츠 SDK 로드 실패"));
    document.head.appendChild(script);
  });
};

// 토스페이먼츠 초기화
const initTossPayments = async () => {
  try {
    const TossPayments = await loadTossPaymentsSDK();
    tossPayments = TossPayments(TOSS_CLIENT_KEY);
  } catch (error) {
    console.error("토스페이먼츠 초기화 실패:", error);
  }
};

const fetchPlan = async () => {
  const planId = route.query.planId;
  if (!planId) return;

  loading.value = true;
  try {
    const response = await api.get(`/membership/plans/${planId}`);
    if (response.data.success) {
      plan.value = response.data.data;
    }
  } catch (error) {
    console.error("Failed to fetch plan:", error);
  } finally {
    loading.value = false;
  }
};

const formatPrice = (price) => {
  if (!price) return "0";
  return price.toLocaleString();
};

const formatPeriod = (validDays, creditCount) => {
  const period = validDays ? `${validDays}일` : "무제한";
  return `${creditCount}회 / ${period}`;
};

const selectPaymentMethod = (method) => {
  selectedPaymentMethod.value = method;
};

const goBack = () => {
  router.back();
};

// 쿠폰 적용
const applyCoupon = async () => {
  if (!couponCode.value.trim()) {
    couponError.value = "쿠폰 코드를 입력해주세요.";
    return;
  }

  couponLoading.value = true;
  couponError.value = "";

  try {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      couponError.value = "로그인이 필요합니다.";
      return;
    }

    const response = await api.post(
      "/coupons/validate",
      {
        code: couponCode.value.trim(),
        orderAmount: plan.value.currentPrice,
        orderType: 'credit_pack', // 이용권 결제
      },
      { headers: { Authorization: `Bearer ${token}` } },
    );

    if (response.data.success) {
      appliedCoupon.value = response.data.data.coupon;
      discountAmount.value = response.data.data.discountAmount;
      couponError.value = "";
    } else {
      couponError.value = response.data.message || "쿠폰 적용에 실패했습니다.";
    }
  } catch (error) {
    console.error("쿠폰 적용 오류:", error);
    couponError.value =
      error.response?.data?.error?.message || error.response?.data?.message || "쿠폰 적용에 실패했습니다.";
  } finally {
    couponLoading.value = false;
  }
};

// 쿠폰 취소
const removeCoupon = () => {
  appliedCoupon.value = null;
  discountAmount.value = 0;
  couponCode.value = "";
  couponError.value = "";
  selectedWalletCouponId.value = null;
};

// 보관함 쿠폰 목록 조회
const fetchSavedCoupons = async () => {
  walletCouponsLoading.value = true;
  try {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    const response = await api.get("/coupons/my", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      // 사용 가능하고, 이용권 결제에 적용 가능한 쿠폰만 필터링
      savedCoupons.value = (response.data.data.coupons || []).filter(
        (c) => c.status === "saved" &&
               (c.coupon.applicableType === 'all' || c.coupon.applicableType === 'credit_pack')
      );
    }
  } catch (error) {
    console.error("보관함 쿠폰 조회 실패:", error);
  } finally {
    walletCouponsLoading.value = false;
  }
};

// 보관함 쿠폰 선택/적용
const selectWalletCoupon = async (userCouponId) => {
  if (appliedCoupon.value) {
    // 이미 쿠폰이 적용된 경우 먼저 해제
    removeCoupon();
  }

  if (selectedWalletCouponId.value === userCouponId) {
    // 같은 쿠폰 다시 클릭하면 해제
    selectedWalletCouponId.value = null;
    return;
  }

  const selectedCoupon = savedCoupons.value.find((c) => c.id === userCouponId);
  if (!selectedCoupon) return;

  couponLoading.value = true;
  couponError.value = "";

  try {
    const token = localStorage.getItem("accessToken");
    const response = await api.post(
      "/coupons/validate",
      {
        code: selectedCoupon.coupon.code,
        orderAmount: plan.value.currentPrice,
        orderType: 'credit_pack', // 이용권 결제
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (response.data.success) {
      selectedWalletCouponId.value = userCouponId;
      appliedCoupon.value = response.data.data.coupon;
      discountAmount.value = response.data.data.discountAmount;
      couponCode.value = selectedCoupon.coupon.code;
    } else {
      couponError.value = response.data.message || "쿠폰 적용에 실패했습니다.";
    }
  } catch (error) {
    console.error("보관함 쿠폰 적용 오류:", error);
    couponError.value =
      error.response?.data?.error?.message || error.response?.data?.message || "쿠폰 적용에 실패했습니다.";
  } finally {
    couponLoading.value = false;
  }
};

// 쿠폰 할인 금액 포맷
const formatCouponDiscount = (coupon) => {
  if (coupon.discountType === "percentage") {
    const maxText = coupon.maxDiscountAmount
      ? ` (최대 ${coupon.maxDiscountAmount.toLocaleString()}원)`
      : "";
    return `-${coupon.discountValue}%${maxText}`;
  }
  return `-${coupon.discountValue.toLocaleString()}원`;
};

// 로그인 상태 확인
const checkAuth = () => {
  const token = localStorage.getItem("accessToken");
  return !!token;
};

// 결제 처리
const handlePayment = async () => {
  // 약관 동의 체크
  if (!allAgreed.value) {
    alert("모든 약관에 동의해주세요.");
    return;
  }

  // 로그인 체크
  if (!checkAuth()) {
    alert("로그인이 필요합니다.");
    router.push({ path: "/login", query: { redirect: route.fullPath } });
    return;
  }

  // 토스페이먼츠 초기화 체크
  if (!tossPayments) {
    alert("결제 시스템을 초기화하는 중입니다. 잠시 후 다시 시도해주세요.");
    await initTossPayments();
    return;
  }

  isProcessing.value = true;

  try {
    // 1. 주문 생성 API 호출
    const token = localStorage.getItem("accessToken");
    const orderPayload = {
      planId: plan.value.id,
      consultingInfo: {
        studentName: formData.value.name,
        studentPhone: formData.value.phone,
        schoolName: formData.value.schoolName,
        grade: formData.value.grade,
        desiredMajor: formData.value.desiredMajor,
        targetUniversity: formData.value.targetUniversity,
        currentStatus: formData.value.currentStatus,
        additionalInfo: formData.value.additionalInfo,
      },
    };

    // 쿠폰이 적용된 경우 쿠폰 정보 추가
    if (appliedCoupon.value) {
      orderPayload.couponId = appliedCoupon.value.id;
      orderPayload.discountAmount = discountAmount.value;
    }

    const orderResponse = await api.post(`/payments/orders`, orderPayload, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!orderResponse.data.success) {
      throw new Error(
        orderResponse.data.message || "주문 생성에 실패했습니다.",
      );
    }

    const { orderNumber, itemName } = orderResponse.data.data;
    // 쿠폰 할인이 적용된 최종 금액 사용
    const paymentAmount = finalAmount.value;

    // 2. 토스페이먼츠 결제창 호출
    const successUrl = `${window.location.origin}/payment/success`;
    const failUrl = `${window.location.origin}/payment/fail`;

    const basePaymentParams = {
      amount: paymentAmount,
      orderId: orderNumber,
      orderName: itemName,
      customerName: formData.value.name || "고객",
      successUrl,
      failUrl,
    };

    // 간편결제 (카카오페이, 네이버페이) - flowMode: DIRECT로 바로 호출
    if (selectedPaymentMethod.value === "kakao") {
      await tossPayments.requestPayment("간편결제", {
        ...basePaymentParams,
        flowMode: "DIRECT",
        easyPay: "KAKAOPAY",
      });
    } else if (selectedPaymentMethod.value === "naver") {
      await tossPayments.requestPayment("간편결제", {
        ...basePaymentParams,
        flowMode: "DIRECT",
        easyPay: "NAVERPAY",
      });
    } else {
      // 일반 결제 (카드, 계좌이체, 가상계좌)
      const methodMap = {
        card: "카드",
        transfer: "계좌이체",
        deposit: "가상계좌",
      };
      const paymentMethod = methodMap[selectedPaymentMethod.value] || "카드";
      await tossPayments.requestPayment(paymentMethod, basePaymentParams);
    }
  } catch (error) {
    console.error("결제 오류:", error);
    // 토스 SDK 에러 처리
    if (error.code === "USER_CANCEL") {
      // 사용자가 결제창을 닫은 경우 - 무시
      return;
    }
    alert(error.message || "결제 처리 중 오류가 발생했습니다.");
  } finally {
    isProcessing.value = false;
  }
};

// 테스트 결제 처리 (개발 환경 전용)
const handleTestPayment = async () => {
  // 약관 동의 체크
  if (!allAgreed.value) {
    alert("모든 약관에 동의해주세요.");
    return;
  }

  // 로그인 체크
  if (!checkAuth()) {
    alert("로그인이 필요합니다.");
    router.push({ path: "/login", query: { redirect: route.fullPath } });
    return;
  }

  if (
    !confirm(
      "테스트 결제를 진행하시겠습니까?\n(실제 결제가 아닌 테스트 결제입니다)",
    )
  ) {
    return;
  }

  isProcessing.value = true;

  try {
    const token = localStorage.getItem("accessToken");

    // 1. 주문 생성 API 호출
    const testOrderPayload = {
      planId: plan.value.id,
      consultingInfo: {
        studentName: formData.value.name,
        studentPhone: formData.value.phone,
        schoolName: formData.value.schoolName,
        grade: formData.value.grade,
        desiredMajor: formData.value.desiredMajor,
        targetUniversity: formData.value.targetUniversity,
        currentStatus: formData.value.currentStatus,
        additionalInfo: formData.value.additionalInfo,
      },
    };

    // 쿠폰이 적용된 경우 쿠폰 정보 추가
    if (appliedCoupon.value) {
      testOrderPayload.couponId = appliedCoupon.value.id;
      testOrderPayload.discountAmount = discountAmount.value;
    }

    const orderResponse = await api.post(
      `/payments/orders`,
      testOrderPayload,
      { headers: { Authorization: `Bearer ${token}` } },
    );

    if (!orderResponse.data.success) {
      throw new Error(
        orderResponse.data.message || "주문 생성에 실패했습니다.",
      );
    }

    const { orderNumber } = orderResponse.data.data;
    // 쿠폰 할인이 적용된 최종 금액 사용
    const testPaymentAmount = finalAmount.value;

    // 2. 테스트 결제 승인 API 호출 (토스 PG 건너뛰기)
    const confirmResponse = await api.post(
      `/payments/test-confirm`,
      {
        orderId: orderNumber,
        amount: testPaymentAmount,
      },
      { headers: { Authorization: `Bearer ${token}` } },
    );

    if (!confirmResponse.data.success) {
      throw new Error(
        confirmResponse.data.message || "테스트 결제 승인에 실패했습니다.",
      );
    }

    // 3. 결제 완료 페이지로 바로 이동 (테스트 결제는 이미 confirm 완료됨)
    router.push({
      path: "/payment/complete",
      query: {
        orderNumber,
        amount: testPaymentAmount,
      },
    });
  } catch (error) {
    console.error("테스트 결제 오류:", error);
    alert(error.message || "테스트 결제 처리 중 오류가 발생했습니다.");
  } finally {
    isProcessing.value = false;
  }
};

onMounted(async () => {
  await Promise.all([fetchPlan(), fetchUserProfile(), initTossPayments(), fetchSavedCoupons()]);
});
</script>

<style scoped>
/* Page Wrapper */
.page-wrapper {
  width: 100%;
  background-color: #ffffff;
}

.page-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
  max-width: 1728px;
  margin: 0 auto;
  padding: 72px 0 120px 0;
}

/* Page Header */
.page-header {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header__title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 56px;
  line-height: 1.3;
  letter-spacing: -2.24px;
  color: #0f0f0f;
  margin: 0;
}

.page-header__description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

.payment-form-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
  max-width: 960px;
  margin: 0 auto;
}

/* Section Header */
.section-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
}

.section-header__title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

.section-header__notice {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.3;
  letter-spacing: -0.64px;
  background: linear-gradient(90deg, #504ffb 0%, #3a64ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

.section-header--with-notice {
  justify-content: space-between;
}

.notice {
  display: flex;
  align-items: center;
  gap: 4px;
}

.help-icon {
  width: 18px;
  height: 18px;
}

.help-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 15px;
  line-height: 1.3;
  letter-spacing: -0.6px;
  color: #8A8A8A;
}

/* Course Card */
.course-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 40px 20px 20px 20px;
  background-color: #ffffff;
  border: 2px solid #e8e8e8;
  border-radius: 12px;
}

.course-card__name {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.course-card__price {
  display: flex;
  gap: 4px;
  align-items: center;
}

.price-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.3;
  letter-spacing: -0.6px;
  text-transform: uppercase;
  color: #8a8a8a;
}

.price-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #0f0f0f;
}

/* Course Card Details */
.course-card__details {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 14px;
  background-color: #f7f7f7;
  border-radius: 7px;
  width: 100%;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.detail-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #8a8a8a;
  flex-shrink: 0;
}

.detail-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #0f0f0f;
}

.detail-features {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  flex-wrap: wrap;
}

.feature-item {
  display: flex;
  gap: 6px;
  align-items: center;
}

.feature-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.feature-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 12px;
  line-height: 1;
  letter-spacing: -0.48px;
  color: #1144ff;
}

/* Order Info Section */
.order-info-section {
  width: 100%;
  max-width: 960px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.help-notice {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Form Fields */
.form-fields {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-field {
  display: flex;
  align-items: center;
  gap: 40px;
  width: 100%;
}

.section-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

/* Order Form */
.order-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 40px;
  width: 100%;
}

.form-row--vertical {
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.form-row--vertical .form-label {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-field__label {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1.8;
  letter-spacing: -0.6px;
  color: #3a3a3a;
  width: 100px;
  flex-shrink: 0;
}

.form-field__input {
  flex: 1;
  height: 54px;
  padding: 0 20px;
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  border-radius: 6px;
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.optional {
  font-size: 13px;
  font-weight: 400;
  color: #8A8A8A;
  margin-left: 4px;
}

.form-input {
  width: 100%;
  height: 54px;
  background-color: #FFFFFF;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  padding: 0 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  letter-spacing: -0.6px;
  color: #0F0F0F;
}

.form-input:focus {
  outline: none;
  border-color: #1144FF;
}

.form-input::placeholder {
  color: #C2C2C2;
}

.form-textarea {
  width: 100%;
  min-height: 80px;
  background-color: #FFFFFF;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  padding: 14px 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  letter-spacing: -0.6px;
  color: #0F0F0F;
  resize: vertical;
}

.form-textarea:focus {
  outline: none;
  border-color: #1144FF;
}

.form-textarea::placeholder {
  color: #C2C2C2;
}

/* Checkbox Group */
.form-checkbox-group {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  min-height: 54px;
}

/* Grades Table */
.grades-table {
  width: 100%;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  overflow: hidden;
  background-color: #FFFFFF;
}

.grades-table-header {
  display: grid;
  grid-template-columns: 120px 1fr 1fr;
  background-color: #F7F8FB;
  border-bottom: 1px solid #E8E8E8;
}

.grades-table-row {
  display: grid;
  grid-template-columns: 120px 1fr 1fr;
  border-bottom: 1px solid #E8E8E8;
}

.grades-table-row:last-child {
  border-bottom: none;
}

.grades-table-cell {
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.grades-table-cell--header {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.6px;
  color: #0F0F0F;
}

.grades-table-cell--label {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: -0.6px;
  color: #3A3A3A;
  background-color: #FAFAFA;
  border-right: 1px solid #E8E8E8;
}

.grades-input {
  width: 100%;
  max-width: 200px;
  height: 44px;
  background-color: #FFFFFF;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  padding: 0 16px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  letter-spacing: -0.6px;
  color: #0F0F0F;
  text-align: center;
}

.grades-input:focus {
  outline: none;
  border-color: #1144FF;
}

.grades-input::placeholder {
  color: #C2C2C2;
}

/* Teachers Select */
.teachers-select {
  width: 100%;
}

.teachers-limit-notice {
  font-size: 14px;
  font-weight: 400;
  letter-spacing: -0.56px;
  color: #8A8A8A;
}

.teachers-checkboxes {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 54px;
  align-items: center;
}

.teacher-checkbox.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.form-field__select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%238a8a8a' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 16px center;
}

.form-field__textarea {
  height: auto;
  min-height: 80px;
  padding: 16px 20px;
  resize: vertical;
  line-height: 1.6;
}

/* Payment Amount Section */
.payment-amount-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.payment-summary {
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.payment-row {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.summary-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.summary-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3A3A3A;
}

.summary-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.8;
  letter-spacing: -0.72px;
  color: #3A3A3A;
  text-align: right;
}

.summary-divider {
  width: 100%;
  height: 1px;
  background-color: #E8E8E8;
  margin: 10px 0;
}

.summary-row--total {
  margin-top: 10px;
}

.payment-row__value--strike {
  text-decoration: line-through;
  color: #8A8A8A;
}

.payment-row__value--discount {
  color: #EF4444;
}

.payment-divider {
  width: 100%;
  height: 1px;
  background-color: #E8E8E8;
  margin: 0;
}

.payment-row--total {
  align-items: center;
}

.summary-total-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 20px;
  letter-spacing: -0.8px;
}

.summary-total-value {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 24px;
  letter-spacing: -0.96px;
  color: #1144FF;
}

/* Payment Method Section */
.payment-method-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.payment-methods {
  display: flex;
  gap: 20px;
  align-items: center;
}

.payment-method-logo {
  display: flex;
  align-items: center;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  cursor: pointer;
  user-select: none;
}

.payment-logo img {
  pointer-events: none;
  user-select: none;
  -webkit-user-drag: none;
}

.payment-logo--selected {
  outline: 2px solid #1144ff;
  outline-offset: 4px;
  border-radius: 4px;
}

.payment-method-logo--active {
  border-color: #1144FF;
  background-color: #F0F4FF;
}

.payment-logo-kakaopay {
  height: 34px;
  width: auto;
}

.payment-logo-naverpay {
  height: 25px;
  width: auto;
}

.payment-method-button {
  background-color: transparent;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  padding: 7px 18px;
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #C2C2C2;
  cursor: pointer;
  transition: all 0.2s;
}

.payment-method-button--active {
  border-color: #1144FF;
  color: #1144FF;
}

.payment-method-button:hover:not(.payment-method-button--active) {
  border-color: #8A8A8A;
  color: #8A8A8A;
}

/* Terms Section */
.terms-section {
  width: 100%;
  max-width: 960px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.terms-all-agree {
  display: flex;
  align-items: center;
}

.terms-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.term-item {
  background-color: #F7F8FB;
  border-radius: 12px;
  padding: 16px 32px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.term-item__view {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 14px;
  line-height: 1.8;
  letter-spacing: -0.56px;
  color: #3a3a3a;
  background: none;
  border: none;
  cursor: pointer;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 20px;
  align-items: center;
  justify-content: center;
}

/* Loading */
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px;
  color: #8a8a8a;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid #e8e8e8;
  border-top-color: #1144ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Error Message */
.error-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 80px;
  color: #8a8a8a;
  font-size: 18px;
}

.btn-back {
  padding: 12px 24px;
  background: #1144ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

.btn-back:hover {
  background: #0033dd;
}

/* Summary Value Variants */
.summary-value--strike {
  text-decoration: line-through;
  color: #8a8a8a;
}

.summary-value--discount {
  color: #ef4444;
}

/* Coupon Section */
.coupon-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.coupon-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.coupon-input-group {
  display: flex;
  gap: 12px;
  align-items: stretch;
}

.coupon-input-group :deep(button) {
  height: 54px;
}

.coupon-input {
  flex: 1;
  max-width: 400px;
  text-transform: uppercase;
}

.coupon-error {
  font-family: "Pretendard", sans-serif;
  font-size: 14px;
  color: #ef4444;
  margin: 0;
}

.coupon-applied {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 16px 20px;
  background-color: #f0f4ff;
  border: 1px solid #1144ff;
  border-radius: 8px;
}

.coupon-applied__name {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  color: #1144ff;
}

.coupon-applied__discount {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 14px;
  color: #3a3a3a;
}

/* Wallet Coupons */
.wallet-coupons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wallet-coupons__title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 15px;
  color: #3a3a3a;
  margin: 0;
}

.wallet-coupons__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wallet-coupon-item {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 14px 16px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.wallet-coupon-item:hover {
  border-color: #1144ff;
  background-color: #f0f4ff;
}

.wallet-coupon-item--selected {
  border-color: #1144ff;
  background-color: #f0f4ff;
}

.wallet-coupon-item__radio {
  display: flex;
  align-items: center;
  justify-content: center;
}

.radio-circle {
  width: 18px;
  height: 18px;
  border: 2px solid #c2c2c2;
  border-radius: 50%;
  position: relative;
  transition: all 0.2s ease;
}

.radio-circle--checked {
  border-color: #1144ff;
}

.radio-circle--checked::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 10px;
  height: 10px;
  background-color: #1144ff;
  border-radius: 50%;
}

.wallet-coupon-item__info {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
}

.wallet-coupon-item__name {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 15px;
  color: #0f0f0f;
}

.wallet-coupon-item__discount {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 14px;
  color: #1144ff;
}

.wallet-coupons__empty {
  font-family: "Pretendard", sans-serif;
  font-size: 14px;
  color: #8a8a8a;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* Payment Form Container */
  .payment-form-container {
    gap: 40px;
    width: 100%;
    max-width: 100%;
    margin-top: 40px;
  }

  /* Section Header */
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 0;
  }

  .section-header__title {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  .section-header__notice {
    font-size: 14px;
    font-weight: 400;
    line-height: normal;
    letter-spacing: -0.56px;
  }

  .section-header--with-notice {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .notice {
    gap: 4px;
  }

  .notice__text {
    font-size: 15px;
    line-height: 1.3;
    letter-spacing: -0.6px;
  }

  /* Course Card */
  .course-card {
    gap: 10px;
    padding: 40px 20px 20px 20px;
    border-radius: 12px;
  }

  .course-card__name {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .course-card__price {
    gap: 4px;
  }

  .price-label {
    font-size: 15px;
    line-height: 1.3;
    letter-spacing: -0.6px;
  }

  .price-value {
    font-size: 20px;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  .course-card__details {
    gap: 16px;
    padding: 14px;
    border-radius: 7px;
    width: 100%;
  }

  .detail-row {
    justify-content: space-between;
  }

  .detail-row--features {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .detail-label {
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .detail-value {
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
  }

  .detail-features {
    gap: 10px;
    width: 100%;
  }

  .feature-item {
    gap: 6px;
  }

  .feature-icon {
    width: 14px;
    height: 14px;
  }

  .feature-text {
    font-size: 12px;
    line-height: 1;
    letter-spacing: -0.48px;
  }

  /* Order Info Section */
  .order-info-section {
    gap: 20px;
  }

  .section-title {
    font-size: 24px;
    line-height: 1.3;
    letter-spacing: -0.96px;
  }

  /* Order Form */
  .order-form {
    gap: 10px;
  }

  .form-fields {
    gap: 16px;
  }

  .form-field {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .form-field__label {
    width: 100%;
  }

  .form-row {
    gap: 40px;
  }

  .form-row--vertical {
    gap: 12px;
  }

  .form-label {
    width: 100px;
    font-size: 15px;
    line-height: 1.8;
    letter-spacing: -0.6px;
  }

  .form-input {
    width: 100%;
    height: 54px;
    font-size: 15px;
  }

  .form-textarea {
    font-size: 15px;
  }

  .form-checkbox-group {
    min-height: 54px;
  }

  /* Grades Table */
  .grades-table-header,
  .grades-table-row {
    grid-template-columns: 100px 1fr 1fr;
  }

  .grades-table-cell {
    padding: 14px 16px;
  }

  .grades-table-cell--header {
    font-size: 15px;
  }

  .grades-table-cell--label {
    font-size: 15px;
  }

  .grades-input {
    max-width: 100%;
    height: 44px;
    font-size: 15px;
  }

  /* Teachers Select */
  .teachers-limit-notice {
    font-size: 14px;
  }

  .teachers-checkboxes {
    gap: 12px;
  }

  /* Payment Amount Section */
  .payment-amount-section {
    gap: 20px;
  }

  .payment-summary {
    padding: 40px;
    gap: 10px;
  }

  .payment-row__label {
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
  }

  .payment-row__value {
    font-size: 18px;
    line-height: 1.8;
    letter-spacing: -0.72px;
  }

  .payment-row__label--total {
    font-size: 20px;
    line-height: 1.8;
    letter-spacing: -0.8px;
  }

  .payment-row__value--total {
    font-size: 24px;
    line-height: 1.8;
    letter-spacing: -0.96px;
  }

  /* Payment Method Section */
  .payment-method-section {
    gap: 20px;
  }

  .payment-methods {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    align-items: center;
  }

  .payment-method-logo {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .payment-logo-kakaopay {
    width: 82px;
    height: 34px;
  }

  .payment-logo-naverpay {
    width: 73.594px;
    height: 25.373px;
  }

  .payment-method-button {
    background-color: transparent;
    border: 1px solid #C2C2C2;
    border-radius: 6px;
    padding: 7px 18px;
    font-family: 'Pretendard', sans-serif;
    font-size: 20px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.8px;
    color: #C2C2C2;
    cursor: pointer;
  }

  .payment-method-button--active {
    border-color: #1144FF;
    color: #1144FF;
  }

  /* Terms Section */
  .terms-section {
    gap: 20px;
  }

  .terms-all-agree {
    gap: 4px;
  }

  .terms-list {
    gap: 10px;
  }

  .term-item {
    padding: 16px 32px;
    height: 64px;
  }

  .terms-view-button {
    font-size: 14px;
    line-height: 1.8;
    letter-spacing: -0.56px;
  }

  /* Action Buttons */
  .action-buttons {
    flex-direction: row;
    gap: 20px;
    justify-content: center;
    width: 100%;
  }
}
</style>
