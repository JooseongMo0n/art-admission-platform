<template>
    <PageTitle
        title="마이페이지"
        subtitle="설명을 입력해 주세요."
    />

    <!-- Content Layout -->
    <div class="content-layout">
        <!-- Left Sidebar -->
        <div class="sidebar">
            <!-- User Profile Card -->
            <div class="profile-card">
                <div class="profile-card__header">
                    <div class="profile-card__avatar">
                        <div v-if="profileLoading" class="profile-card__avatar-skeleton"></div>
                        <img v-else :key="profile.profileImageUrl" :src="profile.profileImageUrl || defaultProfileImage" @error="(e) => e.target.src = defaultProfileImage" alt="프로필" />
                    </div>
                    <div class="profile-card__info">
                        <div class="profile-card__badge">
                            <span class="badge-label">학원</span>
                        </div>
                        <h2 class="profile-card__name">{{ profile.name || '학원명' }}</h2>
                    </div>
                </div>

                <div class="profile-card__section">
                    <p class="profile-card__section-label">학원 정보</p>
                    <p class="profile-card__section-text">{{ profile.name || '-' }}</p>
                </div>

                <div class="profile-card__section">
                    <p class="profile-card__section-label">주소</p>
                    <p class="profile-card__section-address-text">{{ profile.address || '-' }}</p>
                </div>

                <Button
                    class="profile-card__edit-button"
                    :padding="'11px 16px'"
                    :gap="8"
                    :fontSize="18"
                    :fontWeight="500"
                    :textColor="'#333333'"
                    :backgroundColor="'transparent'"
                    :borderStyle="'solid'"
                    :borderWidth="'1px'"
                    :iconType="'chevron'"
                    :iconPosition="'right'"
                    :iconColor="'custom'"
                    :iconColorValue="'#333333'"
                    :borderColor="'#333333'"
                    :borderRadius="'99px'"
                    @click="$router.push('/academy/mypage/edit')"
                >
                    내 정보 수정
                </Button>
            </div>

            <!-- Mobile Tab Navigation -->
            <div class="mobile-tab-nav">
                <RouterLink
                    v-for="item in menuItems"
                    :key="item.path"
                    :to="item.path"
                    class="mobile-tab"
                    active-class="mobile-tab--active"
                >
                    {{ item.label }}
                </RouterLink>
            </div>

            <!-- Menu Card -->
            <div class="menu-card">
                <div class="menu-card__header">
                    <h3 class="menu-card__title">MY 페이지</h3>
                </div>
                <div class="menu-card__list">
                    <RouterLink
                        v-for="item in menuItems"
                        :key="item.path"
                        :to="item.path"
                        class="menu-item"
                        active-class="menu-item--active"
                    >
                        <span class="menu-item__text">{{ item.label }}</span>
                        <img src="@/assets/icons/chevron-right.svg" alt="chevron" class="menu-item__icon" />
                    </RouterLink>
                </div>
            </div>
        </div>

        <!-- Right Content -->
        <div class="right-content">
            <RouterView />
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import Button from '@/components/common/Button.vue'
import PageTitle from '@/components/common/PageTitle.vue'
import api from '@/utils/api'
import defaultProfileImage from '@/assets/placeholder.svg'

const profileLoading = ref(true)
const profile = ref({
  name: '',
  address: '',
  info: '',
  profileImageUrl: ''
})

const fetchProfile = async () => {
  profileLoading.value = true
  try {
    const response = await api.get('/users/me')
    if (response.data?.data) {
      const data = response.data.data
      profile.value = {
        name: data.academy?.name || data.name || '',
        address: data.academy?.address || '',
        info: data.academy?.description || '',
        profileImageUrl: data.profileImageUrl || ''
      }
    }
  } catch (err) {
    console.error('프로필 조회 실패:', err)
  } finally {
    profileLoading.value = false
  }
}

onMounted(() => {
  fetchProfile()
})

const menuItems = [
    { path: '/academy/mypage/edit', label: '내 정보 수정' },
    { path: '/academy/mypage/tickets', label: '이용권 현황' },
    { path: '/academy/mypage/coupons', label: '쿠폰보관함' },
    { path: '/academy/mypage/students', label: '학생관리' },
    { path: '/academy/mypage/payment', label: '결제 내역' }
]
</script>

