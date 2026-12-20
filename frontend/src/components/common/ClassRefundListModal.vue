<template>
  <Modal :show="isOpen" :title="`환불 내역 - ${className}`" max-width="1000px" :show-footer="false" @close="isOpen = false">
    <div class="refund-management-modal">
      <!-- 테이블 -->
      <div class="table-wrapper">
        <div class="table-container">
          <table class="management-table">
            <thead>
              <tr>
                <th>환불 일자</th>
                <th>학생명</th>
                <th>진행 횟수</th>
                <th>환불 횟수</th>
                <th>환불 금액</th>
                <th>환불 사유</th>
                <th>처리상태</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="refunds.length === 0">
                <td colspan="7" class="empty-cell">환불 내역이 없습니다.</td>
              </tr>
              <tr v-for="refund in refunds" :key="refund.id">
                <td>{{ refund.date }}</td>
                <td>{{ refund.studentName }}</td>
                <td>{{ refund.progress }}/{{ refund.totalSessions }}</td>
                <td>{{ refund.refundCount }}</td>
                <td>{{ formatAmount(refund.amount) }}원</td>
                <td class="refund-reason-text">{{ refund.reason }}</td>
                <td>{{ refund.status }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </Modal>
</template>

<script setup>
import { computed } from 'vue'
import Modal from '@/components/common/Modal.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  className: {
    type: String,
    default: ''
  },
  refunds: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue'])

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const formatAmount = (amount) => {
  if (!amount) return '0'
  return Number(amount).toLocaleString('ko-KR')
}
</script>

<style scoped>
.refund-management-modal {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Table Wrapper */
.table-wrapper {
  overflow-x: auto;
  max-height: 50vh;
}

.table-container {
  min-width: 800px;
}

.management-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.management-table th,
.management-table td {
  padding: 16px 12px;
  text-align: center;
  border-bottom: 1px solid #E8E8E8;
  white-space: nowrap;
}

.management-table th {
  background-color: #F9F9F9;
  font-weight: 600;
  color: #0F0F0F;
  border-top: 2px solid #B1B5BE;
}

.management-table td {
  color: #0F0F0F;
}

.empty-cell {
  text-align: center;
  color: #8A8A8A;
  padding: 40px !important;
}

.refund-reason-text {
  font-weight: 500;
  color: #E85555;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .table-wrapper {
    max-height: 60vh;
  }

  .table-container {
    min-width: 700px;
  }

  .management-table th,
  .management-table td {
    padding: 12px 8px;
    font-size: 13px;
  }
}
</style>
