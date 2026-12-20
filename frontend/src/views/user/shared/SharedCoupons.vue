<script setup>
import { ref, onMounted } from 'vue'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'

// 쿠폰 보관함 상태
const walletCouponCode = ref('')
const walletCouponLoading = ref(false)
const walletCouponError = ref('')
const savedCoupons = ref([])
const couponCounts = ref({ saved: 0, used: 0, expired: 0, total: 0 })

// 쿠폰 보관함 - 목록 조회
const fetchSavedCoupons = async () => {
  try {
    const response = await api.get('/coupons/my')
    if (response.data.success) {
      savedCoupons.value = response.data.data.coupons || []
      couponCounts.value = response.data.data.counts || { saved: 0, used: 0, expired: 0, total: 0 }
    }
  } catch (error) {
    console.error('쿠폰 목록 로딩 실패:', error)
  }
}

// 쿠폰 보관함 - 쿠폰 등록
const handleSaveWalletCoupon = async () => {
  if (!walletCouponCode.value.trim()) {
    walletCouponError.value = '쿠폰 코드를 입력해주세요.'
    return
  }

  walletCouponLoading.value = true
  walletCouponError.value = ''

  try {
    const response = await api.post('/coupons/save', {
      code: walletCouponCode.value.trim()
    })

    if (response.data.success) {
      walletCouponCode.value = ''
      await fetchSavedCoupons()
      alert('쿠폰이 보관함에 저장되었습니다!')
    }
  } catch (error) {
    console.error('쿠폰 저장 실패:', error)
    walletCouponError.value = error.response?.data?.message || '쿠폰 저장에 실패했습니다.'
  } finally {
    walletCouponLoading.value = false
  }
}

// 쿠폰 보관함 - 쿠폰 삭제
const handleDeleteCoupon = async (userCouponId) => {
  if (!confirm('이 쿠폰을 보관함에서 삭제하시겠습니까?')) return

  try {
    const response = await api.delete(`/coupons/my/${userCouponId}`)
    if (response.data.success) {
      await fetchSavedCoupons()
    }
  } catch (error) {
    console.error('쿠폰 삭제 실패:', error)
    alert(error.response?.data?.message || '쿠폰 삭제에 실패했습니다.')
  }
}

// 날짜 포맷
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

// 쿠폰 할인 금액 표시 포맷
const formatDiscount = (coupon) => {
  if (coupon.discountType === 'percentage') {
    const maxText = coupon.maxDiscountAmount ? ` (최대 ${coupon.maxDiscountAmount.toLocaleString()}원)` : ''
    return `-${coupon.discountValue}%${maxText}`
  }
  return `-${coupon.discountValue.toLocaleString()}원`
}

// 쿠폰 상태 텍스트
const getCouponStatusText = (status) => {
  const statusMap = {
    saved: '사용가능',
    used: '사용완료',
    expired: '기간만료'
  }
  return statusMap[status] || status
}

// 쿠폰 상태 클래스
const getCouponStatusClass = (status) => {
  const classMap = {
    saved: 'coupon-status--available',
    used: 'coupon-status--used',
    expired: 'coupon-status--expired'
  }
  return classMap[status] || ''
}

// 쿠폰 적용 타입 텍스트
const getCouponTypeText = (applicableType) => {
  const typeMap = {
    credit_pack: '이용권',
    consulting: '컨설팅',
    all: '전체'
  }
  return typeMap[applicableType] || '전체'
}

// 쿠폰 적용 타입 클래스
const getCouponTypeClass = (applicableType) => {
  const classMap = {
    credit_pack: 'coupon-type--credit',
    consulting: 'coupon-type--consulting',
    all: 'coupon-type--all'
  }
  return classMap[applicableType] || 'coupon-type--all'
}

onMounted(() => {
  fetchSavedCoupons()
})
</script>

