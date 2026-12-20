<template>
  <header class="header">
    <div class="header__top">
      <div class="header__top-container">
        <div class="header__top-links">
          <div class="support-dropdown-wrapper" ref="supportDropdownRef" @mouseenter="showSupportDropdown" @mouseleave="hideSupportDropdown">
            <button class="top-link dropdown">
              고객센터
              <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="dropdown-icon small" />
            </button>
            <div v-if="showSupportMenu" class="support-dropdown-menu">
              <router-link to="/support/faq" class="support-dropdown-item" @click="showSupportMenu = false">FAQ</router-link>
              <router-link to="/support/inquiry" class="support-dropdown-item" @click="showSupportMenu = false">문의하기</router-link>
            </div>
          </div>
          <button class="top-link emphasis" @click="$router.push('/payment/membership')">
            <img src="@/assets/icons/user-ticket.svg" alt="이용권" class="ticket-icon" />
            이용권
          </button>
          <span class="divider">|</span>
          <template v-if="isLoggedIn">
            <router-link to="/mypage" class="top-link">마이페이지</router-link>
            <button class="top-link" @click="handleLogout">로그아웃</button>
          </template>
          <template v-else>
            <router-link :to="loginPath" class="top-link">로그인</router-link>
            <router-link to="/signup" class="top-link">회원가입</router-link>
          </template>
        </div>
      </div>
    </div>
    <div class="header__main">
      <div class="header__container">
        <div class="header__left">
          <router-link to="/" class="header__logo">
            <img src="@/assets/placeholder.svg" alt="Art Admission Platform" />
          </router-link>
        </div>

        <nav class="header__nav">
          <div class="nav-item">
            <button class="nav-link" @click="$router.push('/guide/ai')">AI 분석이란?</button>
          </div>

          <div class="nav-item dropdown" @mouseenter="showDropdown('ai')" @mouseleave="hideDropdown">
            <button class="nav-link">
              AI합격예측 · 분석
              <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="dropdown-icon" />
            </button>
            <div v-if="activeDropdown === 'ai'" class="dropdown-menu ai-dropdown-menu">
              <div
                class="dropdown-item-with-submenu"
                @mouseenter="activeAiSubmenu = 'susi'"
              >
                <span class="dropdown-item">수시</span>
                <img src="@/assets/icons/dropdown.svg" alt="arrow" class="submenu-arrow" />
                <div v-if="activeAiSubmenu === 'susi'" class="ai-submenu" @mouseenter="activeAiSubmenu = 'susi'">
                  <div class="dropdown-group">
                    <router-link to="/ai/student-record-register?type=early&subType=record" class="dropdown-item" @click="activeDropdown = null">생기부 분석하기</router-link>
                    <div class="dropdown-submenu">
                      <router-link to="/ai/student-record-register?type=early&subType=record" class="dropdown-subitem" @click="activeDropdown = null">학종 교과 전형</router-link>
                    </div>
                  </div>
                  <div class="dropdown-group">
                    <router-link to="/ai/prediction?type=early&subType=practical" class="dropdown-item" @click="activeDropdown = null">성적비교 · 합격예측</router-link>
                    <div class="dropdown-submenu">
                      <router-link to="/ai/prediction?type=early&subType=practical" class="dropdown-subitem" @click="activeDropdown = null">실기 전형</router-link>
                    </div>
                  </div>
                </div>
              </div>
              <div
                class="dropdown-item-with-submenu"
                @mouseenter="activeAiSubmenu = 'jungsi'"
              >
                <span class="dropdown-item">정시</span>
                <img src="@/assets/icons/dropdown.svg" alt="arrow" class="submenu-arrow" />
                <div v-if="activeAiSubmenu === 'jungsi'" class="ai-submenu" @mouseenter="activeAiSubmenu = 'jungsi'">
                  <div class="dropdown-group">
                    <router-link to="/ai/student-record-register?type=regular&subType=record" class="dropdown-item" @click="activeDropdown = null">생기부 분석하기</router-link>
                    <div class="dropdown-submenu">
                      <router-link to="/ai/student-record-register?type=regular&subType=record" class="dropdown-subitem" @click="activeDropdown = null">학종 교과 전형</router-link>
                    </div>
                  </div>
                  <div class="dropdown-group">
                    <router-link to="/ai/prediction?type=regular&subType=practical" class="dropdown-item" @click="activeDropdown = null">성적비교 · 합격예측</router-link>
                    <div class="dropdown-submenu">
                      <router-link to="/ai/prediction?type=regular&subType=practical" class="dropdown-subitem" @click="activeDropdown = null">실기 전형</router-link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="nav-item dropdown" @mouseenter="showDropdown('consulting')" @mouseleave="hideDropdown">
            <button class="nav-link">
              컨설팅 클래스
              <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="dropdown-icon" />
            </button>
            <div v-if="activeDropdown === 'consulting'" class="dropdown-menu">
              <router-link to="/consulting" class="dropdown-item" @click="activeDropdown = null">비실기 컨설팅</router-link>
              <router-link to="/consulting/instructors" class="dropdown-item" @click="activeDropdown = null">강사
                리스트</router-link>
            </div>
          </div>

          <div class="nav-item dropdown" @mouseenter="showDropdown('admission')" @mouseleave="hideDropdown">
            <button class="nav-link">
              입시요강
              <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="dropdown-icon" />
            </button>
            <div v-if="activeDropdown === 'admission'" class="dropdown-menu">
              <router-link to="/admission/guide" class="dropdown-item" @click="activeDropdown = null">입시요강</router-link>
            </div>
          </div>

          <div class="nav-item dropdown" @mouseenter="showDropdown('community')" @mouseleave="hideDropdown">
            <button class="nav-link">
              커뮤니티
              <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="dropdown-icon" />
            </button>
            <div v-if="activeDropdown === 'community'" class="dropdown-menu">
              <router-link to="/community/free-board" class="dropdown-item"
                @click="activeDropdown = null">자유게시판</router-link>
              <router-link to="/community/past-papers?type=early" class="dropdown-item" @click="activeDropdown = null">실기 기출문제
                수시</router-link>
              <router-link to="/community/past-papers?type=regular" class="dropdown-item" @click="activeDropdown = null">실기 기출문제
                정시</router-link>
              <router-link to="/community/past-papers-2" class="dropdown-item" @click="activeDropdown = null">면접 기출</router-link>
              <router-link to="/community/notice" class="dropdown-item"
                @click="activeDropdown = null">공지사항</router-link>
              <router-link to="/community/success-stories" class="dropdown-item"
                @click="activeDropdown = null">합격후기</router-link>
            </div>
          </div>

          <div class="nav-item dropdown" @mouseenter="showDropdown('mypage')" @mouseleave="hideDropdown">
            <button class="nav-link">
              MY 미대입시 플랫폼
              <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="dropdown-icon" />
            </button>
            <div v-if="activeDropdown === 'mypage'" class="dropdown-menu">
              <router-link to="/my-admission/data-summary/admission" class="dropdown-item"
                @click="activeDropdown = null">종합현황</router-link>
              <router-link to="/my-admission/student-record" class="dropdown-item" @click="activeDropdown = null">생활기록부</router-link>
              <router-link to="/my-admission/grade-management" class="dropdown-item" @click="activeDropdown = null">성적</router-link>
              <router-link to="/ai/university-drawer" class="dropdown-item" @click="activeDropdown = null">나의
                대학서랍</router-link>
              <router-link to="/my-admission/ai-report-history" class="dropdown-item" @click="activeDropdown = null">AI 리포트
                히스토리</router-link>
            </div>
          </div>
        </nav>

        <div class="header__right">
          <button class="search-btn" @click="$router.push('/search')">
            <img src="@/assets/icons/search.svg" alt="search" class="search-icon" />
          </button>
          <button class="chat-btn" @click="handleChatClick">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M25 8.75C25 7.78 24.22 7 23.25 7H6.75C5.78 7 5 7.78 5 8.75V18.25C5 19.22 5.78 20 6.75 20H9V23.5L14 20H23.25C24.22 20 25 19.22 25 18.25V8.75Z" stroke="#0F0F0F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="notification-wrapper" ref="notificationRef">
            <button class="notification-btn" @click="toggleNotificationPanel">
              <img src="@/assets/icons/notification.svg" alt="notification" class="notification-icon" />
              <span v-if="unreadCount > 0" class="notification-badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
            </button>
            <!-- 알림 패널 -->
            <div v-if="showNotificationPanel" class="notification-panel">
              <template v-if="notifications.length > 0">
                <div
                  v-for="notification in notifications"
                  :key="notification.id"
                  class="notification-item"
                  :class="{ read: notification.isRead, clickable: !notification.linkUrl && !notification.isRead }"
                  @click="handleNotificationItemClick(notification)"
                >
                  <span class="notification-date">{{ formatNotificationDate(notification.createdAt) }}</span>
                  <p class="notification-title">{{ notification.title }}</p>
                  <p v-if="notification.content" class="notification-content">{{ notification.content }}</p>
                  <button
                    v-if="notification.linkUrl"
                    class="notification-link-btn"
                    @click="handleNotificationClick(notification)"
                  >
                    바로가기
                  </button>
                </div>
              </template>
              <div v-else class="notification-empty">
                <p>알림이 없습니다</p>
              </div>
              <!-- 푸시 알림 설정 -->
              <div v-if="pushSupported && isLoggedIn" class="push-setting">
                <span class="push-label">푸시 알림</span>
                <button
                  v-if="pushPermission === 'denied'"
                  class="push-btn push-btn-denied"
                  disabled
                >
                  차단됨
                </button>
                <button
                  v-else-if="pushSubscribed"
                  class="push-btn push-btn-off"
                  :disabled="pushLoading"
                  @click="unsubscribePush"
                >
                  {{ pushLoading ? '...' : '끄기' }}
                </button>
                <button
                  v-else
                  class="push-btn push-btn-on"
                  :disabled="pushLoading"
                  @click="subscribePush"
                >
                  {{ pushLoading ? '...' : '켜기' }}
                </button>
              </div>
            </div>
          </div>
          <div class="my-dropdown-wrapper" ref="myDropdownRef" @mouseenter="showMyDropdown" @mouseleave="hideMyDropdown">
            <Button :padding="'7px 19px 7px 19px'" :gap="7" :fontSize="20" :fontWeight="600" :textColor="'#14F'"
              :backgroundColor="'transparent'" :borderStyle="'solid'" :borderWidth="'1px'" :borderColor="'#14F'"
              :borderRadius="'6px'" @click="handleMyButtonClick">
              MY
            </Button>
            <div v-if="showMyMenu && isLoggedIn" class="my-dropdown-menu">
              <router-link
                v-for="item in myMenuItems"
                :key="item.to"
                :to="item.to"
                class="my-dropdown-item"
                @click="showMyMenu = false"
              >
                {{ item.label }}
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Header Top -->
    <div class="header__top--mobile">
      <div class="header__top-container-mobile">
        <div class="header__top-links-mobile">
          <div class="support-dropdown-wrapper-mobile" ref="supportDropdownRefMobile">
            <button class="top-link-mobile dropdown" @click="toggleSupportMenuMobile">
              고객센터
              <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="dropdown-icon-mobile" />
            </button>
            <div v-if="showSupportMenuMobile" class="support-dropdown-menu-mobile">
              <router-link to="/support/faq" class="support-dropdown-item-mobile" @click="showSupportMenuMobile = false">FAQ</router-link>
              <router-link to="/support/inquiry" class="support-dropdown-item-mobile" @click="showSupportMenuMobile = false">문의하기</router-link>
            </div>
          </div>
          <button class="top-link-mobile emphasis" @click="$router.push('/payment/membership')">
            <img src="@/assets/icons/user-ticket.svg" alt="이용권" class="ticket-icon-mobile" />
            이용권
          </button>
          <span class="divider-mobile">|</span>
          <router-link :to="loginPath" class="top-link-mobile">로그인</router-link>
          <router-link to="/signup" class="top-link-mobile">회원가입</router-link>
        </div>
      </div>
    </div>

    <!-- Mobile Main Header -->
    <div class="header__main--mobile">
      <div class="header__container-mobile">
        <router-link to="/" class="header__logo-mobile">
          <img src="@/assets/placeholder.svg" alt="Art Admission Platform" />
        </router-link>
        
        <div class="header__right-mobile">
          <button class="icon-btn-mobile search-btn-mobile" @click="$router.push('/search')">
            <img src="@/assets/icons/search.svg" alt="search" class="icon-mobile" />
          </button>
          <button class="icon-btn-mobile chat-btn-mobile" @click="handleChatClick">
            <svg width="24" height="24" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M25 8.75C25 7.78 24.22 7 23.25 7H6.75C5.78 7 5 7.78 5 8.75V18.25C5 19.22 5.78 20 6.75 20H9V23.5L14 20H23.25C24.22 20 25 19.22 25 18.25V8.75Z" stroke="#0F0F0F" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="notification-wrapper-mobile" ref="notificationRefMobile">
            <button class="icon-btn-mobile notification-btn-mobile" @click="toggleNotificationPanel">
              <img src="@/assets/icons/notification.svg" alt="notification" class="icon-mobile" />
              <span v-if="unreadCount > 0" class="notification-badge-mobile">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
            </button>
            <!-- 알림 패널 (모바일) - 데스크탑과 동일한 구조 -->
            <div v-if="showNotificationPanel" class="notification-panel notification-panel-mobile">
              <template v-if="notifications.length > 0">
                <div
                  v-for="notification in notifications"
                  :key="notification.id"
                  class="notification-item"
                  :class="{ read: notification.isRead, clickable: !notification.linkUrl && !notification.isRead }"
                  @click="handleNotificationItemClick(notification)"
                >
                  <span class="notification-date">{{ formatNotificationDate(notification.createdAt) }}</span>
                  <p class="notification-title">{{ notification.title }}</p>
                  <p v-if="notification.content" class="notification-content">{{ notification.content }}</p>
                  <button
                    v-if="notification.linkUrl"
                    class="notification-link-btn"
                    @click="handleNotificationClick(notification)"
                  >
                    바로가기
                  </button>
                </div>
              </template>
              <div v-else class="notification-empty">
                <p>알림이 없습니다</p>
              </div>
            </div>
          </div>
          <div class="my-dropdown-wrapper-mobile" ref="myDropdownRefMobile">
            <button
              class="my-btn-mobile"
              @click="handleMyButtonClickMobile">
              MY
            </button>
            <div v-if="showMyMenuMobile && isLoggedIn" class="my-dropdown-menu-mobile">
              <router-link
                v-for="item in myMenuItems"
                :key="item.to"
                :to="item.to"
                class="my-dropdown-item-mobile"
                @click="showMyMenuMobile = false"
              >
                {{ item.label }}
              </router-link>
            </div>
          </div>
          <button class="icon-btn-mobile menu-btn-mobile" @click="toggleMobileMenu">
            <!-- 메뉴 아이콘 placeholder -->
            <div class="menu-icon-placeholder">
              <img src="@/assets/icons/mob-menu.svg" alt="menu" class="menu-icon" />
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Navigation Menu -->
    <transition name="mobile-menu">
      <div v-if="showMobileMenu" class="mobile-menu-overlay" @click="toggleMobileMenu">
        <div class="mobile-menu-panel" @click.stop>
          <div class="mobile-menu-header">
            <h2 class="mobile-menu-title">메뉴</h2>
            <button class="mobile-menu-close" @click="toggleMobileMenu">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18M6 6L18 18" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>

          <nav class="mobile-menu-nav">
            <div class="mobile-nav-item">
              <router-link to="/" class="mobile-nav-link" @click="$router.push('/guide/ai')">
                AI 분석이란?
              </router-link>
            </div>

            <div class="mobile-nav-item mobile-nav-dropdown">
              <button class="mobile-nav-link" @click="toggleMobileDropdown('ai')">
                AI합격예측 · 분석
                <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="mobile-dropdown-icon" :class="{ 'rotated': activeMobileDropdown === 'ai' }" />
              </button>
              <div v-if="activeMobileDropdown === 'ai'" class="mobile-dropdown-content">
                <!-- 수시 섹션 -->
                <div class="mobile-submenu-section">
                  <button class="mobile-submenu-btn" @click="toggleMobileAiSubmenu('susi')">
                    수시
                    <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="mobile-dropdown-icon" :class="{ 'rotated': activeMobileAiSubmenu === 'susi' }" />
                  </button>
                  <div v-if="activeMobileAiSubmenu === 'susi'" class="mobile-submenu-content">
                    <router-link to="/ai/student-record-register?type=early&subType=record" class="mobile-dropdown-link" @click="toggleMobileMenu">생기부 분석하기</router-link>
                    <router-link to="/ai/student-record-register?type=early&subType=record" class="mobile-dropdown-sublink" @click="toggleMobileMenu">학종 교과 전형</router-link>
                    <router-link to="/ai/prediction?type=early&subType=practical" class="mobile-dropdown-link" @click="toggleMobileMenu">성적비교 · 합격예측</router-link>
                    <router-link to="/ai/prediction?type=early&subType=practical" class="mobile-dropdown-sublink" @click="toggleMobileMenu">실기 전형</router-link>
                  </div>
                </div>
                <!-- 정시 섹션 -->
                <div class="mobile-submenu-section">
                  <button class="mobile-submenu-btn" @click="toggleMobileAiSubmenu('jungsi')">
                    정시
                    <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="mobile-dropdown-icon" :class="{ 'rotated': activeMobileAiSubmenu === 'jungsi' }" />
                  </button>
                  <div v-if="activeMobileAiSubmenu === 'jungsi'" class="mobile-submenu-content">
                    <router-link to="/ai/student-record-register?type=regular&subType=record" class="mobile-dropdown-link" @click="toggleMobileMenu">생기부 분석하기</router-link>
                    <router-link to="/ai/student-record-register?type=regular&subType=record" class="mobile-dropdown-sublink" @click="toggleMobileMenu">학종 교과 전형</router-link>
                    <router-link to="/ai/prediction?type=regular&subType=practical" class="mobile-dropdown-link" @click="toggleMobileMenu">성적비교 · 합격예측</router-link>
                    <router-link to="/ai/prediction?type=regular&subType=practical" class="mobile-dropdown-sublink" @click="toggleMobileMenu">실기 전형</router-link>
                  </div>
                </div>
              </div>
            </div>

            <div class="mobile-nav-item mobile-nav-dropdown">
              <button class="mobile-nav-link" @click="toggleMobileDropdown('consulting')">
                컨설팅 클래스
                <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="mobile-dropdown-icon" :class="{ 'rotated': activeMobileDropdown === 'consulting' }" />
              </button>
              <div v-if="activeMobileDropdown === 'consulting'" class="mobile-dropdown-content">
                <router-link to="/consulting" class="mobile-dropdown-link" @click="toggleMobileMenu">비실기 컨설팅</router-link>
                <router-link to="/consulting/instructors" class="mobile-dropdown-link" @click="toggleMobileMenu">강사 리스트</router-link>
              </div>
            </div>

            <div class="mobile-nav-item mobile-nav-dropdown">
              <button class="mobile-nav-link" @click="toggleMobileDropdown('admission')">
                입시요강
                <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="mobile-dropdown-icon" :class="{ 'rotated': activeMobileDropdown === 'admission' }" />
              </button>
              <div v-if="activeMobileDropdown === 'admission'" class="mobile-dropdown-content">
                <router-link to="/admission/guide" class="mobile-dropdown-link" @click="toggleMobileMenu">입시요강</router-link>
              </div>
            </div>

            <div class="mobile-nav-item mobile-nav-dropdown">
              <button class="mobile-nav-link" @click="toggleMobileDropdown('community')">
                커뮤니티
                <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="mobile-dropdown-icon" :class="{ 'rotated': activeMobileDropdown === 'community' }" />
              </button>
              <div v-if="activeMobileDropdown === 'community'" class="mobile-dropdown-content">
                <router-link to="/community/free-board" class="mobile-dropdown-link" @click="toggleMobileMenu">자유게시판</router-link>
                <router-link to="/community/past-papers?type=early" class="mobile-dropdown-link" @click="toggleMobileMenu">실기 기출문제 수시</router-link>
                <router-link to="/community/past-papers?type=regular" class="mobile-dropdown-link" @click="toggleMobileMenu">실기 기출문제 정시</router-link>
                <router-link to="/community/past-papers-2" class="mobile-dropdown-link" @click="toggleMobileMenu">면접 기출</router-link>
                <router-link to="/community/notice" class="mobile-dropdown-link" @click="toggleMobileMenu">공지사항</router-link>
                <router-link to="/community/success-stories" class="mobile-dropdown-link" @click="toggleMobileMenu">합격후기</router-link>
              </div>
            </div>

            <div class="mobile-nav-item mobile-nav-dropdown">
              <button class="mobile-nav-link" @click="toggleMobileDropdown('mypage')">
                MY 미대입시 플랫폼
                <img src="@/assets/icons/dropdown.svg" alt="dropdown" class="mobile-dropdown-icon" :class="{ 'rotated': activeMobileDropdown === 'mypage' }" />
              </button>
              <div v-if="activeMobileDropdown === 'mypage'" class="mobile-dropdown-content">
                <router-link to="/my-admission/data-summary/admission" class="mobile-dropdown-link" @click="toggleMobileMenu">종합현황</router-link>
                <router-link to="/my-admission/student-record" class="mobile-dropdown-link" @click="toggleMobileMenu">생활기록부</router-link>
                <router-link to="/my-admission/grade-management" class="mobile-dropdown-link" @click="toggleMobileMenu">성적</router-link>
                <router-link to="/ai/university-drawer" class="mobile-dropdown-link" @click="toggleMobileMenu">나의 대학서랍</router-link>
                <router-link to="/my-admission/ai-report-history" class="mobile-dropdown-link" @click="toggleMobileMenu">AI 리포트 히스토리</router-link>
              </div>
            </div>
          </nav>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import Button from '@/components/common/Button.vue'
