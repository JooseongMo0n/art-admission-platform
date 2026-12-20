<template>
    <div class="mypage-edit-content">
        <!-- Page Title -->
        <div class="page-header">
            <h2 class="page-header__title">내 정보 수정</h2>
        </div>

        <!-- Profile Image Section -->
        <div class="profile-image-section">
            <div class="profile-image-upload">
                <img :src="profileImage" alt="프로필 이미지" class="profile-image-upload__preview" />
            </div>
            <div class="profile-image-info">
                <p class="profile-image-label">나의 프로필</p>
                <Button
                    padding="10px 18px"
                    :fontSize="16"
                    :fontWeight="600"
                    :textColor="'#FFFFFF'"
                    :backgroundColor="'#1144FF'"
                    :borderRadius="'6px'"
                    @click="handleImageUpload"
                >
                    사진 업로드
                </Button>
            </div>
        </div>

        <!-- Form Fields -->
        <div class="form-group">
            <label class="form-label">이름 <span class="required">*</span></label>
            <input
                type="text"
                class="form-input"
                :class="{ 'form-input--focused': formData.name, 'form-input--error': errors.name }"
                v-model="formData.name"
                placeholder="홍길동"
                @input="errors.name = ''"
            />
            <span v-if="errors.name" class="error-message">{{ errors.name }}</span>
        </div>

        <div class="form-group">
            <label class="form-label">닉네임 <span class="required">*</span></label>
            <input
                type="text"
                class="form-input"
                :class="{ 'form-input--error': errors.nickname }"
                v-model="formData.nickname"
                placeholder="입력"
                @input="errors.nickname = ''"
            />
            <span v-if="errors.nickname" class="error-message">{{ errors.nickname }}</span>
        </div>

        <div class="form-group">
            <label class="form-label">학교</label>
            <input
                type="text"
                class="form-input"
                v-model="formData.school"
                placeholder="입력"
            />
        </div>

        <div class="form-group form-group--small">
            <label class="form-label">입학연도</label>
            <select class="form-select" v-model="formData.admissionYear">
                <option value="">선택</option>
                <option value="2020">2020년</option>
                <option value="2021">2021년</option>
                <option value="2022">2022년</option>
                <option value="2023">2023년</option>
                <option value="2024">2024년</option>
                <option value="2025">2025년</option>
            </select>
        </div>

        <div class="form-group form-group--small">
            <label class="form-label">학년</label>
            <select class="form-select" v-model="formData.grade">
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
            </select>
        </div>

        <div class="form-group">
            <label class="form-label">고교유형</label>
            <select class="form-select" v-model="formData.schoolType">
                <option value="일반고">일반고</option>
                <option value="자율고">자율고</option>
                <option value="과고/외고/국제고">과고/외고/국제고</option>
                <option value="예고/체고">예고/체고</option>
                <option value="마이스터고">마이스터고</option>
                <option value="특성화고">특성화고</option>
                <option value="영재학교">영재학교</option>
                <option value="검정고시">검정고시</option>
                <option value="외국고">외국고</option>
            </select>
        </div>

        <div class="form-group form-group--small">
            <label class="form-label">고등학교 졸업 여부</label>
            <select class="form-select" v-model="formData.graduationStatus">
                <option value="재학">재학</option>
                <option value="졸업">졸업</option>
                <option value="휴학">휴학</option>
            </select>
        </div>

        <Button
            class="save-button"
            padding="11px 18px"
            :fontSize="16"
            :fontWeight="600"
            :textColor="'#FFFFFF'"
            :backgroundColor="'#1144FF'"
            :borderRadius="'6px'"
            @click="handleSave"
        >
            변경사항 저장
        </Button>

        <!-- Withdrawal Section -->
        <div class="withdrawal-section">
            <Button
                padding="7px 17px"
                :fontSize="20"
                :fontWeight="600"
                :textColor="'#1144FF'"
                :backgroundColor="'transparent'"
                :borderStyle="'solid'"
                :borderWidth="'1px'"
                :borderColor="'#1144FF'"
                :borderRadius="'6px'"
                @click="showWithdrawalModal = true"
                class="withdrawal-button"
            >
                회원 탈퇴
            </Button>
        </div>
    </div>

    <!-- Withdrawal Confirmation Modal -->
    <Teleport to="body">
        <div v-if="showWithdrawalModal" class="modal-overlay" @click="showWithdrawalModal = false">
            <div class="withdrawal-modal" @click.stop>
                <h2 class="withdrawal-modal__title">정말 탈퇴하시겠습니까?</h2>
                <p class="withdrawal-modal__message">
                    탈퇴 시 모든 데이터가 삭제되며<br/>
                    복구할 수 없습니다.
                </p>
                <div class="withdrawal-modal__buttons">
                    <Button
                        class="modal-button"
                        :padding="'11px 18px'"
                        :fontSize="16"
                        :fontWeight="600"
                        :textColor="'#5A5A5A'"
                        :backgroundColor="'#F7F8FB'"
                        :borderStyle="'solid'"
                        :borderWidth="'1px'"
                        :borderColor="'#C2C2C2'"
                        :borderRadius="'6px'"
                        @click="showWithdrawalModal = false"
                    >
                        취소
                    </Button>
                    <Button
                        class="modal-button"
                        :padding="'11px 18px'"
                        :fontSize="16"
                        :fontWeight="600"
                        :textColor="'#FFFFFF'"
                        :backgroundColor="'#FF3B3B'"
                        :borderRadius="'6px'"
                        @click="handleWithdrawal"
                    >
                        탈퇴하기
                    </Button>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'
