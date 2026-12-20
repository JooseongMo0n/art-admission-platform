<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, Save, Building2, FileText, Shield, Share2, Home, Search, X, Plus, BookOpen } from 'lucide-vue-next'
import Editor from '@tinymce/tinymce-vue'
import adminApi from '@/utils/adminApi'

// TinyMCE 에디터 설정 (self-hosted v8 free)
const tinymceInit = {
  height: 500,
  menubar: false,
  plugins: 'table lists link code fullscreen',
  toolbar: 'undo redo | blocks | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist | table | link | code fullscreen',
  content_style: 'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 14px; line-height: 1.6; margin: 0; padding: 8px; } table { border-collapse: collapse; width: 100%; } table td, table th { border: 1px solid #ccc; padding: 8px; }',
  branding: false,
  promotion: false,
  license_key: 'gpl'
}

const loading = ref(false)
const saving = ref(false)
const activeTab = ref('company')

// 회사 정보
const companyInfo = reactive({
  companyName: '',
  ceoName: '',
  businessNumber: '',
  onlineBusinessNumber: '',
  address: '',
  phone: '',
  email: '',
  privacyOfficer: ''
})

// 이용약관
const terms = reactive({
  content: ''
})

// 개인정보취급방침
const privacy = reactive({
  content: ''
})

// SNS 링크
const socialLinks = reactive({
  instagram: '',
  youtube: '',
  blog: ''
})

// 홈페이지 섹션
const homepageSections = reactive({
  heroMain: {
    title: '',
    description: '',
    buttonText: ''
  },
  heroCoupon: {
    title: '',
    description: ''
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
  }
})

// 검색 키워드
const searchKeywords = reactive({
  '모집요강': [] as string[],
  '컨설팅 클래스': [] as string[],
  '커뮤니티': [] as string[],
  '기출문제': [] as string[]
})
const newKeyword = reactive({
  '모집요강': '',
  '컨설팅 클래스': '',
  '커뮤니티': '',
  '기출문제': ''
})

// 검색 통계
const searchStats = reactive({
  period: '',
  todayCount: 0,
  totalCount: 0,
  topKeywords: [] as { keyword: string; count: number }[]
})

// 컨설팅 클래스 이용안내
const classUsageGuide = reactive({
  imageUrl: ''
})

// 회사 정보 불러오기
const fetchCompanyInfo = async () => {
  try {
    const res = await adminApi.get('/site-settings/company-info')
    if (res.data.success) {
      Object.assign(companyInfo, res.data.data)
    }
  } catch (error) {
    console.error('회사 정보 로드 실패:', error)
  }
}

// 이용약관 불러오기
const fetchTerms = async () => {
  try {
    const res = await adminApi.get('/site-settings/terms')
    if (res.data.success && res.data.data?.content) {
      terms.content = res.data.data.content
    }
  } catch (error) {
    console.error('이용약관 로드 실패:', error)
  }
}

// 개인정보취급방침 불러오기
const fetchPrivacy = async () => {
  try {
    const res = await adminApi.get('/site-settings/privacy')
    if (res.data.success && res.data.data?.content) {
      privacy.content = res.data.data.content
    }
  } catch (error) {
    console.error('개인정보취급방침 로드 실패:', error)
  }
}

// SNS 링크 불러오기
const fetchSocialLinks = async () => {
  try {
    const res = await adminApi.get('/site-settings/social-links')
    if (res.data.success && res.data.data) {
      Object.assign(socialLinks, res.data.data)
    }
  } catch (error) {
    console.error('SNS 링크 로드 실패:', error)
  }
}

// 홈페이지 섹션 불러오기
const fetchHomepageSections = async () => {
  try {
    const res = await adminApi.get('/site-settings/homepage-sections')
    if (res.data.success && res.data.data) {
      const data = res.data.data
      if (data.heroMain) Object.assign(homepageSections.heroMain, data.heroMain)
      if (data.heroCoupon) Object.assign(homepageSections.heroCoupon, data.heroCoupon)
      if (data.cardLarge) Object.assign(homepageSections.cardLarge, data.cardLarge)
      if (data.cardMbti) Object.assign(homepageSections.cardMbti, data.cardMbti)
      if (data.reviewSection) Object.assign(homepageSections.reviewSection, data.reviewSection)
    }
  } catch (error) {
    console.error('홈페이지 섹션 로드 실패:', error)
  }
}

