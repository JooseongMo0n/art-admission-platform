<template>
  <div class="edit-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">내 정보 수정</h2>
    </div>

    <!-- Combined Section (Profile + Detail Upload) -->
    <div class="combined-section">
      <!-- Profile Section -->
      <div class="profile-section">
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
            v-model="instructorIntro" 
            class="intro-textarea"
            placeholder="강사 소개를 입력해주세요"
          ></textarea>
        </div>
      </div>

      <!-- Detail Page Upload Section -->
      <div class="detail-upload-section">
        <div class="detail-upload-header">
          <div class="detail-upload-title">
            <p class="detail-upload-label">상세페이지 업로드</p>
            <div class="detail-upload-info">
              <img src="@/assets/icons/alert-circle.svg" alt="info" class="info-icon" />
              <span class="info-text">권장사이즈 : xxx*xxxx</span>
            </div>
          </div>
          <Button
            :padding="'10px 18px'"
            :fontSize="16"
            :fontWeight="600"
            :textColor="'#FFFFFF'"
            :backgroundColor="'#1144FF'"
            :borderRadius="'6px'"
            @click="handleDetailUpload"
          >
            업로드
          </Button>
        </div>
        <div class="detail-pages">
          <div v-if="detailImage" class="detail-page-item">
            <img :src="detailImage" alt="상세페이지" class="detail-page-image" />
            <button class="detail-page-delete" @click="handleDeleteImage">
              <img src="@/assets/icons/icon-delete.svg" alt="삭제" />
            </button>
          </div>
          <div v-else class="detail-page-empty">
            <span>이미지를 업로드해주세요</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 기본 정보 Section -->
    <div class="section-header">
      <h3 class="section-title">기본 정보</h3>
    </div>

    <div class="form-field">
      <label class="form-field__label">이름</label>
      <input type="text" v-model="name" class="form-field__input form-field__input--active" />
    </div>

    <div class="form-field">
      <label class="form-field__label">닉네임</label>
      <input type="text" v-model="nickname" class="form-field__input" placeholder="입력" />
    </div>

    <div class="form-field">
      <label class="form-field__label">학력</label>
      <input type="text" v-model="education" class="form-field__input" placeholder="입력" />
    </div>

    <div class="form-field">
      <div class="form-field__label-row">
        <label class="form-field__label">한마디 소개</label>
        <span class="form-field__hint">강사리스트에 소개문구로 보여집니다.</span>
      </div>
      <input type="text" v-model="shortIntro" class="form-field__input" placeholder="입력" />
    </div>

    <div class="form-field">
      <div class="form-field__label-row">
        <label class="form-field__label">전문 분야</label>
        <span class="form-field__hint">쉼표(,)로 구분하여 입력</span>
      </div>
      <input type="text" v-model="expertise" class="form-field__input" placeholder="예: 디자인, 미술, 회화" />
    </div>

    <div class="form-field form-field--textarea">
      <label class="form-field__label">경력</label>
      <textarea v-model="career" class="form-field__textarea" placeholder="입력"></textarea>
    </div>

    <!-- 카드 타이틀 Section -->
    <div class="section-header section-header--with-info">
      <h3 class="section-title">카드 타이틀 설정</h3>
      <div class="section-header__info">
        <img src="@/assets/icons/alert-circle.svg" alt="info" class="info-icon" />
        <span class="info-text">강사 리스트 카드에 표시됩니다.</span>
      </div>
    </div>

    <div class="form-field">
      <label class="form-field__label">카드 타이틀 1번째 줄</label>
      <input type="text" v-model="cardTitleLine1" class="form-field__input" placeholder="입력" />
    </div>

    <div class="form-field">
      <label class="form-field__label">카드 타이틀 2번째 줄</label>
      <input type="text" v-model="cardTitleLine2" class="form-field__input" placeholder="입력" />
    </div>

    <!-- 지도 스타일 Section -->
    <div class="section-header">
      <h3 class="section-title">지도 스타일</h3>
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
        label="꼼꼼해요"
      />
      <CheckboxButton
        v-model="teachingStyles.passionate"
        label="꼼꼼해요"
      />
      <CheckboxButton
        v-model="teachingStyles.delicate"
        label="꼼꼼해요"
      />
      <CheckboxButton
        v-model="teachingStyles.free"
        label="꼼꼼해요"
      />
    </div>

    <!-- SNS 정보 Section -->
    <div class="section-header section-header--with-info">
      <h3 class="section-title">SNS 정보</h3>
      <div class="section-header__info">
        <img src="@/assets/icons/alert-circle.svg" alt="info" class="info-icon" />
        <span class="info-text">SNS URL을 적어주세요.</span>
      </div>
    </div>

    <div class="form-field">
      <label class="form-field__label">유튜브</label>
      <input type="text" v-model="youtubeUrl" class="form-field__input" placeholder="입력" />
    </div>

    <div class="form-field">
      <label class="form-field__label">인스타그램</label>
      <input type="text" v-model="instagramUrl" class="form-field__input" placeholder="입력" />
    </div>

    <!-- Save Changes Button -->
    <Button
      padding="11px 18px"
      :fontSize="16"
      :fontWeight="600"
      :textColor="'#FFFFFF'"
      :backgroundColor="'#1144FF'"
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

    <!-- Withdrawal Confirmation Modal -->
    <Teleport to="body">
      <div v-if="showWithdrawalModal" class="modal-overlay" @click.self="closeWithdrawalModal">
        <div class="withdrawal-modal">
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

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import CheckboxButton from '@/components/common/CheckboxButton.vue'
import api from '@/utils/api'
import instructorProfileImg from '@/assets/placeholder.svg'

