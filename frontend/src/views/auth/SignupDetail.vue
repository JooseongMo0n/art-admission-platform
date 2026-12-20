<template>
    <div class="signup-detail-page">
        <div class="signup-detail-page__container">
            <!-- Page Title Section -->
            <section class="page-title-section">
                <div class="page-title-container">
                    <h1 class="page-title">회원가입</h1>
                </div>
            </section>

            <!-- Progress Tabs -->
            <div class="progress-tabs">
                <p class="progress-text">회원 정보 입력</p>
            </div>

            <!-- SNS Account Info -->
            <div class="sns-account-info" v-if="snsProvider">
                <div class="sns-account-badge" :class="`sns-account-badge--${snsProvider}`">
                    <img :src="getSnsIcon(snsProvider)" :alt="snsProvider" class="sns-icon" />
                    <span class="sns-text">{{ getSnsLabel(snsProvider) }} 계정으로 가입 중</span>
                </div>
                <p class="sns-email" v-if="snsEmail">{{ snsEmail }}</p>
            </div>

            <!-- Content Section -->
            <div class="content-section">
                <!-- User Type Selection -->
                <div class="user-type-selection">
                    <button 
                        class="user-type-button"
                        :class="{ 'user-type-button--active': selectedUserType === 'teacher' }"
                        @click="selectedUserType = 'teacher'"
                    >
                        <div class="user-type-icon">
                            <img src="@/assets/icons/icon-teacher.svg" alt="강사" class="icon-image user-type-icon__image--teacher" />
                        </div>
                        <span class="user-type-text">강사</span>
                    </button>

                    <button 
                        class="user-type-button"
                        :class="{ 'user-type-button--active': selectedUserType === 'student' }"
                        @click="selectedUserType = 'student'"
                    >
                        <div class="user-type-icon">
                            <img src="@/assets/icons/icon-student.svg" alt="일반회원(학생)" class="icon-image user-type-icon__image--student" />
                        </div>
                        <span class="user-type-text">일반회원(학생)</span>
                    </button>

                    <button 
                        class="user-type-button"
                        :class="{ 'user-type-button--active': selectedUserType === 'school' }"
                        @click="selectedUserType = 'school'"
                    >
                        <div class="user-type-icon">
                            <img src="@/assets/icons/icon-school.svg" alt="학원" class="icon-image user-type-icon__image--school" />
                        </div>
                        <span class="user-type-text">학원</span>
                    </button>
                </div>

                <!-- Name Input -->
                <div class="form-row">
                    <label class="form-label">이름 <span class="required">*</span></label>
                    <input type="text" class="form-input" v-model="name" placeholder="실명을 입력해주세요" />
                </div>

                <!-- Nickname Input -->
                <div class="form-row">
                    <label class="form-label">{{ selectedUserType === 'school' ? '학원 정보 (닉네임)' : '닉네임' }} <span class="required">*</span></label>
                    <input type="text" class="form-input" v-model="nickname" :placeholder="selectedUserType === 'school' ? '학원 정보를 입력해주세요' : '닉네임을 입력해주세요'" />
                </div>

                <!-- Terms Agreement -->
                <div class="form-row">
                    <label class="form-label">약관동의</label>
                    <Checkbox v-model="agreeTerms" label="동의합니다." />
                </div>

                <!-- Terms Content Box -->
                <div class="terms-box">
                    <div class="terms-content">
                        <p class="terms-title">제1장 총칙</p>
                        <div class="terms-text">
                            <p class="terms-section-title">제1조 (목적)</p>
                            <p>(예시 문구) 본 약관은 서비스 운영자가 제공하는 미대입시 플랫폼 서비스의 이용 조건과 절차, 운영자와 회원의 권리·의무를 규정함을 목적으로 합니다. 실제 약관은 관리자 페이지의 약관 설정에서 관리합니다.</p>
                        </div>
                    </div>
                </div>

                <!-- Error Message -->
                <div v-if="errorMessage" class="error-message">
                    {{ errorMessage }}
                </div>
            </div>

            <!-- Submit Button -->
            <button
                class="submit-button"
                :class="{ 'submit-button--disabled': isSubmitting }"
                :disabled="isSubmitting"
                @click="handleSubmit"
            >
                {{ isSubmitting ? '처리 중...' : '회원가입' }}
            </button>
        </div>

        <!-- Success Modal -->
        <SuccessModal
            v-model="showSuccessModal"
            title="미대입시 플랫폼에 오신 것을 환영합니다!"
            message="이용권을 결제하고 나의 성적 분석을 하실 수 있어요!"
            :imageUrl="successImage"
            @confirm="goToHome"
            @cancel="closeModal"
        />
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Button from '@/components/common/Button.vue'
import Checkbox from '@/components/common/Checkbox.vue'
import SuccessModal from '@/components/modal/SuccessModal.vue'
import successImage from '@/assets/placeholder.svg'

