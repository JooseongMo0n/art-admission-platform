<template>
    <!-- Stats Card -->
    <div class="stats-card">
        <h3 class="stats-card__title">수강 목록</h3>
        <div class="stats-grid">
            <div
                class="stat-item"
                :class="{ 'stat-item--active': selectedFilter === 'inProgress' }"
                @click="selectFilter('inProgress')"
            >
                <p class="stat-item__value">{{ stats.inProgress }}</p>
                <p class="stat-item__label">수강중인<br class="mobile-br">컨설팅</p>
            </div>
            <div
                class="stat-item"
                :class="{ 'stat-item--active': selectedFilter === 'pending' }"
                @click="selectFilter('pending')"
            >
                <p class="stat-item__value">{{ stats.pending }}</p>
                <p class="stat-item__label">강사 매칭 대기중</p>
            </div>
            <div
                class="stat-item"
                :class="{ 'stat-item--active': selectedFilter === 'wishlist' }"
                @click="selectFilter('wishlist')"
            >
                <p class="stat-item__value">{{ stats.wishlist }}</p>
                <p class="stat-item__label">찜한목록</p>
            </div>
            <div
                class="stat-item"
                :class="{ 'stat-item--active': selectedFilter === 'completed' }"
                @click="selectFilter('completed')"
            >
                <p class="stat-item__value">{{ stats.completed }}</p>
                <p class="stat-item__label">컨설팅 종료</p>
            </div>
        </div>
    </div>

    <!-- 필터 결과 없음 (수강 내역은 있지만 해당 필터에 맞는 항목이 없을 때) -->
    <div v-if="courses.length > 0 && filteredCourses.length === 0" class="no-result">
        <p>{{ selectedFilter === 'wishlist' ? '찜한 목록이 없습니다.' : '해당하는 수강 목록이 없습니다.' }}</p>
    </div>

    <!-- Course List -->
    <CourseCard
        v-for="course in filteredCourses"
        :key="course.id"
        :course="course"
        :show-actions="shouldShowActions(course.status)"
        :show-progress="shouldShowProgress(course.status)"
        @chat="handleChat"
        @take-course="handleTakeCourse"
    />

    <!-- Empty State -->
    <div v-if="!loading && courses.length === 0" class="empty-state">
        <p class="empty-message">수강 중인 강의가 없습니다.</p>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import CourseCard from '@/views/user/shared/CourseCard.vue'
import api from '@/utils/api'

const router = useRouter()
const loading = ref(false)
const stats = ref({
    pending: 0,
    wishlist: 0,
    inProgress: 0,
    completed: 0
})
const courses = ref([])
const wishlist = ref([]) // 찜한 목록
const selectedFilter = ref('inProgress') // 'all', 'pending', 'wishlist', 'inProgress', 'completed'

// 필터링된 코스 목록
const filteredCourses = computed(() => {
    if (selectedFilter.value === 'all') {
        return courses.value
    }
    if (selectedFilter.value === 'pending') {
        return courses.value.filter(c => c.status === 'pending')
    }
    if (selectedFilter.value === 'inProgress') {
        // matched(첫 수업 예정)도 수강중인 컨설팅에 포함
        // in_progress(수업 진행중)가 matched(첫 수업 예정)보다 먼저 오도록 정렬
        return courses.value
            .filter(c => c.status === 'in_progress' || c.status === 'matched')
            .sort((a, b) => {
                const order = { 'in_progress': 0, 'matched': 1 }
                return (order[a.status] ?? 2) - (order[b.status] ?? 2)
            })
    }
    if (selectedFilter.value === 'completed') {
        return courses.value.filter(c => c.status === 'completed')
    }
    if (selectedFilter.value === 'wishlist') {
        return wishlist.value
    }
    return courses.value
})

// 필터 선택
const selectFilter = (filter) => {
    selectedFilter.value = selectedFilter.value === filter ? 'all' : filter
}

// 수강 목록 가져오기
const fetchCourses = async () => {
    loading.value = true
    try {
        const response = await api.get('/bookings/my', {
            params: { limit: 100 }
        })
        const data = response.data.data

        // 통계 데이터 매핑 (wishlist는 별도 API에서 가져옴)
        stats.value = {
            ...stats.value,
            pending: data.stats?.waiting || 0,
            inProgress: data.stats?.inProgress || 0,
            completed: data.stats?.completed || 0
        }

        // 예약 데이터를 코스 형식으로 변환
        courses.value = (data.bookings || []).map(booking => ({
            id: booking.id,
            bookingId: booking.id,
            status: booking.status,
            thumbnail: booking.thumbnail,
            orderedAt: booking.orderDate,
            title: booking.title,
            paidAmount: booking.paidAmount || 0,
            instructorName: booking.instructor?.name || '미정',
            schedule: booking.schedule || '협의',
            period: booking.period || '협의',
            completedSessions: booking.progress?.current || 0,
            totalSessions: booking.progress?.total || 0,
            // 수업 링크 관련 새 필드
            nextSession: booking.nextSession,
            discordLink: booking.discordLink,
            canTakeCourse: booking.canTakeCourse,
            minutesUntilActive: booking.minutesUntilActive
        }))
    } catch (error) {
        console.error('수강 목록 로딩 실패:', error)
    } finally {
        loading.value = false
    }
}

