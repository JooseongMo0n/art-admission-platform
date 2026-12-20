<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Save } from 'lucide-vue-next'
import Editor from '@tinymce/tinymce-vue'
import adminApi from '@/utils/adminApi'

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

const terms = reactive({
  content: ''
})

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

const saveTerms = async () => {
  saving.value = true
  try {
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

onMounted(async () => {
  loading.value = true
  await fetchTerms()
  loading.value = false
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">이용약관</h1>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <Card v-else>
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
