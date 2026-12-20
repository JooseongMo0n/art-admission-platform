<template>
    <div class="course-content">
        <p class="course-status">{{ statusLabel }}</p>

        <div class="course-info">
            <div class="course-info__thumbnail">
                <img
                    :src="course.thumbnail || defaultThumbnail"
                    alt="강의 썸네일"
                    @error="(e) => e.target.src = defaultThumbnail"
                />
            </div>
            <div class="course-info__details">
                <p class="course-info__date">{{ formatDate(course.orderedAt) }}</p>
                <h4 class="course-info__title">{{ course.title }}</h4>
                <div class="course-info__price">
                    <span class="price-label">결제금액</span>
                    <span class="price-value">{{ formatPrice(course.paidAmount) }}</span>
                </div>
                <!-- 채팅하기 버튼: matched 상태에서는 비활성화 -->
                <Button
                    v-if="showActions && course.status !== 'matched'"
                    padding="11px 18px"
                    background-color="#FFFFFF"
                    text-color="#1144FF"
                    :font-size="16"
                    :font-weight="600"
                    border-radius="6px"
                    border-style="solid"
                    border-width="1px"
                    border-color="#1144FF"
                    class="chat-button-wrapper"
                    @click="$emit('chat', course.bookingId)"
                >
                    채팅하기
                </Button>
                <!-- matched 상태: 비활성화된 채팅 버튼 -->
                <Button
                    v-if="showActions && course.status === 'matched'"
                    padding="11px 18px"
                    background-color="#E8E8E8"
                    text-color="#8A8A8A"
                    :font-size="16"
                    :font-weight="600"
                    border-radius="6px"
                    class="chat-button-wrapper"
                    @click="showChatDisabledModal = true"
                >
                    채팅하기
                </Button>
            </div>
        </div>

        <div v-if="showProgress" class="progress-section">
            <div class="progress-section__header">
                <span class="progress-label">진행 상태</span>
                <span class="progress-count">{{ course.completedSessions }}/{{ course.totalSessions }}</span>
            </div>
            <div class="progress-bar">
                <div class="progress-bar__fill" :style="{ width: calcProgress(course.completedSessions, course.totalSessions) + '%' }"></div>
            </div>
        </div>

        <div class="course-meta">
            <div class="meta-row">
                <span class="meta-label">강사</span>
                <span class="meta-value">{{ course.instructorName || '배정 대기중' }}</span>
            </div>
            <div class="meta-row">
                <span class="meta-label">강의 일정</span>
                <span class="meta-value">{{ course.schedule || '협의' }}</span>
            </div>
            <div class="meta-row">
                <span class="meta-label">컨설팅 기간</span>
                <span class="meta-value">{{ course.period || '협의' }}</span>
            </div>
        </div>

        <!-- 수강하기 버튼: 10분 전부터 활성화 -->
        <template v-if="showActions">
            <Button
                v-if="course.canTakeCourse && course.discordLink"
                padding="11px 18px"
                background-color="#1144FF"
                text-color="#FFFFFF"
                :font-size="16"
                :font-weight="600"
                border-radius="6px"
                class="take-course-button-wrapper"
                @click="$emit('take-course', course)"
            >
                수강하기
            </Button>
            <!-- 대기중 버튼: 10분 전이 아닐 때 -->
            <Button
                v-else-if="course.nextSession"
                padding="11px 18px"
                background-color="#E8E8E8"
                text-color="#8A8A8A"
                :font-size="16"
                :font-weight="600"
                border-radius="6px"
                class="take-course-button-wrapper"
                :disabled="true"
            >
                {{ getWaitingText(course) }}
            </Button>
            <!-- 수업 없음 -->
            <Button
                v-else
                padding="11px 18px"
                background-color="#E8E8E8"
                text-color="#8A8A8A"
                :font-size="16"
                :font-weight="600"
                border-radius="6px"
                class="take-course-button-wrapper"
                :disabled="true"
            >
                예정된 수업 없음
            </Button>
        </template>
    </div>

    <!-- 채팅 비활성화 안내 모달 -->
    <Modal
        :show="showChatDisabledModal"
        variant="centered"
        :show-cancel="false"
        :show-header="false"
        confirm-text="확인"
        @close="showChatDisabledModal = false"
        @confirm="showChatDisabledModal = false"
    >
        <p class="chat-modal-message">첫 수업이 끝난 후에 채팅이 가능합니다.</p>
    </Modal>
</template>

<script setup>
import { ref, computed } from 'vue'
import Button from '@/components/common/Button.vue'
import Modal from '@/components/common/Modal.vue'

const showChatDisabledModal = ref(false)

const props = defineProps({
    course: {
        type: Object,
        required: true
    },
    showActions: {
        type: Boolean,
        default: true
    },
    showProgress: {
        type: Boolean,
        default: true
    }
})

defineEmits(['chat', 'take-course'])

// 기본 썸네일
const defaultThumbnail = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="146" viewBox="0 0 200 146"><rect fill="#F7F8FB" width="200" height="146"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#C4C4C4" font-size="14">No Image</text></svg>')

