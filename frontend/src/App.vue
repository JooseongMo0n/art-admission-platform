<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
import ScrollTopButton from '@/components/common/ScrollTopButton.vue'
import { usePushNotification } from '@/composables/usePushNotification'

const route = useRoute()
const { init: initPush } = usePushNotification()
const isAdminRoute = computed(() => route.path.startsWith('/admin'))
const isHomeRoute = computed(() =>
  route.path === '/' ||
  route.name === 'home' ||
  route.path.startsWith('/report') ||
  route.path.startsWith('/analysis-report') ||
  route.path === '/guide/ai'
)

// 채널톡 전역 초기화 (공식 SDK 패턴)
const initChannelTalk = () => {
  const PLUGIN_KEY = import.meta.env.VITE_CHANNEL_TALK_PLUGIN_KEY
  if (!PLUGIN_KEY || PLUGIN_KEY === 'your_channel_talk_plugin_key') return

  // ChannelIO 함수 먼저 정의
  const ch = function() {
    ch.c(arguments)
  }
  ch.q = []
  ch.c = function(args) {
    ch.q.push(args)
  }
  window.ChannelIO = ch

  // 스크립트 로드
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://cdn.channel.io/plugin/ch-plugin-web.js'
  document.head.appendChild(script)

  // boot 호출
  window.ChannelIO('boot', {
    pluginKey: PLUGIN_KEY
  })
}

// 채널톡 표시/숨기기
const updateChannelTalkVisibility = (isAdmin) => {
  if (window.ChannelIO) {
    if (isAdmin) {
      window.ChannelIO('hideChannelButton')
    } else {
      window.ChannelIO('showChannelButton')
    }
  }
}

// 라우트 변경 감지하여 채널톡 표시/숨기기
watch(isAdminRoute, (newVal) => {
  updateChannelTalkVisibility(newVal)
}, { immediate: true })

onMounted(() => {
  initChannelTalk()
  initPush() // 웹 푸시 알림 Service Worker 등록
  // 초기 로드 시 admin 페이지면 숨기기
  setTimeout(() => {
    updateChannelTalkVisibility(isAdminRoute.value)
  }, 1000)
})
</script>

<template>
  <div id="app">
    <template v-if="!isAdminRoute">
      <Header />
      <main v-if="isHomeRoute">
        <router-view />
      </main>
      <main v-else class="main-content">
        <router-view />
      </main>
      <Footer />
      <ScrollTopButton />
    </template>
    <div v-else class="admin-wrapper">
      <router-view />
    </div>
  </div>
</template>

<style>
@import '@/styles/base.css';

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

#app:has(.admin-wrapper) {
  height: 100vh;
  overflow: hidden;
}

/* Admin layout - 전체 화면 채우기 */
.admin-wrapper {
  flex: 1;
  display: flex;
  width: 100%;
  height: 100vh;
}

/* Other pages layout */
.main-content {
  width: 100%;
  max-width: 1728px;
  min-height: 100vh;
  margin: 0 auto;
  padding: 5rem 0;
}

@media (min-width: 769px) and (max-width: 1600px) {
  .main-content {
    min-width: 1828px;
  }
}


/* Mobile Responsive */
@media (max-width: 768px) {
  .main-content {
    padding: 0 20px 2rem 20px;
    min-width: 100%;
    max-width: 100%;
    width: 100%;
  }
}
</style>