import defaultAvatar from '@/assets/placeholder.svg'

const router = useRouter()

const showWithdrawalModal = ref(false)
const loading = ref(false)
const saving = ref(false)

const profileImage = ref(defaultAvatar)

const formData = ref({
    name: '',
    nickname: '',
    school: '',
    admissionYear: '',
    grade: '1',
    schoolType: '',
    graduationStatus: '재학'
})

const errors = ref({
    name: '',
    nickname: ''
})

// 프로필 정보 가져오기
const fetchProfile = async () => {
    loading.value = true
    try {
        const response = await api.get('/student-profile')
        const data = response.data.data

        formData.value = {
            name: data.user?.name || '',
            nickname: data.user?.nickname || '',
            school: data.student?.schoolName || '',
            admissionYear: data.student?.admissionYear ? String(data.student.admissionYear) : '',
            grade: String(data.student?.grade || 1),
            schoolType: data.student?.schoolType || '',
            graduationStatus: data.student?.graduationStatus || '재학'
        }

        if (data.user?.profileImageUrl) {
            profileImage.value = data.user.profileImageUrl
        }
    } catch (error) {
        console.error('프로필 로딩 실패:', error)
    } finally {
        loading.value = false
    }
}

const handleImageUpload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async (e) => {
        const file = e.target.files[0]
        if (file) {
            const formDataUpload = new FormData()
            formDataUpload.append('file', file)
            try {
                const response = await api.post('/uploads/profile', formDataUpload, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })
                profileImage.value = response.data.data.url
            } catch (error) {
                console.error('이미지 업로드 실패:', error)
                alert('이미지 업로드에 실패했습니다.')
            }
        }
    }
    input.click()
}

// 유효성 검사
const validateForm = () => {
    let isValid = true
    errors.value = { name: '', nickname: '' }

    if (!formData.value.name.trim()) {
        errors.value.name = '이름을 입력해주세요.'
        isValid = false
    }

    if (!formData.value.nickname.trim()) {
        errors.value.nickname = '닉네임을 입력해주세요.'
        isValid = false
    } else if (formData.value.nickname.length < 2 || formData.value.nickname.length > 20) {
        errors.value.nickname = '닉네임은 2자 이상 20자 이하로 입력해주세요.'
        isValid = false
    }

    return isValid
}

const handleSave = async () => {
    if (!validateForm()) {
        return
    }

    saving.value = true
    try {
        // 사용자 정보 업데이트
        await api.put('/users/me', {
            name: formData.value.name,
            nickname: formData.value.nickname,
            profileImageUrl: profileImage.value
        })

        // 학생 프로필 업데이트
        await api.put('/student-profile', {
            schoolName: formData.value.school,
            admissionYear: formData.value.admissionYear ? parseInt(formData.value.admissionYear) : null,
            grade: parseInt(formData.value.grade),
            schoolType: formData.value.schoolType,
            graduationStatus: formData.value.graduationStatus
        })

        alert('변경사항이 저장되었습니다.')
    } catch (error) {
        console.error('저장 실패:', error)
        if (error.response?.data?.code === 'NICKNAME_EXISTS') {
            errors.value.nickname = '이미 사용 중인 닉네임입니다.'
        } else {
            alert('저장에 실패했습니다.')
        }
    } finally {
        saving.value = false
    }
}

const handleWithdrawal = async () => {
    try {
        await api.delete('/users/me')
        showWithdrawalModal.value = false
        alert('회원 탈퇴가 완료되었습니다.')
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        window.dispatchEvent(new Event('auth-state-changed'))
        router.push('/')
    } catch (error) {
        console.error('회원 탈퇴 실패:', error)
        alert('회원 탈퇴에 실패했습니다.')
    }
}

onMounted(() => {
    fetchProfile()
})
</script>

<style scoped>
.mypage-edit-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

