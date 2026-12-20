<script setup lang="ts">
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'

type StatusType = 'success' | 'warning' | 'info' | 'neutral' | 'destructive' | 'default'

interface StatusConfig {
  label: string
  type: StatusType
}

const props = defineProps<{
  status: string
  label?: string
  type?: StatusType
}>()

const statusMap: Record<string, StatusConfig> = {
  // User status
  active: { label: '활성', type: 'success' },
  inactive: { label: '비활성', type: 'neutral' },
  suspended: { label: '정지', type: 'destructive' },

  // Instructor status
  pending: { label: '대기중', type: 'warning' },
  approved: { label: '승인', type: 'success' },
  rejected: { label: '반려', type: 'destructive' },
  verified: { label: '인증됨', type: 'success' },

  // Settlement status
  paid: { label: '지급완료', type: 'success' },
  on_hold: { label: '보류', type: 'warning' },

  // Refund status
  completed: { label: '완료', type: 'success' },
  processing: { label: '처리중', type: 'info' },

  // Coupon status
  valid: { label: '유효', type: 'success' },
  expired: { label: '만료', type: 'neutral' },

  // Report status
  reported: { label: '신고됨', type: 'destructive' },
  resolved: { label: '처리완료', type: 'success' },
  hidden: { label: '숨김', type: 'warning' }
}

const badgeVariant = computed(() => {
  const mappedStatus = statusMap[props.status]
  return mappedStatus ? mappedStatus.type : (props.type || 'default')
})

const displayLabel = computed(() => {
  if (props.label) return props.label
  const mappedStatus = statusMap[props.status]
  return mappedStatus ? mappedStatus.label : props.status
})
</script>

<template>
  <Badge :variant="badgeVariant">
    {{ displayLabel }}
  </Badge>
</template>