const router = useRouter()
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'

const selectedUserType = ref('student')
const name = ref('')
const nickname = ref('')
const agreeTerms = ref(false)
const showSuccessModal = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const snsProvider = ref('')
const snsEmail = ref('')

// SNS 아이콘 import
import kakaoIcon from '@/assets/icons/icon-kakao.svg'
import naverIcon from '@/assets/icons/icon-naver.svg'
import googleIcon from '@/assets/icons/icon-google.svg'

// SNS 아이콘 가져오기
const getSnsIcon = (provider) => {
    const icons = {
        kakao: kakaoIcon,
        naver: naverIcon,
        google: googleIcon
    }
    return icons[provider] || ''
}

// SNS 라벨 가져오기
const getSnsLabel = (provider) => {
    const labels = {
        kakao: '카카오',
        naver: '네이버',
        google: '구글'
    }
    return labels[provider] || provider
}

// 사용자 유형 매핑 (프론트엔드 값 -> 백엔드 role)
const userTypeToRole = {
    'teacher': 'teacher',
    'student': 'student',
    'school': 'academy'
}

// 로그인 여부 확인 및 SNS 정보 로드
onMounted(() => {
    const accessToken = localStorage.getItem('accessToken')
    if (!accessToken) {
        // 로그인이 필요한 페이지이므로 회원가입으로 리다이렉트
        router.push('/signup')
        return
    }

    // localStorage에서 사용자 정보 로드
    const userStr = localStorage.getItem('user')
    if (userStr) {
        try {
            const user = JSON.parse(userStr)
            snsProvider.value = user.provider || ''
            snsEmail.value = user.email || ''
            // SNS에서 가져온 이름이 있으면 자동 입력
            if (user.name) {
                name.value = user.name
            }
            // SNS에서 가져온 닉네임이 있으면 자동 입력
            if (user.nickname) {
                nickname.value = user.nickname
            }
        } catch (e) {
            console.error('사용자 정보 파싱 오류:', e)
        }
    }
})

const handleSubmit = async () => {
    // 유효성 검사
    if (!name.value.trim()) {
        errorMessage.value = '이름을 입력해주세요.'
        return
    }

    if (name.value.length < 2 || name.value.length > 20) {
        errorMessage.value = '이름은 2자 이상 20자 이하로 입력해주세요.'
        return
    }

    if (!nickname.value.trim()) {
        errorMessage.value = '닉네임을 입력해주세요.'
        return
    }

    if (nickname.value.length < 2 || nickname.value.length > 20) {
        errorMessage.value = '닉네임은 2자 이상 20자 이하로 입력해주세요.'
        return
    }

    if (!agreeTerms.value) {
        errorMessage.value = '약관에 동의해주세요.'
        return
    }

    errorMessage.value = ''
    isSubmitting.value = true

    try {
        const accessToken = localStorage.getItem('accessToken')
        if (!accessToken) {
            errorMessage.value = '로그인이 필요합니다.'
            router.push('/signup')
            return
        }

        const response = await axios.put(
            `${API_BASE_URL}/auth/profile`,
            {
                role: userTypeToRole[selectedUserType.value],
                name: name.value.trim(),
                nickname: nickname.value.trim()
            },
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }
        )

        if (response.data.success) {
            // 로컬 스토리지의 사용자 정보 업데이트
            const updatedUser = response.data.data.user
            localStorage.setItem('user', JSON.stringify(updatedUser))

            // 회원가입 성공 모달 표시
            showSuccessModal.value = true
            document.body.style.overflow = 'hidden'
        } else {
            errorMessage.value = response.data.message || '프로필 업데이트에 실패했습니다.'
        }
    } catch (err) {
        console.error('Profile update error:', err)
        if (err.response?.data?.code === 'NICKNAME_DUPLICATE') {
            errorMessage.value = '이미 사용 중인 닉네임입니다.'
        } else {
            errorMessage.value = err.response?.data?.message || '프로필 업데이트 중 오류가 발생했습니다.'
        }
    } finally {
        isSubmitting.value = false
    }
}

const closeModal = () => {
    showSuccessModal.value = false
    document.body.style.overflow = 'auto'
}

const goToHome = () => {
    closeModal()
    // Header에 인증 상태 변경 알림
    window.dispatchEvent(new Event('auth-state-changed'))
    router.push('/')
}
</script>

<style scoped>
.signup-detail-page {
    background-color: #FFFFFF;
    max-width: 1728px;
    margin: 0 auto;
}

.signup-detail-page__container {
    margin: 0 auto;
    max-width: 680px;
    padding: 72px 0 120px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 40px;
}

/* Page Title Section */
.page-title-section {
    width: 100%;
    display: flex;
    justify-content: center;
}

