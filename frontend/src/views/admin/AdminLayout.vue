<script setup lang="ts">
import { RouterView } from 'vue-router'
import AdminSidebar from '@/components/admin/AdminSidebar.vue'
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()

const breadcrumbs = computed(() => {
  const pathArray = route.path.split('/').filter(p => p)
  const crumbs: { label: string; path: string }[] = []

  const labels: Record<string, string> = {
    admin: '관리자',
    users: '회원 관리',
    instructors: '강사 관리',
    classes: '클래스 관리',
    'class-categories': '카테고리 관리',
    'consulting-requests': '컨설팅 상담 신청 관리',
    memberships: '이용권 관리',
    settlements: '정산 관리',
    refunds: '환불 관리',
    disputes: '분쟁 처리',
    coupons: '쿠폰 관리',
    notices: '공지사항 관리',
    faqs: 'FAQ 관리',
    community: '커뮤니티 관리',
    notifications: '알림 발송',
    inquiries: '문의 관리',
    interviews: '면접 기출 관리',
    statistics: '통계',
    'audit-logs': '감사 로그',
    'ad-banners': '광고 배너 관리',
    'site-settings': '사이트 설정',
    'about-page': '회사소개 페이지',
    company: '회사 정보',
    terms: '이용약관',
    privacy: '개인정보취급방침',
    social: 'SNS 링크',
    homepage: '홈페이지',
    keywords: '검색 키워드',
    'class-guide': '클래스 이용안내',
    cutlines: '입시결과 관리'
  }

  let currentPath = ''
  pathArray.forEach((segment, index) => {
    currentPath += `/${segment}`
    if (index === 0 && segment === 'admin') {
      crumbs.push({ label: '대시보드', path: '/admin' })
    } else if (labels[segment]) {
      crumbs.push({ label: labels[segment], path: currentPath })
    }
  })

  return crumbs
})
</script>

<template>
  <SidebarProvider>
    <AdminSidebar />
    <SidebarInset>
      <header class="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <template v-for="(crumb, index) in breadcrumbs" :key="crumb.path">
              <BreadcrumbItem v-if="index === breadcrumbs.length - 1">
                <BreadcrumbPage>{{ crumb.label }}</BreadcrumbPage>
              </BreadcrumbItem>
              <template v-else>
                <BreadcrumbItem class="hidden md:block">
                  <BreadcrumbLink :href="crumb.path">
                    {{ crumb.label }}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator class="hidden md:block" />
              </template>
            </template>
          </BreadcrumbList>
        </Breadcrumb>
      </header>
      <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div class="flex-1 p-4">
          <RouterView />
        </div>
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