const router = useRouter()

// 로딩 상태
const loading = ref(false)
const saving = ref(false)

// 폼 데이터
const profileImage = ref(instructorProfileImg)
const instructorIntro = ref('')
const detailImage = ref('')
const name = ref('')
const nickname = ref('')
const education = ref('')
const shortIntro = ref('')
const career = ref('')
const cardTitleLine1 = ref('')
const cardTitleLine2 = ref('')
const expertise = ref('')

// 지도 스타일 옵션
const teachingStyleOptions = ['꼼꼼해요', '호랑이선생님', '유쾌해요', '스파르타', '차분해요', '친절해요', '열정적이에요', '섬세해요', '자유로워요']

// 지도 스타일 (다중 선택 가능)
const teachingStyles = ref({
  detail: false,
  tiger: false,
  cheerful: false,
  sparta: false,
  calm: false,
  kind: false,
  passionate: false,
  delicate: false,
  free: false
})

// 선택된 스타일 배열
const selectedStyles = ref([])

const youtubeUrl = ref('')
const instagramUrl = ref('')

const showWithdrawalModal = ref(false)

// 프로필 데이터 로드
const fetchProfile = async () => {
  loading.value = true
  try {
    // 사용자 기본 정보 조회
    const userRes = await api.get('/users/me')
    if (userRes.data?.data) {
      const userData = userRes.data.data
      name.value = userData.name || ''
      nickname.value = userData.nickname || ''
      profileImage.value = userData.profileImageUrl || instructorProfileImg
    }

    // 강사 프로필 조회
    const instructorRes = await api.get('/instructors/me/profile')
    if (instructorRes.data?.data?.instructor) {
      const instructor = instructorRes.data.data.instructor
      instructorIntro.value = instructor.bio || ''
      education.value = instructor.educationBackground || ''
      shortIntro.value = instructor.introduction || ''
      career.value = instructor.careerSummary || ''
      youtubeUrl.value = instructor.youtubeUrl || ''
      instagramUrl.value = instructor.instagramUrl || ''
      cardTitleLine1.value = instructor.cardTitleLine1 || ''
      cardTitleLine2.value = instructor.cardTitleLine2 || ''
      expertise.value = (instructor.expertise || []).join(', ')

      // 상세 이미지 로드
      if (instructor.detailImages && Array.isArray(instructor.detailImages) && instructor.detailImages.length > 0) {
        detailImage.value = instructor.detailImages[0] || ''
      }

      // 지도 스타일 배열을 체크박스 상태로 변환
      selectedStyles.value = instructor.teachingStyles || []
      if (instructor.teachingStyles && Array.isArray(instructor.teachingStyles)) {
        teachingStyles.value = {
          detail: instructor.teachingStyles.includes('꼼꼼해요'),
          tiger: instructor.teachingStyles.includes('호랑이선생님'),
          cheerful: instructor.teachingStyles.includes('유쾌해요'),
          sparta: instructor.teachingStyles.includes('스파르타'),
          calm: instructor.teachingStyles.includes('차분해요'),
          kind: instructor.teachingStyles.includes('친절해요'),
          passionate: instructor.teachingStyles.includes('열정적이에요'),
          delicate: instructor.teachingStyles.includes('섬세해요'),
          free: instructor.teachingStyles.includes('자유로워요')
        }
      }
    }
  } catch (err) {
    console.error('프로필 조회 실패:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProfile()
})

// 프로필 이미지 업로드
const handleImageUpload = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await api.post('/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (response.data?.data?.url) {
        profileImage.value = response.data.data.url
      }
    } catch (err) {
      console.error('이미지 업로드 실패:', err)
      alert('이미지 업로드에 실패했습니다.')
    }
  }
  input.click()
}

