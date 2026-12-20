<template>
    <div class="class-card" @click="goToDetail">
        <div class="card-thumbnail">
            <img :src="thumbnail" :alt="title" class="card-thumbnail__image" />
            <div class="card-thumbnail__overlay"></div>
            <button class="card-thumbnail__like" @click.stop="toggleLike">
                <img
                    :src="liked ? iconLikeActive : iconLike"
                    alt="like"
                    class="card-thumbnail__like-icon"
                />
            </button>
        </div>
        <div class="card-info">
            <div class="card-label">
                <span v-for="cat in categories" :key="cat.id || cat" class="card-label__text">
                    {{ cat.name || cat }}
                </span>
            </div>
            <h3 class="card-title">{{ title }}</h3>
            <div class="card-tags">
                <span v-for="tag in tags" :key="tag" class="card-tag">#{{ tag }}</span>
            </div>
            <p class="card-price">{{ formattedPrice }}</p>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import iconLike from '@/assets/icons/like-outline.svg'
import iconLikeActive from '@/assets/icons/like-blue.svg'

const router = useRouter()

const props = defineProps({
    id: {
        type: Number,
        required: true
    },
    thumbnail: {
        type: String,
        required: true
    },
    categories: {
        type: Array,
        default: () => []
    },
    title: {
        type: String,
        required: true
    },
    tags: {
        type: Array,
        default: () => []
    },
    price: {
        type: Number,
        default: 0
    },
    liked: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['like'])

const formattedPrice = computed(() => {
    const price = props.price ?? 0
    return price.toLocaleString('ko-KR') + '원'
})

const toggleLike = () => {
    emit('like')
}

const goToDetail = () => {
    router.push({ name: 'consulting-detail', params: { id: props.id } })
}
</script>

<style scoped>
.class-card {
    display: flex;
    flex-direction: column;
    border-radius: 20px;
    cursor: pointer;
    overflow: hidden;
    min-width: 0;
}

/* Card Thumbnail */
.card-thumbnail {
    width: 100%;
    height: 300px;
    border-radius: 18px;
    overflow: hidden;
    position: relative;
}

.card-thumbnail__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 50%;
}

.card-thumbnail__overlay {
    position: absolute;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.2);
    border-radius: 18px;
}

.card-thumbnail__like {
    position: absolute;
    top: 24px;
    right: 24px;
    width: 36px;
    height: 36px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.card-thumbnail__like-icon {
    width: 36px;
    height: 36px;
    transition: transform 0.2s;
}

.card-thumbnail__like:hover .card-thumbnail__like-icon {
    transform: scale(1.15);
}

/* Card Info */
.card-info {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px 0;
    overflow: hidden;
}

.card-label {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 23px;
    overflow: hidden;
    flex-wrap: nowrap;
    max-width: 100%;
}

.card-label__text {
    padding: 5px 14px;
    border-radius: 26px;
    background-color: #E3E9FF;
    font-family: 'Pretendard', sans-serif;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: -0.52px;
    color: #1144FF;
    line-height: 1;
    flex-shrink: 0;
    white-space: nowrap;
}

.card-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.4;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
    height: 67px;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
}

.card-tags {
    display: flex;
    align-items: flex-start;
    gap: 4px;
    height: 30px;
    overflow: hidden;
    flex-wrap: nowrap;
    max-width: 100%;
}

.card-tag {
    padding: 7px 12px;
    border-radius: 6px;
    background-color: #EAEAEA;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #585858;
    flex-shrink: 0;
    white-space: nowrap;
}

.card-price {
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

/* Mobile Responsive */
@media (max-width: 768px) {
    .card-thumbnail {
        height: auto;
        aspect-ratio: 165 / 110;
        border-radius: 8px;
    }

    .card-thumbnail__overlay {
        border-radius: 8px;
    }

    .card-info {
        gap: 4px;
        padding: 10px 0;
    }

    .card-label {
        height: 20px;
    }

    .card-label__text {
        font-size: 12px;
        letter-spacing: -0.48px;
    }

    .card-title {
        font-size: 14px;
        line-height: 1.4;
        letter-spacing: -0.56px;
        height: 40px;
    }

    .card-tags {
        height: 25px;
    }

    .card-tag {
        padding: 5px 8px;
        font-size: 13px;
        letter-spacing: -0.52px;
    }

    .card-price {
        font-size: 20px;
        letter-spacing: -0.8px;
    }
}
</style>
