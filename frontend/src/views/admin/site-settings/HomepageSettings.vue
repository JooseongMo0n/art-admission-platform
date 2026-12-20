<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Save, ChevronDown, RefreshCw, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'
import ImageUpload from '@/components/admin/ImageUpload.vue'

const loading = ref(false)
const saving = ref(false)
const previewKey = ref(0)
const iframeRef = ref<HTMLIFrameElement | null>(null)
const iframeLoaded = ref(false)

// 미리보기 새로고침
const refreshPreview = () => {
  previewKey.value++
  iframeLoaded.value = false
}

// iframe이 로드되면 호출
const onIframeLoad = () => {
  iframeLoaded.value = true
  sendPreviewData()
}

// 미리보기 스크롤 처리 (오버레이에서 wheel 이벤트를 iframe으로 전달)
const handlePreviewScroll = (e: WheelEvent) => {
  if (iframeRef.value?.contentWindow) {
    iframeRef.value.contentWindow.scrollBy(0, e.deltaY)
  }
}

// iframe으로 미리보기 데이터 전송
const sendPreviewData = () => {
  if (iframeRef.value?.contentWindow && iframeLoaded.value) {
    iframeRef.value.contentWindow.postMessage({
      type: 'HOMEPAGE_PREVIEW_UPDATE',
      data: JSON.parse(JSON.stringify(homepageSections))
    }, '*')
  }
}

// 각 섹션의 열림/닫힘 상태
const openSections = reactive({
  heroMain: true,
  heroSlides: false,
  bannerImages: false,
  universityStats: false,
  cardLarge: false,
  cardMbti: false,
  reviewSection: false,
  adBanners: false
})

const homepageSections = reactive({
  heroMain: {
    title: '',
    description: '',
    buttonText: ''
  },
  heroSlides: {
    slide1: { image: '', title: '', description: '' },
    slide2: { image: '', title: '', description: '' },
    slide3: { image: '', title: '', description: '' }
  },
  bannerImages: {
    image1: '',
    link1: '',
    image2: '',
    link2: '',
    image3: '',
    link3: ''
  },
  universityStats: {
    snu: 0,
    hongik: 0,
    kookmin: 0,
    korea: 0,
    ewha: 0,
    kyunghee: 0
  },
  cardLarge: {
    tag: '',
    title: '',
    description: '',
    buttonText: ''
  },
  cardMbti: {
    title: '',
    description: '',
    buttonText: ''
  },
  reviewSection: {
    subtitle: '',
    titleBold1: '',
    titleLight: '',
    titleBold2: '',
    buttonText: ''
  },
  adBanners: [
    {
      id: 1,
      image: '',
      title: '미대 입시를 위한 전략적 시작',
      buttonText: '바로 시작하기',
      buttonLink: '/ai/student-record-register',
      showButton: true,
      order: 1
    }
  ] as Array<{
    id: number;
    image: string;
    title: string;
    buttonText: string;
    buttonLink: string;
    showButton: boolean;
    order: number;
  }>
})

// 미리보기용 텍스트 변환 (줄바꿈 처리)
const formatPreviewText = (text: string) => {
  if (!text) return ''
  return text.replace(/\\n/g, '\n')
}

const fetchHomepageSections = async () => {
  try {
    const res = await adminApi.get('/site-settings/homepage-sections')
    if (res.data.success && res.data.data) {
      const data = res.data.data
      if (data.heroMain) Object.assign(homepageSections.heroMain, data.heroMain)
      if (data.heroSlides) {
        if (data.heroSlides.slide1) Object.assign(homepageSections.heroSlides.slide1, data.heroSlides.slide1)
        if (data.heroSlides.slide2) Object.assign(homepageSections.heroSlides.slide2, data.heroSlides.slide2)
        if (data.heroSlides.slide3) Object.assign(homepageSections.heroSlides.slide3, data.heroSlides.slide3)
      }
      if (data.bannerImages) Object.assign(homepageSections.bannerImages, data.bannerImages)
      if (data.universityStats) Object.assign(homepageSections.universityStats, data.universityStats)
      if (data.cardLarge) Object.assign(homepageSections.cardLarge, data.cardLarge)
      if (data.cardMbti) Object.assign(homepageSections.cardMbti, data.cardMbti)
      if (data.reviewSection) Object.assign(homepageSections.reviewSection, data.reviewSection)
      if (data.adBanners && data.adBanners.length > 0) homepageSections.adBanners = data.adBanners
    }
  } catch (error) {
    console.error('홈페이지 섹션 로드 실패:', error)
  }
}

