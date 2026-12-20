<template>
    <Teleport to="body">
        <Transition name="modal">
            <div v-if="isOpen" class="modal-overlay" @click="handleOverlayClick">
                <div class="modal-container" @click.stop>
                    <div class="modal-content">
                        <!-- Header -->
                        <div class="modal-header">
                            <h2 class="modal-title">컨설팅 신청하기</h2>
                        </div>

                        <!-- Course Info -->
                        <div class="course-info">
                            <!-- Thumbnail -->
                            <div class="course-thumbnail">
                                <img :src="courseData.thumbnail" alt="" class="course-thumbnail__image" />
                                <div class="course-thumbnail__overlay"></div>
                                <button class="course-thumbnail__like" @click.stop="toggleLike">
                                    <img
                                        :src="isLiked ? iconLikeActive : iconLike"
                                        alt="like"
                                        class="card-thumbnail__like-icon"
                                    />
                                </button>
                            </div>

                            <!-- Course Details -->
                            <div class="course-details">
                                <div class="course-labels">
                                    <span
                                        v-for="cat in courseData.categories"
                                        :key="cat.id"
                                        class="course-label__text"
                                    >{{ cat.name }}</span>
                                </div>
                                <h3 class="course-title">{{ courseData.title }}</h3>
                                <div class="course-tags">
                                    <span v-for="tag in courseData.tags" :key="tag" class="course-tag">#{{ tag }}</span>
                                </div>
                                <p class="course-price">{{ courseData.price }}</p>
                            </div>
                        </div>

                        <!-- Guidance Text -->
                        <div class="guidance-text">
                            <p>학생 정보를 간단히 입력한 후 [상담하기] 버튼을 누르면, 운영진(대표 선생님)과 즉시 채팅 상담이 연결됩니다.</p>
                        </div>

                        <!-- Form Section -->
                        <div class="form-section">
                            <div class="form-header">
                                <h3 class="form-title">학생 정보</h3>
                                <div class="form-notice">
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle cx="9" cy="9" r="6.75" stroke="#8A8A8A" stroke-width="1.5"/>
                                        <path d="M9 6V9.75" stroke="#8A8A8A" stroke-width="1.5" stroke-linecap="round"/>
                                        <circle cx="9" cy="12" r="0.75" fill="#8A8A8A"/>
                                    </svg>
                                    <span class="form-notice__text">학생 정보를 입력하면, 가장 적합한 선생님이 매칭됩니다.</span>
                                </div>
                            </div>

                            <div class="form-body">
                                <!-- 1. 이름 -->
                                <div class="form-row">
                                    <label class="form-label">이름 *</label>
                                    <input type="text" class="form-input" v-model="formData.name" placeholder="이름을 입력해주세요" />
                                </div>

                                <!-- 2. 연락처 -->
                                <div class="form-row">
                                    <label class="form-label">연락처 *</label>
                                    <input type="tel" class="form-input" v-model="formData.phone" placeholder="본인 또는 부모님 연락처" />
                                </div>

                                <!-- 3. 나이(학년) -->
                                <div class="form-row">
                                    <label class="form-label">나이(학년) *</label>
                                    <input type="text" class="form-input" v-model="formData.grade" placeholder="예: 고3, 18세" />
                                </div>

                                <!-- 4. 주거 지역 -->
                                <div class="form-row">
                                    <label class="form-label">주거 지역 *</label>
                                    <input type="text" class="form-input" v-model="formData.region" placeholder="예: 서울 강남구" />
                                </div>

                                <!-- 5. 희망 전형 -->
                                <div class="form-row">
                                    <label class="form-label">희망 전형 *</label>
                                    <div class="form-checkbox-group">
                                        <RadioCheckbox
                                            :model-value="formData.admissionType === 'jungsi'"
                                            @update:model-value="formData.admissionType = 'jungsi'"
                                            label="정시"
                                        />
                                        <RadioCheckbox
                                            :model-value="formData.admissionType === 'susi'"
                                            @update:model-value="formData.admissionType = 'susi'"
                                            label="수시"
                                        />
                                    </div>
                                </div>

                                <!-- 5-1. 수시 세부 전형 -->
                                <div v-if="formData.admissionType === 'susi'" class="form-row form-row--indent">
                                    <label class="form-label">세부 전형</label>
                                    <div class="form-checkbox-group">
                                        <RadioCheckbox
                                            :model-value="formData.susiDetail === 'hakjong'"
                                            @update:model-value="formData.susiDetail = 'hakjong'"
                                            label="학종전형"
                                        />
                                        <RadioCheckbox
                                            :model-value="formData.susiDetail === 'gyogwa'"
                                            @update:model-value="formData.susiDetail = 'gyogwa'"
                                            label="교과전형"
                                        />
                                        <RadioCheckbox
                                            :model-value="formData.susiDetail === 'etc'"
                                            @update:model-value="formData.susiDetail = 'etc'"
                                            label="기타"
                                        />
                                    </div>
                                </div>

                                <!-- 5-2. 기타 전형 입력 -->
                                <div v-if="formData.admissionType === 'susi' && formData.susiDetail === 'etc'" class="form-row form-row--etc-input">
                                    <label class="form-label"></label>
                                    <input
                                        type="text"
                                        class="form-input"
                                        v-model="formData.susiDetailEtcText"
                                        placeholder="기타 전형 입력"
                                    />
                                </div>

                                <!-- 6. 희망 컨설팅 -->
                                <div class="form-row">
                                    <label class="form-label">희망 컨설팅 *</label>
                                    <input type="text" class="form-input" v-model="formData.consulting" placeholder="예: 홍대 학종서류컨설팅" />
                                </div>

                                <!-- 7. 성적 -->
                                <div class="form-row form-row--vertical">
                                    <label class="form-label">성적 *</label>
                                    <div class="grades-table">
                                        <div class="grades-table-header">
                                            <div class="grades-table-cell grades-table-cell--header"></div>
                                            <div class="grades-table-cell grades-table-cell--header">1학기</div>
                                            <div class="grades-table-cell grades-table-cell--header">2학기</div>
                                        </div>
                                        <div v-for="year in [1, 2, 3]" :key="year" class="grades-table-row">
                                            <div class="grades-table-cell grades-table-cell--label">{{ year }}학년</div>
                                            <div class="grades-table-cell">
                                                <input
                                                    type="text"
                                                    class="grades-input"
                                                    v-model="formData.grades[`year${year}_sem1`]"
                                                    placeholder="1.5"
                                                />
                                            </div>
                                            <div class="grades-table-cell">
                                                <input
                                                    type="text"
                                                    class="grades-input"
                                                    v-model="formData.grades[`year${year}_sem2`]"
                                                    placeholder="1.5"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- 8. 선호하는 선생님 -->
                                <div class="form-row form-row--vertical">
                                    <label class="form-label">
                                        <span>선호하는 선생님<span class="optional">(선택)</span></span>
                                        <span class="teachers-limit-notice">최대 3명까지 선택 가능합니다</span>
                                    </label>
                                    <div class="teachers-select">
                                        <div class="teachers-checkboxes">
                                            <div
                                                v-for="teacher in availableTeachers"
                                                :key="teacher.id"
                                                class="teacher-checkbox"
                                                :class="{ 'disabled': !isTeacherSelectable(teacher.id) }"
                                            >
                                                <RadioCheckbox
                                                    :model-value="isTeacherSelected(teacher.id)"
                                                    @update:model-value="(value) => toggleTeacherSelection(teacher.id, value)"
                                                    :label="teacher.name"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- 9. 선호 일정 -->
                                <div class="form-row form-row--vertical">
                                    <label class="form-label">선호 일정 *</label>
                                    <textarea
                                        class="form-textarea"
                                        v-model="formData.schedule"
                                        placeholder="예: 화 18시~20시, 토 14시~19시"
                                        rows="3"
                                    ></textarea>
                                </div>

                                <!-- 10. 기타 문의 -->
                                <div class="form-row form-row--vertical">
                                    <label class="form-label">
                                        <span>기타 문의<span class="optional">(선택)</span></span>
                                    </label>
                                    <textarea
                                        class="form-textarea"
                                        v-model="formData.message"
                                        placeholder="기타 문의사항을 입력해주세요"
                                        rows="4"
                                    ></textarea>
                                </div>
                            </div>
                        </div>

                        <!-- Actions -->
                        <div class="modal-actions">
                            <Button
                                :padding="'14px 16px 14px 18px'"
                                :gap="7"
                                :fontSize="20"
                                :fontWeight="600"
                                :textColor="'#1E1E1E'"
                                :backgroundColor="'#FFFFFF'"
                                :borderStyle="'solid'"
                                :borderWidth="'1px'"
                                :borderColor="'#C2C2C2'"
                                :borderRadius="'8px'"
                                :iconPosition="'left'"
                                :iconType="'chevron'"
                                :iconColor="'primary'"
                                @click="closeModal"
                            >
                                이전으로
                            </Button>
                            <Button
                                :padding="'14px 18px 14px 16px'"
                                :gap="7"
                                :fontSize="20"
                                :fontWeight="600"
                                :textColor="'#FFFFFF'"
                                :backgroundColor="'#1144FF'"
                                :borderRadius="'8px'"
                                :iconPosition="'left'"
                                :iconType="'chevron'"
                                :iconColor="'white'"
                                @click="handleSubmit"
                            >
                                상담하기
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import Button from '@/components/common/Button.vue'
import RadioCheckbox from '@/components/common/RadioCheckbox.vue'
import api from '@/utils/api'
import iconLike from '@/assets/icons/like-outline.svg'
import iconLikeActive from '@/assets/icons/like-blue.svg'