import { useSocket } from '@/composables/useSocket'
import { usePushNotification } from '@/composables/usePushNotification'

const { connect: connectSocket, disconnect: disconnectSocket, on: onSocketEvent, off: offSocketEvent } = useSocket()
const { isSupported: pushSupported, isSubscribed: pushSubscribed, isLoading: pushLoading, subscribe: subscribePush, unsubscribe: unsubscribePush, permission: pushPermission } = usePushNotification()

const router = useRouter()

// 개발 환경 여부
const isDev = import.meta.env.DEV

// 로그인 경로
const loginPath = isDev ? '/dev/login' : '/login'

const activeDropdown = ref(null)
const activeAiSubmenu = ref(null)
let dropdownTimeout = null

// 로그인 상태
const isLoggedIn = ref(false)
const userRole = ref('')

// 로그인 상태 확인
const checkLoginStatus = () => {
  const token = localStorage.getItem('accessToken')
  isLoggedIn.value = !!token

  // 사용자 역할 확인
  const user = localStorage.getItem('user')
  if (user) {
    try {
      const userData = JSON.parse(user)
      userRole.value = userData.role || ''
    } catch (e) {
      userRole.value = ''
    }
  }
}

// 로그아웃 처리
const handleLogout = () => {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('user')
  isLoggedIn.value = false
  if (!isDev) {
    alert('로그아웃 되었습니다.')
  }
  router.push('/')
}