// 상세페이지 이미지 업로드
const handleDetailUpload = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await api.post('/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (response.data?.data?.url) {
        detailImage.value = response.data.data.url
      }
    } catch (err) {
      console.error('상세 이미지 업로드 실패:', err)
      alert('이미지 업로드에 실패했습니다.')
    }
  }
  input.click()
}

const handleDeleteImage = () => {
  detailImage.value = ''
}

// 변경사항 저장
const handleSave = async () => {
  saving.value = true
  try {
    // 지도 스타일 배열 생성
    const styleArray = []
    if (teachingStyles.value.detail) styleArray.push('꼼꼼해요')
    if (teachingStyles.value.tiger) styleArray.push('호랑이선생님')
    if (teachingStyles.value.cheerful) styleArray.push('유쾌해요')
    if (teachingStyles.value.sparta) styleArray.push('스파르타')
    if (teachingStyles.value.calm) styleArray.push('차분해요')
    if (teachingStyles.value.kind) styleArray.push('친절해요')
    if (teachingStyles.value.passionate) styleArray.push('열정적이에요')
    if (teachingStyles.value.delicate) styleArray.push('섬세해요')
    if (teachingStyles.value.free) styleArray.push('자유로워요')

    // 사용자 기본 정보 수정
    await api.put('/users/me', {
      name: name.value,
      nickname: nickname.value,
      profileImageUrl: profileImage.value !== instructorProfileImg ? profileImage.value : undefined
    })

    // 상세 이미지 배열 생성
    const detailImagesArray = detailImage.value ? [detailImage.value] : []

    // 강사 프로필 수정
    await api.put('/instructors/me', {
      introduction: shortIntro.value,
      bio: instructorIntro.value,
      educationBackground: education.value,
      careerSummary: career.value,
      teachingStyles: styleArray,
      expertise: expertise.value.split(',').map(s => s.trim()).filter(Boolean),
      youtubeUrl: youtubeUrl.value,
      instagramUrl: instagramUrl.value,
      cardTitleLine1: cardTitleLine1.value,
      cardTitleLine2: cardTitleLine2.value,
      detailImages: detailImagesArray
    })

    alert('변경사항이 저장되었습니다.')
  } catch (err) {
    console.error('저장 실패:', err)
    alert(err.response?.data?.message || '저장에 실패했습니다.')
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
</script>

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

/* Combined Section */
.combined-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 30px;
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 12px;
}

/* Profile Section */
.profile-section {
  display: flex;
  gap: 40px;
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
  min-height: 104px;
  padding: 16px 20px;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #3A3A3A;
  background-color: #FFFFFF;
  resize: none;
}

.intro-textarea::placeholder {
  color: #C2C2C2;
}

/* Detail Upload Section */
.detail-upload-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-upload-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-upload-title {
  display: flex;
  gap: 10px;
  align-items: center;
}

.detail-upload-label {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #0F0F0F;
  margin: 0;
  text-transform: uppercase;
}

.detail-upload-info {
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

.detail-pages {
  display: flex;
  gap: 10px;
}

.detail-page-item {
  position: relative;
  width: 200px;
  height: 120px;
}

.detail-page-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.detail-page-delete {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.detail-page-delete img {
  width: 100%;
  height: 100%;
}

.detail-page-empty {
  width: 200px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #C2C2C2;
  border-radius: 4px;
  background-color: #FFFFFF;
}

.detail-page-empty span {
  font-size: 14px;
  color: #8A8A8A;
}

/* Section Headers */
.section-header {
  padding: 20px 0;
  border-bottom: 1px solid #E8E8E8;
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.section-header--with-info {
  align-items: center;
}

.section-title {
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

/* Form Fields */
.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 550px;
}

.form-field--textarea {
  height: 135px;
}

.form-field__label-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.form-field__label {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.8;
  letter-spacing: -0.6px;
  color: #3A3A3A;
}

.form-field__hint {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.8;
  letter-spacing: -0.6px;
  color: #8A8A8A;
}

.form-field__input,
.form-field__textarea {
  width: 100%;
  height: 52px;
  padding: 16px 20px;
  border: 1px solid #C2C2C2;
  border-radius: 6px;
  background-color: #FFFFFF;
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
}

.form-field__textarea {
  height: 104px;
  resize: none;
}

.form-field__input::placeholder,
.form-field__textarea::placeholder {
  color: #8A8A8A;
}

.form-field__input:focus,
.form-field__textarea:focus {
  outline: none;
  border-color: #1144FF;
}

.form-field__input--active {
  border-color: #1144FF;
}

/* Teaching Styles */
.teaching-styles {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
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

/* Withdrawal Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.withdrawal-modal {
  background-color: #FFFFFF;
  border-radius: 12px;
  box-shadow: 4px 4px 8px 0px rgba(0, 0, 0, 0.1);
  max-width: 408px;
  width: 100%;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  text-align: center;
}

.withdrawal-modal__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

.withdrawal-modal__message {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.8;
  letter-spacing: -0.64px;
  color: #3A3A3A;
  margin: 0;
}

.withdrawal-modal__actions {
  display: flex;
  gap: 10px;
  width: 100%;
}

.withdrawal-modal__button {
  flex: 1;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  /* Page Header */
  .page-header__title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  /* Profile Section */
  .profile-section {
    flex-direction: column;
    gap: 40px;
  }

  .profile-section__left {
    gap: 10px;
  }

  .profile-image {
    width: 120px;
    height: 120px;
  }

  .profile-info__label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .intro-label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .intro-textarea {
    min-height: 104px;
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  /* Detail Upload Section */
  .detail-upload-header {
    gap: 10px;
  }

  .detail-upload-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .detail-upload-label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .info-text {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .detail-pages {
    flex-direction: column;
    gap: 10px;
  }

  .detail-page-item {
    width: 200px;
    height: 120px;
  }

  /* Section Headers */
  .section-title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  /* Form Fields */
  .form-field {
    width: 100%;
  }

  .form-field__label {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .form-field__hint {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .form-field__input,
  .form-field__textarea {
    height: 52px;
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .form-field__textarea {
    height: 104px;
  }

  /* Save Button */
  .save-button {
    font-size: 16px !important;
    padding: 11px 18px !important;
  }

  /* Withdrawal Section */
  .withdrawal-section {
    padding: 20px 0;
  }

  .withdrawal-section button {
    font-size: 16px !important;
    padding: 7px 18px !important;
  }
}
</style>
