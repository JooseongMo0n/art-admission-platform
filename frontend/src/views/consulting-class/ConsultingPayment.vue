<template>  
    <PageTitle
        title="컨설팅클래스"
        subtitle="설명을 입력해 주세요."
    />

    <div class="consulting-payment-content">
        <!-- Course Info Section -->
        <section class="course-info-section">
            <div class="section-header">
                <h2 class="section-title">결제 강의 정보</h2>
            </div>

            <div v-if="loading" class="loading-state">로딩 중...</div>

            <div v-else-if="classDetail" class="course-info-content">
                <div class="course-thumbnail">
                    <img :src="courseThumbnail" alt="Course Thumbnail" class="course-thumbnail__image" />
                    <div class="course-thumbnail__overlay"></div>
                    <button class="course-thumbnail__like" @click.stop="toggleLike">
                        <img
                            :src="isLiked ? iconLikeActive : iconLike"
                            alt="like"
                            class="like-icon"
                        />
                    </button>
                </div>

                <div class="course-details">
                    <div class="course-labels">
                        <span
                            v-for="cat in classDetail.categories"
                            :key="cat.id"
                            class="course-label__text"
                        >{{ cat.name }}</span>
                        <span v-if="!classDetail.categories?.length" class="course-label__text">{{ classDetail.category || '카테고리' }}</span>
                    </div>
                    <h3 class="course-title">{{ classDetail.title }}</h3>
                    <div class="course-tags">
                        <span v-for="tag in classDetail.tags" :key="tag" class="course-tag">#{{ tag }}</span>
                        <span v-if="!classDetail.tags?.length" class="course-tag">#컨설팅</span>
                    </div>
                    <p class="course-price">{{ classDetail.priceFormatted || formatPrice(classDetail.price) }}</p>
                </div>
            </div>
        </section>

        <!-- Order Info Section -->
        <section class="order-info-section">
            <div class="section-header section-header--with-notice">
                <h2 class="section-title">주문 정보</h2>
                <div class="notice">
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="9" cy="9" r="7.5" stroke="#8A8A8A" stroke-width="1.5"/>
                        <path d="M9 12H9.0075" stroke="#8A8A8A" stroke-width="1.5" stroke-linecap="round"/>
                        <path d="M9 6V9" stroke="#8A8A8A" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                    <span class="notice__text">학생 정보를 입력하면, 가장 적합한 선생님이 매칭됩니다.</span>
                </div>
            </div>

            <div class="order-form">
                <!-- 1. 이름 -->
                <div class="form-row">
                    <label class="form-label">이름 *</label>
                    <input type="text" class="form-input" v-model="formData.name" placeholder="이름을 입력해주세요" />
                </div>

                <!-- 2. 연락처 -->
                <div class="form-row">
                    <label class="form-label">연락처 *</label>
                    <input type="tel" class="form-input" v-model="formData.phone" placeholder="본인 또는 부모님 연락처" />
                </div>

                <!-- 3. 나이(학년) -->
                <div class="form-row">
                    <label class="form-label">나이(학년) *</label>
                    <input type="text" class="form-input" v-model="formData.grade" placeholder="예: 고3, 18세" />
                </div>

                <!-- 4. 주거 지역 -->
                <div class="form-row">
                    <label class="form-label">주거 지역 *</label>
                    <input type="text" class="form-input" v-model="formData.region" placeholder="예: 서울 강남구" />
                </div>

                <!-- 5. 희망 전형 -->
                <div class="form-row">
                    <label class="form-label">희망 전형 *</label>
                    <div class="form-checkbox-group">
                        <RadioCheckbox
                            :model-value="formData.admissionType === 'jungsi'"
                            @update:model-value="formData.admissionType = 'jungsi'"
                            label="정시"
                        />
                        <RadioCheckbox
                            :model-value="formData.admissionType === 'susi'"
                            @update:model-value="formData.admissionType = 'susi'"
                            label="수시"
                        />
                    </div>
                </div>

                <!-- 5-1. 수시 세부 전형 -->
                <div v-if="formData.admissionType === 'susi'" class="form-row form-row--indent">
                    <label class="form-label">세부 전형</label>
                    <div class="form-checkbox-group">
                        <RadioCheckbox
                            :model-value="formData.susiDetail === 'hakjong'"
                            @update:model-value="formData.susiDetail = 'hakjong'"
                            label="학종전형"
                        />
                        <RadioCheckbox
                            :model-value="formData.susiDetail === 'gyogwa'"
                            @update:model-value="formData.susiDetail = 'gyogwa'"
                            label="교과전형"
                        />
                        <RadioCheckbox
                            :model-value="formData.susiDetail === 'etc'"
                            @update:model-value="formData.susiDetail = 'etc'"
                            label="기타"
                        />
                    </div>
                </div>

                <!-- 5-2. 기타 전형 입력 -->
                <div v-if="formData.admissionType === 'susi' && formData.susiDetail === 'etc'" class="form-row form-row--etc-input">
                    <label class="form-label"></label>
                    <input
                        type="text"
                        class="form-input"
                        v-model="formData.susiDetailEtcText"
                        placeholder="기타 전형 입력"
                    />
                </div>

                <!-- 6. 희망 컨설팅 -->
                <div class="form-row">
                    <label class="form-label">희망 컨설팅 *</label>
                    <input type="text" class="form-input" v-model="formData.consulting" placeholder="예: 홍대 학종서류컨설팅" />
                </div>

                <!-- 7. 성적 -->
                <div class="form-row form-row--vertical">
                    <label class="form-label">성적 *</label>
                    <div class="grades-table">
                        <div class="grades-table-header">
                            <div class="grades-table-cell grades-table-cell--header"></div>
                            <div class="grades-table-cell grades-table-cell--header">1학기</div>
                            <div class="grades-table-cell grades-table-cell--header">2학기</div>
                        </div>
                        <div v-for="year in [1, 2, 3]" :key="year" class="grades-table-row">
                            <div class="grades-table-cell grades-table-cell--label">{{ year }}학년</div>
                            <div class="grades-table-cell">
                                <input
                                    type="text"
                                    class="grades-input"
                                    v-model="formData.grades[`year${year}_sem1`]"
                                    placeholder="1.5"
                                />
                            </div>
                            <div class="grades-table-cell">
                                <input
                                    type="text"
                                    class="grades-input"
                                    v-model="formData.grades[`year${year}_sem2`]"
                                    placeholder="1.5"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 8. 선호하는 선생님 -->
                <div class="form-row form-row--vertical">
                    <label class="form-label">
                        <span>선호하는 선생님<span class="optional">(선택)</span></span>
                        <span class="teachers-limit-notice">최대 3명까지 선택 가능합니다</span>
                    </label>
                    <div class="teachers-select">
                        <div class="teachers-checkboxes">
                            <div
                                v-for="teacher in availableTeachers"
                                :key="teacher.id"
                                class="teacher-checkbox"
                                :class="{ 'disabled': !isTeacherSelectable(teacher.id) }"
                            >
                                <RadioCheckbox
                                    :model-value="isTeacherSelected(teacher.id)"
                                    @update:model-value="(value) => toggleTeacherSelection(teacher.id, value)"
                                    :label="teacher.name"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 9. 선호 일정 -->
                <div class="form-row form-row--vertical">
                    <label class="form-label">선호 일정 *</label>
                    <textarea
                        class="form-textarea"
                        v-model="formData.schedule"
                        placeholder="예: 화 18시~20시, 토 14시~19시"
                        rows="3"
                    ></textarea>
                </div>

