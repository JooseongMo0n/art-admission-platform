<template>
  <div class="terms-page">
    <div class="terms-container">
      <h1 class="terms-title">이용약관</h1>
      <div class="terms-content" v-html="content"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from "vue";
import { useRoute } from "vue-router";
import api from "@/utils/api";

const route = useRoute();
const content = ref("<p>이용약관 내용을 불러오는 중...</p>");

const scrollToHash = () => {
  if (route.hash) {
    nextTick(() => {
      const element = document.querySelector(route.hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    });
  }
};

onMounted(async () => {
  try {
    const res = await api.get("/site-settings/terms");
    if (res.data.success && res.data.data?.content) {
      content.value = res.data.data.content;
      // 콘텐츠 로드 후 해시로 스크롤
      setTimeout(scrollToHash, 200);
    } else {
      content.value = "<p>이용약관 내용이 등록되지 않았습니다.</p>";
    }
  } catch (error) {
    content.value = "<p>이용약관 내용을 불러올 수 없습니다.</p>";
  }
});
</script>

<style scoped>
.terms-page {
  min-height: 100vh;
  background-color: #f8f9fa;
  padding: 4rem 1.5rem;
}

.terms-container {
  max-width: 50rem;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 1rem;
  padding: 3rem;
  box-shadow: 0 0.125rem 0.5rem rgba(0, 0, 0, 0.05);
}

.terms-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #1144ff;
}

.terms-content {
  font-size: 1rem;
  line-height: 1.8;
  color: #3a3a3a;
}

.terms-content :deep(h2) {
  font-size: 1.25rem;
  font-weight: 600;
  margin-top: 2rem;
  margin-bottom: 1rem;
  color: #1a1a1a;
}

.terms-content :deep(p) {
  margin-bottom: 1rem;
}

.terms-content :deep(ul) {
  margin-left: 1.5rem;
  margin-bottom: 1rem;
  list-style-type: disc;
  padding-left: 1rem;
}

.terms-content :deep(ol) {
  margin-left: 1.5rem;
  margin-bottom: 1rem;
  list-style-type: decimal;
  padding-left: 1rem;
}

.terms-content :deep(li) {
  margin-bottom: 0.5rem;
  display: list-item;
}

/* 테이블 스타일 */
.terms-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1.5rem 0;
}

.terms-content :deep(table td),
.terms-content :deep(table th) {
  border: 1px solid #ddd;
  padding: 0.75rem 1rem;
  text-align: left;
  vertical-align: top;
}

.terms-content :deep(table tr:first-child td) {
  background-color: #f8f9fa;
  font-weight: 600;
}

/* 해시 스크롤 시 헤더 높이만큼 여백 */
.terms-content :deep([id]) {
  scroll-margin-top: calc(129px + 20px);
}
</style>
