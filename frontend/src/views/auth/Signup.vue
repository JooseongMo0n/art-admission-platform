<template>
    <div class="signup-page">
        <div class="signup-page__container">
            <!-- Page Title Section -->
            <section class="page-title-section">
                <div class="page-title-container">
                    <h1 class="page-title">회원가입</h1>
                </div>
            </section>

            <!-- Subtitle -->
            <p class="page-subtitle">가입 유형을 선택해주세요.</p>

            <!-- Social Login Buttons -->
            <div class="social-login-container">
                <button class="social-login-button social-login-button--kakao" @click="handleKakaoSignup">
                    <img src="@/assets/icons/icon-kakao.svg" alt="Kakao" class="social-icon" />
                    <span class="social-text">카카오로 시작하기</span>
                </button>

                <button class="social-login-button social-login-button--naver" @click="handleNaverSignup">
                    <img src="@/assets/icons/icon-naver.svg" alt="Naver" class="social-icon" />
                    <span class="social-text">네이버로 시작하기</span>
                </button>

                <button class="social-login-button social-login-button--google" @click="handleGoogleSignup">
                    <img src="@/assets/icons/icon-google.svg" alt="Google" class="social-icon" />
                    <span class="social-text">구글로 시작하기</span>
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
// OAuth 설정
const KAKAO_CLIENT_ID = import.meta.env.VITE_KAKAO_CLIENT_ID
const NAVER_CLIENT_ID = import.meta.env.VITE_NAVER_CLIENT_ID
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

const KAKAO_REDIRECT_URI = import.meta.env.VITE_KAKAO_REDIRECT_URI || 'http://localhost:5173/auth/callback/kakao'
const NAVER_REDIRECT_URI = import.meta.env.VITE_NAVER_REDIRECT_URI || 'http://localhost:5173/auth/callback/naver'
const GOOGLE_REDIRECT_URI = import.meta.env.VITE_GOOGLE_REDIRECT_URI || 'http://localhost:5173/auth/callback/google'

// 랜덤 state 생성 (CSRF 방지)
const generateState = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

const handleKakaoSignup = () => {
    const kakaoAuthUrl = `https://kauth.kakao.com/oauth/authorize?client_id=${KAKAO_CLIENT_ID}&redirect_uri=${encodeURIComponent(KAKAO_REDIRECT_URI)}&response_type=code`
    window.location.href = kakaoAuthUrl
}

const handleNaverSignup = () => {
    const state = generateState()
    sessionStorage.setItem('naver_oauth_state', state)
    const naverAuthUrl = `https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id=${NAVER_CLIENT_ID}&redirect_uri=${encodeURIComponent(NAVER_REDIRECT_URI)}&state=${state}`
    window.location.href = naverAuthUrl
}

const handleGoogleSignup = () => {
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(GOOGLE_REDIRECT_URI)}&response_type=code&scope=email%20profile&access_type=offline&prompt=consent`
    window.location.href = googleAuthUrl
}
</script>

<style scoped>
.signup-page {
    background-color: #FFFFFF;
    width: 100%;
    display: flex;
    justify-content: center;
}

.signup-page__container {
    max-width: 1728px;
    width: 100%;
    padding: 0 96px 120px;
    display: flex;
    flex-direction: column;
    align-items: center;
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

/* Social Login Container */
.social-login-container {
    width: 100%;
    max-width: 420px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 40px;
}

/* Social Login Button */
.social-login-button {
    width: 100%;
    height: 54px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    transition: opacity 0.2s;
    border: none;
    font-size: 16px;
    font-weight: 400;
    line-height: 1.5;
    padding: 0 14px;
}

.social-login-button:hover {
    opacity: 0.9;
}

.social-icon {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
}

.social-text {
    white-space: nowrap;
}

/* Kakao Button */
.social-login-button--kakao {
    background-color: #FEE500;
    color: rgba(0, 0, 0, 0.85);
}

/* Naver Button */
.social-login-button--naver {
    background-color: #FFFFFF;
    color: #767678;
    border: 1px solid #E6E6EA;
    border-radius: 4px;
}

/* Google Button */
.social-login-button--google {
    background-color: #FFFFFF;
    color: rgba(0, 0, 0, 0.85);
    border: 1px solid #E0E0E9;
    border-radius: 4px;
}

.social-login-button--google .social-icon {
    width: 19.6px;
    height: 20px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .signup-page__container {
        padding: 0 0 40px;
    }

    .page-title-section {
        padding: 72px 0 0 0;
    }

    .page-title {
        font-size: 32px;
        letter-spacing: -1.28px;
        font-weight: 700;
    }

    .page-subtitle {
        font-size: 16px;
        letter-spacing: -0.64px;
        margin: 20px 0 0 0;
        line-height: 1.5;
        font-weight: 500;
    }

    .social-login-container {
        max-width: 100%;
        margin-top: 24px;
        gap: 10px;
    }

    .social-login-button {
        height: 52px;
        font-size: 16px;
        font-weight: 500;
    }

    .social-icon {
        width: 18px;
        height: 18px;
    }

    .social-login-button--google .social-icon {
        width: 18px;
        height: 18px;
    }
}
</style>