<!-- 10. 기타 문의 -->
                <div class="form-row form-row--vertical">
                    <label class="form-label">
                        <span>기타 문의<span class="optional">(선택)</span></span>
                    </label>
                    <textarea
                        class="form-textarea"
                        v-model="formData.message"
                        placeholder="기타 문의사항을 입력해주세요"
                        rows="4"
                    ></textarea>
                </div>
            </div>
        </section>

        <!-- Coupon Section -->
        <section class="coupon-section">
            <div class="section-header">
                <h2 class="section-title">쿠폰</h2>
            </div>

            <div class="coupon-input-wrapper">
                <div class="coupon-input-group">
                    <input
                        type="text"
                        class="form-input coupon-input"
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
                    <span class="coupon-applied__discount">-{{ formatPrice(discountAmount) }} 할인</span>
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
        </section>

        <!-- Payment Amount Section -->
        <section class="payment-amount-section">
            <div class="section-header">
                <h2 class="section-title">결제 금액</h2>
            </div>

            <div class="payment-summary">
                <div class="payment-row">
                    <span class="payment-row__label">상품 금액</span>
                    <span class="payment-row__value">{{ formatPrice(productPrice) }}</span>
                </div>
                <div class="payment-row">
                    <span class="payment-row__label">부가세</span>
                    <span class="payment-row__value">{{ formatPrice(vatAmount) }}</span>
                </div>
                <div v-if="appliedCoupon" class="payment-row">
                    <span class="payment-row__label">쿠폰 할인</span>
                    <span class="payment-row__value payment-row__value--discount">-{{ formatPrice(discountAmount) }}</span>
                </div>
                <div class="payment-divider"></div>
                <div class="payment-row payment-row--total">
                    <span class="payment-row__label payment-row__label--total">최종 결제 금액</span>
                    <span class="payment-row__value payment-row__value--total">{{ formatPrice(totalPrice) }}</span>
                </div>
            </div>
        </section>

        <!-- Payment Method Section -->
        <section class="payment-method-section">
            <div class="section-header">
                <h2 class="section-title">결제 수단</h2>
            </div>

            <div class="payment-methods">
                <div
                    class="payment-method-logo"
                    :class="{ 'payment-method-logo--active': selectedPaymentMethod === 'kakaopay' }"
                    @click="selectPaymentMethod('kakaopay')"
                >
                    <img src="@/assets/icons/icon-kakaopay.svg" alt="Kakao Pay" class="payment-logo-kakaopay" />
                </div>
                <div
                    class="payment-method-logo"
                    :class="{ 'payment-method-logo--active': selectedPaymentMethod === 'naverpay' }"
                    @click="selectPaymentMethod('naverpay')"
                >
                    <img src="@/assets/icons/icon-naverpay.svg" alt="Naver Pay" class="payment-logo-naverpay" />
                </div>
                <button
                    class="payment-method-button"
                    :class="{ 'payment-method-button--active': selectedPaymentMethod === 'card' }"
                    @click="selectPaymentMethod('card')"
                >카드결제</button>
                <button
                    class="payment-method-button"
                    :class="{ 'payment-method-button--active': selectedPaymentMethod === 'bank' }"
                    @click="selectPaymentMethod('bank')"
                >실시간 계좌이체</button>
                <button
                    class="payment-method-button"
                    :class="{ 'payment-method-button--active': selectedPaymentMethod === 'deposit' }"
                    @click="selectPaymentMethod('deposit')"
                >무통장입금</button>
            </div>
        </section>

