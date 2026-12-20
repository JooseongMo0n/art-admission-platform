<script setup>
import { watch, computed } from 'vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  showHeader: {
    type: Boolean,
    default: true
  },
  showCloseButton: {
    type: Boolean,
    default: true
  },
  confirmText: {
    type: String,
    default: '확인'
  },
  cancelText: {
    type: String,
    default: '취소'
  },
  showCancel: {
    type: Boolean,
    default: true
  },
  showConfirm: {
    type: Boolean,
    default: true
  },
  showFooter: {
    type: Boolean,
    default: true
  },
  confirmDisabled: {
    type: Boolean,
    default: false
  },
  confirmLoading: {
    type: Boolean,
    default: false
  },
  maxWidth: {
    type: String,
    default: '400px'
  },
  padding: {
    type: String,
    default: '24px'
  },
  zIndex: {
    type: Number,
    default: 1000
  },
  variant: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'success', 'centered'].includes(value)
  }
})

const emit = defineEmits(['close', 'confirm', 'cancel'])

const handleClose = () => {
  emit('close')
}

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
  handleClose()
}

// body scroll lock
watch(() => props.show, (newVal) => {
  if (newVal) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

// success/centered variant는 CSS에서 padding 처리
const modalStyle = computed(() => {
  const style = { maxWidth: props.maxWidth }
  if (props.variant === 'default') {
    style.padding = props.padding
  }
  return style
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay" :style="{ zIndex }" @click.self="handleClose">
        <div
          class="modal"
          :class="[`modal--${variant}`]"
          :style="modalStyle"
        >
          <!-- Header -->
          <div v-if="showHeader && (title || showCloseButton)" class="modal__header">
            <h3 v-if="title" class="modal__title">{{ title }}</h3>
            <button v-if="showCloseButton" class="modal__close" @click="handleClose">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6L18 18" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>

          <!-- Content -->
          <div class="modal__content">
            <!-- Success/Centered variant with title inside content -->
            <template v-if="variant === 'success' || variant === 'centered'">
              <p v-if="title" class="modal__content-title">{{ title }}</p>
              <p v-if="description" class="modal__content-description">{{ description }}</p>
            </template>

            <!-- Default slot for custom content -->
            <slot></slot>
          </div>

          <!-- Footer -->
          <div v-if="showFooter" class="modal__footer">
            <button
              v-if="showCancel"
              class="modal__btn modal__btn--cancel"
              @click="handleCancel"
            >
              {{ cancelText }}
            </button>
            <button
              v-if="showConfirm"
              class="modal__btn modal__btn--confirm"
              :disabled="confirmDisabled || confirmLoading"
              @click="handleConfirm"
            >
              {{ confirmLoading ? '처리 중...' : confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.20);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 4px 4px 8px 0px rgba(0, 0, 0, 0.1);
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.modal--success,
.modal--centered {
  padding: 64px 30px 30px 30px;
  align-items: center;
  gap: 54px;
}

.modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal__title {
  font-size: 24px;
  font-weight: 700;
  color: #0F0F0F;
  margin: 0;
}

.modal__close {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
}

.modal__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal--success .modal__content,
.modal--centered .modal__content {
  align-items: center;
  text-align: center;
}

.modal__content-title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

.modal__content-description {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.64px;
  color: #8A8A8A;
  margin: 0;
}

.modal__footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.modal--success .modal__footer,
.modal--centered .modal__footer {
  width: 100%;
}

.modal__btn {
  flex: 1;
  padding: 16px 18px;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.64px;
  cursor: pointer;
  border: none;
  transition: opacity 0.2s;
}

.modal__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal__btn--cancel {
  background: #FFFFFF;
  border: 1px solid #C2C2C2;
  color: #0F0F0F;
}

.modal__btn--cancel:hover:not(:disabled) {
  background: #F7F8FB;
}

.modal__btn--confirm {
  background: #1144FF;
  color: #FFFFFF;
}

.modal__btn--confirm:hover:not(:disabled) {
  opacity: 0.9;
}

/* Transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal,
.modal-leave-active .modal {
  transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal,
.modal-leave-to .modal {
  transform: scale(0.95);
}
</style>
