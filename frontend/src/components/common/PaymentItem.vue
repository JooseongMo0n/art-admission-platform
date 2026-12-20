<template>
    <div class="payment-item">
        <div class="payment-item__header">
            <h3 class="payment-item__status">{{ status }}</h3>
        </div>
        <div class="payment-item__content" :class="{ 'payment-item__content--no-thumbnail': !thumbnail }">
            <div v-if="thumbnail" class="payment-item__thumbnail">
                <img :src="thumbnail" :alt="title" />
            </div>
            <div class="payment-item__details">
                <div class="payment-item__info">
                    <p class="payment-item__date">{{ orderDate }} 주문</p>
                    <h4 class="payment-item__title">{{ title }}</h4>
                    <div class="payment-item__price-info">
                        <span class="price-label">결제금액</span>
                        <span class="price-value">{{ formattedPrice }}</span>
                    </div>
                    <div class="payment-item__detail-box">
                        <div class="detail-row">
                            <span class="detail-label">결제수단</span>
                            <span class="detail-value">{{ paymentMethod }}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">결제일</span>
                            <span class="detail-value">{{ paymentDate }}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">이용기한</span>
                            <span class="detail-value">{{ usagePeriod }}</span>
                        </div>
                    </div>
                </div>
                <div class="payment-item__actions">
                    <Button
                        :padding="'7px 18px'"
                        :fontSize="16"
                        :fontWeight="600"
                        :textColor="'#1144FF'"
                        :backgroundColor="'#E3E9FF'"
                        :borderRadius="'6px'"
                        class="action-button"
                        @click="$emit('view-receipt')"
                    >
                        영수증보기
                    </Button>
                    <!-- 환불 처리 중 (processing) -->
                    <Button
                        v-if="refundStatus === 'processing' || refundStatus === 'requested' || refundStatus === 'approved'"
                        :padding="'7px 18px'"
                        :fontSize="16"
                        :fontWeight="600"
                        :textColor="'#FF9500'"
                        :backgroundColor="'#FFFFFF'"
                        :borderStyle="'solid'"
                        :borderWidth="'1px'"
                        :borderColor="'#FF9500'"
                        :borderRadius="'6px'"
                        class="action-button"
                        disabled
                    >
                        환불 처리 중
                    </Button>
                    <!-- 반려됨 -->
                    <Button
                        v-else-if="refundStatus === 'rejected'"
                        :padding="'7px 18px'"
                        :fontSize="16"
                        :fontWeight="600"
                        :textColor="'#E85555'"
                        :backgroundColor="'#FFFFFF'"
                        :borderStyle="'solid'"
                        :borderWidth="'1px'"
                        :borderColor="'#E85555'"
                        :borderRadius="'6px'"
                        class="action-button"
                        disabled
                    >
                        반려됨
                    </Button>
                    <!-- 환불요청 (환불완료 상태가 아닐 때만) -->
                    <Button
                        v-else-if="!isRefunded"
                        :padding="'7px 18px'"
                        :fontSize="16"
                        :fontWeight="600"
                        :textColor="'#1144FF'"
                        :backgroundColor="'#FFFFFF'"
                        :borderStyle="'solid'"
                        :borderWidth="'1px'"
                        :borderColor="'#1144FF'"
                        :borderRadius="'6px'"
                        class="action-button"
                        @click="$emit('refund-request')"
                    >
                        환불요청
                    </Button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import Button from './Button.vue'

const props = defineProps({
    status: {
        type: String,
        required: true
    },
    thumbnail: {
        type: String,
        default: ''
    },
    orderDate: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    price: {
        type: [Number, String],
        required: true
    },
    paymentMethod: {
        type: String,
        required: true
    },
    paymentDate: {
        type: String,
        required: true
    },
    usagePeriod: {
        type: String,
        required: true
    },
    refundable: {
        type: Boolean,
        default: false
    },
    refundStatus: {
        type: String,
        default: ''
    }
})

defineEmits(['view-receipt', 'refund-request'])

const formattedPrice = computed(() => {
    if (typeof props.price === 'string') {
        return props.price
    }
    return props.price.toLocaleString() + '원'
})

// 환불완료 상태인지 확인
const isRefunded = computed(() => {
    return props.status === '환불완료' || props.refundStatus === 'completed'
})
</script>

<style scoped>
.payment-item {
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.payment-item__header {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.payment-item__status {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
}

.payment-item__content {
  display: flex;
  gap: 20px;
}

.payment-item__content--no-thumbnail {
  flex-direction: column;
}

.payment-item__thumbnail {
  width: 160px;
  height: 160px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.payment-item__thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.payment-item__details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-self: stretch;
}

.payment-item__info {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.payment-item__date {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.6px;
  color: #8A8A8A;
  margin: 0;
}

.payment-item__title {
  font-size: 20px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0;
}

.payment-item__price-info {
  display: flex;
  gap: 4px;
  align-items: center;
}

.price-label {
  font-size: 15px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.6px;
  color: #8A8A8A;
}

.price-value {
  font-size: 20px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
}

.payment-item__detail-box {
  background-color: #F7F8FB;
  padding: 20px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex-shrink: 0;
  width: 100%;
}

.detail-row {
  display: flex;
  gap: 4px;
  align-items: center;
}

.detail-label {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #8A8A8A;
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #0F0F0F;
}

.payment-item__actions {
  display: flex;
  gap: 10px;
}

.action-button {
  width: 138px;
  height: 40px;
  flex-shrink: 0;
}

@media (max-width: 768px) {
    .payment-item {
        padding: 24px;
    }

    .payment-item__content {
        flex-direction: column;
    }

    .payment-item__thumbnail {
        width: 100%;
        height: 160px;
    }

    .payment-item__details {
        gap: 10px;
    }

    .action-button {
        flex: 1;
    }
}
</style>