<!-- Terms Agreement Section -->
        <section class="terms-section">
            <div class="section-header">
                <h2 class="section-title">약관 동의</h2>
            </div>

            <div class="terms-all-agree">
                <RadioCheckbox v-model="allAgree" label="전체 동의" />
            </div>

            <div class="terms-list">
                <div class="terms-item">
                    <RadioCheckbox v-model="agreements.privacy" label="(필수)개인정보수집에 대한 동의" />
                    <button class="terms-view-button">보기</button>
                </div>
                <div class="terms-item">
                    <RadioCheckbox v-model="agreements.refund" label="(필수)환불규정" />
                    <button class="terms-view-button">보기</button>
                </div>
                <div class="terms-item">
                    <RadioCheckbox v-model="agreements.privacy2" label="(필수)개인정보수집에 대한 동의" />
                    <button class="terms-view-button">보기</button>
                </div>
            </div>
        </section>

        <!-- Action Buttons -->
        <section class="action-section">
            <Button
                :padding="'14px 16px 14px 18px'"
                :gap="7"
                :fontSize="20"
                :fontWeight="600"
                :textColor="'#1E1E1E'"
                :backgroundColor="'#FFFFFF'"
                :borderStyle="'solid'"
                :borderWidth="'1px'"
                :borderColor="'#C2C2C2'"
                :borderRadius="'8px'"
                :iconPosition="'left'"
                :iconType="'chevron'"
                :iconColor="'primary'"
                @click="goBack"
            >
                이전으로
            </Button>
            <Button
                :padding="'14px 18px 14px 16px'"
                :gap="7"
                :fontSize="20"
                :fontWeight="600"
                :textColor="'#FFFFFF'"
                :backgroundColor="'#1144FF'"
                :borderRadius="'8px'"
                :iconPosition="'left'"
                :iconType="'chevron'"
                :iconColor="'white'"
                :disabled="submitting"
                @click="handlePayment"
            >
                {{ submitting ? '처리 중...' : '결제하기' }}
            </Button>
            <!-- 테스트 결제 버튼 (개발 환경 전용) -->
            <Button
                v-if="isDev"
                :padding="'14px 18px 14px 16px'"
                :gap="7"
                :fontSize="20"
                :fontWeight="600"
                backgroundColor="#ef4444"
                textColor="#FFFFFF"
                borderRadius="8px"
                :disabled="submitting"
                @click="handleTestPayment"
            >
                테스트 결제
            </Button>
        </section>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Button from '@/components/common/Button.vue'
import RadioCheckbox from '@/components/common/RadioCheckbox.vue'
import PageTitle from '@/components/common/PageTitle.vue'
import api from '@/utils/api'
import iconLike from '@/assets/icons/like-outline.svg'
import iconLikeActive from '@/assets/icons/like-blue.svg'

const TOSS_CLIENT_KEY = import.meta.env.VITE_TOSS_CLIENT_KEY