const props = defineProps({
    isOpen: {
        type: Boolean,
        required: true
    },
    courseData: {
        type: Object,
        required: true
    },
    classId: {
        type: [Number, String],
        default: null
    }
})

const emit = defineEmits(['close', 'submit'])

// 찜 상태
const isLiked = ref(false)

const formData = ref({
    name: '',
    phone: '',
    grade: '',
    region: '',
    admissionType: '', // 'jungsi' 또는 'susi'
    susiDetail: '', // 'hakjong', 'gyogwa', 'etc'
    susiDetailEtcText: '', // 기타 전형 입력
    consulting: '',
    grades: {
        year1_sem1: '',
        year1_sem2: '',
        year2_sem1: '',
        year2_sem2: '',
        year3_sem1: '',
        year3_sem2: ''
    },
    preferredTeachers: [],
    schedule: '',
    message: ''
})

// 선생님 목록
const availableTeachers = ref([])

// 강사 목록 로드
const fetchInstructors = async () => {
    if (!props.classId) return
    try {
        const response = await api.get(`/classes/${props.classId}/instructors`)
        availableTeachers.value = response.data.data.map(inst => ({
            id: inst.id,
            name: inst.displayName || '강사'
        }))
    } catch (error) {
        console.error('강사 목록 로딩 실패:', error)
        availableTeachers.value = []
    }
}

