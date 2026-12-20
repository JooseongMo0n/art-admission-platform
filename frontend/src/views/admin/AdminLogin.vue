<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminAuth } from '@/composables/useAdminAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-vue-next'

const router = useRouter()
const { login } = useAdminAuth()

const form = reactive({
  username: '',
  password: ''
})

const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''

  try {
    const result = await login(form.username, form.password)
    if (result.success) {
      router.push('/admin')
    } else {
      error.value = result.message || '로그인에 실패했습니다.'
    }
  } catch (err: any) {
    error.value = err.message || '서버 오류가 발생했습니다.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 p-5">
    <Card class="w-full max-w-md">
      <CardHeader class="text-center space-y-2">
        <div class="flex items-center justify-center gap-3 mb-2">
          <div class="w-12 h-12 bg-gradient-to-br from-primary to-purple-500 rounded-xl flex items-center justify-center text-2xl font-bold text-white">
            A
          </div>
          <span class="text-2xl font-bold text-foreground">Art Admission Admin</span>
        </div>
        <CardDescription>관리자 로그인</CardDescription>
      </CardHeader>

      <CardContent>
        <form class="space-y-4" @submit.prevent="handleLogin">
          <div class="space-y-2">
            <Label for="username">아이디</Label>
            <Input
              id="username"
              v-model="form.username"
              type="text"
              placeholder="아이디를 입력하세요"
              required
            />
          </div>

          <div class="space-y-2">
            <Label for="password">비밀번호</Label>
            <Input
              id="password"
              v-model="form.password"
              type="password"
              placeholder="비밀번호를 입력하세요"
              required
            />
          </div>

          <Alert v-if="error" variant="destructive">
            <AlertDescription>{{ error }}</AlertDescription>
          </Alert>

          <Button type="submit" class="w-full" :disabled="loading">
            <Loader2 v-if="loading" class="mr-2 h-4 w-4 animate-spin" />
            {{ loading ? '로그인 중...' : '로그인' }}
          </Button>
        </form>
      </CardContent>

      <CardFooter class="justify-center">
        <p class="text-xs text-muted-foreground">Art Admission Platform Administration Panel</p>
      </CardFooter>
    </Card>
  </div>
</template>