/* Page Header */
.page-header {
    padding: 20px 0;
    border-bottom: 1px solid #E8E8E8;
}

.page-header__title {
    font-size: 36px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -1.44px;
    color: #0F0F0F;
    margin: 0;
}

/* Profile Image Section */
.profile-image-section {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 30px;
    background-color: #F7F8FB;
    border: 1px solid #E8E8E8;
    border-radius: 12px;
    height: 160px;
}

.profile-image-upload {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    overflow: hidden;
    background-color: #FFFFFF;
    flex-shrink: 0;
}

.profile-image-upload__preview {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.profile-image-info {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.profile-image-label {
    font-size: 16px;
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: -0.64px;
    color: #0F0F0F;
    text-transform: uppercase;
    margin: 0;
}

/* Form Group */
.form-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 550px;
}

.form-group--small {
    width: 205px;
}

.form-label {
    font-size: 15px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.6px;
    color: #3A3A3A;
}

.required {
    color: #1144FF;
}

.form-input,
.form-select {
    width: 100%;
    height: 52px;
    background-color: #FFFFFF;
    border: 1px solid #C2C2C2;
    border-radius: 6px;
    padding: 16px 20px;
    font-size: 18px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #000000;
}

.form-input--focused {
    border-color: #1144FF;
}

.form-input::placeholder {
    color: #8A8A8A;
}

.form-input:focus {
    outline: none;
    border-color: #1144FF;
}

.form-input--error {
    border-color: #FF3B3B;
}

.form-input--error:focus {
    border-color: #FF3B3B;
}

.error-message {
    font-size: 13px;
    font-weight: 400;
    color: #FF3B3B;
    margin-top: 4px;
}

.form-select {
    cursor: pointer;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M5 7.5L10 12.5L15 7.5' stroke='%238A8A8A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 20px;
    padding-right: 40px;
    border-color: #E0E0E0;
    color: #0F0F0F;
}

.form-select:focus {
    outline: none;
    border-color: #E0E0E0;
}

.save-button {
    width: fit-content;
}

/* Withdrawal Section */
.withdrawal-section {
    display: flex;
    justify-content: flex-end;
    padding: 20px 0;
    border-top: 1px solid #E8E8E8;
}

/* Withdrawal Modal */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}

.withdrawal-modal {
    background-color: #FFFFFF;
    border-radius: 12px;
    padding: 40px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    max-width: 400px;
    width: 90%;
    box-shadow: 4px 4px 8px 0 rgba(0, 0, 0, 0.10);
}

.withdrawal-modal__title {
    font-size: 24px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.96px;
    color: #0F0F0F;
    text-align: center;
    margin: 0;
}

.withdrawal-modal__message {
    font-size: 16px;
    font-weight: 500;
    line-height: 1.4;
    letter-spacing: -0.64px;
    color: #8A8A8A;
    text-align: center;
    margin: 0;
}

.withdrawal-modal__buttons {
    display: flex;
    gap: 10px;
    width: 100%;
}

.modal-button {
    flex: 1;
    height: 48px;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .mypage-edit-content {
        gap: 16px;
    }

    /* Page Header */
    .page-header {
        padding: 20px 0;
    }

    .page-header__title {
        font-size: 20px;
        letter-spacing: -0.8px;
    }

    /* Profile Image Section */
    .profile-image-section {
        align-items: center;
        padding: 30px;
        height: auto;
        gap: 16px;
    }

    .profile-image-upload {
        width: 100px;
        height: 100px;
    }

    .profile-image-info {
        align-items: flex-start;
        gap: 20px;
    }

    .profile-image-label {
        font-size: 16px;
        letter-spacing: -0.56px;
    }

    /* Form Group */
    .form-group {
        width: 100%;
    }

    .form-group--small {
        width: 100%;
    }

    .form-label {
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    .form-input,
    .form-select {
        height: 48px;
        padding: 14px 16px;
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    .save-button {
        width: 100%;
        font-size: 16px !important;
        padding: 20px 16px !important;
    }

    /* Withdrawal Section */
    .withdrawal-section {
        justify-content: flex-end;
        padding: 16px 0;
    }

    /* Withdrawal Modal */
    .withdrawal-modal {
        padding: 30px 20px;
        gap: 16px;
    }

    .withdrawal-modal__title {
        font-size: 20px;
        letter-spacing: -0.8px;
    }

    .withdrawal-modal__message {
        font-size: 14px;
        letter-spacing: -0.56px;
    }

    .modal-button {
        height: 44px;
        font-size: 14px !important;
        padding: 10px 16px !important;
    }

    .withdrawal-button {
        font-size: 20px !important;
        padding: 7px 18px !important;
    }
}
</style>