<template>
  <div class="my-coupons-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">쿠폰 보관함</h2>
    </div>

    <!-- 쿠폰 통계 -->
    <div class="coupon-stats">
      <div class="coupon-stat-item">
        <span class="coupon-stat-label">사용 가능</span>
        <span class="coupon-stat-value coupon-stat-value--available">{{ couponCounts.saved }}</span>
      </div>
      <div class="coupon-stat-item">
        <span class="coupon-stat-label">기간 만료</span>
        <span class="coupon-stat-value">{{ couponCounts.expired }}</span>
      </div>
    </div>

    <!-- 쿠폰 등록 입력 -->
    <div class="coupon-register-box">
      <div class="coupon-register-input-wrapper">
        <input
          type="text"
          v-model="walletCouponCode"
          class="coupon-register-input"
          placeholder="쿠폰 코드를 입력해주세요"
          @keyup.enter="handleSaveWalletCoupon"
        />
        <Button
          padding="10px 24px"
          :fontSize="16"
          :fontWeight="600"
          :textColor="'#FFFFFF'"
          :backgroundColor="'#1144FF'"
          :borderRadius="'6px'"
          :disabled="walletCouponLoading"
          @click="handleSaveWalletCoupon"
        >
          {{ walletCouponLoading ? '등록 중...' : '등록' }}
        </Button>
      </div>
      <p v-if="walletCouponError" class="coupon-register-error">{{ walletCouponError }}</p>
    </div>

    <!-- 저장된 쿠폰 목록 -->
    <div class="coupon-list-header">
      <span class="coupon-list-title">저장된 쿠폰 ({{ couponCounts.saved }}개)</span>
    </div>

    <div v-if="savedCoupons.length === 0" class="coupon-empty-state">
      <p>저장된 쿠폰이 없습니다.</p>
    </div>

    <div v-else class="coupon-list">
      <div
        v-for="item in savedCoupons"
        :key="item.id"
        class="coupon-card"
        :class="{ 'coupon-card--disabled': item.status !== 'saved' }"
      >
        <div class="coupon-card__header">
          <div class="coupon-card__name-row">
            <span class="coupon-card__name">{{ item.coupon.name }}</span>
            <span class="coupon-card__type" :class="getCouponTypeClass(item.coupon.applicableType)">
              {{ getCouponTypeText(item.coupon.applicableType) }}
            </span>
          </div>
          <span class="coupon-card__status" :class="getCouponStatusClass(item.status)">
            {{ getCouponStatusText(item.status) }}
          </span>
        </div>
        <div class="coupon-card__discount">
          {{ formatDiscount(item.coupon) }}
        </div>
        <div class="coupon-card__footer">
          <span class="coupon-card__expiry">
            {{ item.coupon.expiresAt ? formatDate(item.coupon.expiresAt) + '까지' : '기간 제한 없음' }}
          </span>
          <button
            v-if="item.status === 'saved'"
            class="coupon-card__delete"
            @click="handleDeleteCoupon(item.id)"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-coupons-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Page Header */
.page-header {
  padding: 20px 0;
  border-bottom: 1px solid #E8E8E8;
}

.page-header__title {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -1.44px;
  color: #0F0F0F;
  margin: 0;
}

/* 쿠폰 통계 */
.coupon-stats {
  display: flex;
  gap: 20px;
  padding: 24px;
  background-color: #F7F8FB;
  border-radius: 12px;
}

.coupon-stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.coupon-stat-label {
  font-size: 16px;
  font-weight: 500;
  color: #8A8A8A;
}

.coupon-stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #8A8A8A;
}

.coupon-stat-value--available {
  color: #1144FF;
}

/* 쿠폰 등록 */
.coupon-register-box {
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
}

.coupon-register-input-wrapper {
  display: flex;
  gap: 10px;
  align-items: center;
}

.coupon-register-input {
  flex: 1;
  height: 48px;
  padding: 0 16px;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  color: #0F0F0F;
  background-color: #FFFFFF;
  outline: none;
  transition: border-color 0.2s ease;
}

.coupon-register-input:focus {
  border-color: #1144FF;
}

.coupon-register-input::placeholder {
  color: #8A8A8A;
}

.coupon-register-error {
  margin: 10px 0 0 0;
  font-size: 14px;
  font-weight: 500;
  color: #E85555;
}

/* 쿠폰 목록 헤더 */
.coupon-list-header {
  padding: 10px 0;
}

.coupon-list-title {
  font-size: 18px;
  font-weight: 600;
  color: #0F0F0F;
}

/* 빈 상태 */
.coupon-empty-state {
  text-align: center;
  padding: 60px 20px;
  background-color: #F7F8FB;
  border-radius: 12px;
}

.coupon-empty-state p {
  font-size: 16px;
  font-weight: 500;
  color: #8A8A8A;
  margin: 0;
}

/* 쿠폰 리스트 */
.coupon-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.coupon-card {
  background-color: #FFFFFF;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.2s ease;
}

.coupon-card:hover {
  border-color: #1144FF;
  box-shadow: 0 2px 8px rgba(17, 68, 255, 0.1);
}

.coupon-card--disabled {
  background-color: #F5F5F5;
  opacity: 0.7;
}

.coupon-card--disabled:hover {
  border-color: #E8E8E8;
  box-shadow: none;
}

.coupon-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.coupon-card__name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.coupon-card__name {
  font-size: 18px;
  font-weight: 600;
  color: #0F0F0F;
}

.coupon-card__type {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 4px;
}

.coupon-type--credit {
  background-color: #FFF3E0;
  color: #E65100;
}

.coupon-type--consulting {
  background-color: #E8F5E9;
  color: #2E7D32;
}

.coupon-type--all {
  background-color: #F3E5F5;
  color: #7B1FA2;
}

.coupon-card__status {
  font-size: 14px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
}

.coupon-status--available {
  background-color: #E3E9FF;
  color: #1144FF;
}

.coupon-status--used {
  background-color: #F0F0F0;
  color: #8A8A8A;
}

.coupon-status--expired {
  background-color: #FFE8E8;
  color: #E85555;
}

.coupon-card__discount {
  font-size: 24px;
  font-weight: 700;
  color: #1144FF;
  margin-bottom: 12px;
}

.coupon-card--disabled .coupon-card__discount {
  color: #8A8A8A;
}

.coupon-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.coupon-card__expiry {
  font-size: 14px;
  font-weight: 400;
  color: #8A8A8A;
}

.coupon-card__delete {
  background: none;
  border: none;
  font-size: 14px;
  font-weight: 500;
  color: #E85555;
  cursor: pointer;
  padding: 4px 8px;
}

.coupon-card__delete:hover {
  text-decoration: underline;
}
</style>