const router = useRouter()
const route = useRoute()

// 개발 환경 여부
const isDev = import.meta.env.DEV

const defaultThumbnail = new URL('@/assets/placeholder.svg', import.meta.url).href

const loading = ref(true)
const classDetail = ref(null)
const submitting = ref(false)
const selectedPaymentMethod = ref('card')
const isLiked = ref(false)
let tossPayments = null

// 토스페이먼츠 SDK 로드
const loadTossPaymentsSDK = () => {
    return new Promise((resolve, reject) => {
        if (window.TossPayments) {
            resolve(window.TossPayments)
            return
        }
        const script = document.createElement('script')
        script.src = 'https://js.tosspayments.com/v1/payment'
        script.onload = () => resolve(window.TossPayments)
        script.onerror = () => reject(new Error('토스페이먼츠 SDK 로드 실패'))
        document.head.appendChild(script)
    })
}

// 토스페이먼츠 초기화
const initTossPayments = async () => {
    try {
        const TossPayments = await loadTossPaymentsSDK()
        tossPayments = TossPayments(TOSS_CLIENT_KEY)
    } catch (error) {
        console.error('토스페이먼츠 초기화 실패:', error)
    }
}

const formData = ref({
    name: '',
    phone: '',
    grade: '',
    region: '',
    admissionType: '', // 'jungsi' 또는 'susi'
    susiDetail: '', // 'hakjong', 'gyogwa', 'etc'
    susiDetailEtcText: '', // 기타 전형 입력
    consulting: '',
    grades: {
        year1_sem1: '',
        year1_sem2: '',
        year2_sem1: '',
        year2_sem2: '',
        year3_sem1: '',
        year3_sem2: ''
    },
    preferredTeachers: [],
    schedule: '',
    message: ''
})

// 선생님 목록
const availableTeachers = ref([])
const teachersLoading = ref(false)

// 쿠폰 관련 상태
const couponCode = ref('')
const appliedCoupon = ref(null)
const discountAmount = ref(0)
const couponLoading = ref(false)
const couponError = ref('')

// 보관함 쿠폰 상태
const savedCoupons = ref([])
const selectedWalletCouponId = ref(null)
const walletCouponsLoading = ref(false)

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
        // 최대 3명까지만 선택 가능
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

const agreements = ref({
    privacy: false,
    refund: false,
    privacy2: false
})

// 클래스 상세 정보 가져오기
const fetchClassDetail = async () => {
    loading.value = true
    try {
        const response = await api.get(`/classes/${route.params.id}`)
        classDetail.value = response.data.data
    } catch (error) {
        console.error('클래스 정보 로딩 실패:', error)
    } finally {
        loading.value = false
    }
}

// 찜 상태 확인
const checkLikeStatus = async () => {
    if (!route.params.id) return
    try {
        const response = await api.get('/classes/my-likes')
        const likedClasses = response.data.data?.classes || []
        isLiked.value = likedClasses.some(cls => cls.id === parseInt(route.params.id))
    } catch (error) {
        console.error('찜 상태 확인 실패:', error)
    }
}

// 찜 토글
const toggleLike = async () => {
    if (!route.params.id) return
    try {
        if (isLiked.value) {
            await api.delete(`/classes/${route.params.id}/like`)
            isLiked.value = false
        } else {
            await api.post(`/classes/${route.params.id}/like`)
            isLiked.value = true
        }
    } catch (error) {
        console.error('찜 처리 실패:', error)
        alert(error.response?.data?.message || '찜 처리 중 오류가 발생했습니다.')
    }
}

// 강사 목록 설정 (클래스에 배정된 강사만)
const setClassInstructors = () => {
    teachersLoading.value = true
    try {
        if (classDetail.value?.instructors && classDetail.value.instructors.length > 0) {
            availableTeachers.value = classDetail.value.instructors.map(instructor => ({
                id: instructor.id,
                name: instructor.displayName || `강사 #${instructor.id}`
            }))
        } else {
            availableTeachers.value = []
        }
    } finally {
        teachersLoading.value = false
    }
}

// 쿠폰 적용
const applyCoupon = async () => {
    if (!couponCode.value.trim()) {
        couponError.value = '쿠폰 코드를 입력해주세요.'
        return
    }

    couponLoading.value = true
    couponError.value = ''

    try {
        const token = localStorage.getItem('accessToken')
        if (!token) {
            couponError.value = '로그인이 필요합니다.'
            return
        }

        const response = await api.post('/coupons/validate', {
            code: couponCode.value.trim(),
            orderAmount: productPrice.value,
            orderType: 'consulting' // 컨설팅 결제
        }, { headers: { Authorization: `Bearer ${token}` } })

        if (response.data.success) {
            appliedCoupon.value = response.data.data.coupon
            discountAmount.value = response.data.data.discountAmount
            couponError.value = ''
        } else {
            couponError.value = response.data.message || '쿠폰 적용에 실패했습니다.'
        }
    } catch (error) {
        console.error('쿠폰 적용 오류:', error)
        couponError.value = error.response?.data?.error?.message || error.response?.data?.message || '쿠폰 적용에 실패했습니다.'
    } finally {
        couponLoading.value = false
    }
}

