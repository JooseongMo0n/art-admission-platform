<template>
  <div class="filter-section">
    <div class="filter-left">
      <select
        class="filter-dropdown"
        :value="sortValue"
        @change="$emit('update:sortValue', $event.target.value)"
      >
        <option v-for="option in sortOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <select
        class="filter-dropdown"
        :value="dateValue"
        @change="$emit('update:dateValue', $event.target.value)"
      >
        <option v-for="option in dateOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </div>
    <div class="search-bar">
      <input
        type="text"
        class="search-input"
        :placeholder="searchPlaceholder"
        :value="searchValue"
        @input="$emit('update:searchValue', $event.target.value)"
        @keyup.enter="$emit('search')"
      />
      <button class="search-button" @click="$emit('search')">
        <img src="@/assets/icons/search.svg" alt="search" class="search-icon" />
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  sortOptions: {
    type: Array,
    default: () => [
      { value: 'latest', label: '최신순' },
      { value: 'popular', label: '인기순' },
      { value: 'views', label: '조회순' }
    ]
  },
  dateOptions: {
    type: Array,
    default: () => [
      { value: 'all', label: '전체' },
      { value: 'today', label: '오늘' },
      { value: '7days', label: '최근 7일' },
      { value: '30days', label: '최근 30일' }
    ]
  },
  sortValue: {
    type: String,
    default: 'latest'
  },
  dateValue: {
    type: String,
    default: 'all'
  },
  searchValue: {
    type: String,
    default: ''
  },
  searchPlaceholder: {
    type: String,
    default: '검색하기'
  }
})

defineEmits(['update:sortValue', 'update:dateValue', 'update:searchValue', 'search'])
</script>

<style scoped>
.filter-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
}

.filter-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

.filter-dropdown {
  width: 120px;
  height: 48px;
  padding: 12px 20px;
  padding-right: 40px;
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  background-image: url('@/assets/icons/dropdown.svg');
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 20px 20px;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
}

.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 528px;
  height: 48px;
  padding: 14px 20px;
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  border-radius: 6px;
  box-sizing: border-box;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.search-input::placeholder {
  color: #c2c2c2;
}

.search-button {
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  flex-shrink: 0;
}

.search-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .filter-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 0;
  }

  .filter-left {
    gap: 12px;
  }

  .filter-dropdown {
    width: 120px;
    height: 48px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .search-bar {
    width: 100%;
    height: 48px;
    padding: 14px 20px;
  }

  .search-input {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .search-icon {
    width: 20px;
    height: 20px;
  }
}
</style>
