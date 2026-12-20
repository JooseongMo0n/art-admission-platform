<template>
    <section class="content-section">
        <div v-if="loading" class="loading-state">
            로딩 중...
        </div>

        <template v-else-if="classDetail">
            <div class="content-container">
                <!-- Left: Image -->
                <div class="detail-image">
                    <img :src="classDetail.thumbnail || defaultImage" alt="" class="detail-image__img" />
                </div>

                <!-- Right: Info Box -->
                <div class="detail-info">
                    <div class="detail-info__header">
                        <div class="info-label">
                            <span
                                v-for="cat in (classDetail.categories || [])"
                                :key="cat.id"
                                class="info-label__text"
                            >{{ cat.name }}</span>
                            <span v-if="!classDetail.categories?.length" class="info-label__text">카테고리</span>
                        </div>
                        <h2 class="info-title">{{ classDetail.title }}</h2>
                    </div>

                    <div class="detail-info__body">
                        <div class="info-row">
                            <span class="info-row__label">신청 기간</span>
                            <span class="info-row__value">{{ classDetail.applicationPeriod || '상시 접수' }}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-row__label">교육 시간</span>
                            <span class="info-row__value">{{ classDetail.educationTime || `총 ${classDetail.totalSessions}회, ${classDetail.durationMinutes}분/회` }}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-row__label">교육 장소</span>
                            <span class="info-row__value">{{ classDetail.educationLocation || '온라인 (Discord)' }}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-row__label">교육 대상</span>
                            <span class="info-row__value">{{ classDetail.targetAudience || '고등학생, N수생' }}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-row__label">담당자</span>
                            <span class="info-row__value">{{ classDetail.contactPerson || '교육지원부서' }}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-row__label">교육비</span>
                            <span class="info-row__value">{{ classDetail.priceFormatted || formatPrice(classDetail.price) }} {{ classDetail.vatIncluded ? '(VAT포함)' : '(VAT별도)' }}</span>
                        </div>
                    </div>

                    <div class="detail-info__actions">
                        <button class="action-button action-button--primary" @click="$emit('openModal')">상담하기</button>
                        <button class="action-button action-button--outline" @click="goToPayment">결제하기</button>
                    </div>
                </div>
            </div>

            <!-- Description Section -->
            <div class="description-section">
                <div class="description-container">
                    <!-- 상세 이미지가 있으면 이미지 표시 -->
                    <div v-if="classDetail.detailImageUrl" class="description-content description-content--image">
                        <img :src="classDetail.detailImageUrl" alt="클래스 상세" class="detail-page-image" />
                    </div>
                    <!-- 상세 HTML 콘텐츠가 있으면 HTML 렌더링 -->
                    <div v-else-if="classDetail.detailContent" class="description-content description-content--html" v-html="classDetail.detailContent"></div>
                    <!-- 기본 텍스트 설명 -->
                    <div v-else class="description-content">
                        <p class="description-title">{{ classDetail.description || '과목 설명이 들어갑니다.' }}</p>
                        <p v-if="classDetail.instructor" class="description-subtitle">담당 강사: {{ classDetail.instructor.displayName }}</p>
                    </div>
                </div>
            </div>
        </template>

        <div v-else class="empty-state">
            클래스 정보를 찾을 수 없습니다.
        </div>
    </section>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'

const props = defineProps({
    classDetail: {
        type: Object,
        default: null
    },
    loading: {
        type: Boolean,
        default: false
    }
})

const router = useRouter()
const route = useRoute()

defineEmits(['openModal'])

const defaultImage = new URL('@/assets/placeholder.svg', import.meta.url).href

const formatPrice = (price) => {
    if (!price) return '0원'
    return price.toLocaleString() + '원'
}

const goToPayment = () => {
    router.push({ name: 'consulting-payment', params: { id: route.params.id } })
}
</script>

<style scoped>
/* Content Section */
.content-section {
    width: 100%;
    padding: 40px 0 208px 0;
}

.content-container {
    width: 100%;
    display: flex;
    gap: 60px;
}

/* Detail Image */
.detail-image {
    width: 740px;
    height: 621px;
    flex-shrink: 0;
    border-radius: 20px;
    overflow: hidden;
}

.detail-image__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 50%;
}

/* Detail Info */
.detail-info {
    flex: 1;
    background-color: #FFFFFF;
    border: 1px solid #E8E8E8;
    border-radius: 8px;
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.detail-info__header {
    padding: 20px 0;
    border-bottom: 1px solid #E8E8E8;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .content-section {
        padding: 40px 0 120px 0;
    }

    .content-container {
        flex-direction: column;
        gap: 20px;
    }

    .detail-image {
        width: 100%;
        height: auto;
        aspect-ratio: 740 / 621;
    }

    .detail-info {
        padding: 24px;
    }
}

.info-label {
    display: flex;
    align-items: center;
    gap: 10px;
}

.info-label__text {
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

.info-title {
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

/* Info Body */
.detail-info__body {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.info-row {
    display: flex;
    gap: 40px;
    align-items: flex-start;
    font-family: 'Pretendard', sans-serif;
    font-size: 18px;
    line-height: 2;
    letter-spacing: -0.72px;
}

.info-row__label {
    width: 100px;
    flex-shrink: 0;
    font-weight: 600;
    color: #1144FF;
}

.info-row__value {
    font-weight: 400;
    color: #3A3A3A;
    white-space: pre;
}

/* Action Buttons */
.detail-info__actions {
    padding: 20px 0 0;
    display: flex;
    gap: 10px;
}

.action-button {
    flex: 1;
    height: 54px;
    border-radius: 99px;
    padding: 10px 24px;
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.96px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
}

.action-button--primary {
    background-color: #1144FF;
    color: #FFFFFF;
    border: none;
}

.action-button--primary:hover {
    background-color: #0D35CC;
}

.action-button--outline {
    background-color: transparent;
    color: #1144FF;
    border: 1px solid #1144FF;
}

.action-button--outline:hover {
    background-color: #F7F8FB;
}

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

/* Loading & Empty State */
.loading-state,
.empty-state {
    text-align: center;
    padding: 80px 20px;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    color: #8A8A8A;
}

/* Detail Image Styles */
.description-content--image {
    height: auto;
    padding: 0;
    background-color: transparent;
    border: none;
}

.detail-page-image {
    width: 100%;
    height: auto;
    border-radius: 12px;
    object-fit: contain;
}

.description-content--html {
    height: auto;
    padding: 40px;
    text-align: left;
    align-items: flex-start;
    justify-content: flex-start;
}

.description-content--html img {
    max-width: 100%;
    height: auto;
}
</style>