// 고객센터 드롭다운 상태
const showSupportMenu = ref(false)
const supportDropdownRef = ref(null)
let supportDropdownTimeout = null

// 모바일 고객센터 드롭다운 상태
const showSupportMenuMobile = ref(false)
const supportDropdownRefMobile = ref(null)

// MY 드롭다운 상태
const showMyMenu = ref(false)
const myDropdownRef = ref(null)
let myDropdownTimeout = null

// 모바일 MY 드롭다운 상태
const showMyMenuMobile = ref(false)
const myDropdownRefMobile = ref(null)

// 모바일 메뉴 상태
const showMobileMenu = ref(false)
const activeMobileDropdown = ref(null)
const activeMobileAiSubmenu = ref(null)

// auth 상태 변경 트리거 (computed 재계산용)
const authTrigger = ref(0)

// 사용자 타입 (기본값: student)
const userType = computed(() => {
  // authTrigger를 참조하여 auth 상태 변경 시 재계산
  // eslint-disable-next-line no-unused-vars
  const _ = authTrigger.value

  // localStorage의 user 객체에서 role 가져오기 (예: 'student', 'teacher', 'instructor', 'academy')
  const userStr = localStorage.getItem('user')
  if (userStr) {
    try {
      const user = JSON.parse(userStr)
      return user.role || 'student'
    } catch {
      return 'student'
    }
  }
  return 'student'
})

