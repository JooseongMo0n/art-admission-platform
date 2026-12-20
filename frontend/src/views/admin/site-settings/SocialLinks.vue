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

const socialLinks = reactive({
  instagram: '',
  youtube: '',
  blog: ''
})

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

onMounted(async () => {
  loading.value = true
  await fetchSocialLinks()
  loading.value = false
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">SNS 링크</h1>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <Card v-else>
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
  </div>
</template>