// 채팅하기
const handleChat = async (bookingId) => {
    if (!bookingId) return

    try {
        // 대화방 목록 조회
        const response = await api.get('/chat/conversations')
        const conversations = response.data.data || []

        // 해당 booking의 대화방 찾기
        const conversation = conversations.find(c => c.bookingId === bookingId)

        if (conversation) {
            // 대화방이 존재하면 해당 대화방으로 이동
            router.push(`/chat/${conversation.id}`)
        } else {
            // 대화방이 없으면 채팅 목록 페이지로 이동 (빈 목록 표시)
            router.push('/chat')
        }
    } catch (error) {
        console.error('채팅방 열기 실패:', error)
        // 에러 발생 시에도 채팅 페이지로 이동
        router.push('/chat')
    }
}

// 수강하기 - Discord 링크로 이동
const handleTakeCourse = (course) => {
    if (course.discordLink) {
        window.open(course.discordLink, '_blank')
    } else {
        alert('수업 링크가 아직 등록되지 않았습니다. 강사에게 문의해주세요.')
    }
}

// 버튼 표시 여부 (강사 매칭 대기중, 컨설팅 종료, 찜한 목록에서는 버튼 숨김)
const shouldShowActions = (status) => {
    // pending: 강사 매칭 대기중, completed: 컨설팅 종료, wishlist: 찜한 목록
    return status !== 'pending' && status !== 'completed' && status !== 'wishlist'
}

// 진행 상태 표시 여부 (강사 매칭 대기중, 찜한 목록에서는 숨김)
const shouldShowProgress = (status) => {
    // pending: 강사 매칭 대기중
    // wishlist: 찜한 목록
    return status !== 'pending' && status !== 'wishlist'
}

// 찜한 목록 가져오기
const fetchWishlist = async () => {
    try {
        const response = await api.get('/classes/my-likes')
        const likedClasses = response.data.data?.classes || []

        // 찜한 목록을 코스 형식으로 변환
        wishlist.value = likedClasses.map(item => ({
            id: item.id,
            classId: item.id,
            status: 'wishlist', // 찜한 목록 구분용
            thumbnail: item.thumbnail,
            title: item.title,
            paidAmount: item.price || 0,
            instructorName: item.instructors?.[0]?.displayName || '-',
            schedule: '-',
            period: '-',
            completedSessions: 0,
            totalSessions: 0
        }))

        // 통계 업데이트
        stats.value.wishlist = wishlist.value.length
    } catch (error) {
        console.error('찜한 목록 로딩 실패:', error)
    }
}

onMounted(() => {
    fetchCourses()
    fetchWishlist()
})
</script>

<style scoped>
/* Stats Card */
.stats-card {
    background-color: #F7F8FB;
    border: 1px solid #E8E8E8;
    border-radius: 20px;
    padding: 30px;
}

.stats-card__title {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    margin: 0 0 10px 0;
    padding: 10px 0;
    text-transform: uppercase;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
}

.stat-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    cursor: pointer;
    padding: 16px 8px;
    border-radius: 8px;
    border: 2px solid transparent;
}

.stat-item:hover {
    background-color: #F0F4FF;
}

.stat-item--active {
    border-color: #345EF8;
}

.stat-item--active .stat-item__value {
    color: #1144FF;
}

.stat-item--active .stat-item__label {
    color: #345EF8;
    font-weight: 600;
}

/* 필터 결과 없음 */
.no-result {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    background-color: #F9FAFB;
    border-radius: 12px;
    margin-bottom: 20px;
}

.no-result p {
    font-size: 16px;
    color: #6B7280;
    margin: 0 0 16px 0;
}

.no-result__reset {
    padding: 10px 20px;
    background-color: #345EF8;
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s;
}

.no-result__reset:hover {
    background-color: #1144FF;
}

.stat-item__value {
    font-size: 40px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -1.6px;
    color: #345EF8;
    margin: 0;
    text-transform: uppercase;
}

.stat-item__label {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.8px;
    color: #8A8A8A;
    margin: 0;
    text-transform: uppercase;
}

/* Empty State */
.empty-state {
    border: 1px solid #E8E8E8;
    border-radius: 12px;
    padding: 24px;
}

.empty-message {
    font-size: 16px;
    color: #8A8A8A;
    text-align: center;
    padding: 40px 0;
}

.mobile-br {
    display: none;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .mobile-br {
        display: inline;
    }

    /* Stats Card */
    .stats-card {
        padding: 24px;
        border-radius: 12px;
    }

    .stats-card__title {
        font-size: 24px;
        letter-spacing: -0.72px;
        padding: 10px 0;
    }

    .stats-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 0;
    }

    .stat-item {
        gap: 8px;
        justify-content: space-between;
    }

    .stat-item__value {
        font-size: 32px;
        letter-spacing: -1.28px;
    }

    .stat-item__label {
        font-size: 14px;
        letter-spacing: -0.56px;
        text-align: center;
    }
}
</style>