// 사용자 타입별 메뉴 아이템 (각 마이페이지 menu-card 순서와 동일)
const myMenuItems = computed(() => {
  switch (userType.value) {
    case 'student':
      return [
        { to: '/student/mypage/edit', label: '내 정보 수정' },
        { to: '/student/mypage/courses', label: '수강 목록' },
        { to: '/student/mypage/schedule', label: '컨설팅 일정' },
        { to: '/student/mypage/tickets', label: '이용권 현황' },
        { to: '/student/mypage/coupons', label: '쿠폰보관함' },
        { to: '/student/mypage/payment', label: '결제 내역' }
      ]
    case 'teacher':
      return [
        { to: '/teacher/mypage/edit', label: '내 정보 수정' },
        { to: '/teacher/mypage/tickets', label: '이용권 현황' },
        { to: '/teacher/mypage/coupons', label: '쿠폰보관함' },
        { to: '/teacher/mypage/payment', label: '결제 내역' }
      ]
    case 'instructor':
      return [
        { to: '/instructor/mypage/edit', label: '내 정보 수정' },
        { to: '/instructor/mypage/students', label: '학생 관리' },
        { to: '/instructor/mypage/schedule', label: '캘린더-일정/출결 관리' },
        { to: '/instructor/mypage/courses', label: '강의 목록' },
        { to: '/instructor/mypage/sales', label: '판매 관리' }
      ]
    case 'academy':
      return [
        { to: '/academy/mypage/edit', label: '내 정보 수정' },
        { to: '/academy/mypage/tickets', label: '이용권 현황' },
        { to: '/academy/mypage/coupons', label: '쿠폰보관함' },
        { to: '/academy/mypage/students', label: '학생관리' },
        { to: '/academy/mypage/payment', label: '결제 내역' }
      ]
    default:
      return [
        { to: '/student/mypage/edit', label: '내 정보 수정' },
        { to: '/student/mypage/courses', label: '수강 목록' },
        { to: '/student/mypage/schedule', label: '컨설팅 일정' },
        { to: '/student/mypage/tickets', label: '이용권 현황' },
        { to: '/student/mypage/coupons', label: '쿠폰보관함' },
        { to: '/student/mypage/payment', label: '결제 내역' }
      ]
  }
})

