<template>
  <section class="instructors-section">
    <div v-if="loading" class="loading-state">로딩 중...</div>

    <template v-else-if="instructors.length > 0">
      <div class="instructors-grid">
        <InstructorCard
          v-for="instructor in instructors"
          :key="instructor.id"
          :id="instructor.id"
          :image="instructor.image"
          :bg-color="instructor.bgColor"
          :subtitle="instructor.subtitle"
          :title-line1="instructor.titleLine1"
          :title-color="instructor.titleColor"
          :name="instructor.name"
          :description="instructor.description"
          :tags="instructor.tags"
        />
      </div>

      <!-- Pagination -->
      <Pagination
        v-model:currentPage="currentPage"
        :totalPages="totalPages"
        :maxVisible="10"
      />
    </template>

    <div v-else class="empty-state">등록된 강사가 없습니다.</div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import Pagination from "@/components/common/Pagination.vue";
import InstructorCard from "@/components/common/InstructorCard.vue";
import api from "@/utils/api";

const route = useRoute();
const currentPage = ref(1);
const totalPages = ref(1);
const loading = ref(true);
const instructors = ref([]);

const defaultImage = new URL(
  "@/assets/placeholder.svg",
  import.meta.url,
).href;
const bgColors = ["#C8A37D", "#6A5CA8", "#C56469", "#5A8F7B", "#7B8FA8"];

const fetchInstructors = async () => {
  loading.value = true;
  try {
    const classId = route.params.id;
    const response = await api.get(`/classes/${classId}/instructors`);
    const data = response.data.data || [];

    // 프론트엔드 형식에 맞게 변환
    instructors.value = data.map((inst, index) => ({
      id: inst.id,
      image: inst.profileImage || defaultImage,
      bgColor: bgColors[index % bgColors.length],
      subtitle: inst.cardTitleLine1 || inst.expertise?.[0] || "전문 강사",
      titleLine1: inst.cardTitleLine2 || "합격을 이끄는",
      titleLine2: `${inst.name || inst.displayName} 강사`,
      titleColor: "#FFFFFF",
      name: inst.name || inst.displayName,
      description:
        inst.bio || "수년간 쌓아온 노하우로 합격의 길로 이끌겠습니다.",
      tags: inst.teachingStyles?.map((s) => `#${s}`) || ["#컨설팅"],
    }));

    totalPages.value = Math.ceil(instructors.value.length / 10) || 1;
  } catch (error) {
    console.error("강사 목록 로딩 실패:", error);
    instructors.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchInstructors();
});
</script>

<style scoped>
.instructors-section {
    width: 100%;
    padding: 40px 0 0 0;
}

.instructors-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 50px;
    margin-bottom: 120px;
}

.loading-state,
.empty-state {
    text-align: center;
    padding: 80px 20px;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    color: #8A8A8A;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .instructors-section {
        padding: 40px 0 0 0;
    }

    .instructors-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
        width: 100%;
        margin-bottom: 40px;
    }

    .pagination {
        display: none;
    }
}
</style>