<style scoped>
/* Content Layout */
.content-layout {
  display: flex;
  gap: 60px;
  align-items: flex-start;
}

/* Sidebar */
.sidebar {
  width: 340px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Profile Card */
.profile-card {
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-card__header {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #E8E8E8;
}

.profile-card__avatar {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    background-color: #F7F8FB;
}

.profile-card__avatar-skeleton {
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s infinite;
}

@keyframes skeleton-loading {
    0% {
        background-position: 200% 0;
    }
    100% {
        background-position: -200% 0;
    }
}

.profile-card__avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.profile-card__info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.profile-card__badge {
    display: inline-flex;
    align-self: flex-start;
}

.badge-label {
    background-color: #FFD096;
    color: #FF5B02;
    font-size: 16px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.64px;
    padding: 5px 14px;
    border-radius: 4px;
}

.profile-card__name {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

.profile-card__section {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.profile-card__section-label {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #404040;
    margin: 0;
    text-transform: uppercase;
}

.profile-card__section-text {
    font-size: 20px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

.profile-card__section-address-text {
    font-size: 16px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.64px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

.profile-card__edit-text {
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #333333;
}

.profile-card__edit-icon {
    width: 24px;
    height: 24px;
}

/* Menu Card */
.menu-card {
    background-color: #FFFFFF;
    border: 1px solid #E8E8E8;
    border-radius: 20px;
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.menu-card__header {
    padding: 10px 0;
    border-bottom: 1px solid #E8E8E8;
}

.menu-card__title {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

.menu-card__list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.menu-item {
    width: 100%;
    background-color: transparent;
    border: none;
    padding: 8px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    transition: all 0.2s;
    text-decoration: none;
}

.menu-item__text {
    font-size: 16px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #3A3A3A;
    transition: all 0.2s;
}

.menu-item--active .menu-item__text {
    font-weight: 500;
    color: #3A3A3A;
}

.menu-item:hover .menu-item__text {
    color: #1144FF;
}

.menu-item__icon {
    width: 24px;
    height: 24px;
}

/* Mobile Tab Navigation - Hidden on desktop */
.mobile-tab-nav {
    display: none;
}

/* Main Content */
.right-content {
    flex: 1 1 0;
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
    width: 100%;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .content-layout {
        flex-direction: column;
        gap: 20px;
        margin-top: 40px;
    }

    .sidebar {
        width: 100%;
        gap: 16px;
    }

    /* Profile Card */
    .profile-card {
        padding: 30px;
        gap: 20px;
        border-radius: 20px;
    }

    .profile-card__header {
        gap: 10px;
        padding: 10px 0;
    }

    .profile-card__avatar {
        width: 72px;
        height: 72px;
    }

    .profile-card__info {
        gap: 4px;
    }

    .badge-label {
        font-size: 16px;
        letter-spacing: -0.64px;
        padding: 5px 14px;
    }

    .profile-card__name {
        font-size: 24px;
        letter-spacing: -0.96px;
    }

    .profile-card__section {
        gap: 12px;
    }

    .profile-card__section-label {
        font-size: 15px;
        letter-spacing: -0.6px;
    }

    .profile-card__section-text {
        font-size: 20px;
        letter-spacing: -0.8px;
    }

    .profile-card__section-address-text {
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    .profile-card__edit-button {
        font-size: 18px !important;
        padding: 12px 16px !important;
    }

    /* Mobile Tab Navigation - Show on mobile */
    .mobile-tab-nav {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
    }

    .mobile-tab-nav::-webkit-scrollbar {
        display: none;
    }

    .mobile-tab {
        flex-shrink: 0;
        padding: 10px 0;
        font-size: 16px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -0.64px;
        color: #3A3A3A;
        text-decoration: none;
        white-space: nowrap;
        border-bottom: 2px solid transparent;
        transition: all 0.2s;
    }

    .mobile-tab--active {
        color: #3A3A3A;
        font-weight: 700;
        border-bottom-color: #1144FF;
    }

    /* Menu Card - Hide on mobile */
    .menu-card {
        display: none;
    }

    .right-content {
        gap: 16px;
    }
}
</style>