// 알림 관련 상태
const showNotificationPanel = ref(false)
const notifications = ref([])
const unreadCount = ref(0)
const notificationRef = ref(null)
const notificationRefMobile = ref(null)

// 인증 토큰 가져오기
const getAuthToken = () => {
  return localStorage.getItem('accessToken')
}

// 알림 날짜 포맷
const formatNotificationDate = (createdAt) => {
  const date = new Date(createdAt)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  date.setHours(0, 0, 0, 0)

  const diffDays = Math.floor((today - date) / 86400000)

  if (diffDays === 0) {
    return '오늘'
  } else if (diffDays === 1) {
    return '어제'
  } else {
    return date.toISOString().split('T')[0] // YYYY-MM-DD
  }
}

// 알림 날짜별 그룹화 (모바일용)
const groupedNotifications = computed(() => {
  if (!notifications.value || notifications.value.length === 0) return []

  const groups = {}
  notifications.value.forEach(notification => {
    const dateKey = new Date(notification.createdAt).toISOString().split('T')[0]
    const label = formatNotificationDate(notification.createdAt)

    if (!groups[dateKey]) {
      groups[dateKey] = { date: dateKey, label, items: [] }
    }
    groups[dateKey].items.push(notification)
  })

  // 최신 날짜순 정렬
  return Object.values(groups).sort((a, b) => b.date.localeCompare(a.date))
})

// 알림 목록 조회
const fetchNotifications = async () => {
  const token = getAuthToken()
  if (!token) return

  try {
    const response = await api.get(`/notifications`, {
      params: { limit: 20 },
      headers: { Authorization: `Bearer ${token}` }
    })

    if (response.data.success) {
      notifications.value = response.data.data.notifications
    }
  } catch (error) {
    console.error('알림 조회 실패:', error)
  }
}

// 읽지 않은 알림 개수 조회
const fetchUnreadCount = async () => {
  const token = getAuthToken()
  if (!token) return

  try {
    const response = await api.get(`/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${token}` }
    })

    if (response.data.success) {
      unreadCount.value = response.data.data.unreadCount
    }
  } catch (error) {
    console.error('읽지 않은 알림 개수 조회 실패:', error)
  }
}

// 알림 패널 토글
const toggleNotificationPanel = async () => {
  // 패널이 열려있다가 닫힐 때 링크 없는 알림들 읽음 처리
  if (showNotificationPanel.value) {
    markLinklessNotificationsAsRead()
  }

  showNotificationPanel.value = !showNotificationPanel.value

  if (showNotificationPanel.value) {
    await fetchNotifications()
  }
}