// 쿠폰 취소
const removeCoupon = () => {
    appliedCoupon.value = null
    discountAmount.value = 0
    couponCode.value = ''
    couponError.value = ''
    selectedWalletCouponId.value = null
}

// 보관함 쿠폰 목록 조회
const fetchSavedCoupons = async () => {
    walletCouponsLoading.value = true
    try {
        const token = localStorage.getItem('accessToken')
        if (!token) return

        const response = await api.get('/coupons/my', {
            headers: { Authorization: `Bearer ${token}` }
        })

        if (response.data.success) {
            // 컨설팅 결제에 적용 가능한 쿠폰만 필터링
            savedCoupons.value = (response.data.data.coupons || []).filter(
                (c) => c.status === 'saved' &&
                       (c.coupon.applicableType === 'all' || c.coupon.applicableType === 'consulting')
            )
        }
    } catch (error) {
        console.error('보관함 쿠폰 조회 실패:', error)
    } finally {
        walletCouponsLoading.value = false
    }
}

// 보관함 쿠폰 선택/적용
const selectWalletCoupon = async (userCouponId) => {
    if (appliedCoupon.value) {
        removeCoupon()
    }

    if (selectedWalletCouponId.value === userCouponId) {
        selectedWalletCouponId.value = null
        return
    }

    const selectedCoupon = savedCoupons.value.find(c => c.id === userCouponId)
    if (!selectedCoupon) return

    couponLoading.value = true
    couponError.value = ''

    try {
        const token = localStorage.getItem('accessToken')
        const response = await api.post('/coupons/validate', {
            code: selectedCoupon.coupon.code,
            orderAmount: productPrice.value,
            orderType: 'consulting' // 컨설팅 결제
        }, { headers: { Authorization: `Bearer ${token}` } })

        if (response.data.success) {
            selectedWalletCouponId.value = userCouponId
            appliedCoupon.value = response.data.data.coupon
            discountAmount.value = response.data.data.discountAmount
            couponCode.value = selectedCoupon.coupon.code
        } else {
            couponError.value = response.data.message || '쿠폰 적용에 실패했습니다.'
        }
    } catch (error) {
        console.error('보관함 쿠폰 적용 오류:', error)
        couponError.value = error.response?.data?.error?.message || error.response?.data?.message || '쿠폰 적용에 실패했습니다.'
    } finally {
        couponLoading.value = false
    }
}

// 쿠폰 할인 금액 포맷
const formatCouponDiscount = (coupon) => {
    if (coupon.discountType === 'percentage') {
        const maxText = coupon.maxDiscountAmount ? ` (최대 ${coupon.maxDiscountAmount.toLocaleString()}원)` : ''
        return `-${coupon.discountValue}%${maxText}`
    }
    return `-${coupon.discountValue.toLocaleString()}원`
}

// 썸네일 URL
const courseThumbnail = computed(() => {
    return classDetail.value?.thumbnail || defaultThumbnail
})

// 가격 계산
const productPrice = computed(() => {
    return classDetail.value?.price || 0
})

const vatAmount = computed(() => {
    return Math.floor(productPrice.value * 0.1)
})

const totalPrice = computed(() => {
    return productPrice.value + vatAmount.value - discountAmount.value
})

// 가격 포맷
const formatPrice = (price) => {
    return price.toLocaleString() + '원'
}

const allAgree = computed({
    get() {
        return agreements.value.privacy && agreements.value.refund && agreements.value.privacy2
    },
    set(value) {
        agreements.value.privacy = value
        agreements.value.refund = value
        agreements.value.privacy2 = value
    }
})

const goBack = () => {
    router.back()
}

const selectPaymentMethod = (method) => {
    selectedPaymentMethod.value = method
}

