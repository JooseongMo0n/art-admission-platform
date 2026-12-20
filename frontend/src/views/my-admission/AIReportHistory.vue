<template>
  <!-- 읽기 전용 모드가 아닐 때 PageTitle 사용 -->
  <PageTitle
    v-if="!isReadOnly"
    title="AI리포트 히스토리"
    subtitle="AI 분석 결과 히스토리가 담긴 공간입니다.<br>완료된 리포트를 확인하거나 PDF로 다운로드해 비교·활용해보세요."
  />

  <div class="page-wrapper">
    <div class="page-container">
      <!-- Back Button (읽기 전용 모드일 때) -->
      <button v-if="isReadOnly" class="btn-back" @click="goBack">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M15 19L8 12L15 5"
            stroke="#0F0F0F"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        학생 관리로 돌아가기
      </button>

      <!-- Page Header (읽기 전용 모드일 때만) -->
      <div v-if="isReadOnly" class="page-header">
        <h1 class="page-title">{{ userProfile.name }} 학생 AI리포트</h1>
      </div>

      <!-- Profile Section -->
      <div v-if="!loading" class="profile-section">
        <div class="profile-left">
          <div class="profile-avatar">
            <img
              :src="userProfile.profileImage || defaultAvatar"
              alt="프로필"
            />
          </div>
          <div class="profile-info-group">
            <div class="profile-name-group">
              <h3 class="profile-name">{{ userProfile.name }}</h3>
              <img
                src="@/assets/icons/icon-edit.svg"
                alt="수정"
                class="profile-arrow-icon"
                @click="goToProfileEdit"
              />
            </div>
            <div class="profile-label">{{ userProfile.role }}</div>
          </div>
          <div class="profile-school-info">
            <span class="school-item">{{ userProfile.school?.name }}</span>
            <span class="separator"></span>
            <span class="school-item">{{ userProfile.school?.type }}</span>
            <span class="separator"></span>
            <span class="school-item">{{ userProfile.entryYear }}년 입학</span>
            <span class="separator"></span>
            <span class="school-item">{{ userProfile.grade }}학년</span>
          </div>
        </div>
        <div v-if="!isReadOnly" class="profile-actions">
          <button
            class="profile-button profile-button--primary"
            @click="openUploadModal"
          >
            <img
              src="@/assets/icons/icon-upload.svg"
              alt=""
              class="profile-button-icon"
            />
            <span>생기부 PDF 업로드하기</span>
          </button>
        </div>
      </div>

      <!-- Filter Section -->
      <div class="filter-section">
        <div class="tabs">
          <button
            class="tab-button"
            :class="{ 'tab-button--active': activeTab === 'early' }"
            @click="activeTab = 'early'"
          >
            수시 리포트 데이터
          </button>
          <button
            class="tab-button"
            :class="{ 'tab-button--active': activeTab === 'admission' }"
            @click="activeTab = 'admission'"
          >
            정시 리포트 데이터
          </button>
        </div>
        <div class="filter-dropdown" @click="toggleFilter">
          <span class="filter-label">{{ selectedFilter }}</span>
          <img
            src="@/assets/icons/icon-dropdown-gray.svg"
            alt=""
            class="dropdown-icon"
          />
          <div v-if="isFilterOpen" class="filter-menu">
            <div
              class="filter-option"
              :class="{ 'filter-option--active': selectedFilter === '전체' }"
              @click.stop="selectFilter('전체')"
            >
              전체
            </div>
            <div
              class="filter-option"
              @click.stop="selectFilter('무료 리포트')"
            >
              무료 리포트
            </div>
            <div
              class="filter-option"
              @click.stop="selectFilter('유료 리포트')"
            >
              유료 리포트
            </div>
          </div>
        </div>
      </div>

      <!-- Report Cards Grid -->
      <div v-if="loading" class="loading-state">
        <p>로딩 중...</p>
      </div>
      <div v-else-if="reports.length === 0" class="empty-state">
        <p>등록된 AI 리포트가 없습니다.</p>
        <p class="empty-state__sub">
          AI 분석을 시작하여 리포트를 생성해보세요.
        </p>
      </div>
      <div v-else class="report-cards-grid">
        <ReportCard
          v-for="report in reports"
          :key="report.id"
          :title="report.title"
          :type="report.type"
          :badge="report.badge || '수시'"
          :is-pinned="report.isPinned"
          :analysis-date="report.date"
          :university-label="report.university"
          :rank="report.rank"
          :is-subscribed="report.isSubscribed"
          :is-download-active="report.isDownloadActive"
          :report-type="report.reportType"
          :status="report.status"
          :pdf-status="report.pdfStatus"
          :pdf-downloading="downloadingReportId === report.id"
          :cardWidth="'393px'"
          @download="handleDownloadPDF(report)"
          @view="handleViewReport(report)"
          @chat="handleOpenChat(report)"
          @pin="handleTogglePin(report)"
        />
      </div>

      <!-- Pagination -->
      <Pagination v-model:currentPage="currentPage" :totalPages="totalPages" />
    </div>

    <!-- AI Chat Modal -->
    <AIChatModal
      v-model="showAIChatModal"
      :report-id="selectedReportId"
      @close="showAIChatModal = false"
    />

    <!-- 업로드 모달 -->
    <RecordUploadModal
      :isOpen="isUploadModalOpen"
      @close="closeUploadModal"
      @save="handleUploadSave"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import api from "@/utils/api";
