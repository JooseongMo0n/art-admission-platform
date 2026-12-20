<template>
  <div class="post-item" @click="$emit('click')">
    <!-- Heart Icon -->
    <button
      class="post-item__heart"
      :class="{ 'post-item__heart--active': post.isLiked }"
      @click.stop="$emit('toggle-like')"
    >
      <img v-if="post.isLiked" src="@/assets/icons/like-blue.svg" alt="heart" class="heart-icon" />
      <img v-else src="@/assets/icons/like-outline.svg" alt="heart" class="heart-icon" />
    </button>

    <!-- Thumbnail (조건부 렌더링) -->
    <template v-if="showThumbnail">
      <div v-if="post.thumbnail" class="post-item__thumbnail">
        <img :src="post.thumbnail" alt="thumbnail" />
      </div>
      <div v-else class="post-item__thumbnail post-item__thumbnail--placeholder">
        <span>No Image</span>
      </div>
    </template>

    <!-- Content -->
    <div class="post-item__content">
      <!-- Badge Area -->
      <div class="post-item__badge-area">
        <div v-if="post.isHot" class="post-item__hot-badge">
          HOT
        </div>
      </div>

      <!-- Title -->
      <h3 class="post-item__title">{{ post.title }}</h3>

      <!-- Description -->
      <p class="post-item__description">{{ post.description }}</p>

      <!-- Tags Area -->
      <div class="post-item__tags-area">
        <template v-if="post.tags && post.tags.length > 0">
          <span
            v-for="(tag, index) in post.tags"
            :key="index"
            class="post-item__tag"
          >
            {{ tag }}
          </span>
        </template>
      </div>
    </div>

    <!-- Right Meta Info -->
    <div class="post-item__meta">
      <p class="post-item__meta-text post-item__author" @click.stop="goToAuthorProfile">{{ post.author }}</p>
      <p class="post-item__meta-text">조회수 {{ post.views }}</p>
      <p class="post-item__meta-text">{{ formatDate(post.date) }}</p>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const props = defineProps({
  post: {
    type: Object,
    required: true
  },
  showThumbnail: {
    type: Boolean,
    default: true
  }
})

defineEmits(['click', 'toggle-like'])

// Format date
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\. /g, '.').replace(/\.$/, '')
}

// 작성자 프로필로 이동
const goToAuthorProfile = () => {
  if (!props.post.authorId) return

  const role = props.post.authorRole || 'student'
  let path = '/user-info/student'

  if (role === 'instructor') {
    path = `/user-info/instructor/${props.post.authorId}`
  } else if (role === 'academy') {
    path = `/user-info/academy/${props.post.authorId}`
  } else if (role === 'teacher') {
    path = `/user-info/teacher/${props.post.authorId}`
  } else {
    path = `/user-info/student/${props.post.authorId}`
  }

  router.push(path)
}
</script>

<style scoped>
.post-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid #e8e8e8;
  gap: 10px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.post-item:hover {
  background-color: #f9f9f9;
}

.post-item__heart {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: none;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
  transition: transform 0.2s;
}

.post-item__heart:hover {
  transform: scale(1.1);
}

.post-item__thumbnail {
  width: 154px;
  height: 110px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.post-item__thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.post-item__thumbnail--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f7f7f7;
}

.post-item__thumbnail--placeholder span {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 12px;
  color: #8a8a8a;
}

.post-item__content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  justify-content: center;
  align-self: flex-end;
  flex: 1;
  min-width: 0;
}

.post-item__badge-area {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 21px;
}

.post-item__hot-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  background-color: #e85555;
  border-radius: 99px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #ffffff;
  width: fit-content;
}

.post-item__title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-item__description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #8a8a8a;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-item__tags-area {
  display: flex;
  gap: 10px;
  align-items: center;
  min-height: 23px;
}

.post-item__tag {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 14px;
  background-color: #e6ebff;
  border-radius: 26px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #5f7beb;
}

.post-item__meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 360px;
  flex-shrink: 0;
  gap: 20px;
}

.post-item__meta-text {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
  white-space: nowrap;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-item__meta-text:nth-child(1) {
  width: 120px;
}

.post-item__meta-text:nth-child(2) {
  width: 100px;
}

.post-item__meta-text:nth-child(3) {
  width: 100px;
}

.post-item__author {
  cursor: pointer;
  transition: color 0.2s;
}

.post-item__author:hover {
  color: #1144ff;
  text-decoration: underline;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .post-item {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding: 16px 0;
    align-items: flex-start;
  }

  .post-item__heart {
    position: absolute;
    top: 16px;
    right: 0;
    width: 24px;
    height: 24px;
    z-index: 1;
  }

  .post-item__thumbnail {
    width: 110px;
    height: 110px;
    flex-shrink: 0;
  }

  .post-item__content {
    flex: 1;
    min-width: 0;
    gap: 8px;
    padding-right: 30px;
    overflow: hidden;
  }

  .post-item__meta {
    width: 100%;
    flex-direction: row;
    justify-content: flex-start;
    gap: 10px;
  }

  .post-item__hot-badge {
    padding: 4px 10px;
    font-size: 13px;
    line-height: 1;
    letter-spacing: -0.52px;
    white-space: nowrap;
  }

  .post-item__title {
    font-size: 18px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.72px;
    width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .post-item__description {
    font-size: 14px;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.56px;
    width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .post-item__badge-area {
    min-height: 21px;
  }

  .post-item__tags-area {
    gap: 10px;
    overflow: hidden;
    flex-wrap: nowrap;
    min-height: 23px;
  }

  .post-item__tag {
    padding: 5px 14px;
    font-size: 13px;
    line-height: 1;
    letter-spacing: -0.52px;
    flex-shrink: 0;
  }

  .post-item__meta-text {
    font-size: 16px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.64px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .post-item__meta-text:nth-child(1) {
    width: 80px;
  }

  .post-item__meta-text:nth-child(2) {
    width: 80px;
  }

  .post-item__meta-text:nth-child(3) {
    width: 90px;
  }
}
</style>
