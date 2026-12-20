<template>
    <div class="auth-callback">
        <div class="auth-callback__container">
            <div v-if="loading" class="loading-state">
                <div class="spinner"></div>
                <p class="loading-text">로그인 중입니다...</p>
            </div>
            <div v-else-if="error" class="error-state">
                <p class="error-text">{{ error }}</p>
                <button class="retry-button" @click="goToLogin">로그인 페이지로 돌아가기</button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const error = ref(null)

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'

onMounted(async () => {
    const provider = route.params.provider
    const code = route.query.code
    const state = route.query.state

    if (!code) {
        error.value = '인증 코드를 받지 못했습니다.'
        loading.value = false
        return
    }

    try {
        let response

        if (provider === 'kakao') {
            response = await axios.post(`${API_BASE_URL}/auth/sns-login/kakao`, { code }, {
                withCredentials: true
            })
        } else if (provider === 'naver') {
            // CSRF state 검증
            const savedState = sessionStorage.getItem('naver_oauth_state')
            if (state !== savedState) {
                error.value = '보안 검증에 실패했습니다. 다시 시도해주세요.'
                loading.value = false
                return
            }
            sessionStorage.removeItem('naver_oauth_state')

            response = await axios.post(`${API_BASE_URL}/auth/sns-login/naver`, { code, state }, {
                withCredentials: true
            })
        } else if (provider === 'google') {
            response = await axios.post(`${API_BASE_URL}/auth/sns-login/google`, { code }, {
                withCredentials: true
            })
        } else {
            error.value = '지원하지 않는 로그인 방식입니다.'
            loading.value = false
            return
        }

        if (response.data.success) {
            const { accessToken, user, isNewUser } = response.data.data

            // 토큰 저장
            localStorage.setItem('accessToken', accessToken)
            localStorage.setItem('user', JSON.stringify(user))

            // Header에 인증 상태 변경 알림 (항상 발송)
            window.dispatchEvent(new Event('auth-state-changed'))

            // 신규 회원이면 회원가입 추가정보 페이지로, 아니면 홈으로
            if (isNewUser) {
                router.push('/signup/detail')
            } else {
                router.push('/')
            }
        } else {
            error.value = response.data.message || '로그인에 실패했습니다.'
            loading.value = false
        }
    } catch (err) {
        console.error('OAuth callback error:', err)
        error.value = err.response?.data?.error?.message || err.response?.data?.message || '로그인 처리 중 오류가 발생했습니다.'
        loading.value = false
    }
})

const goToLogin = () => {
    router.push('/login')
}
</script>

<style scoped>
.auth-callback {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: #FFFFFF;
}

.auth-callback__container {
    text-align: center;
    padding: 40px;
}

.loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
}

.spinner {
    width: 48px;
    height: 48px;
    border: 4px solid #E8E8E8;
    border-top-color: #345EF8;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.loading-text {
    font-size: 18px;
    color: #3A3A3A;
    font-weight: 500;
}

.error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
}

.error-text {
    font-size: 16px;
    color: #FF4D4F;
}

.retry-button {
    padding: 12px 24px;
    background-color: #345EF8;
    color: #FFFFFF;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s;
}

.retry-button:hover {
    background-color: #2A4EDD;
}
</style>