import ReportCard from "@/components/report/ReportCard.vue";
import Pagination from "@/components/common/Pagination.vue";
import AIChatModal from "@/components/chat/AIChatModal.vue";
import PageTitle from "@/components/common/PageTitle.vue";
import RecordUploadModal from "@/components/modal/RecordUploadModal.vue";

const router = useRouter();
const route = useRoute();

// passibilityRank 포맷팅 함수 (NaN 처리 및 중복 방지)
const formatPassibilityRank = (rank) => {
  // null, undefined, 빈 문자열 처리
  if (!rank) return "-";

  // NaN 포함 문자열 처리
  if (typeof rank === "string" && (rank.includes("NaN") || rank.includes("undefined"))) {
    return "-";
  }

  // 이미 "원활 (상위 X%)" 형식이면 그대로 반환
  return rank;
};

// 다른 학생의 리포트를 보는 경우 (강사/학원용)
const viewingStudentId = computed(
  () => route.params.studentId || route.query.studentId,
);
const isReadOnly = computed(() => !!viewingStudentId.value);
const viewerRole = ref(""); // instructor or academy
const studentName = ref("");

// User Profile Data
const userProfile = ref({
  name: "",
  role: "",
  profileImage: null,
  school: {
    name: "",
    type: "",
  },
  entryYear: "",
  grade: "",
});

// Default avatar image
const defaultAvatar = new URL(
  "@/assets/placeholder.svg",
  import.meta.url,
).href;

// AI 채팅 모달 상태
const showAIChatModal = ref(false);
const selectedReportId = ref(null);

// 업로드 모달 상태
const isUploadModalOpen = ref(false);

// State
const activeTab = ref("early");
const isFilterOpen = ref(false);
const selectedFilter = ref("전체");
const currentPage = ref(1);
const totalPages = ref(1);
const loading = ref(false);

// Reports data
const reports = ref([]);

// Fetch user profile
const fetchUserProfile = async () => {
  try {
    // 강사/학원이 학생 리포트를 보는 경우
    if (viewingStudentId.value) {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        viewerRole.value = user.role;
      }

      // 강사용 또는 학원용 API 호출
      let endpoint = "";
      if (viewerRole.value === "instructor") {
        endpoint = `/instructors/me/students/${viewingStudentId.value}/records`;
      } else if (viewerRole.value === "academy") {
        endpoint = `/academy/students/${viewingStudentId.value}/records`;
      }

      if (endpoint) {
        const response = await api.get(endpoint);
        if (response.data.success) {
          const student = response.data.data.student;
          studentName.value = student?.name || "";
          userProfile.value = {
            name: student?.name || "",
            role: "학생",
            profileImage: student?.profileImage || null,
            school: {
              name: student?.schoolName || "",
              type: student?.schoolType || "",
            },
            entryYear: student?.admissionYear || "",
            grade: student?.grade || "",
          };
        }
      }
      return;
    }

    // 학생 본인이 자신의 리포트를 보는 경우
    const response = await api.get("/student-profile");
    if (response.data.success) {
      const data = response.data.data;
      userProfile.value = {
        name: data.user?.name || "",
        role: "학생",
        profileImage: data.user?.profileImageUrl || null,
        school: {
          name: data.student?.schoolName || "",
          type: data.student?.schoolType || "",
        },
        entryYear: data.student?.admissionYear || "",
        grade: data.student?.grade || "",
      };
    }
  } catch (err) {
    console.error("Failed to fetch user profile:", err);
  }
};

