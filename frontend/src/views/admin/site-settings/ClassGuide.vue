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

const classUsageGuide = reactive({
  imageUrl: ''
})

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
  await fetchClassUsageGuide()
  loading.value = false
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">클래스 이용안내</h1>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <Card v-else>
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
  </div>
</template>