// 링크 없는 알림들 읽음 처리
const markLinklessNotificationsAsRead = async () => {
  const token = getAuthToken()
  if (!token) return

  const linklessUnread = notifications.value.filter(n => !n.linkUrl && !n.isRead)
  if (linklessUnread.length === 0) return

  try {
    // 각 알림을 읽음 처리
    await Promise.all(linklessUnread.map(notification =>
      api.put(`/notifications/${notification.id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ))

    // UI 업데이트
    linklessUnread.forEach(notification => {
      const index = notifications.value.findIndex(n => n.id === notification.id)
      if (index !== -1) {
        notifications.value.splice(index, 1, { ...notifications.value[index], isRead: true })
      }
    })

    unreadCount.value = Math.max(0, unreadCount.value - linklessUnread.length)
  } catch (error) {
    console.error('링크 없는 알림 읽음 처리 실패:', error)
  }
}

// 알림 클릭 (읽음 처리 + 이동)
const handleNotificationClick = async (notification) => {
  const token = getAuthToken()
  if (!token) return

  try {
    if (!notification.isRead) {
      await api.put(`/notifications/${notification.id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      notification.isRead = true
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    }

    if (notification.linkUrl) {
      // 패널 닫기 전 링크 없는 알림들 읽음 처리
      markLinklessNotificationsAsRead()
      showNotificationPanel.value = false
      router.push(notification.linkUrl)
    }
  } catch (error) {
    console.error('알림 읽음 처리 실패:', error)
  }
}

// 알림 아이템 클릭 (링크 없는 알림용)
const handleNotificationItemClick = async (notification) => {
  // 링크가 있는 알림은 바로가기 버튼으로 처리
  if (notification.linkUrl) return
  // 이미 읽은 알림은 무시
  if (notification.isRead) return

  const token = getAuthToken()
  if (!token) return

  try {
    await api.put(`/notifications/${notification.id}/read`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })

    // splice로 객체 교체하여 Vue 반응성 보장
    const index = notifications.value.findIndex(n => n.id === notification.id)
    if (index !== -1) {
      notifications.value.splice(index, 1, { ...notifications.value[index], isRead: true })
    }

    unreadCount.value = Math.max(0, unreadCount.value - 1)
  } catch (error) {
    console.error('알림 읽음 처리 실패:', error)
  }
}

const showDropdown = (menu) => {
  if (dropdownTimeout) {
    clearTimeout(dropdownTimeout)
    dropdownTimeout = null
  }
  activeDropdown.value = menu
}

const hideDropdown = () => {
  dropdownTimeout = setTimeout(() => {
    activeDropdown.value = null
    activeAiSubmenu.value = null
  }, 150)
}

const showSupportDropdown = () => {
  if (supportDropdownTimeout) {
    clearTimeout(supportDropdownTimeout)
    supportDropdownTimeout = null
  }
  showSupportMenu.value = true
}

const hideSupportDropdown = () => {
  supportDropdownTimeout = setTimeout(() => {
    showSupportMenu.value = false
  }, 150)
}

const showMyDropdown = () => {
  if (myDropdownTimeout) {
    clearTimeout(myDropdownTimeout)
    myDropdownTimeout = null
  }
  showMyMenu.value = true
}

const hideMyDropdown = () => {
  myDropdownTimeout = setTimeout(() => {
    showMyMenu.value = false
  }, 150)
}

// 모바일 메뉴 토글
const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
  if (!showMobileMenu.value) {
    activeMobileDropdown.value = null
    activeMobileAiSubmenu.value = null
  }
}

// 모바일 드롭다운 토글
const toggleMobileDropdown = (menu) => {
  activeMobileDropdown.value = activeMobileDropdown.value === menu ? null : menu
  // 드롭다운이 닫힐 때 서브메뉴도 닫기
  if (activeMobileDropdown.value !== 'ai') {
    activeMobileAiSubmenu.value = null
  }
}

// 모바일 AI 서브메뉴 토글
const toggleMobileAiSubmenu = (submenu) => {
  activeMobileAiSubmenu.value = activeMobileAiSubmenu.value === submenu ? null : submenu
}

// 모바일 고객센터 메뉴 토글
const toggleSupportMenuMobile = () => {
  showSupportMenuMobile.value = !showSupportMenuMobile.value
}

// 모바일 MY 메뉴 토글
const toggleMyMenuMobile = () => {
  showMyMenuMobile.value = !showMyMenuMobile.value
}

const handleMyButtonClick = () => {
  if (!isLoggedIn.value) {
    router.push(loginPath)
  }
}

const handleMyButtonClickMobile = () => {
  if (!isLoggedIn.value) {
    router.push(loginPath)
  } else {
    toggleMyMenuMobile()
  }
}

const handleChatClick = () => {
  if (!isLoggedIn.value) {
    alert('로그인이 필요합니다.')
    router.push(loginPath)
  } else {
    router.push('/chat')
  }
}

const handleClickOutside = (event) => {
  // 네비게이션 드롭다운
  const dropdowns = document.querySelectorAll('.nav-item.dropdown')
  const isClickInside = Array.from(dropdowns).some(dropdown =>
    dropdown.contains(event.target)
  )

  if (!isClickInside) {
    activeDropdown.value = null
  }

  // 고객센터 드롭다운
  if (supportDropdownRef.value && !supportDropdownRef.value.contains(event.target)) {
    showSupportMenu.value = false
  }

  // 모바일 고객센터 드롭다운
  if (supportDropdownRefMobile.value && !supportDropdownRefMobile.value.contains(event.target)) {
    showSupportMenuMobile.value = false
  }

  // MY 드롭다운
  if (myDropdownRef.value && !myDropdownRef.value.contains(event.target)) {
    showMyMenu.value = false
  }

  // 모바일 MY 드롭다운
  if (myDropdownRefMobile.value && !myDropdownRefMobile.value.contains(event.target)) {
    showMyMenuMobile.value = false
  }

  // 알림 패널 (데스크톱 + 모바일) - 닫힐 때 링크 없는 알림 읽음 처리
  const clickedInsideDesktopNotification = notificationRef.value && notificationRef.value.contains(event.target)
  const clickedInsideMobileNotification = notificationRefMobile.value && notificationRefMobile.value.contains(event.target)

  if (!clickedInsideDesktopNotification && !clickedInsideMobileNotification) {
    if (showNotificationPanel.value) {
      markLinklessNotificationsAsRead()
    }
    showNotificationPanel.value = false
  }
}

// 인증 상태 변경 이벤트 리스너
const handleAuthStateChange = () => {
  // userType computed 재계산을 위해 트리거 증가
  authTrigger.value++
  checkLoginStatus()
  if (getAuthToken()) {
    fetchUnreadCount()
    // 소켓 연결
    setupSocketConnection()
  } else {
    // 로그아웃 시 소켓 연결 해제
    offSocketEvent('new_notification', handleNewNotification)
    disconnectSocket()
  }
}

// 실시간 알림 수신 핸들러
const handleNewNotification = (data) => {
  console.log('New notification received:', data)
  // 알림 개수 증가
  unreadCount.value += 1
  // 패널이 열려있으면 목록에도 추가
  if (showNotificationPanel.value) {
    notifications.value.unshift({
      id: Date.now(), // 임시 ID
      ...data,
      isRead: false
    })
  }
}

// 소켓 연결 설정
const setupSocketConnection = () => {
  const token = getAuthToken()
  if (!token) return

  try {
    connectSocket(token)
    onSocketEvent('new_notification', handleNewNotification)
  } catch (err) {
    console.error('Socket connection failed:', err)
  }
}

// 알림 생성 이벤트 핸들러
const handleNotificationCreated = () => {
  fetchUnreadCount()
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  // 인증 상태 변경 이벤트 리스닝
  window.addEventListener('auth-state-changed', handleAuthStateChange)
  // 알림 생성 이벤트 리스닝 (다른 컴포넌트에서 알림 생성 시)
  window.addEventListener('notification-created', handleNotificationCreated)
  // 로그인 상태 확인
  checkLoginStatus()
  // 로그인 상태면 읽지 않은 알림 개수 조회 및 소켓 연결
  if (getAuthToken()) {
    fetchUnreadCount()
    setupSocketConnection()
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('auth-state-changed', handleAuthStateChange)
  window.removeEventListener('notification-created', handleNotificationCreated)
  // 소켓 이벤트 해제
  offSocketEvent('new_notification', handleNewNotification)
  if (dropdownTimeout) {
    clearTimeout(dropdownTimeout)
  }
  if (supportDropdownTimeout) {
    clearTimeout(supportDropdownTimeout)
  }
  if (myDropdownTimeout) {
    clearTimeout(myDropdownTimeout)
  }
})
</script>

<style scoped>
.header {
  background-color: #fff;
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header__top {
  height: 3rem;
  border-bottom: 0.0625rem solid #EAEAEA;
}

.header__top-container {
  max-width: 1728px;
  min-width: 1728px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

@media (min-width: 769px) and (max-width: 1600px) {
  .header__top-container {
    min-width: 1828px;
  }
}

.header__top-links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.divider {
  color: #C2C2C2;
  font-size: 0.875rem;
  font-weight: 400;
}

.top-link {
  color: #585858;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: -0.035rem;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  transition: color 0.2s;
  padding: 0;
}

.top-link.emphasis {
  background-color: #F7F8FB;
  border-radius: 2.5rem;
  padding: 0.3125rem 0.9375rem;
  line-height: 0.875rem;
  gap: 0.46875rem;
  color: #345EF8;
  font-weight: 600;
}

.ticket-icon {
  width: 0.9375rem;
  height: 0.75rem;
}

.top-link:hover {
  color: #0f0f0f;
}

.top-link.emphasis:hover {
  color: #345EF8;
  background-color: #E8EDFF;
}

/* Support Dropdown */
.support-dropdown-wrapper {
  position: relative;
}

.support-dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 40%;
  transform: translateX(-50%);
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 12px 8px;
  min-width: 120px;
  box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 1000;
}

.support-dropdown-item {
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #0F0F0F;
  text-decoration: none;
  text-align: center;
  padding: 6px 12px;
  transition: all 0.2s;
  border-radius: 4px;
  white-space: nowrap;
}

.support-dropdown-item:hover {
  color: #1144FF;
  background-color: #F9F9F9;
  font-weight: 600;
}

/* MY Dropdown */
.my-dropdown-wrapper {
  position: relative;
}

.my-dropdown-menu {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 16px 12px;
  min-width: 180px;
  box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1000;
}

.my-dropdown-item {
  font-size: 15px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.6px;
  color: #0F0F0F;
  text-decoration: none;
  text-align: left;
  padding: 8px 12px;
  transition: all 0.2s;
  border-radius: 4px;
  white-space: nowrap;
}

.my-dropdown-item:hover {
  color: #1144FF;
  background-color: #F9F9F9;
  font-weight: 600;
}

.header__main {
  background-color: #fff;
}

.header__container {
  max-width: 1728px;
  min-width: 1728px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 5.125rem;
  padding: 0;
}

@media (min-width: 769px) and (max-width: 1600px) {
  .header__container {
    min-width: 1828px;
  }
}

.header__left {
  display: flex;
  align-items: center;
}

.header__logo {
  text-decoration: none;
  display: flex;
  align-items: center;
}

.header__logo img {
  width: 15.1875rem;
  height: 2.625rem;
  display: block;
}

.header__nav {
  display: flex;
  align-items: center;
  gap: 2.5rem;
  flex: 1;
  justify-content: center;
}

.nav-item {
  position: relative;
}

.nav-link {
  padding: 0;
  border: none;
  background: none;
  color: #0F0F0F;
  font-size: 1.125rem;
  font-weight: 500;
  letter-spacing: -0.045rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  transition: color 0.2s;
  white-space: nowrap;
}

.nav-link:hover {
  color: #345EF8;
}

.dropdown-icon {
  width: 1.125rem;
  height: 1.125rem;
  transition: transform 0.2s;
}

.dropdown-icon.small {
  width: 1.125rem;
  height: 1.125rem;
}

.nav-item.active .dropdown-icon {
  transform: rotate(180deg);
}

.header__right {
  display: flex;
  align-items: center;
  gap: 1rem;
  justify-content: flex-end;
  width: 15.1875rem;
}

.search-btn,
.chat-btn,
.notification-btn {
  width: 1.875rem;
  height: 1.875rem;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
  padding: 0;
}

.search-btn:hover,
.chat-btn:hover,
.notification-btn:hover {
  opacity: 0.7;
}

.search-icon,
.notification-icon {
  width: 100%;
  height: 100%;
}

.search-handle,
.user-body {
  stroke-linecap: round;
}

/* Dropdown Menu */
.dropdown-menu {
  position: absolute;
  top: calc(100% + 20px);
  left: 42%;
  transform: translateX(-50%);
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 20px 10px;
  min-width: 160px;
  box-shadow: 0px 10px 20px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1000;
}

.dropdown-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dropdown-item {
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  text-decoration: none;
  text-align: center;
  padding: 0;
  transition: color 0.2s;
  white-space: nowrap;
}

.dropdown-item:hover {
  color: #1144FF;
  font-weight: 700;
}

.dropdown-submenu {
  background-color: #F9F9F9;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dropdown-subitem {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.6px;
  color: #585858;
  text-decoration: none;
  text-align: center;
  padding: 0;
  transition: color 0.2s;
  white-space: nowrap;
}

.dropdown-subitem:hover {
  color: #1144FF;
}

.dropdown-group:hover .dropdown-item,
.dropdown-group:hover .dropdown-subitem {
  color: #1144FF;
}

.dropdown-group:hover .dropdown-item {
  font-weight: 700;
}

/* AI Dropdown with Submenu */
.ai-dropdown-menu {
  min-width: 120px !important;
  padding: 16px 10px !important;
  z-index: 1001 !important;
}

.dropdown-item-with-submenu {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.2s;
  border-radius: 6px;
}

.dropdown-item-with-submenu:hover {
  background-color: #F9F9F9;
}

.dropdown-item-with-submenu:hover > .dropdown-item {
  color: #1144FF;
  font-weight: 700;
}

.dropdown-item-with-submenu > .dropdown-item {
  padding: 0;
}

.submenu-arrow {
  width: 16px;
  height: 16px;
  transform: rotate(-90deg);
  opacity: 0.5;
}

.dropdown-item-with-submenu:hover .submenu-arrow {
  opacity: 1;
}

.ai-submenu {
  position: absolute;
  left: calc(100% + 11px);
  top: -18px;
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 20px 10px;
  min-width: 160px;
  box-shadow: 0px 10px 20px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 999;
}

/* Bridge element to prevent hover loss when moving to submenu */
.ai-submenu::before {
  content: '';
  position: absolute;
  left: -16px;
  top: 0;
  width: 16px;
  height: 100%;
}

/* Notification Styles */
.notification-wrapper {
  position: relative;
}

.notification-btn {
  position: relative;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  background-color: #FF4444;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
}

.notification-panel {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 340px;
  max-height: 400px;
  overflow-y: auto;
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  box-shadow: 0px 8px 12px rgba(0, 0, 0, 0.1);
  z-index: 1001;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.notification-date {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
  color: #585858;
}

.notification-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.notification-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.04em;
  color: #0F0F0F;
  margin: 0;
  word-break: keep-all;
}

.notification-content {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: -0.04em;
  color: #3A3A3A;
  margin: 0;
  word-break: keep-all;
  white-space: pre-line;
}

.notification-item.read .notification-title {
  color: #8A8A8A;
}

.notification-item.read .notification-content {
  color: #B0B0B0;
}

.notification-item.clickable {
  cursor: pointer;
  transition: background-color 0.2s;
}

.notification-item.clickable:hover {
  background-color: #F7F8FB;
}

.notification-link-btn {
  align-self: flex-start;
  background: transparent;
  border: 1px solid #1144FF;
  border-radius: 6px;
  padding: 6px 12px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
  color: #1144FF;
  cursor: pointer;
  transition: background-color 0.2s;
}

.notification-link-btn:hover {
  background-color: #F7F8FB;
}

.notification-empty {
  padding: 40px 0;
  text-align: center;
}

.notification-empty p {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  color: #8A8A8A;
  margin: 0;
}

/* 푸시 알림 설정 */
.push-setting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-top: 1px solid #E5E5E5;
  background: #FAFAFA;
}

.push-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  color: #666;
}