const saveHomepageSections = async () => {
  saving.value = true
  try {
    const res = await adminApi.put('/site-settings/homepage-sections', homepageSections)
    if (res.data.success) {
      alert('홈페이지 섹션이 저장되었습니다.')
      // 저장 후 미리보기 새로고침
      refreshPreview()
    }
  } catch (error) {
    console.error('홈페이지 섹션 저장 실패:', error)
    alert('저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

const expandAll = () => {
  Object.keys(openSections).forEach(key => {
    openSections[key as keyof typeof openSections] = true
  })
}

const collapseAll = () => {
  Object.keys(openSections).forEach(key => {
    openSections[key as keyof typeof openSections] = false
  })
}

// 광고 배너 관리 함수들
const addAdBanner = () => {
  const newId = homepageSections.adBanners.length > 0
    ? Math.max(...homepageSections.adBanners.map(b => b.id)) + 1
    : 1
  homepageSections.adBanners.push({
    id: newId,
    image: '',
    title: '새 광고 배너',
    buttonText: '바로가기',
    buttonLink: '',
    showButton: true,
    order: homepageSections.adBanners.length + 1
  })
}

const removeAdBanner = (index: number) => {
  if (confirm('이 광고 배너를 삭제하시겠습니까?')) {
    homepageSections.adBanners.splice(index, 1)
    // 순서 재정렬
    homepageSections.adBanners.forEach((banner, idx) => {
      banner.order = idx + 1
    })
  }
}

const moveAdBanner = (index: number, direction: 'up' | 'down') => {
  const newIndex = direction === 'up' ? index - 1 : index + 1
  if (newIndex < 0 || newIndex >= homepageSections.adBanners.length) return

  const temp = homepageSections.adBanners[index]
  homepageSections.adBanners[index] = homepageSections.adBanners[newIndex]
  homepageSections.adBanners[newIndex] = temp

  // 순서 재정렬
  homepageSections.adBanners.forEach((banner, idx) => {
    banner.order = idx + 1
  })
}

// homepageSections가 변경될 때마다 iframe으로 전송
watch(homepageSections, () => {
  sendPreviewData()
}, { deep: true })

onMounted(async () => {
  loading.value = true
  await fetchHomepageSections()
  loading.value = false
})
</script>

<template>
  <div class="h-screen flex flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b bg-white">
      <h1 class="text-xl font-bold">홈페이지 설정</h1>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="expandAll">
          모두 펼치기
        </Button>
        <Button variant="outline" size="sm" @click="collapseAll">
          모두 접기
        </Button>
        <Button @click="saveHomepageSections" :disabled="saving">
          <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
          <Save v-else class="w-4 h-4 mr-2" />
          저장
        </Button>
      </div>
    </div>

    <div v-if="loading" class="flex-1 flex items-center justify-center">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <!-- Main Content: 2 Column Layout -->
    <div v-else class="flex-1 flex overflow-hidden">
      <!-- Left: Edit Forms -->
      <div class="w-[460px] min-w-[460px] overflow-y-auto p-4 space-y-3 border-r bg-gray-50">
        <!-- 1. 메인 배너 -->
        <Card>
          <CardHeader class="cursor-pointer hover:bg-gray-50 transition-colors py-3" @click="openSections.heroMain = !openSections.heroMain">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">1. 메인 배너 (Hero Main)</CardTitle>
              <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': openSections.heroMain }" />
            </div>
          </CardHeader>
          <CardContent v-show="openSections.heroMain" class="pt-0">
            <div class="space-y-3">
              <div class="space-y-1">
                <Label class="text-sm">제목 <span class="text-gray-400 text-xs">(줄바꿈: \n)</span></Label>
                <Textarea v-model="homepageSections.heroMain.title" placeholder="무료 합격예측,\n지금 나의 경쟁력을 확인하세요" class="min-h-[60px] text-sm" />
              </div>
              <div class="space-y-1">
                <Label class="text-sm">설명 <span class="text-gray-400 text-xs">(줄바꿈: \n)</span></Label>
                <Textarea v-model="homepageSections.heroMain.description" placeholder="실시간 지원자 성적과 비교하고,\n전년도 합격생 패턴까지 AI가 분석해드립니다." class="min-h-[60px] text-sm" />
              </div>
              <div class="space-y-1">
                <Label class="text-sm">버튼 텍스트</Label>
                <Input v-model="homepageSections.heroMain.buttonText" placeholder="지금 시작하기" class="text-sm" />
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 2. 히어로 슬라이드 (이미지 + 텍스트) -->
        <Card>
          <CardHeader class="cursor-pointer hover:bg-gray-50 transition-colors py-3" @click="openSections.heroSlides = !openSections.heroSlides">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">2. 히어로 슬라이드 (쿠폰 카드)</CardTitle>
              <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': openSections.heroSlides }" />
            </div>
          </CardHeader>
          <CardContent v-show="openSections.heroSlides" class="pt-0">
            <p class="text-xs text-gray-500 mb-4">3개의 슬라이드가 자동으로 전환됩니다. 각 슬라이드별 이미지와 텍스트를 설정하세요.</p>

            <!-- 슬라이드 1 -->
            <div class="border rounded-lg p-3 mb-3 bg-white">
              <p class="text-sm font-medium text-blue-600 mb-2">슬라이드 1</p>
              <div class="space-y-3">
                <ImageUpload
                  v-model="homepageSections.heroSlides.slide1.image"
                  label="배경 이미지"
                />
                <div class="space-y-1">
                  <Label class="text-sm">제목 <span class="text-gray-400 text-xs">(줄바꿈: \n)</span></Label>
                  <Textarea v-model="homepageSections.heroSlides.slide1.title" placeholder="미대입시 플랫폼를 시작해보세요!\n이용권 쿠폰" class="min-h-[50px] text-sm" />
                </div>
                <div class="space-y-1">
                  <Label class="text-sm">설명</Label>
                  <Input v-model="homepageSections.heroSlides.slide1.description" placeholder="쿠폰 이용하고, 무료 합격예측 확인해보세요." class="text-sm" />
                </div>
              </div>
            </div>

            <!-- 슬라이드 2 -->
            <div class="border rounded-lg p-3 mb-3 bg-white">
              <p class="text-sm font-medium text-blue-600 mb-2">슬라이드 2</p>
              <div class="space-y-3">
                <ImageUpload
                  v-model="homepageSections.heroSlides.slide2.image"
                  label="배경 이미지"
                />
                <div class="space-y-1">
                  <Label class="text-sm">제목 <span class="text-gray-400 text-xs">(줄바꿈: \n)</span></Label>
                  <Textarea v-model="homepageSections.heroSlides.slide2.title" placeholder="슬라이드 2 제목" class="min-h-[50px] text-sm" />
                </div>
                <div class="space-y-1">
                  <Label class="text-sm">설명</Label>
                  <Input v-model="homepageSections.heroSlides.slide2.description" placeholder="슬라이드 2 설명" class="text-sm" />
                </div>
              </div>
            </div>

            <!-- 슬라이드 3 -->
            <div class="border rounded-lg p-3 bg-white">
              <p class="text-sm font-medium text-blue-600 mb-2">슬라이드 3</p>
              <div class="space-y-3">
                <ImageUpload
                  v-model="homepageSections.heroSlides.slide3.image"
                  label="배경 이미지"
                />
                <div class="space-y-1">
                  <Label class="text-sm">제목 <span class="text-gray-400 text-xs">(줄바꿈: \n)</span></Label>
                  <Textarea v-model="homepageSections.heroSlides.slide3.title" placeholder="슬라이드 3 제목" class="min-h-[50px] text-sm" />
                </div>
                <div class="space-y-1">
                  <Label class="text-sm">설명</Label>
                  <Input v-model="homepageSections.heroSlides.slide3.description" placeholder="슬라이드 3 설명" class="text-sm" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 3. AI 분석 대형 카드 -->
        <Card>
          <CardHeader class="cursor-pointer hover:bg-gray-50 transition-colors py-3" @click="openSections.cardLarge = !openSections.cardLarge">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">3. AI 분석 카드 (Card Large)</CardTitle>
              <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': openSections.cardLarge }" />
            </div>
          </CardHeader>
          <CardContent v-show="openSections.cardLarge" class="pt-0">
            <div class="space-y-3">
              <div class="space-y-1">
                <Label class="text-sm">태그</Label>
                <Input v-model="homepageSections.cardLarge.tag" placeholder="AI 분석" class="text-sm" />
              </div>
              <div class="space-y-1">
                <Label class="text-sm">제목</Label>
                <Input v-model="homepageSections.cardLarge.title" placeholder="AI분석이란?" class="text-sm" />
              </div>
              <div class="space-y-1">
                <Label class="text-sm">설명 <span class="text-gray-400 text-xs">(줄바꿈: \n)</span></Label>
                <Textarea v-model="homepageSections.cardLarge.description" placeholder="실제 입시 데이터를 바탕으로 한 진짜 '나에게 맞는' 입시 전략,\n지금 미대입시 플랫폼와 함께 시작해 보세요." class="min-h-[60px] text-sm" />
              </div>
              <div class="space-y-1">
                <Label class="text-sm">버튼 텍스트</Label>
                <Input v-model="homepageSections.cardLarge.buttonText" placeholder="자세히보기" class="text-sm" />
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- MBTI 카드 -->
        <Card>
          <CardHeader class="cursor-pointer hover:bg-gray-50 transition-colors py-3" @click="openSections.cardMbti = !openSections.cardMbti">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">4. MBTI 카드</CardTitle>
              <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': openSections.cardMbti }" />
            </div>
          </CardHeader>
          <CardContent v-show="openSections.cardMbti" class="pt-0">
            <div class="space-y-3">
              <div class="space-y-1">
                <Label class="text-sm">제목</Label>
                <Input v-model="homepageSections.cardMbti.title" placeholder="미대입시 MBTI: 나는 어떤 입시유형일까?" class="text-sm" />
              </div>
              <div class="space-y-1">
                <Label class="text-sm">설명</Label>
                <Input v-model="homepageSections.cardMbti.description" placeholder="설명을 입력해 주세요." class="text-sm" />
              </div>
              <div class="space-y-1">
                <Label class="text-sm">버튼 텍스트</Label>
                <Input v-model="homepageSections.cardMbti.buttonText" placeholder="바로가기" class="text-sm" />
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 합격 후기 섹션 -->
        <Card>
          <CardHeader class="cursor-pointer hover:bg-gray-50 transition-colors py-3" @click="openSections.reviewSection = !openSections.reviewSection">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">5. 합격 후기 섹션 (Review Section)</CardTitle>
              <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': openSections.reviewSection }" />
            </div>
          </CardHeader>
          <CardContent v-show="openSections.reviewSection" class="pt-0">
            <div class="space-y-3">
              <div class="space-y-1">
                <Label class="text-sm">부제목</Label>
                <Input v-model="homepageSections.reviewSection.subtitle" placeholder="제자들이 직접 전하는" class="text-sm" />
              </div>
              <div class="grid grid-cols-3 gap-2">
                <div class="space-y-1">
                  <Label class="text-xs">제목 (굵은체 1)</Label>
                  <Input v-model="homepageSections.reviewSection.titleBold1" placeholder="미대입시 플랫폼" class="text-sm" />
                </div>
                <div class="space-y-1">
                  <Label class="text-xs">제목 (일반)</Label>
                  <Input v-model="homepageSections.reviewSection.titleLight" placeholder="와 함께 이룬 " class="text-sm" />
                </div>
                <div class="space-y-1">
                  <Label class="text-xs">제목 (굵은체 2)</Label>
                  <Input v-model="homepageSections.reviewSection.titleBold2" placeholder="합격 후기" class="text-sm" />
                </div>
              </div>
              <div class="space-y-1">
                <Label class="text-sm">버튼 텍스트</Label>
                <Input v-model="homepageSections.reviewSection.buttonText" placeholder="View more" class="text-sm" />
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 6. 배너 이미지 (banner-right) -->
        <Card>
          <CardHeader class="cursor-pointer hover:bg-gray-50 transition-colors py-3" @click="openSections.bannerImages = !openSections.bannerImages">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">6. 배너 슬라이드 이미지 (Banner Right)</CardTitle>
              <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': openSections.bannerImages }" />
            </div>
          </CardHeader>
          <CardContent v-show="openSections.bannerImages" class="pt-0">
            <p class="text-xs text-gray-500 mb-4">배너 오른쪽에 표시되는 슬라이드 이미지 3장을 설정하세요.</p>
            <div class="space-y-4">
              <div class="border rounded-lg p-3 bg-white">
                <p class="text-sm font-medium text-blue-600 mb-2">이미지 1</p>
                <div class="space-y-3">
                  <ImageUpload
                    v-model="homepageSections.bannerImages.image1"
                    label="배너 이미지 1"
                  />
                  <div class="space-y-1">
                    <Label class="text-sm">클릭 시 이동 링크</Label>
                    <Input v-model="homepageSections.bannerImages.link1" placeholder="/ai-analysis 또는 https://example.com" class="text-sm" />
                  </div>
                </div>
              </div>
              <div class="border rounded-lg p-3 bg-white">
                <p class="text-sm font-medium text-blue-600 mb-2">이미지 2</p>
                <div class="space-y-3">
                  <ImageUpload
                    v-model="homepageSections.bannerImages.image2"
                    label="배너 이미지 2"
                  />
                  <div class="space-y-1">
                    <Label class="text-sm">클릭 시 이동 링크</Label>
                    <Input v-model="homepageSections.bannerImages.link2" placeholder="/ai-analysis 또는 https://example.com" class="text-sm" />
                  </div>
                </div>
              </div>
              <div class="border rounded-lg p-3 bg-white">
                <p class="text-sm font-medium text-blue-600 mb-2">이미지 3</p>
                <div class="space-y-3">
                  <ImageUpload
                    v-model="homepageSections.bannerImages.image3"
                    label="배너 이미지 3"
                  />
                  <div class="space-y-1">
                    <Label class="text-sm">클릭 시 이동 링크</Label>
                    <Input v-model="homepageSections.bannerImages.link3" placeholder="/ai-analysis 또는 https://example.com" class="text-sm" />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 7. 대학별 컨설팅 현황 -->
        <Card>
          <CardHeader class="cursor-pointer hover:bg-gray-50 transition-colors py-3" @click="openSections.universityStats = !openSections.universityStats">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">7. 대학별 컨설팅 현황 (Real Line)</CardTitle>
              <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': openSections.universityStats }" />
            </div>
          </CardHeader>
          <CardContent v-show="openSections.universityStats" class="pt-0">
            <p class="text-xs text-gray-500 mb-4">학종 Real Line 섹션에 표시되는 대학별 컨설팅 진행 인원수입니다.</p>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label class="text-sm">서울대학교</Label>
                <Input v-model.number="homepageSections.universityStats.snu" type="number" placeholder="0" class="text-sm" />
              </div>
              <div class="space-y-2">
                <Label class="text-sm">홍익대학교</Label>
                <Input v-model.number="homepageSections.universityStats.hongik" type="number" placeholder="0" class="text-sm" />
              </div>
              <div class="space-y-2">
                <Label class="text-sm">국민대학교</Label>
                <Input v-model.number="homepageSections.universityStats.kookmin" type="number" placeholder="0" class="text-sm" />
              </div>
              <div class="space-y-2">
                <Label class="text-sm">고려대학교</Label>
                <Input v-model.number="homepageSections.universityStats.korea" type="number" placeholder="0" class="text-sm" />
              </div>
              <div class="space-y-2">
                <Label class="text-sm">이화여자대학교</Label>
                <Input v-model.number="homepageSections.universityStats.ewha" type="number" placeholder="0" class="text-sm" />
              </div>
              <div class="space-y-2">
                <Label class="text-sm">경희대학교</Label>
                <Input v-model.number="homepageSections.universityStats.kyunghee" type="number" placeholder="0" class="text-sm" />
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 8. 광고 배너 (Final Banner) -->
        <Card>
          <CardHeader class="cursor-pointer hover:bg-gray-50 transition-colors py-3" @click="openSections.adBanners = !openSections.adBanners">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">8. 광고 배너 (Final Banner)</CardTitle>
              <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': openSections.adBanners }" />
            </div>
          </CardHeader>
          <CardContent v-show="openSections.adBanners" class="pt-0">
            <p class="text-xs text-gray-500 mb-4">홈페이지 하단에 표시되는 광고 배너입니다. 이미지는 자동으로 슬라이드됩니다.</p>

            <div class="flex justify-end mb-3">
              <Button variant="outline" size="sm" @click="addAdBanner">
                <Plus class="w-4 h-4 mr-1" />
                광고 추가
              </Button>
            </div>

            <div class="space-y-3">
              <div
                v-for="(banner, index) in homepageSections.adBanners"
                :key="banner.id"
                class="border rounded-lg p-3 bg-white"
              >
                <div class="flex items-center justify-between mb-3">
                  <p class="text-sm font-medium text-blue-600">광고 {{ index + 1 }}</p>
                  <div class="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      :disabled="index === 0"
                      @click="moveAdBanner(index, 'up')"
                    >
                      <ArrowUp class="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      :disabled="index === homepageSections.adBanners.length - 1"
                      @click="moveAdBanner(index, 'down')"
                    >
                      <ArrowDown class="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      class="text-red-500 hover:text-red-700"
                      @click="removeAdBanner(index)"
                    >
                      <Trash2 class="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div class="space-y-3">
                  <ImageUpload
                    v-model="banner.image"
                    label="광고 이미지"
                  />
                  <div class="space-y-1">
                    <Label class="text-sm">광고 제목</Label>
                    <Input v-model="banner.title" placeholder="미대 입시를 위한 전략적 시작" class="text-sm" />
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div class="space-y-1">
                      <Label class="text-sm">버튼 텍스트</Label>
                      <Input v-model="banner.buttonText" placeholder="바로가기" class="text-sm" />
                    </div>
                    <div class="space-y-1">
                      <Label class="text-sm">버튼 링크</Label>
                      <Input v-model="banner.buttonLink" placeholder="/ai-analysis 또는 https://..." class="text-sm" />
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <Switch v-model:checked="banner.showButton" />
                    <Label class="text-sm">버튼 표시</Label>
                  </div>
                </div>
              </div>

              <div v-if="homepageSections.adBanners.length === 0" class="text-center py-8 text-gray-400">
                등록된 광고 배너가 없습니다. "광고 추가" 버튼을 클릭하여 추가하세요.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Right: Live Preview -->
      <div class="flex-1 flex flex-col bg-gray-100">
        <div class="flex items-center justify-between px-4 py-2 bg-white border-b">
          <span class="text-sm font-medium text-gray-600">홈페이지 미리보기 (실시간)</span>
          <Button variant="ghost" size="sm" @click="refreshPreview">
            <RefreshCw class="w-4 h-4 mr-1" />
            새로고침
          </Button>
        </div>
        <div class="flex-1 overflow-hidden p-2">
          <div class="w-full h-full bg-white rounded-lg shadow-lg overflow-hidden relative">
            <iframe
              ref="iframeRef"
              :key="previewKey"
              src="/"
              class="w-full h-full border-0"
              style="transform: scale(1); transform-origin: top left; width: 100%; height: 100%;"
              @load="onIframeLoad"
            />
            <!-- 클릭 방지 오버레이 (스크롤은 허용) -->
            <div
              class="absolute inset-0 z-10"
              @wheel="handlePreviewScroll"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
