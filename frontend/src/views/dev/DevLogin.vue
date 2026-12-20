<template>
    <div class="dev-login-page">
        <div class="dev-login-page__container">
            <!-- Page Title Section -->
            <section class="page-title-section">
                <div class="page-title-container">
                    <span class="dev-badge">DEV ONLY</span>
                    <h1 class="page-title">테스트 로그인</h1>
                </div>
            </section>

            <!-- Subtitle -->
            <p class="page-subtitle">테스트 계정을 선택하여 바로 로그인하세요</p>

            <!-- Account Buttons -->
            <div class="account-login-container">
                <button class="account-login-button account-login-button--student" @click="loginAs('student@test.com')">
                    <div class="account-icon">👨‍🎓</div>
                    <div class="account-info">
                        <span class="account-role">학생</span>
                        <span class="account-email">student@test.com</span>
                    </div>
                    <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>

                <button class="account-login-button account-login-button--teacher" @click="loginAs('teacher@test.com')">
                    <div class="account-icon">👨‍🏫</div>
                    <div class="account-info">
                        <span class="account-role">일반 강사</span>
                        <span class="account-email">teacher@test.com</span>
                    </div>
                    <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>

                <button class="account-login-button account-login-button--instructor" @click="loginAs('instructor@test.com')">
                    <div class="account-icon">🎓</div>
                    <div class="account-info">
                        <span class="account-role">컨설팅 강사</span>
                        <span class="account-email">instructor@test.com</span>
                    </div>
                    <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>

                <button class="account-login-button account-login-button--academy" @click="loginAs('academy@test.com')">
                    <div class="account-icon">🏫</div>
                    <div class="account-info">
                        <span class="account-role">학원</span>
                        <span class="account-email">academy@test.com</span>
                    </div>
                    <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
            </div>

            <!-- Current User Info -->
            <div v-if="currentUser" class="current-user-section">
                <div class="current-user-info">
                    <span class="current-label">현재 로그인</span>
                    <span class="current-name">{{ currentUser.name || currentUser.nickname || currentUser.email }}</span>
                    <span class="current-role-badge" :class="`current-role-badge--${currentUser.role}`">
                        {{ formatRole(currentUser.role) }}
                    </span>
                </div>
                <button class="logout-button" @click="logout">로그아웃</button>
            </div>

            <!-- Quick Links -->
            <div class="quick-links-section">
                <h4 class="quick-links-title">빠른 이동</h4>
                <div class="quick-links-grid">
                    <router-link to="/" class="quick-link">홈</router-link>
                    <router-link to="/student/mypage" class="quick-link">학생 마이페이지</router-link>
                    <router-link to="/instructor/mypage" class="quick-link">강사 마이페이지</router-link>
                    <router-link to="/academy/mypage" class="quick-link">학원 마이페이지</router-link>
                    <router-link to="/my-admission/student-record" class="quick-link">생활기록부</router-link>
                    <router-link to="/my-admission/ai-report-history" class="quick-link">AI 리포트</router-link>
                    <router-link to="/ai/early-admission" class="quick-link">수시 분석</router-link>
                    <router-link to="/payment" class="quick-link">결제</router-link>
                </div>
            </div>

            <!-- Loading Overlay -->
            <div v-if="loginLoading" class="login-overlay">
                <div class="login-spinner"></div>
                <p class="login-text">로그인 중...</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'

const router = useRouter()
const loginLoading = ref(false)

const currentUser = computed(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
})

const formatRole = (role) => {
    const roles = {
        student: '학생',
        teacher: '일반강사',
        instructor: '컨설팅강사',
        academy: '학원',
        admin: '관리자'
    }
    return roles[role] || role
}

const loginAs = async (email) => {
    loginLoading.value = true
    try {
        const response = await api.get(`/auth/dev-login?email=${encodeURIComponent(email)}`)

        if (response.data.success) {
            const { accessToken, refreshToken, user } = response.data.data

            localStorage.setItem('accessToken', accessToken)
            localStorage.setItem('refreshToken', refreshToken)
            localStorage.setItem('user', JSON.stringify(user))

            window.dispatchEvent(new Event('auth-state-changed'))

            const redirectMap = {
                student: '/student/mypage',
                teacher: '/instructor/mypage',
                instructor: '/instructor/mypage',
                academy: '/academy/mypage',
                admin: '/admin'
            }

            router.push(redirectMap[user.role] || '/')
        }
    } catch (err) {
        console.error('Login failed:', err)
        alert(err.response?.data?.message || '로그인에 실패했습니다.')
    } finally {
        loginLoading.value = false
    }
}

const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    window.dispatchEvent(new Event('auth-state-changed'))
    router.go(0)
}
</script>

<style scoped>
.dev-login-page {
    background-color: #FFFFFF;
    width: 100%;
    min-height: 100vh;
    display: flex;
    justify-content: center;
}

.dev-login-page__container {
    max-width: 1728px;
    width: 100%;
    padding: 0 96px 120px;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
}

