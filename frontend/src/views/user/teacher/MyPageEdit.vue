<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import CheckboxButton from '@/components/common/CheckboxButton.vue'
import api from '@/utils/api'

const router = useRouter()

// 폼 데이터
const defaultAvatar = new URL('@/assets/placeholder.svg', import.meta.url).href
const profileImage = ref(defaultAvatar)
const teacherIntro = ref('')
const name = ref('')
const nickname = ref('')
const education = ref('')
const career = ref('')

// 지도 스타일 (다중 선택 가능)
const teachingStyleLabels = {
  '꼼꼼해요': 'detail',
  '호랑이선생님': 'tiger',
  '유쾌해요': 'cheerful',
  '스파르타': 'sparta',
  '차분해요': 'calm',
  '친절해요': 'kind',
  '자유로워요': 'free',
  '열정적이에요': 'passionate',
  '섬세해요': 'delicate'
}

const teachingStyles = ref({
  detail: false,
  tiger: false,
  cheerful: false,
  sparta: false,
  calm: false,
  kind: false,
  free: false,
  passionate: false,
  delicate: false
})

const youtubeUrl = ref('')
const instagramUrl = ref('')

const showWithdrawalModal = ref(false)
const loading = ref(false)
const saving = ref(false)

// 선택된 스타일을 배열로 변환
const selectedStylesArray = computed(() => {
  const styles = []
  const labelToKey = Object.fromEntries(
    Object.entries(teachingStyleLabels).map(([label, key]) => [key, label])
  )
  for (const [key, selected] of Object.entries(teachingStyles.value)) {
    if (selected && labelToKey[key]) {
      styles.push(labelToKey[key])
    }
  }
  return styles
})

// 프로필 조회
const fetchProfile = async () => {
  loading.value = true
  try {
    const response = await api.get('/users/me')
    if (response.data.success) {
      const data = response.data.data
      name.value = data.name || ''
      nickname.value = data.nickname || ''
      profileImage.value = data.profileImageUrl || defaultAvatar

      if (data.teacher) {
        teacherIntro.value = data.teacher.bio || ''
        education.value = data.teacher.educationBackground || ''
        career.value = data.teacher.careerSummary || ''
        youtubeUrl.value = data.teacher.youtubeUrl || ''
        instagramUrl.value = data.teacher.instagramUrl || ''

        // 지도 스타일 설정
        if (data.teacher.teachingStyles && Array.isArray(data.teacher.teachingStyles)) {
          // 모든 스타일 초기화
          Object.keys(teachingStyles.value).forEach(key => {
            teachingStyles.value[key] = false
          })
          // 저장된 스타일 활성화
          data.teacher.teachingStyles.forEach(style => {
            const key = teachingStyleLabels[style]
            if (key) {
              teachingStyles.value[key] = true
            }
          })
        }
      }
    }
  } catch (error) {
    console.error('프로필 조회 실패:', error)
  } finally {
    loading.value = false
  }
}

const fileInputRef = ref(null)

const handleImageUpload = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await api.post('/uploads/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (response.data.success) {
        profileImage.value = response.data.data.url
      }
    } catch (error) {
      console.error('이미지 업로드 실패:', error)
      alert('이미지 업로드에 실패했습니다.')
    }
  }
  input.click()
}

const handleSave = async () => {
  if (!name.value.trim()) {
    alert('이름을 입력해주세요.')
    return
  }

  saving.value = true
  try {
    // 1. 기본 정보 업데이트 (name, nickname, profileImageUrl)
    await api.put('/users/me', {
      name: name.value.trim(),
      nickname: nickname.value.trim() || null,
      profileImageUrl: profileImage.value !== defaultAvatar ? profileImage.value : null
    })

    // 2. Teacher 프로필 업데이트
    await api.put('/users/teacher', {
      bio: teacherIntro.value || null,
      educationBackground: education.value || null,
      careerSummary: career.value || null,
      teachingStyles: selectedStylesArray.value,
      youtubeUrl: youtubeUrl.value || null,
      instagramUrl: instagramUrl.value || null
    })

    alert('변경사항이 저장되었습니다.')

    // localStorage의 user 정보 업데이트
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    user.name = name.value.trim()
    user.nickname = nickname.value.trim()
    if (profileImage.value !== defaultAvatar) {
      user.profileImageUrl = profileImage.value
    }
    localStorage.setItem('user', JSON.stringify(user))
    window.dispatchEvent(new Event('auth-state-changed'))
  } catch (error) {
    console.error('저장 실패:', error)
    alert(error.response?.data?.message || '저장에 실패했습니다.')
  } finally {
    saving.value = false
  }
}

