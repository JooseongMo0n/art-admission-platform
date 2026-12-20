<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Save, X, Plus } from 'lucide-vue-next'
import adminApi from '@/utils/adminApi'

const loading = ref(false)
const saving = ref(false)

const searchKeywords = reactive({
  '모집요강': [] as string[],
  '컨설팅 클래스': [] as string[],
  '커뮤니티': [] as string[]
})
const newKeyword = reactive({
  '모집요강': '',
  '컨설팅 클래스': '',
  '커뮤니티': ''
})

const fetchSearchKeywords = async () => {
  try {
    const res = await adminApi.get('/site-settings/search-keywords')
    if (res.data.success && res.data.data) {
      const data = res.data.data
      if (data['모집요강']) searchKeywords['모집요강'] = data['모집요강']
      if (data['컨설팅 클래스']) searchKeywords['컨설팅 클래스'] = data['컨설팅 클래스']
      if (data['커뮤니티']) searchKeywords['커뮤니티'] = data['커뮤니티']
    }
  } catch (error) {
    console.error('검색 키워드 로드 실패:', error)
  }
}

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

const addKeyword = (filter: '모집요강' | '컨설팅 클래스' | '커뮤니티') => {
  const keyword = newKeyword[filter].trim()
  if (keyword && !searchKeywords[filter].includes(keyword)) {
    searchKeywords[filter].push(keyword)
    newKeyword[filter] = ''
  }
}

const removeKeyword = (filter: '모집요강' | '컨설팅 클래스' | '커뮤니티', index: number) => {
  searchKeywords[filter].splice(index, 1)
}

onMounted(async () => {
  loading.value = true
  await fetchSearchKeywords()
  loading.value = false
})
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">검색 키워드</h1>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-20">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <Card v-else>
      <CardHeader>
        <CardTitle>검색 키워드 관리</CardTitle>
      </CardHeader>
      <CardContent>
        <p class="text-sm text-gray-500 mb-6">
          검색 페이지에서 필터별로 표시되는 인기 키워드를 관리합니다.
        </p>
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
  </div>
</template>