// 선생님 선택 가능 여부 (최대 3명)
const isTeacherSelectable = computed(() => (teacherId) => {
    return formData.value.preferredTeachers.length < 3 ||
           formData.value.preferredTeachers.includes(teacherId)
})

// 선생님 선택 상태 확인
const isTeacherSelected = (teacherId) => {
    return formData.value.preferredTeachers.includes(teacherId)
}

// 선생님 선택 토글
const toggleTeacherSelection = (teacherId, value) => {
    if (value) {
        // 최대 3명까지만 선택 가능
        if (formData.value.preferredTeachers.length < 3) {
            formData.value.preferredTeachers.push(teacherId)
        }
    } else {
        const index = formData.value.preferredTeachers.indexOf(teacherId)
        if (index > -1) {
            formData.value.preferredTeachers.splice(index, 1)
        }
    }
}

const closeModal = () => {
    emit('close')
}

const handleOverlayClick = () => {
    closeModal()
}

const handleSubmit = () => {
    // 유효성 검사
    if (!formData.value.name || !formData.value.phone || !formData.value.grade ||
        !formData.value.region || !formData.value.consulting || !formData.value.schedule) {
        alert('필수 항목을 모두 입력해주세요.')
        return
    }

    if (!formData.value.admissionType) {
        alert('희망 전형을 선택해주세요.')
        return
    }

    emit('submit', formData.value)
    closeModal()
}

