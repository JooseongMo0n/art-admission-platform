<template>
    <div class="instructor-card" @click="goToDetail">
        <div class="instructor-card__thumbnail" :style="{ backgroundColor: bgColor }">
            <img :src="image" alt="Instructor" class="instructor-card__image" />
            <div class="instructor-card__text-overlay">
                <p class="instructor-card__subtitle">{{ subtitle }}</p>
                <h3 class="instructor-card__title" :style="{ color: titleColor }">
                    {{ titleLine1 }}
                </h3>
            </div>
        </div>
        <div class="instructor-card__info">
            <div class="instructor-card__name-row">
                <span class="instructor-card__label">강사</span>
                <!-- 계약 강사 체크 뱃지 (instructor는 모두 계약 강사) -->
                <svg class="instructor-card__verified-badge" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8.32806 0.609633C8.70927 0.263777 9.29074 0.263778 9.67194 0.609634L11.1601 1.95977C11.3539 2.13568 11.6091 2.22854 11.8707 2.21841L13.8785 2.14069C14.3928 2.12078 14.8383 2.49455 14.908 3.00452L15.1801 4.99533C15.2155 5.25471 15.3513 5.48984 15.5582 5.65024L17.1462 6.8813C17.553 7.19665 17.654 7.76929 17.3796 8.20476L16.3084 9.90472C16.1688 10.1262 16.1216 10.3936 16.177 10.6495L16.6022 12.6133C16.7112 13.1163 16.4204 13.6199 15.9303 13.7771L14.017 14.3908C13.7677 14.4707 13.5597 14.6453 13.4377 14.8769L12.5011 16.6545C12.2612 17.1099 11.7148 17.3088 11.2383 17.1142L9.37811 16.3544C9.13575 16.2554 8.86425 16.2554 8.62189 16.3544L6.76174 17.1142C6.28524 17.3088 5.73883 17.1099 5.49891 16.6545L4.56231 14.8769C4.44028 14.6453 4.23229 14.4707 3.98301 14.3908L2.0697 13.7771C1.57958 13.6199 1.28884 13.1163 1.39776 12.6133L1.82296 10.6495C1.87835 10.3936 1.83121 10.1262 1.69164 9.90472L0.620422 8.20476C0.346015 7.76929 0.446987 7.19665 0.853784 6.8813L2.44182 5.65024C2.64872 5.48984 2.78448 5.25471 2.81993 4.99533L3.09204 3.00452C3.16175 2.49455 3.60718 2.12078 4.12151 2.14069L6.12933 2.21841C6.39092 2.22854 6.64606 2.13568 6.83994 1.95977L8.32806 0.609633Z" fill="#59D08B"/>
                    <path d="M5 8.75L7.81081 12L13 6" stroke="white" stroke-width="2"/>
                </svg>
                <span class="instructor-card__name">{{ name }}</span>
            </div>
            <p class="instructor-card__description">{{ description }}</p>
            <div class="instructor-card__tags">
                <span v-for="tag in tags" :key="tag" class="instructor-card__tag">{{ tag }}</span>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const props = defineProps({
    id: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    bgColor: {
        type: String,
        required: true
    },
    subtitle: {
        type: String,
        required: true
    },
    titleLine1: {
        type: String,
        required: true
    },
    titleLine2: {
        type: String,
        required: true
    },
    titleColor: {
        type: String,
        default: '#FFFFFF'
    },
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    tags: {
        type: Array,
        default: () => []
    }
})

const goToDetail = () => {
    router.push(`/user-info/instructor/${props.id}`)
}
</script>

<style scoped>
.instructor-card {
    width: 100%;
    height: 100%;
    border-radius: 20px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    cursor: pointer;
}

.instructor-card__thumbnail {
    height: 170px;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
}

.instructor-card__image {
    position: absolute;
    left: 67px;
    top: 6px;
    width: 339px;
    height: 226px;
    object-fit: cover;
    object-position: center;
    max-width: none;
    pointer-events: none;
}

.instructor-card__text-overlay {
    position: absolute;
    top: 30px;
    left: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    color: white;
    width: 147px;
    z-index: 1;
}

.instructor-card__subtitle {
    font-size: 16px;
    font-weight: 200;
    line-height: 1;
    letter-spacing: -0.64px;
    margin: 0;
}

.instructor-card__title {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -1.44px;
    margin: 0;
}

.instructor-card__info {
    background-color: #F7F8FB;
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
}

.instructor-card__name-row {
    display: flex;
    align-items: center;
    gap: 6px;
}

.instructor-card__label {
    font-size: 16px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.64px;
    color: #0F0F0F;
}

.instructor-card__verified-badge {
    flex-shrink: 0;
}

.instructor-card__name {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.6;
    letter-spacing: -0.8px;
    color: #0F0F0F;
}

.instructor-card__description {
    font-size: 14px;
    font-weight: 400;
    line-height: 1.6;
    letter-spacing: -0.56px;
    color: #8A8A8A;
    margin: 0;
}

.instructor-card__tags {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
}

.instructor-card__tag {
    background-color: #EAEAEA;
    border-radius: 6px;
    padding: 7px 12px;
    font-size: 16px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #585858;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .instructor-card {
        width: 100%;
        border-radius: 8px;
    }

    .instructor-card__thumbnail {
        height: 120px;
    }

    .instructor-card__image {
        left: 57px;
        top: 18px;
        width: 182px;
        height: 122px;
    }

    .instructor-card__subtitle {
        font-size: 13px;
        letter-spacing: -0.52px;
    }

    .instructor-card__title {
        font-size: 16px;
        letter-spacing: -0.96px;
    }

    .instructor-card__info {
        padding: 12px;
        gap: 4px;
    }

    .instructor-card__label {
        font-size: 12px;
        letter-spacing: -0.48px;
    }

    .instructor-card__name {
        font-size: 15px;
        letter-spacing: -0.6px;
    }

    .instructor-card__description {
        font-size: 13px;
        letter-spacing: -0.52px;
    }

    .instructor-card__tag {
        padding: 7px 12px;
        font-size: 13px;
        letter-spacing: -0.52px;
    }
}
</style>