const handleWithdrawal = () => {
  showWithdrawalModal.value = true
  document.body.style.overflow = 'hidden'
}

const closeWithdrawalModal = () => {
  showWithdrawalModal.value = false
  document.body.style.overflow = 'auto'
}

const confirmWithdrawal = async () => {
  try {
    await api.delete('/users/me')
    closeWithdrawalModal()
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

<template>
  <div class="edit-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">내 정보 수정</h2>
    </div>

    <!-- Profile and Introduction Section -->
    <div class="profile-intro-section">
      <div class="profile-section__left">
        <div class="profile-image">
          <img :src="profileImage" alt="프로필" />
        </div>
        <div class="profile-info">
          <p class="profile-info__label">나의 프로필</p>
          <Button
            :padding="'10px 18px'"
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
      <div class="profile-section__right">
        <p class="intro-label">강사 소개 글</p>
        <textarea 
          v-model="teacherIntro" 
          class="intro-textarea"
          placeholder="입력"
        ></textarea>
      </div>
    </div>

    <!-- 기본 정보 Section -->
    <div class="section-header">
      <h3 class="section-header__title">기본 정보</h3>
    </div>

    <!-- Form Fields -->
    <div class="form-field">
      <label class="form-field__label">
        이름<span class="required">*</span>
      </label>
      <input 
        v-model="name" 
        type="text" 
        class="form-field__input" 
      />
    </div>

    <div class="form-field">
      <label class="form-field__label">
        닉네임<span class="required">*</span>
      </label>
      <input 
        v-model="nickname" 
        type="text" 
        class="form-field__input" 
        placeholder="입력"
      />
    </div>

    <div class="form-field">
      <label class="form-field__label">학력</label>
      <input 
        v-model="education" 
        type="text" 
        class="form-field__input" 
        placeholder="입력"
      />
    </div>

    <div class="form-field form-field--textarea">
      <label class="form-field__label">경력</label>
      <textarea 
        v-model="career" 
        class="form-field__textarea"
        placeholder="입력"
      ></textarea>
    </div>

    <!-- 지도 스타일 Section -->
    <div class="section-header">
      <h3 class="section-header__title">지도 스타일</h3>
    </div>

    <div class="teaching-styles">
      <CheckboxButton
        v-model="teachingStyles.detail"
        label="꼼꼼해요"
      />
      <CheckboxButton
        v-model="teachingStyles.tiger"
        label="호랑이선생님"
      />
      <CheckboxButton
        v-model="teachingStyles.cheerful"
        label="유쾌해요"
      />
      <CheckboxButton
        v-model="teachingStyles.sparta"
        label="스파르타"
      />
      <CheckboxButton
        v-model="teachingStyles.calm"
        label="차분해요"
      />
      <CheckboxButton
        v-model="teachingStyles.kind"
        label="친절해요"
      />
      <CheckboxButton
        v-model="teachingStyles.free"
        label="자유로워요"
      />
      <CheckboxButton
        v-model="teachingStyles.passionate"
        label="열정적이에요"
      />
      <CheckboxButton
        v-model="teachingStyles.delicate"
        label="섬세해요"
      />
    </div>

    <!-- SNS 정보 Section -->
    <div class="section-header section-header--with-info">
      <h3 class="section-header__title">SNS 정보</h3>
      <div class="section-header__info">
        <img src="@/assets/icons/alert-circle.svg" alt="info" class="info-icon" />
        <span class="info-text">SNS URL을 적어주세요.</span>
      </div>
    </div>

    <div class="form-field">
      <label class="form-field__label">유튜브</label>
      <input 
        v-model="youtubeUrl" 
        type="text" 
        class="form-field__input" 
        placeholder="링크입력"
      />
    </div>

    <div class="form-field">
      <label class="form-field__label">인스타그램</label>
      <input 
        v-model="instagramUrl" 
        type="text" 
        class="form-field__input" 
        placeholder="링크입력"
      />
    </div>

    <!-- Save Button -->
    <Button
      padding="11px 18px"
      :fontSize="16"
      :fontWeight="600"
      :textColor="'#FFFFFF'"
      :backgroundColor="saving ? '#8A8A8A' : '#1144FF'"
      :borderRadius="'6px'"
      class="save-button"
      :disabled="saving"
      @click="handleSave"
    >
      {{ saving ? '저장 중...' : '변경사항 저장' }}
    </Button>

    <!-- Withdrawal Section -->
    <div class="withdrawal-section">
      <Button
        :padding="'7px 18px'"
        :fontSize="20"
        :fontWeight="600"
        :textColor="'#1144FF'"
        :backgroundColor="'#FFFFFF'"
        :borderStyle="'solid'"
        :borderWidth="'1px'"
        :borderColor="'#1144FF'"
        :borderRadius="'6px'"
        @click="handleWithdrawal"
      >
        회원 탈퇴
      </Button>
    </div>

    <!-- Withdrawal Modal -->
    <Teleport to="body">
      <div v-if="showWithdrawalModal" class="modal-overlay" @click="closeWithdrawalModal">
        <div class="withdrawal-modal" @click.stop>
          <h3 class="withdrawal-modal__title">정말 탈퇴하시겠습니까?</h3>
          <p class="withdrawal-modal__message">
            탈퇴 시 모든 데이터가 삭제되며<br/>복구할 수 없습니다.
          </p>
          <div class="withdrawal-modal__actions">
            <Button
              :padding="'16px 18px'"
              :fontSize="16"
              :fontWeight="600"
              :textColor="'#8A8A8A'"
              :backgroundColor="'#FFFFFF'"
              :borderStyle="'solid'"
              :borderWidth="'1px'"
              :borderColor="'#8A8A8A'"
              :borderRadius="'6px'"
              class="withdrawal-modal__button"
              @click="closeWithdrawalModal"
            >
              취소
            </Button>
            <Button
              :padding="'16px 18px'"
              :fontSize="16"
              :fontWeight="600"
              :textColor="'#FFFFFF'"
              :backgroundColor="'#E85555'"
              :borderRadius="'6px'"
              class="withdrawal-modal__button"
              @click="confirmWithdrawal"
            >
              탈퇴하기
            </Button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.edit-content {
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

/* Profile and Introduction Section */
.profile-intro-section {
  display: flex;
  gap: 40px;
  padding: 30px;
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
}

.profile-section__left {
  display: flex;
  gap: 10px;
  align-items: center;
}

.profile-image {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.profile-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.profile-info__label {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.profile-section__right {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 135px;
}

.intro-label {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.intro-textarea {
  flex: 1;
  height: 104px;
  padding: 16px 20px;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #8A8A8A;
  background-color: #FFFFFF;
  resize: none;
  font-family: 'Pretendard', sans-serif;
}

.intro-textarea:focus {
  outline: none;
  border-color: #1144FF;
}

.intro-textarea::placeholder {
  color: #8A8A8A;
}

/* Section Header */
.section-header {
  padding: 20px 0;
  border-bottom: 1px solid #E8E8E8;
}

.section-header--with-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-header__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

.section-header__info {
  display: flex;
  gap: 4px;
  align-items: center;
}

.info-icon {
  width: 18px;
  height: 18px;
}

.info-text {
  font-size: 15px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.6px;
  color: #8A8A8A;
}

/* Form Fields */
.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 550px;
}

.form-field--textarea {
  width: 100%;
  height: 135px;
}

.form-field__label {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.8;
  letter-spacing: -0.6px;
  color: #3A3A3A;
  width: 100px;
}

.required {
  color: #E85555;
}

.form-field__input {
  width: 100%;
  height: 52px;
  padding: 16px 20px;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #000000;
  background-color: #FFFFFF;
}

.form-field__input::placeholder {
  color: #8A8A8A;
}

.form-field__input:focus {
  outline: none;
  border-color: #1144FF;
}

.form-field__input--active {
  border-color: #1144FF;
}

.form-field__textarea {
  width: 100%;
  height: 104px;
  padding: 16px 20px;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #000000;
  background-color: #FFFFFF;
  resize: none;
  font-family: 'Pretendard', sans-serif;
}

.form-field__textarea::placeholder {
  color: #8A8A8A;
}

.form-field__textarea:focus {
  outline: none;
  border-color: #1144FF;
}

/* Teaching Styles */
.teaching-styles {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* Save Button */
.save-button {
  align-self: flex-start;
}

/* Withdrawal Section */
.withdrawal-section {
  display: flex;
  justify-content: flex-end;
  padding: 20px 0;
  border-top: 1px solid #E8E8E8;
}

/* Modal */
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
  z-index: 1000;
}

.withdrawal-modal {
  background-color: #FFFFFF;
  border-radius: 12px;
  padding: 40px;
  max-width: 400px;
  width: 90%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.withdrawal-modal__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
  text-align: center;
}

.withdrawal-modal__message {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: -0.64px;
  color: #3A3A3A;
  margin: 0;
  text-align: center;
}

.withdrawal-modal__actions {
  display: flex;
  gap: 10px;
}

.withdrawal-modal__button {
  flex: 1;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .edit-content {
    gap: 16px;
  }

  /* Page Header */
  .page-header {
    padding: 20px 0;
    border-bottom: none;
  }

  .page-header__title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  /* Profile and Introduction Section */
  .profile-intro-section {
    flex-direction: column;
    gap: 20px;
    padding: 30px;
    border-radius: 12px;
  }

  .profile-section__left {
    gap: 10px;
    align-items: center;
  }

  .profile-image {
    width: 120px;
    height: 120px;
  }

  .profile-info {
    gap: 10px;
  }

  .profile-info__label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .profile-section__left button {
    font-size: 16px !important;
    padding: 10px 18px !important;
  }

  .profile-section__right {
    width: 100%;
    height: 135px;
  }

  .intro-label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .intro-textarea {
    height: 104px;
    font-size: 18px;
    letter-spacing: -0.72px;
    padding: 16px 20px;
  }

  /* Section Header */
  .section-header {
    padding: 20px 0;
  }

  .section-header--with-info {
    gap: 4px;
  }

  .section-header__title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  .section-header__info {
    gap: 4px;
  }

  .info-icon {
    width: 18px;
    height: 18px;
  }

  .info-text {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  /* Form Fields */
  .form-field {
    width: 100%;
    gap: 4px;
  }

  .form-field--textarea {
    width: 100%;
    height: 135px;
  }

  .form-field__label {
    font-size: 15px;
    letter-spacing: -0.6px;
    width: 100px;
  }

  .form-field__input {
    width: 100%;
    height: 52px;
    font-size: 18px;
    letter-spacing: -0.72px;
    padding: 16px 20px;
  }

  .form-field__textarea {
    width: 100%;
    height: 104px;
    font-size: 18px;
    letter-spacing: -0.72px;
    padding: 16px 20px;
  }

  /* Teaching Styles */
  .teaching-styles {
    gap: 10px;
  }

  /* Save Button */
  .save-button {
    font-size: 16px !important;
    padding: 11px 18px !important;
  }

  /* Withdrawal Section */
  .withdrawal-section {
    padding: 20px 0;
    justify-content: flex-end;
  }

  .withdrawal-section button {
    font-size: 16px !important;
    padding: 7px 18px !important;
  }

  /* Modal */
  .withdrawal-modal {
    padding: 40px;
    width: calc(100% - 40px);
    gap: 20px;
  }

  .withdrawal-modal__title {
    font-size: 24px;
    letter-spacing: -0.96px;
  }

  .withdrawal-modal__message {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .withdrawal-modal__actions {
    gap: 10px;
  }

  .withdrawal-modal__button {
    font-size: 16px !important;
    padding: 16px 18px !important;
  }
}
</style>

