<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Save } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const loading = ref(false)
const saving = ref(false)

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

onMounted(async () => {
  loading.value = true
  await fetchCompanyInfo()
  loading.value = false
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">회사 정보</h1>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <Card v-else>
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
  </div>
</template>