const handlePayment = async () => {
    // 약관 동의 확인
    if (!allAgree.value) {
        alert('필수 약관에 모두 동의해주세요.')
        return
    }

    // 필수 입력 확인
    if (!formData.value.name || !formData.value.phone) {
        alert('이름과 연락처를 입력해주세요.')
        return
    }

    // 토스페이먼츠 초기화 체크
    if (!tossPayments) {
        alert('결제 시스템을 초기화하는 중입니다. 잠시 후 다시 시도해주세요.')
        await initTossPayments()
        return
    }

    submitting.value = true
    try {
        const token = localStorage.getItem('accessToken')
        if (!token) {
            alert('로그인이 필요합니다.')
            router.push({ path: '/login', query: { redirect: route.fullPath } })
            return
        }

        // 결제 주문 생성 API 호출
        const orderPayload = {
            classId: parseInt(route.params.id),
            amount: totalPrice.value,
            paymentMethod: selectedPaymentMethod.value,
            consultingInfo: {
                name: formData.value.name,
                phone: formData.value.phone,
                grade: formData.value.grade,
                region: formData.value.region,
                admissionType: formData.value.admissionType,
                susiDetail: formData.value.susiDetail || null,
                susiDetailEtcText: formData.value.susiDetailEtcText || null,
                consultingRequest: formData.value.consulting,
                grades: formData.value.grades,
                preferredTeacherIds: formData.value.preferredTeachers || [],
                schedule: formData.value.schedule,
                message: formData.value.message || null
            }
        }

        // 쿠폰이 적용된 경우 쿠폰 정보 추가
        if (appliedCoupon.value) {
            orderPayload.couponId = appliedCoupon.value.id
            orderPayload.discountAmount = discountAmount.value
        }

        const response = await api.post('/payments/orders', orderPayload, {
            headers: { Authorization: `Bearer ${token}` }
        })

        if (!response.data.success) {
            throw new Error(response.data.message || '주문 생성에 실패했습니다.')
        }

        const { orderNumber, itemName } = response.data.data
        const paymentAmount = totalPrice.value

        // 토스페이먼츠 결제창 호출
        const successUrl = `${window.location.origin}/payment/success`
        const failUrl = `${window.location.origin}/payment/fail`

        const basePaymentParams = {
            amount: paymentAmount,
            orderId: orderNumber,
            orderName: itemName || classDetail.value?.title || '컨설팅 클래스',
            customerName: formData.value.name || '고객',
            successUrl,
            failUrl,
        }

        // 간편결제 (카카오페이, 네이버페이)
        if (selectedPaymentMethod.value === 'kakaopay') {
            await tossPayments.requestPayment('간편결제', {
                ...basePaymentParams,
                flowMode: 'DIRECT',
                easyPay: 'KAKAOPAY',
            })
        } else if (selectedPaymentMethod.value === 'naverpay') {
            await tossPayments.requestPayment('간편결제', {
                ...basePaymentParams,
                flowMode: 'DIRECT',
                easyPay: 'NAVERPAY',
            })
        } else {
            // 일반 결제 (카드, 계좌이체, 가상계좌)
            const methodMap = {
                card: '카드',
                bank: '계좌이체',
                deposit: '가상계좌',
            }
            const paymentMethod = methodMap[selectedPaymentMethod.value] || '카드'
            await tossPayments.requestPayment(paymentMethod, basePaymentParams)
        }
    } catch (error) {
        console.error('결제 요청 실패:', error)
        // 토스 SDK 에러 처리
        if (error.code === 'USER_CANCEL') {
            // 사용자가 결제창을 닫은 경우 - 무시
            return
        }
        alert(error.response?.data?.message || error.message || '결제 요청에 실패했습니다.')
    } finally {
        submitting.value = false
    }
}

