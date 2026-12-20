<template>
    <Teleport to="body">
        <div v-if="modelValue" class="modal-overlay" @click="handleCancel">
            <div class="success-modal" @click.stop>
                <div v-if="imageUrl" class="success-modal__image">
                    <img :src="imageUrl" alt="성공" />
                </div>
                <h2 class="success-modal__title">{{ title }}</h2>
                <p class="success-modal__message">{{ message }}</p>
                <div class="success-modal__buttons">
                    <Button class="success-modal__button success-modal__button--secondary" :padding="'0'" :fontSize="16"
                        :fontWeight="600" :textColor="'#5A5A5A'" :backgroundColor="'#F7F8FB'" :borderStyle="'solid'"
                        :borderWidth="'1px'" :borderColor="'#C2C2C2'" :borderRadius="'6px'" @click="handleCancel">
                        취소
                    </Button>
                    <Button class="success-modal__button success-modal__button--primary" :padding="'0'" :fontSize="16"
                        :fontWeight="600" :textColor="'#FFFFFF'" :backgroundColor="'#1144FF'" :borderRadius="'6px'"
                        @click="handleConfirm">
                        확인
                    </Button>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
import Button from '@/components/common/Button.vue'

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        default: ''
    }
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

const handleConfirm = () => {
    emit('confirm')
    emit('update:modelValue', false)
}

const handleCancel = () => {
    emit('cancel')
    emit('update:modelValue', false)
}
</script>

<style scoped>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.20);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}

.success-modal {
    background: white;
    border-radius: 16px;
    padding: 64px 30px 30px 30px;
    width: 400px;
    max-width: 90%;
    text-align: center;
}

.success-modal__image {
    margin-bottom: 24px;
}

.success-modal__image img {
    width: 160px;
    height: 160px;
    margin: 0 auto;
}

.success-modal__title {
    color: var(--Neutral-Black, #0F0F0F);
    text-align: center;
    font-size: 24px;
    font-weight: 700;
    line-height: 100%;
    letter-spacing: -0.96px;
    margin-bottom: 20px;
}

.success-modal__message {
    color: var(--Neutral-Grey, #8A8A8A);
    text-align: center;
    font-size: 16px;
    font-weight: 500;
    line-height: 140%;
    letter-spacing: -0.64px;
    margin-bottom: 20px;
}

.success-modal__buttons {
    display: flex;
    gap: 12px;
}

.success-modal__button {
    flex: 1;
    height: 48px;
}
</style>