// 찜 상태 확인
const checkLikeStatus = async () => {
    if (!props.classId) return
    try {
        const response = await api.get('/classes/my-likes')
        const likedClasses = response.data.data?.classes || []
        isLiked.value = likedClasses.some(cls => cls.id === parseInt(props.classId))
    } catch (error) {
        console.error('찜 상태 확인 실패:', error)
    }
}

// 찜 토글
const toggleLike = async () => {
    if (!props.classId) return
    try {
        if (isLiked.value) {
            await api.delete(`/classes/${props.classId}/like`)
            isLiked.value = false
        } else {
            await api.post(`/classes/${props.classId}/like`)
            isLiked.value = true
        }
    } catch (error) {
        console.error('찜 처리 실패:', error)
        alert(error.response?.data?.message || '찜 처리 중 오류가 발생했습니다.')
    }
}

// 모달이 열릴 때 body 스크롤 막기 & 강사 목록 로드 & 찜 상태 확인
watch(() => props.isOpen, (newValue) => {
    if (newValue) {
        document.body.style.overflow = 'hidden'
        fetchInstructors()
        checkLikeStatus()
    } else {
        document.body.style.overflow = ''
    }
})
</script>

<style scoped>
/* Modal Overlay */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    padding: 40px;
    overflow-y: auto;
}

.modal-container {
    width: 100%;
    max-width: 960px;
    max-height: 90vh;
    overflow-y: auto;
}

.modal-content {
    background-color: #FFFFFF;
    border-radius: 20px;
    padding: 40px;
    display: flex;
    flex-direction: column;
    gap: 40px;
}

/* Modal Header */
.modal-header {
    padding: 10px 0;
    border-bottom: 1px solid #E8E8E8;
}

.modal-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
}

/* Course Info */
.course-info {
    display: flex;
    gap: 40px;
    border-radius: 20px;
}

.course-thumbnail {
    width: 480px;
    height: 300px;
    flex-shrink: 0;
    border-radius: 18px;
    overflow: hidden;
    position: relative;
}

.course-thumbnail__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 50%;
}

.course-thumbnail__overlay {
    position: absolute;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.2);
    border-radius: 18px;
}

.course-thumbnail__like {
    position: absolute;
    top: 24px;
    right: 24px;
    width: 36px;
    height: 36px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.card-thumbnail__like-icon {
    width: 36px;
    height: 36px;
    transition: transform 0.2s;
}

.course-thumbnail__like:hover .card-thumbnail__like-icon {
    transform: scale(1.15);
}

.course-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px 0;
}

.course-labels {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}

.course-label__text {
    padding: 5px 14px;
    border-radius: 26px;
    background-color: #E3E9FF;
    font-family: 'Pretendard', sans-serif;
    font-size: 13px;
    line-height: 1;
    font-weight: 600;
    letter-spacing: -0.52px;
    color: #1144FF;
}

.course-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
    min-width: 100%;
    width: min-content;
}

.course-tags {
    display: flex;
    align-items: flex-start;
    gap: 4px;
    flex-wrap: wrap;
}

.course-tag {
    padding: 7px 12px;
    border-radius: 6px;
    background-color: #EAEAEA;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 400;
    letter-spacing: -0.64px;
    color: #585858;
}