.page-title-container {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.page-title {
    font-size: 56px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -2.24px;
    color: #0F0F0F;
}

/* Progress Tabs */
.progress-tabs {
    width: 100%;
    border-bottom: 1px solid #E8E8E8;
    padding: 10px 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.progress-text {
    font-size: 18px;
    font-weight: 600;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3A3A3A;
    margin: 0;
    flex: 1;
}

/* Content Section */
.content-section {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

/* User Type Selection */
.user-type-selection {
    display: flex;
    gap: 10px;
    width: 100%;
}

.user-type-button {
    flex: 1;
    background-color: #FFFFFF;
    border: 1px solid #345EF8;
    border-radius: 8px;
    padding: 12px 20px;
    display: flex;
    align-items: center;
    gap: 20px;
    cursor: pointer;
}

.user-type-button--active {
    background-color: #345EF8;
}

.user-type-button--active .user-type-text {
    color: #FFFFFF;
}

.user-type-icon {
    width: 50px;
    height: 50px;
    overflow: hidden;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}


.user-type-icon__image {
    object-fit: contain;
}

.user-type-icon__image--teacher {
    width: 42px;
    height: 31px;
}

.user-type-icon__image--student {
    width: 39px ;
    height: 41px;
}

.user-type-icon__image--school {
    width: 35px;
    height: 31px;
}

.user-type-text {
    font-size: 18px;
    font-weight: 700;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #000000;
    white-space: nowrap;
}

/* Form Row */
.form-row {
    display: flex;
    gap: 40px;
    align-items: center;
    width: 100%;
}

.form-label {
    width: 100px;
    flex-shrink: 0;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.6px;
}

.required {
    color: #E85555;
}

.form-input {
    flex: 1;
    height: 54px;
    background-color: #FFFFFF;
    border: 1px solid #C2C2C2;
    border-radius: 6px;
    padding: 0 20px;
    font-size: 15px;
    font-weight: 400;
    letter-spacing: -0.6px;
    color: #0F0F0F;
}

.form-input:focus {
    outline: none;
    border-color: #1144FF;
}

/* Terms Box */
.terms-box {
    background-color: #F7F8FB;
    border: 1px solid #E8E8E8;
    border-radius: 12px;
    padding: 20px;
    width: 100%;
}

.terms-content {
    width: 100%;
    max-height: 301px;
    overflow-y: auto;
    overflow-x: hidden;
    padding-right: 10px;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.terms-title {
    font-size: 16px;
    font-weight: 700;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3A3A3A;
    margin: 0;
}

.terms-text {
    font-size: 14px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.56px;
    color: #3A3A3A;
}

.terms-text p {
    margin: 0 0 8px 0;
}

.terms-section-title {
    font-weight: 700;
    margin-top: 8px;
}

/* Custom Scrollbar Styling */
.terms-content::-webkit-scrollbar {
    width: 3px;
}

.terms-content::-webkit-scrollbar-track {
    background: transparent;
}

.terms-content::-webkit-scrollbar-thumb {
    background-color: #8A8A8A;
    border-radius: 1.5px;
}

.terms-content::-webkit-scrollbar-thumb:hover {
    background-color: #6A6A6A;
}

/* Error Message */
.error-message {
    width: 100%;
    padding: 12px 16px;
    background-color: #FEF2F2;
    border: 1px solid #FCA5A5;
    border-radius: 8px;
    color: #DC2626;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.5;
}

/* Submit Button */
.submit-button {
    width: 100%;
    max-width: 420px;
    height: 54px;
    background-color: #345EF8;
    color: #FFFFFF;
    font-size: 18px;
    font-weight: 600;
    line-height: 1.8;
    letter-spacing: -0.72px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.2s;
}

.submit-button:hover {
    background-color: #2A4EDD;
}

.submit-button--disabled {
    background-color: #9CA3AF;
    cursor: not-allowed;
}

.submit-button--disabled:hover {
    background-color: #9CA3AF;
}

/* SNS Account Info */
.sns-account-info {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
}

.sns-account-badge {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 6px;
    background-color: #F7F8FB;
}

.sns-account-badge--kakao {
    background-color: #FEE500;
}

.sns-account-badge--kakao .sns-text {
    color: rgba(0, 0, 0, 0.85);
}

.sns-account-badge--naver {
    background-color: #FFFFFF;
    border: 1px solid #E6E6EA;
}

.sns-account-badge--naver .sns-text {
    color: #767678;
}

.sns-account-badge--google {
    background-color: #FFFFFF;
    border: 1px solid #E0E0E9;
}

.sns-account-badge--google .sns-text {
    color: rgba(0, 0, 0, 0.85);
}

.sns-icon {
    width: 24px;
    height: 24px;
}

.sns-text {
    font-size: 15px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.6px;
    color: #0F0F0F;
}

.sns-email {
    font-size: 14px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.56px;
    color: #8A8A8A;
    margin: 0;
}

</style>