// 테스트 결제 처리 (개발 환경 전용)
const handleTestPayment = async () => {
    // 약관 동의 확인
    if (!allAgree.value) {
        alert('필수 약관에 모두 동의해주세요.')
        return
    }

    // 필수 입력 확인
    if (!formData.value.name || !formData.value.phone) {
        alert('이름과 연락처를 입력해주세요.')
        return
    }

    if (!confirm('테스트 결제를 진행하시겠습니까?\n(실제 결제가 아닌 테스트 결제입니다)')) {
        return
    }

    submitting.value = true

    try {
        const token = localStorage.getItem('accessToken')
        if (!token) {
            alert('로그인이 필요합니다.')
            router.push({ path: '/login', query: { redirect: route.fullPath } })
            return
        }

        // 1. 주문 생성 API 호출
        const orderPayload = {
            classId: parseInt(route.params.id),
            amount: totalPrice.value,
            paymentMethod: selectedPaymentMethod.value,
            consultingInfo: {
                name: formData.value.name,
                phone: formData.value.phone,
                grade: formData.value.grade,
                region: formData.value.region,
                admissionType: formData.value.admissionType,
                susiDetail: formData.value.susiDetail || null,
                susiDetailEtcText: formData.value.susiDetailEtcText || null,
                consultingRequest: formData.value.consulting,
                grades: formData.value.grades,
                preferredTeacherIds: formData.value.preferredTeachers || [],
                schedule: formData.value.schedule,
                message: formData.value.message || null
            }
        }

        // 쿠폰이 적용된 경우 쿠폰 정보 추가
        if (appliedCoupon.value) {
            orderPayload.couponId = appliedCoupon.value.id
            orderPayload.discountAmount = discountAmount.value
        }

        const orderResponse = await api.post('/payments/orders', orderPayload, {
            headers: { Authorization: `Bearer ${token}` }
        })

        if (!orderResponse.data.success) {
            throw new Error(orderResponse.data.message || '주문 생성에 실패했습니다.')
        }

        const { orderNumber } = orderResponse.data.data
        const testPaymentAmount = totalPrice.value

        // 2. 테스트 결제 승인 API 호출 (토스 PG 건너뛰기)
        const confirmResponse = await api.post('/payments/test-confirm', {
            orderId: orderNumber,
            amount: testPaymentAmount
        }, { headers: { Authorization: `Bearer ${token}` } })

        if (!confirmResponse.data.success) {
            throw new Error(confirmResponse.data.message || '테스트 결제 승인에 실패했습니다.')
        }

        // 3. 결제 완료 페이지로 이동
        router.push({
            path: '/payment/complete',
            query: {
                orderNumber,
                amount: testPaymentAmount,
                type: 'consulting'
            }
        })
    } catch (error) {
        console.error('테스트 결제 오류:', error)
        alert(error.message || '테스트 결제 처리 중 오류가 발생했습니다.')
    } finally {
        submitting.value = false
    }
}

onMounted(async () => {
    await fetchClassDetail()
    setClassInstructors()  // 클래스 정보 로드 후 강사 설정
    await Promise.all([
        fetchSavedCoupons(),
        checkLikeStatus(),
        initTossPayments()
    ])
})
</script>

<style scoped>

.consulting-payment-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 40px;
}

/* Section Common Styles */
.course-info-section,
.order-info-section,
.coupon-section,
.payment-amount-section,
.payment-method-section,
.terms-section {
    width: 100%;
    max-width: 960px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.course-info-section {
    gap: 40px;
}

.section-header {
    width: 100%;
    padding: 10px 0;
    border-bottom: 1px solid #E8E8E8;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.section-header--with-notice {
    justify-content: space-between;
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

.notice {
    display: flex;
    align-items: center;
    gap: 4px;
}

.notice__text {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #8A8A8A;
}

/* Course Info Section */
.course-info-content {
    display: flex;
    gap: 40px;
    width: 100%;
}

.course-thumbnail {
    width: 480px;
    height: 300px;
    flex-shrink: 0;
    border-radius: 18px;
    overflow: hidden;
    position: relative;
}

.course-thumbnail__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.course-thumbnail__overlay {
    position: absolute;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.2);
}

.course-thumbnail__like {
    position: absolute;
    top: 24px;
    right: 24px;
    width: 36px;
    height: 36px;
    background: transparent;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
}

.like-icon {
    width: 36px;
    height: 36px;
    transition: transform 0.2s;
}

.course-thumbnail__like:hover .like-icon {
    transform: scale(1.15);
}

.course-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px 0;
}

.course-label {
    display: flex;
    align-items: center;
}

.course-labels {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
}

.course-label__text {
    padding: 5px 14px;
    border-radius: 26px;
    background-color: #E3E9FF;
    font-family: 'Pretendard', sans-serif;
    font-size: 13px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.52px;
    color: #1144FF;
}

.course-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
    min-width: 100%;
    width: min-content;
}

.course-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
}

.course-tag {
    background-color: #EAEAEA;
    border-radius: 6px;
    padding: 7px 12px;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #585858;
}

