<template>
    <div class="pagination">
        <button
            class="pagination-arrow pagination-arrow--prev"
            :disabled="currentPage === 1 || totalPages <= 0"
            @click="$emit('update:currentPage', currentPage - 1)"
        >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
        
        <button 
            v-for="page in visiblePages" 
            :key="page"
            class="pagination-number"
            :class="{ 'pagination-number--active': page === currentPage }"
            @click="$emit('update:currentPage', page)"
        >
            {{ page }}
        </button>
        
        <button
            class="pagination-arrow pagination-arrow--next"
            :disabled="currentPage >= totalPages || totalPages <= 0"
            @click="$emit('update:currentPage', currentPage + 1)"
        >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
    </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
    currentPage: {
        type: Number,
        default: 1
    },
    totalPages: {
        type: Number,
        required: true
    },
    maxVisible: {
        type: Number,
        default: 10
    }
})

const emit = defineEmits(['update:currentPage'])

const isMobile = ref(false)

const checkMobile = () => {
    isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
    checkMobile()
    window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
    window.removeEventListener('resize', checkMobile)
})

const visiblePages = computed(() => {
    const pages = []
    let start = 1
    let end = props.totalPages
    const maxVisiblePages = isMobile.value ? 5 : props.maxVisible

    if (props.totalPages > maxVisiblePages) {
        const half = Math.floor(maxVisiblePages / 2)

        if (props.currentPage <= half) {
            end = maxVisiblePages
        } else if (props.currentPage >= props.totalPages - half) {
            start = props.totalPages - maxVisiblePages + 1
        } else {
            start = props.currentPage - half
            end = props.currentPage + half
        }
    }

    for (let i = start; i <= end; i++) {
        pages.push(i)
    }

    return pages
})
</script>

<style scoped>
.pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.pagination-arrow {
    width: 36px;
    height: 36px;
    border: none;
    background: #F7F8FB;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border-radius: 4px;
}

.pagination-arrow--prev {
    color: #8A8A8A;
}

.pagination-arrow--next {
    color: #8A8A8A;
}

.pagination-arrow:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.pagination-arrow svg {
    width: 24px;
    height: 24px;
}

.pagination-number {
    min-width: 36px;
    height: 36px;
    padding: 0 8px;
    border: none;
    background: #F7F8FB;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 400;
    letter-spacing: -0.64px;
    color: #8A8A8A;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
}

.pagination-number--active {
    background-color: #1144FF;
    color: #FFFFFF;
    font-weight: 600;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .pagination {
        gap: 4px;
        height: 35px;
    }

    .pagination-arrow {
        width: 32px;
        height: 32px;
    }

    .pagination-number {
        min-width: 32px;
        height: 32px;
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    .pagination-number--active {
        background-color: #345EF8;
    }
}
</style>