.push-btn {
  padding: 4px 12px;
  border-radius: 4px;
  font-family: 'Pretendard', sans-serif;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.push-btn-on {
  background: #1144FF;
  color: white;
  border: none;
}

.push-btn-on:hover:not(:disabled) {
  background: #0033DD;
}

.push-btn-off {
  background: white;
  color: #666;
  border: 1px solid #DDD;
}

.push-btn-off:hover:not(:disabled) {
  background: #F5F5F5;
}

.push-btn-denied {
  background: #F5F5F5;
  color: #999;
  border: 1px solid #DDD;
  cursor: not-allowed;
}

.push-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Mobile Header Styles - Hidden by default */
.header__top--mobile,
.header__main--mobile {
  display: none;
}

/* Mobile Responsive Styles */
@media (max-width: 768px) {
  /* Hide desktop header */
  .header__top,
  .header__main {
    display: none !important;
  }

  /* Override desktop min-width */
  .header__top-container,
  .header__container {
    min-width: 100%;
    max-width: 100%;
  }

  /* Show mobile header */
  .header__top--mobile,
  .header__main--mobile {
    display: flex !important;
  }
}

/* Mobile Header Top Styles */
.header__top--mobile {
  height: 40px;
  border-bottom: 1px solid #EAEAEA;
}

.header__top-container-mobile {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 0 20px;
}

.header__top-links-mobile {
  display: flex;
  align-items: center;
  gap: 10px;
}

.support-dropdown-wrapper-mobile {
  position: relative;
}

.top-link-mobile {
  color: #585858;
  text-decoration: none;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.52px;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: color 0.2s;
  padding: 0;
  white-space: nowrap;
}

.top-link-mobile.emphasis {
  background-color: #F7F8FB;
  border-radius: 40px;
  padding: 5px 14px;
  gap: 6px;
  color: #345EF8;
  font-weight: 600;
}

.ticket-icon-mobile {
  width: 15px;
  height: 12px;
}

.dropdown-icon-mobile {
  width: 18px;
  height: 18px;
}

.divider-mobile {
  color: #C2C2C2;
  font-size: 14px;
  font-weight: 400;
}

.support-dropdown-menu-mobile {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 12px 8px;
  min-width: 100px;
  box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 1000;
}

.support-dropdown-item-mobile {
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #0F0F0F;
  text-decoration: none;
  text-align: center;
  padding: 6px 12px;
  transition: all 0.2s;
  border-radius: 4px;
  white-space: nowrap;
}

.support-dropdown-item-mobile:hover {
  color: #1144FF;
  background-color: #F9F9F9;
  font-weight: 600;
}

/* Mobile Main Header Styles */
.header__main--mobile {
  height: 60px;
  background-color: #fff;
  display: none;
}

.header__container-mobile {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header__logo-mobile {
  text-decoration: none;
  display: flex;
  align-items: center;
}

.header__logo-mobile img {
  width: 142px;
  height: 24px;
  display: block;
}

.header__right-mobile {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-btn-mobile {
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
  padding: 0;
  position: relative;
}

.icon-btn-mobile:hover {
  opacity: 0.7;
}

.icon-mobile {
  width: 100%;
  height: 100%;
}

.notification-badge-mobile {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 16px;
  height: 16px;
  background-color: #FF4444;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

.notification-wrapper-mobile {
  position: relative;
}

.notification-panel-mobile {
  position: fixed;
  top: 90px;
  left: 50%;
  right: auto;
  transform: translateX(-50%);
  width: calc(100% - 32px);
  max-width: 300px;
  max-height: 320px;
  overflow-y: auto;
  padding: 20px;
  gap: 20px;
  border-radius: 12px;
}

.menu-icon-placeholder {
  width: 24px;
  height: 24px;
}

/* Mobile MY Dropdown */
.my-dropdown-wrapper-mobile {
  position: relative;
}

.my-btn-mobile {
  border: 1px solid #1144FF;
  background-color: transparent;
  color: #1144FF;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.56px;
  padding: 5px 12px;
  border-radius: 6px;
  cursor: pointer;
  line-height: 1;
  transition: background-color 0.2s;
}

.my-btn-mobile:hover {
  background-color: #F7F8FB;
}

.my-dropdown-menu-mobile {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  padding: 16px 12px;
  min-width: 160px;
  box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1000;
}

.my-dropdown-item-mobile {
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #0F0F0F;
  text-decoration: none;
  text-align: left;
  padding: 8px 12px;
  transition: all 0.2s;
  border-radius: 4px;
  white-space: nowrap;
}

.my-dropdown-item-mobile:hover {
  color: #1144FF;
  background-color: #F9F9F9;
  font-weight: 600;
}

/* Mobile Navigation Menu */
.mobile-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 9999;
  display: flex;
  justify-content: flex-end;
}

.mobile-menu-panel {
  width: 80%;
  max-width: 400px;
  height: 100%;
  background-color: #FFFFFF;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.mobile-menu-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid #E8E8E8;
}

.mobile-menu-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
}

.mobile-menu-close {
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.mobile-menu-nav {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mobile-nav-item {
  border-bottom: 1px solid #F7F7F7;
}

.mobile-nav-link {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
}

.mobile-nav-link:hover {
  color: #1144FF;
}

.mobile-dropdown-icon {
  width: 20px;
  height: 20px;
  transition: transform 0.3s;
}

.mobile-dropdown-icon.rotated {
  transform: rotate(180deg);
}

.mobile-dropdown-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 0 16px 16px;
  background-color: #F9F9F9;
  border-radius: 8px;
  margin-bottom: 8px;
}

.mobile-dropdown-link {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.6px;
  color: #3A3A3A;
  text-decoration: none;
  padding: 8px 0;
  transition: color 0.2s;
}

.mobile-dropdown-link:hover {
  color: #1144FF;
}

.mobile-dropdown-sublink {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.4;
  letter-spacing: -0.56px;
  color: #585858;
  text-decoration: none;
  padding: 6px 0 6px 12px;
  transition: color 0.2s;
}

.mobile-dropdown-sublink:hover {
  color: #1144FF;
}

/* Mobile Submenu Styles */
.mobile-submenu-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mobile-submenu-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.6px;
  color: #0F0F0F;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
}

.mobile-submenu-btn:hover {
  color: #1144FF;
}

.mobile-submenu-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 0 8px 12px;
}

/* Mobile Menu Transition */
.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: opacity 0.3s;
}

.mobile-menu-enter-active .mobile-menu-panel,
.mobile-menu-leave-active .mobile-menu-panel {
  transition: transform 0.3s;
}

.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
}

.mobile-menu-enter-from .mobile-menu-panel,
.mobile-menu-leave-to .mobile-menu-panel {
  transform: translateX(100%);
}

.mobile-menu-enter-to .mobile-menu-panel,
.mobile-menu-leave-from .mobile-menu-panel {
  transform: translateX(0);
}
</style>