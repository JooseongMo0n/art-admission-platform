<script setup lang="ts">
import { ref, computed } from 'vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Upload, Loader2, X } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const props = withDefaults(defineProps<{
  modelValue?: string
  label?: string
  placeholder?: string
}>(), {
  modelValue: '',
  label: '',
  placeholder: 'URL 직접 입력 또는 업로드'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const uploading = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const localValue = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

const handleFileSelect = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)

    // axios가 FormData를 자동 감지하여 올바른 Content-Type (boundary 포함)을 설정
    const response = await adminApi.post('/uploads/image', formData)

    if (response.data.success) {
      emit('update:modelValue', response.data.data.url)
    }
  } catch (err) {
    console.error('이미지 업로드 실패:', err)
    alert('이미지 업로드에 실패했습니다.')
  } finally {
    uploading.value = false
    if (fileInput.value) {
      fileInput.value.value = ''
    }
  }
}

const clearImage = () => {
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="space-y-2">
    <Label v-if="label">{{ label }}</Label>
    <div class="flex gap-2">
      <Input
        v-model="localValue"
        :placeholder="placeholder"
        class="flex-1"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        @click="fileInput?.click()"
        :disabled="uploading"
      >
        <Loader2 v-if="uploading" class="animate-spin" :size="16" />
        <Upload v-else :size="16" />
      </Button>
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        class="hidden"
        @change="handleFileSelect"
      />
    </div>
    <div v-if="localValue" class="flex items-start gap-2 mt-2">
      <img
        :src="localValue"
        alt="미리보기"
        class="w-32 h-20 object-cover rounded border"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        class="h-6 w-6"
        @click="clearImage"
      >
        <X :size="14" />
      </Button>
    </div>
  </div>
</template>