// Fetch AI reports (showLoading: false for background refresh to prevent flickering)
const fetchReports = async (showLoading = true) => {
  if (showLoading) {
    loading.value = true;
  }
  try {
    let response;

    // 강사/학원이 학생 리포트를 보는 경우
    if (viewingStudentId.value) {
      let endpoint = "";
      if (viewerRole.value === "instructor") {
        endpoint = `/instructors/me/students/${viewingStudentId.value}/reports`;
      } else if (viewerRole.value === "academy") {
        endpoint = `/academy/students/${viewingStudentId.value}/reports`;
      }

      if (endpoint) {
        const params = {
          page: currentPage.value,
          limit: 8,
          admissionType: activeTab.value === "early" ? "early" : "regular",
        };
        response = await api.get(endpoint, { params });
      }
    } else {
      // 학생 본인이 자신의 리포트를 보는 경우
      const params = new URLSearchParams({
        page: currentPage.value,
        limit: 8,
        admissionType: activeTab.value === "early" ? "early" : "regular",
      });
      response = await api.get(`/ai-reports?${params}`);
    }

    if (!response) {
      reports.value = [];
      return;
    }
    if (response.data.success) {
      const { reports: reportList, pagination } = response.data.data;

      // Filter by reportType if needed, and exclude failed reports
      let filteredReports = reportList.filter((r) => r.status !== 'failed');
      if (selectedFilter.value === "무료 리포트") {
        filteredReports = filteredReports.filter((r) => r.reportType === "free");
      } else if (selectedFilter.value === "유료 리포트") {
        filteredReports = filteredReports.filter((r) => r.reportType === "paid");
      }

      reports.value = filteredReports.map((report) => ({
        id: report.id,
        title: `${report.universityName} ${report.department} 분석`,
        type: report.admissionCategory || "교과전형",
        badge: report.admissionType === "early" ? "수시" : "정시",
        date: report.createdAt?.split("T")[0] || "",
        university: `${report.universityName} ${report.department}`,
        rank: formatPassibilityRank(report.passibilityRank),
        isPinned: report.isPinned || false,
        isSubscribed: report.reportType === "paid",
        isDownloadActive: report.reportType === "paid",
        reportType: report.reportType || "free",
        status: report.status || "completed",
        pdfStatus: report.pdfStatus || null,
      }));

      totalPages.value = pagination.totalPages || 1;

      // 분석 중이거나 PDF 생성 중인 리포트가 있으면 자동 새로고침 시작
      const hasProcessing = reports.value.some(r => r.status === 'processing' || r.pdfStatus === 'generating');
      if (hasProcessing) {
        startAutoRefresh();
      } else {
        stopAutoRefresh();
      }
    }
  } catch (err) {
    console.error("Failed to fetch reports:", err);
    reports.value = [];
  } finally {
    if (showLoading) {
      loading.value = false;
    }
  }
};

// Watch for tab/filter/page changes
watch([activeTab, selectedFilter], () => {
  currentPage.value = 1;
  fetchReports();
});

watch(currentPage, () => {
  fetchReports();
});

// 분석 중인 리포트가 있으면 5초마다 자동 새로고침
let refreshInterval = null;

const startAutoRefresh = () => {
  if (refreshInterval) return;
  refreshInterval = setInterval(() => {
    const hasProcessing = reports.value.some(r => r.status === 'processing' || r.pdfStatus === 'generating');
    if (hasProcessing) {
      fetchReports(false); // Background refresh without loading state to prevent flickering
    } else {
      stopAutoRefresh();
    }
  }, 5000);
};

