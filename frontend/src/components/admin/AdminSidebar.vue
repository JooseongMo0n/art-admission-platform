<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAdminAuth } from '@/composables/useAdminAuth'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  CreditCard,
  DollarSign,
  RefreshCw,
  AlertTriangle,
  Gift,
  FileText,
  HelpCircle,
  Bell,
  MessageSquare,
  BarChart3,
  FileCode,
  LogOut,
  CircleHelp,
  Newspaper,
  Image,
  Settings,
  Building2,
  ChevronRight,
  Tags,
  Home,
  Search,
  Share2,
  FileCheck,
  ClipboardList,
  Database,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const { adminUser, logout, getMe } = useAdminAuth()

const userName = computed(() => adminUser.value?.name || adminUser.value?.email || '관리자')

const handleLogout = async () => {
  await logout()
  alert('로그아웃 되었습니다.')
  router.push('/admin/login')
}

const isActive = (path: string) => {
  if (path === '/admin') {
    return route.path === '/admin'
  }
  return route.path === path || route.path.startsWith(path + '/')
}

const isParentActive = (items: SubNavItem[]) => {
  return items.some(item => isActive(item.to))
}

interface SubNavItem {
  to: string
  icon?: typeof LayoutDashboard
  label: string
}

interface NavItem {
  to?: string
  icon: typeof LayoutDashboard
  label: string
  items?: SubNavItem[]
}

interface NavSection {
  title: string
  items: NavItem[]
}

// 열린 상태를 관리하는 ref
const openMenus = ref<Record<string, boolean>>({})

const navSections: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { to: '/admin', icon: LayoutDashboard, label: '대시보드' }
    ]
  },
  {
    title: '회원 관리',
    items: [
      { to: '/admin/users', icon: Users, label: '회원 관리' },
      { to: '/admin/instructors', icon: GraduationCap, label: '강사 관리' },
      {
        icon: BookOpen,
        label: '클래스 관리',
        items: [
          { to: '/admin/classes', label: '클래스 목록' },
          { to: '/admin/class-categories', label: '카테고리 관리' },
          { to: '/admin/consulting-requests', label: '컨설팅 상담 신청 관리' }
        ]
      }
    ]
  },
  {
    title: '결제/정산',
    items: [
      { to: '/admin/memberships', icon: CreditCard, label: '이용권 관리' },
      { to: '/admin/consulting-orders', icon: ClipboardList, label: '컨설팅 결제 관리' },
      { to: '/admin/settlements', icon: DollarSign, label: '정산 관리' },
      { to: '/admin/refunds', icon: RefreshCw, label: '환불 관리' },
      { to: '/admin/disputes', icon: AlertTriangle, label: '분쟁 처리' },
      { to: '/admin/coupons', icon: Gift, label: '쿠폰 관리' }
    ]
  },
  {
    title: '커뮤니티',
    items: [
      { to: '/admin/notices', icon: FileText, label: '공지사항 관리' },
      { to: '/admin/faqs', icon: HelpCircle, label: 'FAQ 관리' },
      { to: '/admin/community', icon: MessageSquare, label: '커뮤니티 관리' },
      { to: '/admin/notifications', icon: Bell, label: '알림 발송' },
      { to: '/admin/inquiries', icon: CircleHelp, label: '문의 관리' },
      { to: '/admin/interviews', icon: Newspaper, label: '면접 기출 관리' }
    ]
  },
  {
    title: '분석',
    items: [
      { to: '/admin/statistics', icon: BarChart3, label: '통계' },
      { to: '/admin/audit-logs', icon: FileCode, label: '감사 로그' },
      { to: '/admin/cutlines', icon: ClipboardList, label: '입시결과 관리' },
      { to: '/admin/university-data', icon: Database, label: '대학 데이터 관리' },
      { to: '/admin/score-conversions', icon: FileCheck, label: '정시 환산설정' },
      { to: '/admin/grade-reflections', icon: BookOpen, label: '수시 성적반영' },
      { to: '/admin/suneung-cutoffs', icon: FileText, label: '수능 컷라인 관리' }
    ]
  },
  {
    title: '사이트 관리',
    items: [
      { to: '/admin/ad-banners', icon: Image, label: '광고 배너 관리' },
      { to: '/admin/about-page', icon: Building2, label: '회사소개 페이지' },
      {
        icon: Settings,
        label: '사이트 설정',
        items: [
          { to: '/admin/site-settings/company', label: '회사 정보' },
          { to: '/admin/site-settings/terms', label: '이용약관' },
          { to: '/admin/site-settings/privacy', label: '개인정보취급방침' },
          { to: '/admin/site-settings/social', label: 'SNS 링크' },
          { to: '/admin/site-settings/homepage', label: '홈페이지' },
          { to: '/admin/site-settings/keywords', label: '검색 키워드' },
          { to: '/admin/site-settings/class-guide', label: '클래스 이용안내' }
        ]
      }
    ]
  }
]

// 현재 라우트에 맞게 서브메뉴 열림 상태 초기화
const initOpenMenus = () => {
  navSections.forEach(section => {
    section.items.forEach(item => {
      if (item.items) {
        // 서브메뉴 중 현재 경로와 일치하는 항목이 있으면 열기
        const shouldOpen = item.items.some(subItem => isActive(subItem.to))
        openMenus.value[item.label] = shouldOpen
      }
    })
  })
}

onMounted(() => {
  getMe()
})

// 라우트 변경 시 해당 서브메뉴 자동 열기
watch(() => route.path, () => {
  initOpenMenus()
}, { immediate: true })
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" as-child>
            <router-link to="/admin" class="flex items-center gap-2">
              <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <span class="font-bold">A</span>
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-semibold">Art Admission</span>
                <span class="truncate text-xs">Admin</span>
              </div>
            </router-link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
      <SidebarGroup v-for="section in navSections" :key="section.title">
        <SidebarGroupLabel>{{ section.title }}</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <template v-for="item in section.items" :key="item.label">
              <!-- 서브메뉴가 있는 경우 -->
              <Collapsible
                v-if="item.items"
                v-model:open="openMenus[item.label]"
                as-child
                class="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger as-child>
                    <SidebarMenuButton
                      :is-active="isParentActive(item.items)"
                      class="justify-between"
                    >
                      <div class="flex items-center gap-2">
                        <component :is="item.icon" class="size-4" />
                        <span>{{ item.label }}</span>
                      </div>
                      <ChevronRight
                        class="size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                      />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem v-for="subItem in item.items" :key="subItem.to">
                        <SidebarMenuSubButton
                          as-child
                          :is-active="isActive(subItem.to)"
                        >
                          <router-link :to="subItem.to">
                            <span>{{ subItem.label }}</span>
                          </router-link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
              <!-- 일반 메뉴 -->
              <SidebarMenuItem v-else>
                <SidebarMenuButton as-child :is-active="isActive(item.to!)">
                  <router-link :to="item.to">
                    <component :is="item.icon" />
                    <span>{{ item.label }}</span>
                  </router-link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </template>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton @click="handleLogout">
            <LogOut />
            <span>로그아웃 ({{ userName }})</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>