/* Page Title Section */
.page-title-section {
    width: 100%;
    padding: 72px 0 0 0;
    display: flex;
    justify-content: center;
}

.page-title-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
}

.dev-badge {
    display: inline-flex;
    align-items: center;
    padding: 6px 16px;
    background-color: #FFF0F0;
    color: #FF4444;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1px;
    border-radius: 100px;
}

.page-title {
    font-size: 56px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -2.24px;
    color: #0F0F0F;
    margin: 0;
}

/* Subtitle */
.page-subtitle {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.8;
    letter-spacing: -0.8px;
    color: #3A3A3A;
    margin: 40px 0 0 0;
    text-align: center;
}

/* Account Login Container */
.account-login-container {
    width: 100%;
    max-width: 480px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 40px;
}

/* Account Login Button */
.account-login-button {
    width: 100%;
    height: 80px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 0 24px;
    cursor: pointer;
    transition: all 0.2s ease;
    border: 1px solid #E8E8E8;
    background-color: #FFFFFF;
}

.account-login-button:hover {
    border-color: #1144FF;
    box-shadow: 0 4px 20px rgba(17, 68, 255, 0.1);
}

.account-login-button:hover .chevron-icon {
    transform: translateX(4px);
}

.account-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    flex-shrink: 0;
}

.account-login-button--student .account-icon {
    background-color: #E8F0FF;
}

.account-login-button--teacher .account-icon {
    background-color: #E8FFF0;
}

.account-login-button--instructor .account-icon {
    background-color: #F0E8FF;
}

.account-login-button--consultant .account-icon {
    background-color: #F0E8FF;
}

.account-login-button--academy .account-icon {
    background-color: #FFF8E8;
}

.account-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
}

.account-role {
    font-size: 18px;
    font-weight: 600;
    color: #0F0F0F;
    line-height: 1.4;
}

.account-email {
    font-size: 14px;
    font-weight: 400;
    color: #767676;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
}

.chevron-icon {
    width: 20px;
    height: 20px;
    color: #767676;
    opacity: 0.5;
    transition: all 0.2s ease;
    flex-shrink: 0;
}

/* Current User Section */
.current-user-section {
    width: 100%;
    max-width: 480px;
    margin-top: 32px;
    padding: 20px 24px;
    background-color: #F8F9FC;
    border-radius: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.current-user-info {
    display: flex;
    align-items: center;
    gap: 12px;
}

.current-label {
    font-size: 14px;
    font-weight: 500;
    color: #767676;
}

.current-name {
    font-size: 16px;
    font-weight: 600;
    color: #0F0F0F;
}

.current-role-badge {
    padding: 4px 10px;
    border-radius: 100px;
    font-size: 12px;
    font-weight: 600;
}

.current-role-badge--student {
    background-color: #E8F0FF;
    color: #1144FF;
}

.current-role-badge--teacher {
    background-color: #E8FFF0;
    color: #00AA55;
}

.current-role-badge--instructor {
    background-color: #F0E8FF;
    color: #7744FF;
}

.current-role-badge--consultant {
    background-color: #F0E8FF;
    color: #7744FF;
}

.current-role-badge--academy {
    background-color: #FFF8E8;
    color: #FF9900;
}

.current-role-badge--admin {
    background-color: #FFE8E8;
    color: #FF4444;
}

.logout-button {
    padding: 10px 20px;
    background-color: #FFFFFF;
    color: #767676;
    font-size: 14px;
    font-weight: 500;
    border: 1px solid #E8E8E8;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.logout-button:hover {
    background-color: #FF4444;
    color: #FFFFFF;
    border-color: #FF4444;
}

/* Quick Links Section */
.quick-links-section {
    width: 100%;
    max-width: 480px;
    margin-top: 48px;
    padding-top: 32px;
    border-top: 1px solid #E8E8E8;
}

.quick-links-title {
    font-size: 14px;
    font-weight: 600;
    color: #767676;
    margin: 0 0 16px 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.quick-links-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.quick-link {
    padding: 10px 16px;
    background-color: #F5F5F5;
    color: #3A3A3A;
    text-decoration: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.2s ease;
}

.quick-link:hover {
    background-color: #1144FF;
    color: #FFFFFF;
}

/* Loading Overlay */
.login-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.95);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}

.login-spinner {
    width: 48px;
    height: 48px;
    border: 3px solid #E8E8E8;
    border-top-color: #1144FF;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.login-text {
    margin-top: 16px;
    font-size: 16px;
    font-weight: 500;
    color: #3A3A3A;
}

/* Responsive */
@media (max-width: 768px) {
    .dev-login-page__container {
        padding: 0 20px 80px;
    }

    .page-title {
        font-size: 36px;
    }

    .page-subtitle {
        font-size: 16px;
    }

    .account-login-button {
        height: 72px;
        padding: 0 16px;
    }

    .account-icon {
        width: 40px;
        height: 40px;
        font-size: 20px;
    }

    .account-role {
        font-size: 16px;
    }

    .current-user-section {
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
    }

    .logout-button {
        width: 100%;
    }
}
</style>