const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = null;
  }
};

onMounted(() => {
  fetchUserProfile();
  fetchReports();
});

onUnmounted(() => {
  stopAutoRefresh();
});

// Methods
const openUploadModal = () => {
  isUploadModalOpen.value = true;
};

const closeUploadModal = () => {
  isUploadModalOpen.value = false;
};

const handleUploadSave = (result) => {
  isUploadModalOpen.value = false;
  // 업로드 후 student-record 페이지로 이동하여 데이터 확인
  if (result.data) {
    router.push("/my-admission/student-record");
  }
};

const goToProfileEdit = () => {
  router.push("/student/mypage/edit");
};

// 읽기 전용 모드에서 뒤로가기
const goBack = () => {
  if (viewerRole.value === "instructor") {
    router.push("/instructor/mypage/students");
  } else if (viewerRole.value === "academy") {
    router.push("/academy/mypage/students");
  } else {
    router.back();
  }
};

const toggleFilter = () => {
  isFilterOpen.value = !isFilterOpen.value;
};

const selectFilter = (filter) => {
  selectedFilter.value = filter;
  isFilterOpen.value = false;
};

// PDF 다운로드 상태 (다운로드 중인 리포트 ID)
const downloadingReportId = ref(null);

const handleDownloadPDF = async (report) => {
  // PDF 다운로드 기능 임시 비활성화
  alert('오류가 발생했습니다.');
  return;

  if (report.status === 'processing') {
    alert('아직 분석이 진행 중입니다. 분석 완료 후 다운로드할 수 있습니다.');
    return;
  }

  // 이미 PDF 생성 중이면 메시지 표시
  if (report.pdfStatus === 'generating') {
    alert('PDF가 준비 중입니다. 완료되면 알림을 보내드립니다.');
    return;
  }

  if (downloadingReportId.value) return;
  downloadingReportId.value = report.id;

  try {
    const response = await api.get(`/ai-reports/${report.id}/pdf`, {
      responseType: "blob",
      timeout: 120000,
    });

    // JSON 응답인지 확인 (PDF 생성 시작됨 또는 에러)
    const contentType = response.headers['content-type'];
    if (contentType && contentType.includes('application/json')) {
      // Blob을 JSON으로 변환
      const text = await response.data.text();
      const data = JSON.parse(text);

      // 백엔드 응답 구조: { success: true, data: { status: 'generating', ... } }
      const responseData = data.data || data;
      if (responseData.status === 'generating') {
        alert('PDF 생성이 시작되었습니다. 완료되면 알림을 보내드립니다.');
        // 리포트 상태 업데이트
        const reportIndex = reports.value.findIndex(r => r.id === report.id);
        if (reportIndex !== -1) {
          reports.value[reportIndex].pdfStatus = 'generating';
        }
        // 자동 새로고침 시작
        startAutoRefresh();
        return;
      }
    }

    // PDF Blob 다운로드
    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `AI리포트_${report.title}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error("PDF download error:", err);

    // blob 응답에서 에러 메시지 추출 시도
    if (err.response?.data instanceof Blob) {
      try {
        const text = await err.response.data.text();
        const errorData = JSON.parse(text);
        if (errorData.error?.message?.includes('만료') || errorData.error?.message?.includes('토큰')) {
          alert('세션이 만료되었습니다. 다시 로그인해주세요.');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
          return;
        }
      } catch (parseErr) {
        // 파싱 실패 시 무시
      }
    }

    if (err.response?.status === 401) {
      alert('세션이 만료되었습니다. 다시 로그인해주세요.');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else if (err.response?.status === 403) {
      alert("유료 리포트만 PDF 다운로드가 가능합니다.");
    } else if (err.code === "ECONNABORTED") {
      alert("PDF 생성 시간이 초과되었습니다. 다시 시도해주세요.");
    } else {
      alert("PDF 다운로드 중 오류가 발생했습니다.");
    }
  } finally {
    downloadingReportId.value = null;
  }
};

const handleViewReport = (report) => {
  if (report.status === 'processing') {
    alert('아직 분석이 진행 중입니다. 잠시 후 다시 시도해주세요.');
    return;
  }
  router.push(`/analysis-report/intro?reportId=${report.id}`);
};

const handleTogglePin = async (report) => {
  try {
    const response = await api.put(`/ai-reports/${report.id}/pin`);
    if (response.data.success) {
      fetchReports();
    }
  } catch (err) {
    console.error("Toggle pin error:", err);
  }
};

const handleOpenChat = (report) => {
  if (report.reportType !== "paid") {
    alert("유료 리포트에서만 AI 멘토 채팅을 이용할 수 있습니다.");
    return;
  }
  selectedReportId.value = report.id;
  showAIChatModal.value = true;
};
</script>

<style scoped>
.page-wrapper {
  width: 100%;
  background-color: #ffffff;
  min-height: 100vh;
}

.page-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
  max-width: 1728px;
  margin: 0 auto;
  padding: 72px 0 120px 0;
}

/* Page Header */
.page-header {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 56px;
  line-height: 1.3;
  letter-spacing: -2.24px;
  color: #0f0f0f;
  margin: 0;
}

.page-desc {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.8;
  letter-spacing: -0.8px;
  color: #3a3a3a;
  margin: 0;
}

/* Profile Section */
.profile-section {
  width: 100%;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.profile-left {
  display: flex;
  gap: 20px;
  align-items: center;
}

.profile-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  overflow: hidden;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-info-group {
  display: flex;
  gap: 20px;
  align-items: center;
}

.profile-name-group {
  display: flex;
  gap: 16px;
  align-items: center;
}

.profile-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 32px;
  line-height: 1.3;
  letter-spacing: -1.28px;
  text-transform: uppercase;
  color: #0f0f0f;
  margin: 0;
}

.profile-arrow-icon {
  width: 24px;
  height: 24px;
  cursor: pointer;
}

.profile-label {
  background-color: #e3e9ff;
  border-radius: 26px;
  padding: 5px 14px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #1144ff;
}

.profile-school-info {
  display: flex;
  gap: 10px;
  align-items: center;
}

.school-item {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.3;
  letter-spacing: -0.8px;
  text-transform: uppercase;
  color: #0f0f0f;
}

.separator {
  width: 6px;
  height: 6px;
  background-color: #e8e8e8;
  border-radius: 50%;
}

.profile-actions {
  display: flex;
  gap: 10px;
}

.profile-button {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 14px 18px 14px 16px;
  border-radius: 8px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  cursor: pointer;
  transition: all 0.2s;
}

.profile-button--primary {
  background-color: #1144ff;
  border: 1px solid #1144ff;
  color: #ffffff;
}

.profile-button--primary:hover {
  background-color: #0d35cc;
  border-color: #0d35cc;
}

.profile-button--secondary {
  background-color: #d7f8e6;
  border: none;
  color: #12bb80;
}

.profile-button--secondary:hover {
  background-color: #c0f4d9;
}

.profile-button-icon {
  width: 24px;
  height: 24px;
}

/* Filter Section */
.filter-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tabs {
  display: flex;
  gap: 10px;
}

.tab-button {
  padding: 0 24px;
  height: 40px;
  border-radius: 99px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  background-color: #f9f9f9;
  color: #1e2124;
}

.tab-button--active {
  background-color: #1144ff;
  color: #ffffff;
  font-weight: 600;
}

.tab-button:hover:not(.tab-button--active) {
  background-color: #f0f0f0;
}

.filter-dropdown {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 120px;
  height: 48px;
  padding: 16px 20px;
  border: 1px solid #c2c2c2;
  border-radius: 6px;
  background-color: #ffffff;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  cursor: pointer;
}

.filter-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.dropdown-icon {
  width: 24px;
  height: 24px;
}

.filter-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background-color: #ffffff;
  border: 1px solid #f1f1f1;
  border-radius: 8px;
  box-shadow: 0px 4px 10px 0px rgba(110, 117, 131, 0.15);
  z-index: 10;
}

.filter-option {
  padding: 13px 16px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  cursor: pointer;
  transition: background-color 0.2s;
}

.filter-option:hover {
  background-color: #f9f9f9;
}

.filter-option--active {
  font-weight: 700;
  color: #1144ff;
}

/* Report Cards Grid */
.report-cards-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 52px;
  margin-bottom: 110px;
}

/* Loading & Empty States */
.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  margin-bottom: 110px;
}

.loading-state p,
.empty-state p {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  color: #8a8a8a;
  margin: 0;
}

.empty-state__sub {
  margin-top: 8px !important;
  font-size: 14px !important;
  color: #c2c2c2 !important;
}

/* Back Button */
.btn-back {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  font-family: "Pretendard", sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #0f0f0f;
  cursor: pointer;
  padding: 0;
  margin-bottom: 20px;
}

.btn-back:hover {
  color: #1144ff;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .page-container {
    margin-top: 40px;
    gap: 20px;
  }

  /* Profile Section */
  .profile-section {
    flex-direction: column;
    align-items: stretch;
    padding: 20px;
    gap: 20px;
  }

  .profile-left {
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;
  }

  .profile-avatar {
    width: 72px;
    height: 72px;
  }

  .profile-info-group {
    gap: 20px;

  }

  .profile-name-group {
    gap: 16px;
  }

  .profile-name {
    font-size: 32px;
    letter-spacing: -1.28px;
  }

  .profile-arrow-icon {
    width: 24px;
    height: 24px;
  }

  .profile-label {
    font-size: 16px;
    letter-spacing: -0.64px;
    padding: 5px 14px;
  }

  .profile-school-info {
    flex-wrap: wrap;
    gap: 10px;
  }

  .school-item {
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .separator {
    width: 6px;
    height: 6px;
  }

  .profile-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    width: 100%;
  }

  .profile-button {
    justify-content: center;
    gap: 8px;
    padding: 10px 12px 10px 10px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .profile-button-icon {
    width: 24px;
    height: 24px;
  }

  /* Filter Section */
  .filter-section {
    flex-direction: column;
    gap: 10px;
    align-items: stretch;
  }

  .tabs {
    width: 100%;
    gap: 10px;
    padding: 0 20px;
  }

  .tab-button {
    flex: 1;
    font-size: 18px;
    letter-spacing: -0.72px;
    padding: 0 24px;
    height: 40px;
  }

  .filter-dropdown {
    width: 120px;
    align-self: flex-end;
  }

  /* Report Cards Grid */
  .report-cards-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px 10px;
    margin-bottom: 60px;
  }

  /* ReportCard 모바일 스타일 오버라이드 */
  .report-cards-grid :deep(.report-card) {
    padding: 16px;
    gap: 4px;
  }

  .report-cards-grid :deep(.subscription-tooltip) {
    display: none;
  }

  .report-cards-grid :deep(.report-card__top) {
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
  }

  .report-cards-grid :deep(.card-badge) {
    font-size: 13px;
    padding: 4px 6px;
    letter-spacing: -0.52px;
  }

  .report-cards-grid :deep(.card-date) {
    font-size: 12px;
    letter-spacing: -0.48px;
  }

  .report-cards-grid :deep(.card-title) {
    font-size: 14px;
    letter-spacing: -0.56px;
  }

  .report-cards-grid :deep(.card-type) {
    font-size: 12px;
    letter-spacing: -0.48px;
  }

  .report-cards-grid :deep(.card-actions-wrapper) {
    width: 100% !important;
  }

  .report-cards-grid :deep(.card-actions) {
    flex-direction: column;
    gap: 4px;
  }

  .report-cards-grid :deep(.card-actions button:first-child) {
    padding: 10px !important;
    font-size: 14px !important;
    letter-spacing: -0.56px !important;
  }

  .report-cards-grid :deep(.card-actions button:last-child) {
    padding: 7px 10px !important;
    font-size: 14px !important;
    letter-spacing: -0.56px !important;
    height: 34px;
  }

  .report-cards-grid :deep(.card-bottom-info span) {
    font-size: 13px;
    line-height: 150%;
    /* 19.5px */
    letter-spacing: -0.52px;
  }
}
</style>
