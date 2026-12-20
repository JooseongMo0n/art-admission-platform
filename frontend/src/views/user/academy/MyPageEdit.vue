<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'
import defaultProfileImage from '@/assets/placeholder.svg'

const router = useRouter()

// 로딩/저장 상태
const loading = ref(false)
const saving = ref(false)

// 폼 데이터
const profileImage = ref(null)
const profileImageUrl = ref('')
const teacherIntro = ref('')
const detailPages = ref([])
const academyName = ref('')
const address = ref('')
const blogUrl = ref('')
const youtubeUrl = ref('')
const instagramUrl = ref('')
const websiteUrl = ref('')

const showWithdrawalModal = ref(false)

// 프로필 조회
const fetchProfile = async () => {
  loading.value = true
  try {
    const response = await api.get('/users/me')
    if (response.data?.data) {
      const data = response.data.data
      profileImageUrl.value = data.profileImageUrl || ''

      if (data.academy) {
        academyName.value = data.academy.name || data.name || ''
        teacherIntro.value = data.academy.description || ''
        address.value = data.academy.address || ''
        blogUrl.value = data.academy.blogUrl || ''
        youtubeUrl.value = data.academy.youtubeUrl || ''
        instagramUrl.value = data.academy.instagramUrl || ''
        websiteUrl.value = data.academy.websiteUrl || ''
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
const profileImageInput = ref(null)
const handleImageUpload = () => {
  profileImageInput.value?.click()
}

const onProfileImageChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  const formData = new FormData()
  formData.append('file', file)

  try {
    const response = await api.post('/uploads/image', formData, {
      headers: { 'Content-Type': undefined }
    })
    if (response.data?.data?.url) {
      profileImageUrl.value = response.data.data.url
      // 사용자 프로필 이미지 업데이트
      await api.put('/users/me', { profileImageUrl: response.data.data.url })
    }
  } catch (err) {
    console.error('이미지 업로드 실패:', err)
    alert('이미지 업로드에 실패했습니다.')
  }
}

// 상세페이지 업로드
const detailPageInput = ref(null)
const handleDetailPageUpload = () => {
  detailPageInput.value?.click()
}

const onDetailPageChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  const formData = new FormData()
  formData.append('file', file)

  try {
    const response = await api.post('/uploads/image', formData, {
      headers: { 'Content-Type': undefined }
    })
    if (response.data?.data?.url) {
      detailPages.value.push({
        id: Date.now(),
        image: response.data.data.url
      })
    }
  } catch (err) {
    console.error('상세페이지 업로드 실패:', err)
    alert('상세페이지 업로드에 실패했습니다.')
  }
}

const handleDeleteDetailPage = (id) => {
  detailPages.value = detailPages.value.filter(page => page.id !== id)
}

// 저장
const handleSave = async () => {
  saving.value = true
  try {
    await api.put('/users/academy', {
      name: academyName.value,
      description: teacherIntro.value,
      address: address.value,
      blogUrl: blogUrl.value,
      youtubeUrl: youtubeUrl.value,
      instagramUrl: instagramUrl.value,
      websiteUrl: websiteUrl.value
    })
    alert('변경사항이 저장되었습니다.')
  } catch (err) {
    console.error('저장 실패:', err)
    alert('저장에 실패했습니다.')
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

<template>
  <div class="edit-content">
    <!-- Page Header -->
    <div class="page-header">
      <h2 class="page-header__title">내 정보 수정</h2>
    </div>

    <!-- Hidden file inputs -->
    <input
      ref="profileImageInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="onProfileImageChange"
    />
    <input
      ref="detailPageInput"
      type="file"
      accept="image/*"
      style="display: none"
      @change="onDetailPageChange"
    />

    <!-- Combined Profile and Detail Upload Section -->
    <div class="combined-section">
      <!-- Profile Section -->
      <div class="profile-section">
        <div class="profile-section__left">
          <div class="profile-image">
            <div v-if="loading" class="profile-image__skeleton"></div>
            <img v-else :key="profileImageUrl" :src="profileImageUrl || defaultProfileImage" @error="(e) => e.target.src = defaultProfileImage" alt="프로필" />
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
            @click="handleDetailPageUpload"
          >
            업로드
          </Button>
        </div>
        <div class="detail-pages">
          <div 
            v-for="page in detailPages" 
            :key="page.id" 
            class="detail-page-item"
          >
            <img :src="page.image" alt="상세페이지" class="detail-page-image" />
            <button class="detail-page-delete" @click="handleDeleteDetailPage(page.id)">
              <img src="@/assets/icons/icon-delete.svg" alt="삭제" />
            </button>
          </div>
        </div>
      </div>

      <!-- Warning Text -->
      <p class="warning-text">
        이용권을 구매한 학원(회원 학원)은 운영진 승인 후 상세페이지 등록이 가능합니다.
      </p>
    </div>

    <!-- Form Fields -->
    <div class="form-field">
      <label class="form-field__label">학원 정보</label>
      <input 
        v-model="academyName" 
        type="text" 
        class="form-field__input form-field__input--active" 
      />
    </div>

    <div class="form-field">
      <label class="form-field__label">주소</label>
      <input 
        v-model="address" 
        type="text" 
        class="form-field__input" 
        placeholder="입력"
      />
    </div>

    <!-- SNS Info Section -->
    <div class="sns-section">
      <div class="sns-section__header">
        <h3 class="sns-section__title">SNS 정보</h3>
        <div class="sns-section__info">
          <img src="@/assets/icons/alert-circle.svg" alt="info" class="info-icon" />
          <span class="info-text">SNS URL을 적어주세요.</span>
        </div>
      </div>
    </div>

    <div class="form-field">
      <label class="form-field__label">블로그</label>
      <input 
        v-model="blogUrl" 
        type="text" 
        class="form-field__input" 
        placeholder="입력"
      />
    </div>

    <div class="form-field">
      <label class="form-field__label">유튜브</label>
      <input 
        v-model="youtubeUrl" 
        type="text" 
        class="form-field__input" 
        placeholder="입력"
      />
    </div>

    <div class="form-field">
      <label class="form-field__label">인스타그램</label>
      <input 
        v-model="instagramUrl" 
        type="text" 
        class="form-field__input" 
        placeholder="입력"
      />
    </div>

    <div class="form-field">
      <label class="form-field__label">홈페이지</label>
      <input 
        v-model="websiteUrl" 
        type="text" 
        class="form-field__input" 
        placeholder="입력"
      />
    </div>

    <!-- Save Button -->
    <Button
      :padding="'11px 18px'"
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
        class="withdrawal-button"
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
  background-color: #F7F8FB;
}

.profile-image__skeleton {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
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
  font-family: 'Pretendard', sans-serif;
}

.intro-textarea:focus {
  outline: none;
  border-color: #1144FF;
}

/* Detail Upload Section */
.detail-upload-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-upload-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.detail-page-delete img {
  width: 100%;
  height: 100%;
}

.warning-text {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #E85555;
  margin: 0;
  text-transform: uppercase;
}

/* Form Fields */
.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 550px;
}

.form-field__label {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.8;
  letter-spacing: -0.6px;
  color: #3A3A3A;
  width: 100px;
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
  color: #000000;
}

/* SNS Section */
.sns-section {
  padding: 20px 0;
  border-bottom: 1px solid #E8E8E8;
}

.sns-section__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sns-section__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

.sns-section__info {
  display: flex;
  gap: 4px;
  align-items: center;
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
  }

  .page-header__title {
    font-size: 20px;
    letter-spacing: -0.8px;
  }

  /* Combined Section */
  .combined-section {
    padding: 30px;
    gap: 20px;
    border-radius: 20px;
  }

  /* Profile Section */
  .profile-section {
    flex-direction: column;
    gap: 20px;
  }

  .profile-section__left {
    gap: 16px;
    align-items: center;
  }

  .profile-image {
    width: 120px;
    height: 120px;
  }

  .profile-info {
    gap: 10px;
    align-items: flex-start;
  }

  .profile-info__label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .profile-section__right {
    width: 100%;
  }

  .intro-label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .intro-textarea {
    min-height: 104px;
    font-size: 16px;
    letter-spacing: -0.64px;
    padding: 16px 20px;
  }

  /* Detail Upload Section */
  .detail-upload-header {
    align-items: flex-start;
    gap: 10px;
  }

  .detail-upload-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    width: 100%;
  }

  .detail-upload-label {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  .detail-upload-info {
    gap: 4px;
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

  .warning-text {
    font-size: 16px;
    letter-spacing: -0.64px;
  }

  /* Form Fields */
  .form-field {
    width: 100%;
    gap: 4px;
  }

  .form-field__label {
    font-size: 15px;
    letter-spacing: -0.6px;
  }

  .form-field__input {
    height: 52px;
    padding: 16px 20px;
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  /* SNS Section */
  .sns-section {
    padding: 20px 0;
  }

  .sns-section__header {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }

  .sns-section__title {
    font-size: 24px;
    letter-spacing: -0.96px;
  }

  .sns-section__info {
    gap: 4px;
  }

  /* Save Button */
  .save-button {
    width: 100%;
    align-self: stretch;
    font-size: 16px !important;
    padding: 11px 18px !important;
    height: 54px;
  }

  /* Withdrawal Section */
  .withdrawal-section {
    justify-content: flex-end;
    padding: 20px 0;
  }

  .withdrawal-button {
    font-size: 16px !important;
    padding: 7px 18px !important;
  }

  /* Modal */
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

  .withdrawal-modal__button {
    font-size: 16px !important;
    padding: 16px 18px !important;
  }
}
</style>

