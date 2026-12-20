<template>
  <div class="search-page">
    <div class="search-container">
      <!-- 검색 입력 영역 -->
      <div class="search-input-wrapper">
        <!-- 필터 드롭다운 -->
        <div class="filter-dropdown" @click="toggleFilter">
          <span class="filter-text">{{ selectedFilter }}</span>
          <img :src="dropdownIcon" alt="dropdown" class="dropdown-icon" />
          
          <!-- 드롭다운 메뉴 -->
          <div v-if="showFilterMenu" class="filter-menu">
            <button 
              v-for="filter in filters" 
              :key="filter"
              class="filter-option"
              :class="{ active: selectedFilter === filter }"
              @click.stop="selectFilter(filter)"
            >
              {{ filter }}
            </button>
          </div>
        </div>

        <!-- 검색 입력창 -->
        <input 
          type="text" 
          v-model="searchQuery"
          placeholder="검색어를 입력하세요."
          class="search-input"
          @keyup.enter="handleSearch"
        />

        <!-- 검색 버튼 -->
        <button class="search-button" @click="handleSearch">
          <img :src="searchIcon" alt="search" class="search-icon" />
        </button>
      </div>

      <!-- 키워드 태그 -->
      <div v-if="keywords.length > 0" class="keyword-tags">
        <button
          v-for="(keyword, index) in keywords"
          :key="index"
          class="keyword-tag"
          @click="handleKeywordClick(keyword)"
        >
          {{ keyword }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'

const router = useRouter()

// 아이콘 import
const dropdownIcon = new URL('@/assets/icons/dropdown.svg', import.meta.url).href
const searchIcon = new URL('@/assets/icons/search.svg', import.meta.url).href

// 상태
const searchQuery = ref('')
const selectedFilter = ref('모집요강')
const showFilterMenu = ref(false)
const allKeywords = ref({})

// 필터 옵션
const filters = ref([
  '모집요강',
  '컨설팅 클래스',
  '커뮤니티'
])

// 키워드 태그
const keywords = ref([])

// 필터 토글
const toggleFilter = () => {
  showFilterMenu.value = !showFilterMenu.value
}

// 필터 선택
const selectFilter = (filter) => {
  selectedFilter.value = filter
  showFilterMenu.value = false
}

// 키워드 불러오기
const fetchKeywords = async () => {
  try {
    const res = await api.get('/site-settings/search-keywords')
    if (res.data.success && res.data.data) {
      allKeywords.value = res.data.data
      // 현재 필터에 맞는 키워드 설정
      updateKeywords()
    }
  } catch (error) {
    console.error('키워드 로드 실패:', error)
  }
}

// 필터에 맞는 키워드 업데이트
const updateKeywords = () => {
  const filterKeywords = allKeywords.value[selectedFilter.value] || []
  keywords.value = filterKeywords
}

// 필터 변경 감지
watch(selectedFilter, () => {
  updateKeywords()
})

// 검색 실행
const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({
      path: '/search/results',
      query: {
        q: searchQuery.value,
        filter: selectedFilter.value
      }
    })
  }
}

// 키워드 클릭
const handleKeywordClick = (keyword) => {
  searchQuery.value = keyword
  handleSearch()
}

// 외부 클릭 감지
const handleClickOutside = (event) => {
  const filterDropdown = document.querySelector('.filter-dropdown')
  if (filterDropdown && !filterDropdown.contains(event.target)) {
    showFilterMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  fetchKeywords()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.search-page {
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 0;
}

.search-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 100%;
  max-width: 540px;
}

/* 검색 입력 영역 */
.search-input-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
}

/* 필터 드롭다운 */
.filter-dropdown {
  position: relative;
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  border-radius: 99px;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 150px;
  height: 50px;
  cursor: pointer;
  flex-shrink: 0;
}

.filter-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  white-space: nowrap;
}

.dropdown-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

/* 필터 메뉴 */
.filter-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 8px;
  box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.1);
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.filter-option {
  background: none;
  border: none;
  padding: 10px 12px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 15px;
  line-height: 1;
  letter-spacing: -0.6px;
  color: #585858;
  text-align: left;
  cursor: pointer;
  border-radius: 8px;
  transition: background-color 0.2s, color 0.2s;
}

.filter-option:hover {
  background-color: #f7f8fb;
  color: #1144ff;
}


/* 검색 입력창 */
.search-input {
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  border-radius: 99px;
  padding: 14px 20px;
  height: 50px;
  width: 380px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 300;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  flex-shrink: 0;
  outline: none;
  transition: border-color 0.2s;
}

.search-input::placeholder {
  color: #8a8a8a;
}

.search-input:focus {
  border-color: #1144ff;
}

/* 검색 버튼 */
.search-button {
  background-color: #1144ff;
  border: none;
  border-radius: 99px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.2s;
}

.search-button:hover {
  background-color: #0033dd;
}

.search-icon {
  width: 24px;
  height: 24px;
  filter: brightness(0) invert(1);
}

/* 키워드 태그 */
.keyword-tags {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.keyword-tag {
  background-color: #eaeaea;
  border: none;
  border-radius: 8px;
  padding: 10px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
  white-space: nowrap;
}

.keyword-tag:hover {
  background-color: #d0d0d0;
  color: #585858;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .search-page {
    margin-top: 40px;
    min-height: calc(100vh - 100px);
  }

  .search-container {
    max-width: 100%;
    gap: 10px;
  }

  .search-input-wrapper {
    gap: 6px;
  }

  .filter-dropdown {
    width: 95px;
    height: 38px;
    padding: 8px 12px;
    border-radius: 99px;
  }

  .filter-text {
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .dropdown-icon {
    width: 18px;
    height: 18px;
  }

  .filter-menu {
    border-radius: 8px;
    padding: 6px;
  }

  .filter-option {
    padding: 8px 10px;
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .search-input {
    flex: 1;
    width: auto;
    height: 38px;
    padding: 10px 14px;
    font-size: 13px;
    letter-spacing: -0.52px;
  }

  .search-button {
    width: 38px;
    height: 38px;
    padding: 7px;
  }

  .search-icon {
    width: 18px;
    height: 18px;
  }

  .keyword-tags {
    gap: 6px;
    justify-content: center;
  }

  .keyword-tag {
    padding: 8px 12px;
    font-size: 14px;
    letter-spacing: -0.56px;
    border-radius: 6px;
  }
}
</style>