.course-price {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
    min-width: 100%;
    width: min-content;
}

/* Guidance Text */
.guidance-text {
    background-color: #F7F8FB;
    border-radius: 10px;
    padding: 16px 20px;
}

.guidance-text p {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.6;
    letter-spacing: -0.6px;
    color: #3A3A3A;
    margin: 0;
}

/* Form Section */
.form-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.form-header {
    padding: 10px 0;
    border-bottom: 1px solid #E8E8E8;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.form-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
}

.form-notice {
    display: flex;
    align-items: center;
    gap: 4px;
}

.form-notice__text {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #8A8A8A;
}

.form-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.form-row {
    display: flex;
    align-items: center;
    gap: 40px;
}

.form-label {
    width: 120px;
    flex-shrink: 0;
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.6px;
    color: #0F0F0F;
}

.form-input {
    width: 100%;
    height: 54px;
    background-color: #FFFFFF;
    border: 1px solid #C2C2C2;
    border-radius: 6px;
    padding: 0 20px;
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    letter-spacing: -0.6px;
    color: #0F0F0F;
}

.form-input:focus {
    outline: none;
    border-color: #1144FF;
}

.form-input::placeholder {
    color: #C2C2C2;
}

.form-input--small {
    height: 44px;
    font-size: 14px;
}

.form-input--inline {
    flex: 0 0 200px;
    margin-left: 10px;
}

.etc-input-wrapper {
    height: 62px;
    margin-top: 8px;
}

.form-input--etc {
    width: 100%;
    height: 54px;
    transition: opacity 0.2s, visibility 0.2s;
}

.form-input--etc.hidden {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
}

.form-textarea {
    width: 100%;
    min-height: 80px;
    background-color: #FFFFFF;
    border: 1px solid #C2C2C2;
    border-radius: 6px;
    padding: 14px 20px;
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    letter-spacing: -0.6px;
    color: #0F0F0F;
    resize: vertical;
}

.form-textarea:focus {
    outline: none;
    border-color: #1144FF;
}

.form-textarea::placeholder {
    color: #C2C2C2;
}

.form-row--vertical {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
}