.course-price {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
    min-width: 100%;
    width: min-content;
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

.form-row--etc-input {
    margin-top: 0;
    margin-bottom: 10px;
}

.form-label {
    width: 120px;
    flex-shrink: 0;
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.6px;
    color: #0F0F0F;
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

/* Etc Input Wrapper */
.etc-input-wrapper {
    height: 62px;
    margin-top: 8px;
}

.form-input--etc {
    width: 100%;
    height: 54px;
    transition: opacity 0.2s, visibility 0.2s;
}

.form-input--etc.hidden {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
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
    font-family: 'Pretendard', sans-serif;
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
    border: 1px solid #1144FF;
    border-radius: 8px;
}

.coupon-applied__name {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    color: #1144FF;
}

.coupon-applied__discount {
    font-family: 'Pretendard', sans-serif;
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
    font-family: 'Pretendard', sans-serif;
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
    border-color: #1144FF;
    background-color: #f0f4ff;
}

.wallet-coupon-item--selected {
    border-color: #1144FF;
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
    border-color: #1144FF;
}

.radio-circle--checked::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 10px;
    height: 10px;
    background-color: #1144FF;
    border-radius: 50%;
}

.wallet-coupon-item__info {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
}

.wallet-coupon-item__name {
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 15px;
    color: #0f0f0f;
}

.wallet-coupon-item__discount {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 14px;
    color: #1144FF;
}

.wallet-coupons__empty {
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    color: #8a8a8a;
    margin: 0;
}

/* Payment Amount Section */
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

.payment-row__label {
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3A3A3A;
}

.payment-row__value {
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3A3A3A;
    text-align: right;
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

.payment-row__label--total {
    font-size: 20px;
    font-weight: 500;
    letter-spacing: -0.8px;
}

.payment-row__value--total {
    font-size: 24px;
    font-weight: 700;
    letter-spacing: -0.96px;
    color: #1144FF;
}

.payment-row__value--discount {
    color: #ef4444;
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
    justify-content: center;
    cursor: pointer;
    width: 106px;
    height: 50px;
    border-radius: 6px;
    border: 1px solid transparent;
    transition: all 0.2s;
    user-select: none;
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
    user-select: none;
    transition: all 0.2s;
}

.payment-method-button--active {
    background-color: #1144FF;
    border-color: #1144FF;
    color: #FFFFFF;
}

/* Terms Section */
.terms-all-agree {
    display: flex;
    align-items: center;
}

.terms-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.terms-item {
    background-color: #F7F8FB;
    border-radius: 12px;
    padding: 16px 32px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.terms-view-button {
    background: none;
    border: none;
    font-family: 'Pretendard', sans-serif;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3A3A3A;
    cursor: pointer;
}

/* Action Section */
.action-section {
    width: 100%;
    max-width: 960px;
    display: flex;
    gap: 20px;
    align-items: center;
    justify-content: center;
}

/* Loading State */
.loading-state {
    text-align: center;
    padding: 60px 20px;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    color: #8A8A8A;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .consulting-payment-content {
        margin-top: 72px;
        gap: 40px;
        padding-bottom: 120px;
    }

    /* Section Common */
    .course-info-section,
    .order-info-section,
    .coupon-section,
    .payment-amount-section,
    .payment-method-section,
    .terms-section {
        gap: 20px;
    }

    .section-header {
        padding: 10px 0;
    }

    .section-title {
        font-size: 24px;
        line-height: 1.3;
        letter-spacing: -0.96px;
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

    /* Course Info Section */
    .course-info-section {
        gap: 40px;
    }

    .course-info-content {
        flex-direction: column;
        gap: 0;
    }

    .course-thumbnail {
        width: 100%;
        height: 300px;
        aspect-ratio: 480 / 300;
    }

    .course-details {
        padding: 20px 0;
        gap: 10px;
    }

    .course-label__text {
        font-size: 13px;
        padding: 5px 14px;
    }

    .course-title {
        font-size: 24px;
        line-height: 1.6;
        letter-spacing: -0.96px;
    }

    .course-tag {
        font-size: 16px;
        padding: 7px 12px;
    }

    .course-price {
        font-size: 24px;
        line-height: 1.6;
        letter-spacing: -0.96px;
    }

    /* Order Form */
    .order-form {
        gap: 10px;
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

    /* Coupon Section */
    .coupon-input-group {
        flex-direction: column;
        gap: 12px;
    }

    .coupon-input {
        max-width: 100%;
    }

    .coupon-input-group :deep(button) {
        width: 100%;
    }

    .wallet-coupon-item__info {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
    }

    /* Payment Amount Section */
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
        flex-wrap: wrap;
        gap: 20px;
    }

    .payment-logo--kakao {
        width: 82px;
        height: 34px;
    }

    .payment-logo--naver {
        width: 74px;
        height: 25px;
    }

    /* Terms Section */
    .terms-all-agree {
        gap: 4px;
    }

    .terms-list {
        gap: 10px;
    }

    .terms-item {
        padding: 16px 32px;
        height: 64px;
    }

    .terms-view-button {
        font-size: 14px;
        line-height: 1.8;
        letter-spacing: -0.56px;
    }

    /* Action Section */
    .action-section {
        gap: 20px;
        justify-content: center;
    }

    .action-section :deep(button) {
        padding: 14px 16px 14px 18px;
        font-size: 20px;
        letter-spacing: -0.8px;
    }

    .action-section :deep(button:last-child) {
        padding: 14px 18px 14px 16px;
    }
}
</style>

