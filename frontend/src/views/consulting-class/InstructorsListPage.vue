<template>
    <PageTitle title="컨설팅클래스" subtitle="설명을 입력해 주세요." />

    <div class="instructors-list-page">
        <div class="instructors-list-page__container">
            <div class="content-container">
                <!-- Header with Title and Search -->
                <div class="content-header">
                    <h2 class="section-title">강사 리스트</h2>
                    <div class="search-bar">
                        <input
                            type="text"
                            class="search-input"
                            v-model="searchQuery"
                        />
                        <Button
                            padding="16px 24px"
                            background-color="#345EF8"
                            text-color="#FFFFFF"
                            :font-size="20"
                            :font-weight="600"
                            border-radius="6px"
                            @click="handleSearch"
                        >
                            검색
                        </Button>
                    </div>
                </div>

                    <!-- Instructors Grid -->
                    <div class="instructors-grid">
                        <InstructorCard
                            v-for="instructor in instructors"
                            :key="instructor.id"
                            :id="instructor.id"
                            :image="instructor.image"
                            :bg-color="instructor.bgColor"
                            :subtitle="instructor.subtitle"
                            :title-line1="instructor.titleLine1"
                            :title-line2="instructor.titleLine2"
                            :title-color="instructor.titleColor"
                            :name="instructor.name"
                            :description="instructor.description"
                            :tags="instructor.tags"
                        />
                    </div>

                    <!-- Pagination -->
                    <Pagination v-model:currentPage="currentPage" :totalPages="totalPages" :maxVisible="10" />
                </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import PageTitle from '@/components/common/PageTitle.vue'
import Pagination from '@/components/common/Pagination.vue'
import Button from '@/components/common/Button.vue'
import InstructorCard from '@/components/common/InstructorCard.vue'
import api from '@/utils/api'

const searchQuery = ref('')
const currentPage = ref(1)
const totalPages = ref(1)
const loading = ref(false)

// 배경색 팔레트
const bgColors = ['#C8A37D', '#6A5CA8', '#C56469', '#474747', '#67B59D']
const defaultImage = new URL('@/assets/placeholder.svg', import.meta.url).href

const instructors = ref([])

// 강사 목록 가져오기
const fetchInstructors = async () => {
    loading.value = true
    try {
        const params = {
            page: currentPage.value,
            limit: 10,
            ...(searchQuery.value && { search: searchQuery.value })
        }
        const response = await api.get('/instructors', { params })
        const data = response.data.data

        instructors.value = (data.instructors || []).map((inst, index) => ({
            id: inst.id,
            image: inst.profileImage || defaultImage,
            bgColor: bgColors[index % bgColors.length],
            subtitle: inst.cardTitleLine1 || inst.expertise?.[0] || '전문 강사',
            titleLine1: inst.cardTitleLine2 || '합격을 이끄는',
            titleLine2: `${inst.name || inst.displayName} 강사`,
            titleColor: index % 5 === 3 ? '#FFEA98' : '#FFFFFF',
            name: inst.name || inst.displayName,
            description: inst.bio || '수년간 쌓아온 노하우로 합격의 길로 이끌겠습니다.',
            tags: inst.expertise?.map(e => `#${e}`) || ['#컨설팅']
        }))

        totalPages.value = data.pagination?.totalPages || 1
    } catch (error) {
        console.error('강사 목록 로딩 실패:', error)
        instructors.value = []
    } finally {
        loading.value = false
    }
}

const handleSearch = () => {
    currentPage.value = 1
    fetchInstructors()
}

watch(currentPage, () => {
    fetchInstructors()
})

onMounted(() => {
    fetchInstructors()
})
</script>

<style scoped>
.instructors-list-page {
    background-color: #FFFFFF;
    width: 100%;
}

.instructors-list-page__container {
    width: 100%;
    padding: 40px 0 120px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
}

/* Page Title Section */
.page-title-section {
    width: 100%;
}

.page-title-container {
    display: flex;
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
}

.page-title {
    font-size: 56px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -2.24px;
    color: #0F0F0F;
    margin: 0;
}

.page-description {
    font-size: 20px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.8px;
    color: #3A3A3A;
    margin: 0;
}

/* Content Section */
.content-section {
    width: 100%;
}

.content-container {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 40px;
    align-items: center;
}

/* Content Header */
.content-header {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.section-title {
    font-size: 40px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -1.6px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

/* Search Bar */
.search-bar {
    display: flex;
    gap: 10px;
    height: 52px;
}

.search-input {
    width: 436px;
    border: 1px solid #C2C2C2;
    border-radius: 6px;
    padding: 0 20px;
    font-size: 16px;
    font-weight: 500;
    letter-spacing: -0.64px;
    color: #0F0F0F;
}

.search-input::placeholder {
    color: #C2C2C2;
}

.search-input:focus {
    outline: none;
    border-color: #1144FF;
}


/* Instructors Grid */
.instructors-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 50px;
    width: 100%;
    margin-bottom: 80px;
}

/* Mobile Responsive */
@media (max-width: 768px) {

    .content-container {
        gap: 20px;
    }

    .content-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
    }

    .section-title {
        font-size: 24px;
        font-weight: 700;
        line-height: 1.3;
        letter-spacing: -0.96px;
    }

    .search-bar {
        width: 100%;
        height: 52px;
        gap: 10px;
    }

    .search-input {
        width: 100%;
        height: 100%;
    }

    .instructors-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        margin-bottom: 40px;
    }
}
</style>