.form-row--vertical .form-label {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.form-row--etc-input {
    margin-top: 0;
    margin-bottom: 10px;
}

.optional {
    font-size: 13px;
    font-weight: 400;
    color: #8A8A8A;
    margin-left: 4px;
}

/* Checkbox Group */
.form-checkbox-group {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
    min-height: 54px;
}

/* Grades Table */
.grades-table {
    width: 100%;
    border: 1px solid #E8E8E8;
    border-radius: 8px;
    overflow: hidden;
    background-color: #FFFFFF;
}

.grades-table-header {
    display: grid;
    grid-template-columns: 120px 1fr 1fr;
    background-color: #F7F8FB;
    border-bottom: 1px solid #E8E8E8;
}

.grades-table-row {
    display: grid;
    grid-template-columns: 120px 1fr 1fr;
    border-bottom: 1px solid #E8E8E8;
}

.grades-table-row:last-child {
    border-bottom: none;
}

.grades-table-cell {
    padding: 14px 16px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.grades-table-cell--header {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.6px;
    color: #0F0F0F;
}

.grades-table-cell--label {
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.6px;
    color: #3A3A3A;
    background-color: #FAFAFA;
    border-right: 1px solid #E8E8E8;
}

.grades-input {
    width: 100%;
    max-width: 200px;
    height: 44px;
    background-color: #FFFFFF;
    border: 1px solid #C2C2C2;
    border-radius: 6px;
    padding: 0 16px;
    font-family: 'Pretendard', sans-serif;
    font-size: 15px;
    font-weight: 400;
    letter-spacing: -0.6px;
    color: #0F0F0F;
    text-align: center;
}

.grades-input:focus {
    outline: none;
    border-color: #1144FF;
}

.grades-input::placeholder {
    color: #C2C2C2;
}

/* Teachers Select */
.teachers-select {
    width: 100%;
}

.teachers-limit-notice {
    font-size: 14px;
    font-weight: 400;
    letter-spacing: -0.56px;
    color: #8A8A8A;
}

.teachers-checkboxes {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    min-height: 54px;
    align-items: center;
}

.teacher-checkbox.disabled {
    opacity: 0.5;
    pointer-events: none;
}

/* Modal Actions */
.modal-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
}

/* Modal Transitions */
.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
    transition: transform 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
    transform: scale(0.95);
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .modal-overlay {
        padding: 20px;
        align-items: flex-start;
    }

    .modal-container {
        max-height: calc(100vh - 40px);
    }

    .modal-content {
        padding: 24px 20px;
        gap: 32px;
        border-radius: 16px;
    }

    /* Modal Header */
    .modal-header {
        padding: 8px 0;
    }

    .modal-title {
        font-size: 20px;
        letter-spacing: -0.8px;
    }

    /* Course Info */
    .course-info {
        flex-direction: column;
        gap: 20px;
    }

    .course-thumbnail {
        width: 100%;
        height: 200px;
        border-radius: 12px;
    }

    .course-thumbnail__overlay {
        border-radius: 12px;
    }

    .course-thumbnail__like {
        top: 16px;
        right: 16px;
        width: 32px;
        height: 32px;
    }

    .course-details {
        padding: 0;
        gap: 8px;
    }

    .course-label__text {
        font-size: 12px;
        letter-spacing: -0.48px;
        padding: 4px 12px;
    }

    .course-title {
        font-size: 18px;
        letter-spacing: -0.72px;
        line-height: 1.4;
    }

    .course-tag {
        font-size: 14px;
        letter-spacing: -0.56px;
        padding: 6px 10px;
    }

    .course-price {
        font-size: 20px;
        letter-spacing: -0.8px;
    }

    /* Guidance Text */
    .guidance-text {
        padding: 14px 16px;
        border-radius: 8px;
    }

    .guidance-text p {
        font-size: 13px;
        letter-spacing: -0.52px;
    }

    /* Form Section */
    .form-section {
        gap: 16px;
    }

    .form-header {
        padding: 8px 0;
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
    }

    .form-title {
        font-size: 18px;
        letter-spacing: -0.72px;
    }

    .form-notice {
        gap: 6px;
    }

    .form-notice svg {
        width: 16px;
        height: 16px;
        flex-shrink: 0;
    }

    .form-notice__text {
        font-size: 13px;
        letter-spacing: -0.52px;
        line-height: 1.4;
    }

    .form-body {
        gap: 20px;
    }

    .form-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
    }

    .form-label {
        width: 100%;
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    .form-input {
        height: 48px;
        padding: 0 16px;
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    .form-textarea {
        min-height: 100px;
        padding: 12px 16px;
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    .form-row--vertical {
        gap: 8px;
    }

    .form-checkbox-group {
        width: 100%;
        gap: 12px;
        min-height: auto;
    }

    /* Grades Table */
    .grades-table-header {
        grid-template-columns: 80px 1fr 1fr;
    }

    .grades-table-row {
        grid-template-columns: 80px 1fr 1fr;
    }

    .grades-table-cell {
        padding: 10px 8px;
    }

    .grades-table-cell--header {
        font-size: 13px;
        letter-spacing: -0.52px;
    }

    .grades-table-cell--label {
        font-size: 13px;
        letter-spacing: -0.52px;
    }

    .grades-input {
        max-width: 100%;
        height: 40px;
        padding: 0 12px;
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    /* Teachers */
    .teachers-limit-notice {
        font-size: 12px;
        letter-spacing: -0.48px;
    }

    .teachers-checkboxes {
        gap: 10px;
        min-height: auto;
    }

    .optional {
        font-size: 12px;
    }

    /* Modal Actions */
    .modal-actions {
        flex-direction: row;
        gap: 12px;
        width: 100%;
    }
}
</style>