// 상태 라벨
const statusLabels = {
    pending: '강사 매칭 대기중',
    matched: '첫 수업 예정',
    in_progress: '진행중인 수업',
    completed: '수업 완료',
    cancelled: '취소됨',
    wishlist: '찜한 클래스'
}

const statusLabel = computed(() => statusLabels[props.course.status] || props.course.status)

// 날짜 포맷
const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}.${month}.${day} 주문`
}

// 가격 포맷
const formatPrice = (price) => {
    if (!price) return '0원'
    return new Intl.NumberFormat('ko-KR').format(price) + '원'
}

// 진행률 계산
const calcProgress = (completed, total) => {
    if (!total || total === 0) return 0
    return Math.round((completed / total) * 100)
}

// 대기 시간 텍스트
const getWaitingText = (course) => {
    if (!course.nextSession) return '예정된 수업 없음'
    const now = new Date()
    const sessionTime = new Date(course.nextSession.scheduledAt)
    const diff = sessionTime - now

    if (diff <= 0) return '수업 시작'

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (days > 0) return `${days}일 후 수업`
    if (hours > 0) return `${hours}시간 후 수업`
    return `${minutes}분 후 수업`
}
</script>

<style scoped>
.course-content {
    border: 1px solid #E8E8E8;
    border-radius: 12px;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.course-info + .progress-section {
    margin-top: -10px;
}

.course-status {
    font-size: 20px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

.course-info {
    display: flex;
    gap: 20px;
}

.course-info__thumbnail {
    width: 200px;
    height: 146px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;
    background-color: #F7F8FB;
}

.course-info__thumbnail img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.course-info__details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.course-info__date {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #8A8A8A;
    margin: 0;
    text-transform: uppercase;
}

.course-info__title {
    font-size: 20px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

.course-info__price {
    display: flex;
    gap: 4px;
    align-items: center;
}

.price-label {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #8A8A8A;
    text-transform: uppercase;
}

.price-value {
    font-size: 20px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0F0F0F;
    text-transform: uppercase;
}

.chat-button-wrapper {
    width: 138px;
    margin-top: auto;
}

.progress-section {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.progress-section__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.progress-label {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.56px;
    color: #0F0F0F;
    text-transform: uppercase;
}

.progress-count {
    font-size: 13px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.52px;
    color: #8A8A8A;
    text-transform: uppercase;
}

.progress-bar {
    width: 100%;
    height: 10px;
    background-color: #DFE3F4;
    border-radius: 4px;
    overflow: hidden;
}

.progress-bar__fill {
    height: 100%;
    background-color: #345EF8;
    border-radius: 4px;
    transition: width 0.3s ease;
}

.course-meta {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.meta-row {
    display: flex;
    gap: 10px;
    align-items: flex-start;
}

.meta-label {
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #1144FF;
    white-space: nowrap;
}

.meta-value {
    font-size: 18px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #8A8A8A;
}

.take-course-button-wrapper {
    width: 604px;
}

/* 채팅 모달 메시지 */
.chat-modal-message {
    font-size: 16px;
    font-weight: 500;
    line-height: 1.5;
    color: #0F0F0F;
    margin: 0;
    text-align: center;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .course-status {
        display: none;
    }

    .course-content {
        padding: 16px;
        gap: 16px;
        border-radius: 8px;
    }

    .course-info {
        flex-direction: column;
        gap: 20px;
    }

    .course-info__thumbnail {
        width: 100%;
        height: auto;
        aspect-ratio: 200 / 146;
    }

    .course-info__details {
        gap: 8px;
    }

    .course-info__date {
        font-size: 15px;
        letter-spacing: -0.6px;
        line-height: 1.3;
    }

    .course-info__title {
        font-size: 20px;
        letter-spacing: -0.64px;
        line-height: 1.3;
    }

    .price-label {
        font-size: 15px;
        letter-spacing: -0.6px;
        line-height: 1.3;
    }

    .price-value {
        font-size: 20px;
        letter-spacing: -0.8px;
        line-height: 1.3;
    }

    .chat-button-wrapper {
        width: 100%;
        font-size: 16px !important;
        padding: 11px 16px !important;
    }

    .progress-section {
        gap: 8px;
    }

    .progress-label {
        font-size: 14px;
        letter-spacing: -0.56px;
        line-height: 1.3;
    }

    .progress-count {
        font-size: 13px;
        letter-spacing: -0.52px;
        line-height: 1.3;
    }

    .progress-bar {
        height: 10px;
    }

    .course-meta {
        gap: 12px;
    }

    .meta-row {
        gap: 10px;
    }

    .meta-label {
        font-size: 18px;
        letter-spacing: -0.72px;
        align-self: flex-start;
        line-height: 1.5;
    }

    .meta-value {
        font-size: 16px;
        letter-spacing: -0.64px;
        line-height: 1.5;
    }

    .take-course-button-wrapper {
        width: 100%;
        font-size: 15px !important;
        padding: 12px 16px !important;
    }
}
</style>
