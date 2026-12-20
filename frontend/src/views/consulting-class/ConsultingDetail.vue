<template>
    <PageTitle
        title="컨설팅클래스"
        subtitle="설명을 입력해 주세요."
    />

    <div class="consulting-detail-content">
        <!-- Tabs Section -->
        <section class="tabs-section">
            <div class="tabs-container">
                <button 
                    class="tab-item" 
                    :class="{ 'tab-item--active': activeTab === 'subject' }"
                    @click="activeTab = 'subject'"
                >
                    컨설팅 과목
                </button>
                <button 
                    class="tab-item" 
                    :class="{ 'tab-item--active': activeTab === 'instructors' }"
                    @click="activeTab = 'instructors'"
                >
                    강사 리스트
                </button>
                <button 
                    class="tab-item" 
                    :class="{ 'tab-item--active': activeTab === 'guide' }"
                    @click="activeTab = 'guide'"
                >
                    이용 안내
                </button>
            </div>
        </section>

        <!-- Dynamic Content Section -->
        <ConsultingSubject v-if="activeTab === 'subject'" :classDetail="classDetail" :loading="loading" @openModal="openModal" />
        <InstructorsList v-else-if="activeTab === 'instructors'" />
        <Guide v-else-if="activeTab === 'guide'" :classDetail="classDetail" />


    </div> 

    <!-- Consulting Modal -->
    <ConsultingModal
        :isOpen="isModalOpen"
        :courseData="courseData"
        :classId="route.params.id"
        @close="closeModal"
        @submit="handleSubmit"
    />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import ConsultingModal from '@/components/modal/ConsultingModal.vue'
import ConsultingSubject from '@/views/consulting-class/components/ConsultingSubject.vue'
import InstructorsList from '@/views/consulting-class/components/InstructorsList.vue'
import Guide from '@/views/consulting-class/components/Guide.vue'
import PageTitle from '@/components/common/PageTitle.vue'
import api from '@/utils/api'

const route = useRoute()
const isModalOpen = ref(false)
const activeTab = ref('subject')
const loading = ref(true)
const classDetail = ref(null)

const courseData = ref({
    thumbnail: '',
    categories: [],
    title: '',
    tags: [],
    price: ''
})

// 클래스 상세 정보 가져오기
const fetchClassDetail = async () => {
    loading.value = true
    try {
        const response = await api.get(`/classes/${route.params.id}`)
        classDetail.value = response.data.data

        // courseData 업데이트 (모달용)
        courseData.value = {
            thumbnail: classDetail.value.thumbnail || '',
            categories: classDetail.value.categories || [],
            title: classDetail.value.title || '',
            tags: classDetail.value.tags || [],
            price: classDetail.value.priceFormatted || ''
        }
    } catch (error) {
        console.error('클래스 상세 로딩 실패:', error)
    } finally {
        loading.value = false
    }
}

const openModal = () => {
    isModalOpen.value = true
}

const closeModal = () => {
    isModalOpen.value = false
}

const handleSubmit = async (formData) => {
    try {
        const payload = {
            name: formData.name,
            phone: formData.phone,
            grade: formData.grade,
            region: formData.region,
            admissionType: formData.admissionType,
            susiDetail: formData.susiDetail || null,
            susiDetailEtcText: formData.susiDetailEtcText || null,
            consultingRequest: formData.consulting,
            grades: formData.grades,
            preferredTeacherIds: formData.preferredTeachers || [],
            schedule: formData.schedule,
            message: formData.message || null
        }

        await api.post(`/classes/${route.params.id}/consulting-request`, payload)
        closeModal()

        // 채널톡 워크플로우 열기 (상담 신청 전용)
        if (window.ChannelIO) {
            const chatMessage = `[컨설팅 상담 신청]
클래스: ${classDetail.value?.title || ''}
이름: ${formData.name}
연락처: ${formData.phone}
학년: ${formData.grade}
희망 전형: ${formData.admissionType === 'susi' ? '수시' : '정시'}
희망 컨설팅: ${formData.consulting}

위 내용으로 상담 신청합니다.`

            // 컨설팅 상담 신청 전용 워크플로우 호출
            const CONSULTING_WORKFLOW_ID = import.meta.env.VITE_CHANNEL_TALK_WORKFLOW_ID
            window.ChannelIO('openWorkflow', CONSULTING_WORKFLOW_ID, chatMessage)
        }
    } catch (error) {
        console.error('상담 신청 실패:', error)
        const message = error.response?.data?.message || '상담 신청 중 오류가 발생했습니다.'
        alert(message)
    }
}

onMounted(() => {
    fetchClassDetail()
})
</script>

<style scoped>

.consulting-detail-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
}

/* Tabs Section */
.tabs-section {
    width: 100%;
    padding: 40px 0 0 0;
    border-bottom: 1px solid #E8E8E8;
}

.tabs-container {
    width: 100%;
    display: flex;
    gap: 20px;
}

.tab-item {
    flex: 1;
    padding: 20px 0;
    background: none;
    border: none;
    border-bottom: 2px solid transparent;
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.72px;
    color: #000000;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.2s;
}

.tab-item--active {
    border-bottom-color: #1144FF;
    color: #1144FF;
}

/* Guide Section */

/* Description Section */
.description-section {
    width: 100%;
    padding: 40px 0 0 0;
}

.description-container {
    width: 100%;
}

.description-content {
    width: 100%;
    height: 271px;
    background-color: #F7F8FB;
    border: 1px solid #E8E8E8;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
}

.description-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    font-weight: 600;
    line-height: 1.8;
    letter-spacing: -0.72px;
    color: #3A3A3A;
    text-align: center;
    margin: 0;
    white-space: pre;
}

.description-subtitle {
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.64px;
    color: #3A3A3A;
    text-align: center;
    margin: 0;
    white-space: pre;
}
</style>

