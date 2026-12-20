<template>
    <PageTitle
        title="마이페이지"
        subtitle="설명을 입력해 주세요."
    />

    <!-- Content Layout -->
    <div class="content-layout">
        <!-- Left Sidebar -->
        <div class="sidebar">
            <!-- User Profile Card -->
            <div class="profile-card">
                <div class="profile-card__header">
                    <div class="profile-card__avatar">
                        <img :src="student.profileImage" alt="프로필" />
                    </div>
                    <div class="profile-card__info">
                        <h2 class="profile-card__name">{{ student.nickname }}</h2>
                    </div>
                </div>

                <div class="profile-card__school" v-if="student.school">
                    <p class="profile-card__school-label">학교 정보</p>
                    <div class="profile-card__school-info">
                        <span class="school-badge">{{ student.schoolType }}</span>
                        <p class="school-name">{{ student.school }}</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Right Content -->
        <div class="right-content">
            <div class="user-info">
                <div class="user-info__header">
                    <h2 class="user-info__title">회원 정보</h2>
                </div>

                <div class="user-info__field">
                    <p class="user-info__label">닉네임</p>
                    <p class="user-info__value">{{ student.nickname }}</p>
                </div>

                <div class="user-info__field" v-if="student.school">
                    <p class="user-info__label">학교</p>
                    <p class="user-info__value">{{ student.school }}</p>
                </div>

                <div class="user-info__field" v-if="student.grade">
                    <p class="user-info__label">학년</p>
                    <p class="user-info__value">{{ student.grade }}</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PageTitle from '@/components/common/PageTitle.vue'
import api from '@/utils/api'

const route = useRoute()
const loading = ref(false)

// 학생 정보
const student = ref({
    nickname: '',
    school: '',
    schoolType: '',
    grade: '',
    profileImage: ''
})

// 기본 이미지
const defaultProfileImage = new URL('@/assets/placeholder.svg', import.meta.url).href

// 학교 유형 매핑
const schoolTypeMap = {
    GENERAL: '일반고',
    SPECIAL: '특목고',
    FOREIGN: '외고',
    SCIENCE: '과학고',
    ART: '예고',
    VOCATIONAL: '특성화고',
    OTHER: '기타',
    '일반고': '일반고',
    '특목고': '특목고',
    '외고': '외고',
    '과학고': '과학고',
    '예고': '예고',
    '특성화고': '특성화고'
}

// 학년 매핑
const gradeMap = {
    1: '1학년',
    2: '2학년',
    3: '3학년',
    GRADUATED: '졸업생'
}

// 학생 정보 가져오기
const fetchStudent = async () => {
    loading.value = true
    try {
        const userId = route.params.id
        let response

        if (userId) {
            // URL에 id가 있으면 공개 프로필 조회
            response = await api.get(`/users/public/${userId}`)
            const data = response.data.data

            student.value = {
                nickname: data.nickname || '학생',
                school: data.student?.schoolName || '',
                schoolType: schoolTypeMap[data.student?.schoolType] || '일반고',
                grade: gradeMap[data.student?.grade] || '재학생',
                profileImage: data.profileImageUrl || defaultProfileImage
            }
        } else {
            // URL에 id가 없으면 내 프로필 조회
            response = await api.get('/student-profile')
            const data = response.data.data

            student.value = {
                nickname: data.user?.nickname || data.user?.name || '학생',
                school: data.student?.highSchoolName || data.student?.schoolName || '',
                schoolType: schoolTypeMap[data.student?.schoolType] || '일반고',
                grade: gradeMap[data.student?.currentGrade] || gradeMap[data.student?.grade] || '재학생',
                profileImage: data.user?.profileImageUrl || defaultProfileImage
            }
        }
    } catch (err) {
        console.error('학생 정보 로딩 실패:', err)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    fetchStudent()
})
</script>

<style scoped>
/* Content Layout */
.content-layout {
    display: flex;
    gap: 60px;
}

/* Sidebar */
.sidebar {
    width: 340px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

/* Profile Card */
.profile-card {
    background-color: #FFFFFF;
    border: 1px solid #E8E8E8;
    border-radius: 20px;
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.profile-card__header {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #E8E8E8;
}

.profile-card__avatar {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    background-color: #F7F8FB;
}

.profile-card__avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.profile-card__info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.profile-card__name {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

.profile-card__school {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.profile-card__school-label {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #404040;
    margin: 0;
    text-transform: uppercase;
}

.profile-card__school-info {
    display: flex;
    gap: 4px;
    align-items: center;
}

.school-badge {
    background-color: #E3E9FF;
    color: #1144FF;
    font-size: 13px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.52px;
    padding: 4px 10px;
    border-radius: 6px;
}

.school-name {
    font-size: 20px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #0F0F0F;
    margin: 0;
    text-transform: uppercase;
}

/* Right Content */
.right-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
}

/* User Info */
.user-info {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.user-info__header {
    padding: 20px 0;
    border-bottom: 1px solid #E8E8E8;
}

.user-info__title {
    font-size: 36px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -1.44px;
    color: #0F0F0F;
    margin: 0;
}

.user-info__field {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 550px;
}

.user-info__label {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #3A3A3A;
    margin: 0;
    width: 100px;
}

.user-info__value {
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #8A8A8A;
    margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    /* Content Layout */
    .content-layout {
        flex-direction: column;
        gap: 40px;
        margin-top: 40px;
    }

    /* Sidebar */
    .sidebar {
        width: 100%;
    }

    /* Profile Card */
    .profile-card {
        padding: 30px;
        border-radius: 20px;
    }

    .profile-card__name {
        font-size: 24px;
        font-weight: 600;
        line-height: 1.3;
        letter-spacing: -0.96px;
    }

    .profile-card__school-label {
        font-size: 15px;
        font-weight: 600;
        line-height: 1.3;
        letter-spacing: -0.6px;
        color: #404040;
    }

    .school-badge {
        font-size: 13px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.52px;
        padding: 4px 10px;
        border-radius: 6px;
    }

    .school-name {
        font-size: 20px;
        font-weight: 400;
        line-height: 1.3;
        letter-spacing: -0.8px;
    }

    /* Right Content */
    .right-content {
        width: 100%;
    }

    /* User Info */
    .user-info__header {
        padding: 20px 0;
    }

    .user-info__title {
        font-size: 20px;
        font-weight: 700;
        line-height: 1.3;
        letter-spacing: -0.8px;
    }

    .user-info__field {
        flex-direction: column;
        gap: 20px;
        width: 100%;
    }

    .user-info__label {
        font-size: 15px;
        font-weight: 500;
        line-height: 1.8;
        letter-spacing: -0.6px;
        width: 100px;
    }

    .user-info__value {
        font-size: 18px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -0.72px;
    }
}
</style>