// 회사 정보 저장
const saveCompanyInfo = async () => {
  saving.value = true
  try {
    const res = await adminApi.put('/site-settings/company-info', companyInfo)
    if (res.data.success) {
      alert('회사 정보가 저장되었습니다.')
    }
  } catch (error) {
    console.error('회사 정보 저장 실패:', error)
    alert('저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

// 이용약관 저장
const saveTerms = async () => {
  saving.value = true
  try {
    console.log('Saving terms, content type:', typeof terms.content)
    console.log('Content length:', terms.content?.length)
    console.log('Content preview:', terms.content?.substring?.(0, 200))

    const res = await adminApi.put('/site-settings/terms', {
      name: '이용약관',
      value: terms.content,
      type: 'html'
    })
    if (res.data.success) {
      alert('이용약관이 저장되었습니다.')
    }
  } catch (error) {
    console.error('이용약관 저장 실패:', error)
    alert('저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

// 개인정보취급방침 저장
const savePrivacy = async () => {
  saving.value = true
  try {
    const res = await adminApi.put('/site-settings/privacy', {
      name: '개인정보취급방침',
      value: privacy.content,
      type: 'html'
    })
    if (res.data.success) {
      alert('개인정보취급방침이 저장되었습니다.')
    }
  } catch (error) {
    console.error('개인정보취급방침 저장 실패:', error)
    alert('저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

// SNS 링크 저장
const saveSocialLinks = async () => {
  saving.value = true
  try {
    const res = await adminApi.put('/site-settings/social-links', socialLinks)
    if (res.data.success) {
      alert('SNS 링크가 저장되었습니다.')
    }
  } catch (error) {
    console.error('SNS 링크 저장 실패:', error)
    alert('저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

// 홈페이지 섹션 저장
const saveHomepageSections = async () => {
  saving.value = true
  try {
    const res = await adminApi.put('/site-settings/homepage-sections', homepageSections)
    if (res.data.success) {
      alert('홈페이지 섹션이 저장되었습니다.')
    }
  } catch (error) {
    console.error('홈페이지 섹션 저장 실패:', error)
    alert('저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

// 검색 키워드 불러오기
const fetchSearchKeywords = async () => {
  try {
    const res = await adminApi.get('/site-settings/search-keywords')
    if (res.data.success && res.data.data) {
      const data = res.data.data
      if (data['모집요강']) searchKeywords['모집요강'] = data['모집요강']
      if (data['컨설팅 클래스']) searchKeywords['컨설팅 클래스'] = data['컨설팅 클래스']
      if (data['커뮤니티']) searchKeywords['커뮤니티'] = data['커뮤니티']
      if (data['기출문제']) searchKeywords['기출문제'] = data['기출문제']
    }
  } catch (error) {
    console.error('검색 키워드 로드 실패:', error)
  }
}

// 검색 통계 불러오기
const fetchSearchStats = async () => {
  try {
    const res = await adminApi.get('/site-settings/search-stats?days=7&limit=10')
    if (res.data.success && res.data.data) {
      Object.assign(searchStats, res.data.data)
    }
  } catch (error) {
    console.error('검색 통계 로드 실패:', error)
  }
}

// 검색 키워드 저장
const saveSearchKeywords = async () => {
  saving.value = true
  try {
    const res = await adminApi.put('/site-settings/search-keywords', {
      keywords: searchKeywords
    })
    if (res.data.success) {
      alert('검색 키워드가 저장되었습니다.')
    }
  } catch (error) {
    console.error('검색 키워드 저장 실패:', error)
    alert('저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

// 키워드 추가
const addKeyword = (filter: '모집요강' | '컨설팅 클래스' | '커뮤니티' | '기출문제') => {
  const keyword = newKeyword[filter].trim()
  if (keyword && !searchKeywords[filter].includes(keyword)) {
    searchKeywords[filter].push(keyword)
    newKeyword[filter] = ''
  }
}

// 키워드 삭제
const removeKeyword = (filter: '모집요강' | '컨설팅 클래스' | '커뮤니티' | '기출문제', index: number) => {
  searchKeywords[filter].splice(index, 1)
}

// 컨설팅 클래스 이용안내 불러오기
const fetchClassUsageGuide = async () => {
  try {
    const res = await adminApi.get('/site-settings/class_usage_guide')
    if (res.data.success && res.data.data?.content) {
      classUsageGuide.imageUrl = res.data.data.content
    }
  } catch (error) {
    console.error('이용안내 로드 실패:', error)
  }
}

// 컨설팅 클래스 이용안내 저장
const saveClassUsageGuide = async () => {
  saving.value = true
  try {
    const res = await adminApi.put('/site-settings/class_usage_guide', {
      name: '컨설팅 클래스 이용안내',
      value: classUsageGuide.imageUrl,
      type: 'image'
    })
    if (res.data.success) {
      alert('이용안내가 저장되었습니다.')
    }
  } catch (error) {
    console.error('이용안내 저장 실패:', error)
    alert('저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  loading.value = true
  await Promise.all([
    fetchCompanyInfo(),
    fetchTerms(),
    fetchPrivacy(),
    fetchSocialLinks(),
    fetchHomepageSections(),
    fetchSearchKeywords(),
    fetchSearchStats(),
    fetchClassUsageGuide()
  ])
  loading.value = false
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">사이트 설정</h1>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <Tabs v-else v-model="activeTab" class="w-full">
      <TabsList class="mb-6 flex-nowrap overflow-x-auto">
        <TabsTrigger value="company" class="!inline-flex !flex-row items-center gap-2">
          <Building2 class="w-4 h-4 shrink-0" />
          <span>회사 정보</span>
        </TabsTrigger>
        <TabsTrigger value="terms" class="!inline-flex !flex-row items-center gap-2">
          <FileText class="w-4 h-4 shrink-0" />
          <span>이용약관</span>
        </TabsTrigger>
        <TabsTrigger value="privacy" class="!inline-flex !flex-row items-center gap-2">
          <Shield class="w-4 h-4 shrink-0" />
          <span>개인정보취급방침</span>
        </TabsTrigger>
        <TabsTrigger value="social" class="!inline-flex !flex-row items-center gap-2">
          <Share2 class="w-4 h-4 shrink-0" />
          <span>SNS 링크</span>
        </TabsTrigger>
        <TabsTrigger value="homepage" class="!inline-flex !flex-row items-center gap-2">
          <Home class="w-4 h-4 shrink-0" />
          <span>홈페이지</span>
        </TabsTrigger>
        <TabsTrigger value="keywords" class="!inline-flex !flex-row items-center gap-2">
          <Search class="w-4 h-4 shrink-0" />
          <span>검색 키워드</span>
        </TabsTrigger>
        <TabsTrigger value="classGuide" class="!inline-flex !flex-row items-center gap-2">
          <BookOpen class="w-4 h-4 shrink-0" />
          <span>클래스 이용안내</span>
        </TabsTrigger>
      </TabsList>

      <!-- 회사 정보 탭 -->
      <TabsContent value="company">
        <Card>
          <CardHeader>
            <CardTitle>회사 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-2 gap-6">
              <div class="space-y-2">
                <Label>회사명</Label>
                <Input v-model="companyInfo.companyName" placeholder="회사명" />
              </div>
              <div class="space-y-2">
                <Label>대표자명</Label>
                <Input v-model="companyInfo.ceoName" placeholder="대표자명" />
              </div>
              <div class="space-y-2">
                <Label>사업자등록번호</Label>
                <Input v-model="companyInfo.businessNumber" placeholder="000-00-00000" />
              </div>
              <div class="space-y-2">
                <Label>통신판매업신고번호</Label>
                <Input v-model="companyInfo.onlineBusinessNumber" placeholder="0000-지역-0000" />
              </div>
              <div class="space-y-2 col-span-2">
                <Label>주소</Label>
                <Input v-model="companyInfo.address" placeholder="주소" />
              </div>
              <div class="space-y-2">
                <Label>전화번호</Label>
                <Input v-model="companyInfo.phone" placeholder="0000-0000-0000" />
              </div>
              <div class="space-y-2">
                <Label>이메일</Label>
                <Input v-model="companyInfo.email" placeholder="email@example.com" />
              </div>
              <div class="space-y-2">
                <Label>개인정보 보호책임자</Label>
                <Input v-model="companyInfo.privacyOfficer" placeholder="담당자명" />
              </div>
            </div>
            <div class="flex justify-end mt-6">
              <Button @click="saveCompanyInfo" :disabled="saving">
                <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
                <Save v-else class="w-4 h-4 mr-2" />
                저장
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- 이용약관 탭 -->
      <TabsContent value="terms">
        <Card>
          <CardHeader>
            <CardTitle>이용약관</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <p class="text-sm text-gray-500">
                에디터를 사용하여 이용약관을 작성하세요.
              </p>
              <div class="editor-wrapper">
                <Editor
                  v-model="terms.content"
                  :init="tinymceInit"
                  tinymce-script-src="/tinymce/js/tinymce/tinymce.min.js"
                  license-key="gpl"
                />
              </div>
            </div>
            <div class="flex justify-end mt-6">
              <Button @click="saveTerms" :disabled="saving">
                <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
                <Save v-else class="w-4 h-4 mr-2" />
                저장
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- 개인정보취급방침 탭 -->
      <TabsContent value="privacy">
        <Card>
          <CardHeader>
            <CardTitle>개인정보취급방침</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <p class="text-sm text-gray-500">
                에디터를 사용하여 개인정보취급방침을 작성하세요.
              </p>
              <div class="editor-wrapper">
                <Editor
                  v-model="privacy.content"
                  :init="tinymceInit"
                  tinymce-script-src="/tinymce/js/tinymce/tinymce.min.js"
                  license-key="gpl"
                />
              </div>
            </div>
            <div class="flex justify-end mt-6">
              <Button @click="savePrivacy" :disabled="saving">
                <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
                <Save v-else class="w-4 h-4 mr-2" />
                저장
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- SNS 링크 탭 -->
      <TabsContent value="social">
        <Card>
          <CardHeader>
            <CardTitle>SNS 링크</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-gray-500 mb-6">
              Footer에 표시될 SNS 링크입니다. 링크가 비어있으면 해당 아이콘이 표시되지 않습니다.
            </p>
            <div class="space-y-6">
              <div class="space-y-2">
                <Label>Instagram</Label>
                <Input v-model="socialLinks.instagram" placeholder="https://instagram.com/example" />
              </div>
              <div class="space-y-2">
                <Label>YouTube</Label>
                <Input v-model="socialLinks.youtube" placeholder="https://youtube.com/@example" />
              </div>
              <div class="space-y-2">
                <Label>Naver Blog</Label>
                <Input v-model="socialLinks.blog" placeholder="https://blog.naver.com/example" />
              </div>
            </div>
            <div class="flex justify-end mt-6">
              <Button @click="saveSocialLinks" :disabled="saving">
                <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
                <Save v-else class="w-4 h-4 mr-2" />
                저장
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- 홈페이지 섹션 탭 -->
      <TabsContent value="homepage">
        <div class="space-y-6">
          <!-- 메인 히어로 섹션 -->
          <Card>
            <CardHeader>
              <CardTitle>메인 배너 (Hero Main)</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="space-y-2">
                  <Label>제목 (줄바꿈: \n)</Label>
                  <Textarea v-model="homepageSections.heroMain.title" placeholder="무료 합격예측,\n지금 나의 경쟁력을 확인하세요" class="min-h-[80px]" />
                </div>
                <div class="space-y-2">
                  <Label>설명 (줄바꿈: \n)</Label>
                  <Textarea v-model="homepageSections.heroMain.description" placeholder="실시간 지원자 성적과 비교하고,\n전년도 합격생 패턴까지 AI가 분석해드립니다." class="min-h-[80px]" />
                </div>
                <div class="space-y-2">
                  <Label>버튼 텍스트</Label>
                  <Input v-model="homepageSections.heroMain.buttonText" placeholder="지금 시작하기" />
                </div>
              </div>
            </CardContent>
          </Card>

          <!-- 쿠폰 카드 -->
          <Card>
            <CardHeader>
              <CardTitle>쿠폰 카드 (Hero Coupon)</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="space-y-2">
                  <Label>제목 (줄바꿈: \n)</Label>
                  <Textarea v-model="homepageSections.heroCoupon.title" placeholder="미대입시 플랫폼를 시작해보세요!\n이용권 쿠폰" class="min-h-[80px]" />
                </div>
                <div class="space-y-2">
                  <Label>설명</Label>
                  <Input v-model="homepageSections.heroCoupon.description" placeholder="쿠폰 이용하고, 무료 합격예측 확인해보세요." />
                </div>
              </div>
            </CardContent>
          </Card>

          <!-- AI 분석 대형 카드 -->
          <Card>
            <CardHeader>
              <CardTitle>AI 분석 카드 (Card Large)</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="space-y-2">
                  <Label>태그</Label>
                  <Input v-model="homepageSections.cardLarge.tag" placeholder="AI 분석" />
                </div>
                <div class="space-y-2">
                  <Label>제목</Label>
                  <Input v-model="homepageSections.cardLarge.title" placeholder="AI분석이란?" />
                </div>
                <div class="space-y-2">
                  <Label>설명 (줄바꿈: \n)</Label>
                  <Textarea v-model="homepageSections.cardLarge.description" placeholder="실제 입시 데이터를 바탕으로 한 진짜 '나에게 맞는' 입시 전략,\n지금 미대입시 플랫폼와 함께 시작해 보세요." class="min-h-[80px]" />
                </div>
                <div class="space-y-2">
                  <Label>버튼 텍스트</Label>
                  <Input v-model="homepageSections.cardLarge.buttonText" placeholder="자세히보기" />
                </div>
              </div>
            </CardContent>
          </Card>

          <!-- MBTI 카드 -->
          <Card>
            <CardHeader>
              <CardTitle>MBTI 카드</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="space-y-2">
                  <Label>제목</Label>
                  <Input v-model="homepageSections.cardMbti.title" placeholder="🎨 미대입시 MBTI: 나는 어떤 입시유형일까?" />
                </div>
                <div class="space-y-2">
                  <Label>설명</Label>
                  <Input v-model="homepageSections.cardMbti.description" placeholder="설명을 입력해 주세요." />
                </div>
                <div class="space-y-2">
                  <Label>버튼 텍스트</Label>
                  <Input v-model="homepageSections.cardMbti.buttonText" placeholder="바로가기" />
                </div>
              </div>
            </CardContent>
          </Card>

          <!-- 합격 후기 섹션 -->
          <Card>
            <CardHeader>
              <CardTitle>합격 후기 섹션 (Review Section)</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="space-y-2">
                  <Label>부제목</Label>
                  <Input v-model="homepageSections.reviewSection.subtitle" placeholder="제자들이 직접 전하는" />
                </div>
                <div class="grid grid-cols-3 gap-4">
                  <div class="space-y-2">
                    <Label>제목 (굵은체 1)</Label>
                    <Input v-model="homepageSections.reviewSection.titleBold1" placeholder="미대입시 플랫폼" />
                  </div>
                  <div class="space-y-2">
                    <Label>제목 (일반)</Label>
                    <Input v-model="homepageSections.reviewSection.titleLight" placeholder="와 함께 이룬 " />
                  </div>
                  <div class="space-y-2">
                    <Label>제목 (굵은체 2)</Label>
                    <Input v-model="homepageSections.reviewSection.titleBold2" placeholder="합격 후기" />
                  </div>
                </div>
                <div class="space-y-2">
                  <Label>버튼 텍스트</Label>
                  <Input v-model="homepageSections.reviewSection.buttonText" placeholder="View more" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div class="flex justify-end">
            <Button @click="saveHomepageSections" :disabled="saving">
              <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
              <Save v-else class="w-4 h-4 mr-2" />
              저장
            </Button>
          </div>
        </div>
      </TabsContent>

      <!-- 검색 키워드 탭 -->
      <TabsContent value="keywords">
        <Card>
          <CardHeader>
            <CardTitle>검색 키워드 관리</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-gray-500 mb-6">
              검색 페이지에서 필터별로 표시되는 인기 키워드를 관리합니다.
            </p>

            <!-- 검색 통계 -->
            <div v-if="searchStats.topKeywords.length > 0" class="mb-8 p-4 bg-gray-50 rounded-lg border">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-semibold text-gray-900">실제 검색 통계 ({{ searchStats.period }})</h3>
                <div class="flex gap-4 text-sm">
                  <span class="text-gray-600">오늘: <span class="font-medium text-gray-900">{{ searchStats.todayCount }}회</span></span>
                  <span class="text-gray-600">기간 합계: <span class="font-medium text-gray-900">{{ searchStats.totalCount }}회</span></span>
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <div
                  v-for="(item, index) in searchStats.topKeywords"
                  :key="index"
                  class="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full text-sm border"
                >
                  <span class="text-gray-500 font-medium">{{ index + 1 }}</span>
                  <span>{{ item.keyword }}</span>
                  <span class="text-gray-400">({{ item.count }}회)</span>
                </div>
              </div>
              <p class="text-xs text-gray-400 mt-3">
                위 통계를 참고하여 아래 인기 키워드를 설정하세요. 설정한 키워드가 사용자에게 표시됩니다.
              </p>
            </div>

            <div class="space-y-8">
              <!-- 모집요강 키워드 -->
              <div class="space-y-4">
                <Label class="text-base font-semibold">모집요강</Label>
                <div class="flex gap-2">
                  <Input
                    v-model="newKeyword['모집요강']"
                    placeholder="키워드 입력"
                    @keyup.enter="addKeyword('모집요강')"
                  />
                  <Button @click="addKeyword('모집요강')" variant="outline">
                    <Plus class="w-4 h-4" />
                  </Button>
                </div>
                <div class="flex flex-wrap gap-2">
                  <div
                    v-for="(keyword, index) in searchKeywords['모집요강']"
                    :key="index"
                    class="flex items-center gap-1 bg-gray-100 px-3 py-1.5 rounded-full text-sm"
                  >
                    <span>{{ keyword }}</span>
                    <button @click="removeKeyword('모집요강', index)" class="hover:text-red-500">
                      <X class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p v-if="searchKeywords['모집요강'].length === 0" class="text-gray-400 text-sm">
                    등록된 키워드가 없습니다.
                  </p>
                </div>
              </div>

              <!-- 컨설팅 클래스 키워드 -->
              <div class="space-y-4">
                <Label class="text-base font-semibold">컨설팅 클래스</Label>
                <div class="flex gap-2">
                  <Input
                    v-model="newKeyword['컨설팅 클래스']"
                    placeholder="키워드 입력"
                    @keyup.enter="addKeyword('컨설팅 클래스')"
                  />
                  <Button @click="addKeyword('컨설팅 클래스')" variant="outline">
                    <Plus class="w-4 h-4" />
                  </Button>
                </div>
                <div class="flex flex-wrap gap-2">
                  <div
                    v-for="(keyword, index) in searchKeywords['컨설팅 클래스']"
                    :key="index"
                    class="flex items-center gap-1 bg-gray-100 px-3 py-1.5 rounded-full text-sm"
                  >
                    <span>{{ keyword }}</span>
                    <button @click="removeKeyword('컨설팅 클래스', index)" class="hover:text-red-500">
                      <X class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p v-if="searchKeywords['컨설팅 클래스'].length === 0" class="text-gray-400 text-sm">
                    등록된 키워드가 없습니다.
                  </p>
                </div>
              </div>

              <!-- 커뮤니티 키워드 -->
              <div class="space-y-4">
                <Label class="text-base font-semibold">커뮤니티</Label>
                <div class="flex gap-2">
                  <Input
                    v-model="newKeyword['커뮤니티']"
                    placeholder="키워드 입력"
                    @keyup.enter="addKeyword('커뮤니티')"
                  />
                  <Button @click="addKeyword('커뮤니티')" variant="outline">
                    <Plus class="w-4 h-4" />
                  </Button>
                </div>
                <div class="flex flex-wrap gap-2">
                  <div
                    v-for="(keyword, index) in searchKeywords['커뮤니티']"
                    :key="index"
                    class="flex items-center gap-1 bg-gray-100 px-3 py-1.5 rounded-full text-sm"
                  >
                    <span>{{ keyword }}</span>
                    <button @click="removeKeyword('커뮤니티', index)" class="hover:text-red-500">
                      <X class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p v-if="searchKeywords['커뮤니티'].length === 0" class="text-gray-400 text-sm">
                    등록된 키워드가 없습니다.
                  </p>
                </div>
              </div>

              <!-- 기출문제 키워드 -->
              <div class="space-y-4">
                <Label class="text-base font-semibold">기출문제</Label>
                <div class="flex gap-2">
                  <Input
                    v-model="newKeyword['기출문제']"
                    placeholder="키워드 입력"
                    @keyup.enter="addKeyword('기출문제')"
                  />
                  <Button @click="addKeyword('기출문제')" variant="outline">
                    <Plus class="w-4 h-4" />
                  </Button>
                </div>
                <div class="flex flex-wrap gap-2">
                  <div
                    v-for="(keyword, index) in searchKeywords['기출문제']"
                    :key="index"
                    class="flex items-center gap-1 bg-blue-100 px-3 py-1.5 rounded-full text-sm"
                  >
                    <span>{{ keyword }}</span>
                    <button @click="removeKeyword('기출문제', index)" class="hover:text-red-500">
                      <X class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p v-if="searchKeywords['기출문제'].length === 0" class="text-gray-400 text-sm">
                    등록된 키워드가 없습니다.
                  </p>
                </div>
              </div>
            </div>
            <div class="flex justify-end mt-6">
              <Button @click="saveSearchKeywords" :disabled="saving">
                <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
                <Save v-else class="w-4 h-4 mr-2" />
                저장
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- 클래스 이용안내 탭 -->
      <TabsContent value="classGuide">
        <Card>
          <CardHeader>
            <CardTitle>컨설팅 클래스 이용안내</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-gray-500 mb-6">
              컨설팅 클래스 상세페이지의 "이용 안내" 탭에 표시될 이미지입니다.
              이미지 URL을 입력하거나 S3에 업로드된 이미지 경로를 입력하세요.
            </p>
            <div class="space-y-6">
              <div class="space-y-2">
                <Label>이용안내 이미지 URL</Label>
                <Input
                  v-model="classUsageGuide.imageUrl"
                  placeholder="https://cdn.example.com/images/class-usage-guide.png"
                />
              </div>

              <!-- 이미지 미리보기 -->
              <div v-if="classUsageGuide.imageUrl" class="space-y-2">
                <Label>미리보기</Label>
                <div class="border rounded-lg p-4 bg-gray-50">
                  <img
                    :src="classUsageGuide.imageUrl"
                    alt="이용안내 미리보기"
                    class="max-w-full h-auto rounded-lg"
                  />
                </div>
              </div>
            </div>
            <div class="flex justify-end mt-6">
              <Button @click="saveClassUsageGuide" :disabled="saving">
                <Loader2 v-if="saving" class="w-4 h-4 mr-2 animate-spin" />
                <Save v-else class="w-4 h-4 mr-2" />
                저장
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  </div>
</template>

<style scoped>
.editor-wrapper {
  min-height: 500px;
}

.editor-wrapper :deep(.tox-tinymce) {
  border-radius: 0.5rem;
  border-color: #e2e8f0;
}
</style>
