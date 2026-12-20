<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="closeModal">
    <div class="modal-container">
      <!-- 헤더 -->
      <div class="modal-header">
        <div class="header-content">
          <button class="close-btn" @click="closeModal">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 7L7 21M7 7L21 21" stroke="#8A8A8A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="header-text">
            <h2 class="modal-title">생활기록부 업로드하기</h2>
            <p class="modal-description">파일 등록 방식을 선택해 주세요.</p>
          </div>
        </div>
      </div>

      <!-- 본문 -->
      <div class="modal-body">
        <!-- 옵션 1: 문서열람번호 입력 -->
        <div class="upload-option first-option">
          <label class="option-label">
            <div class="radio-wrapper">
              <input
                type="radio"
                name="uploadMethod"
                value="document"
                v-model="uploadMethod"
                class="radio-input"
              />
            </div>
            <div class="option-content">
              <p class="option-title">문서열람번호 입력</p>
              <input
                type="text"
                class="text-input"
                placeholder="문서열람번호 6자리 입력"
                v-model="documentId"
                :disabled="uploadMethod !== 'document'"
              />
            </div>
          </label>
        </div>

        <!-- 옵션 2: 파일 업로드 -->
        <div class="upload-option second-option">
          <label class="option-label">
            <div class="radio-wrapper">
              <input
                type="radio"
                name="uploadMethod"
                value="file"
                v-model="uploadMethod"
                class="radio-input"
              />
            </div>
            <div class="option-content">
              <p class="option-title">[정부 24, 나이스+] PDF, HTML 파일 등록</p>
              <div class="file-input-wrapper">
                <input
                  type="text"
                  class="text-input file-name-input"
                  :value="fileName"
                  placeholder="파일명.pdf"
                  readonly
                  :disabled="uploadMethod !== 'file'"
                />
                <button 
                  class="file-select-btn" 
                  @click="selectFile"
                  :disabled="uploadMethod !== 'file'"
                >
                  파일찾기
                </button>
                <input
                  ref="fileInput"
                  type="file"
                  accept=".pdf,.html"
                  @change="handleFileChange"
                  style="display: none"
                />
              </div>
            </div>
          </label>
        </div>

        <!-- 안내 문구 -->
        <div class="info-section">
          <div class="info-text-box">
            <p class="info-title">생활기록부가 없으신가요?</p>
            <p class="info-description">학교생활기록부는 카카오톡과 네이버를 통해 간편하게 업로드를 할 수 있습니다.</p>
          </div>
          <div class="info-links">
            <a href="https://www.gov.kr/portal/service/serviceInfo/PTR000050543" target="_blank" rel="noopener noreferrer" class="info-link">정부24 바로가기</a>
            <a href="#" class="info-link" @click.prevent="goToGuide">다운로드 안내</a>
          </div>
        </div>
      </div>

      <!-- 에러 메시지 -->
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>

      <!-- 하단 버튼 -->
      <div class="modal-footer">
        <button class="save-btn" @click="handleSave" :disabled="loading">
          <span v-if="loading" class="loading-spinner"></span>
          {{ loading ? '처리 중...' : '저장' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'

const router = useRouter()

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'save', 'error'])

const uploadMethod = ref('document')
const documentId = ref('')
const fileName = ref('')
const fileInput = ref(null)
const loading = ref(false)
const errorMessage = ref('')

// 모달 열릴 때 상태 초기화
watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    uploadMethod.value = 'document'
    documentId.value = ''
    fileName.value = ''
    errorMessage.value = ''
    loading.value = false
    if (fileInput.value) {
      fileInput.value.value = ''
    }
  }
})

const closeModal = () => {
  emit('close')
}

const selectFile = () => {
  if (uploadMethod.value === 'file') {
    fileInput.value?.click()
  }
}

const handleFileChange = (event) => {
  const file = event.target.files?.[0]
  if (file) {
    fileName.value = file.name
  }
}

const handleSave = async () => {
  errorMessage.value = ''
  loading.value = true

  try {
    if (uploadMethod.value === 'document') {
      // 문서열람번호로 정부24 API 호출
      if (!documentId.value || documentId.value.length !== 6) {
        throw new Error('문서열람번호 6자리를 입력해주세요.')
      }

      const response = await api.post('/records/verify-pin', {
        pinNo: documentId.value
      })

      if (response.data.success) {
        emit('save', {
          method: 'document',
          data: response.data.data
        })
      } else {
        throw new Error(response.data.message || '조회에 실패했습니다.')
      }
    } else {
      // PDF 파일 업로드
      const file = fileInput.value?.files?.[0]
      if (!file) {
        throw new Error('파일을 선택해주세요.')
      }

      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/student-record/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      if (response.data.success) {
        emit('save', {
          method: 'file',
          data: response.data.data
        })
      } else {
        throw new Error(response.data.message || '업로드에 실패했습니다.')
      }
    }
  } catch (error) {
    console.error('Upload error:', error)
    errorMessage.value = error.response?.data?.message || error.message || '오류가 발생했습니다.'
    emit('error', errorMessage.value)
  } finally {
    loading.value = false
  }
}

const goToGuide = () => {
  closeModal()
  router.push('/student-record-guide')
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-container {
  background-color: #ffffff;
  border-radius: 10px;
  width: 640px;
  height: 760px;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* 헤더 */
.modal-header {
  width: 100%;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 0;
  right: 0;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-text {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600; /* SemiBold */
  font-size: 24px;
  line-height: 1;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

.modal-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500; /* Medium */
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #8a8a8a;
  margin: 0;
}

/* 본문 */
.modal-body {
  display: flex;
  flex-direction: column;
  width: 100%;
}

/* 옵션 스타일 */
.upload-option {
  width: 100%;
}

.first-option {
  border-bottom: 1px solid #e8e8e8;
  padding-bottom: 40px;
}

.second-option {
  border-bottom: 1px solid #e8e8e8;
  padding: 40px 0;
}

.option-label {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  cursor: pointer;
  width: 100%;
}

.radio-wrapper {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.radio-input {
  width: 24px;
  height: 24px;
  cursor: pointer;
  margin: 0;
  accent-color: #1144ff;
  flex-shrink: 0;
}

/* 커스텀 라디오 버튼 스타일 */
.radio-input {
  appearance: none;
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  border: 2px solid #c2c2c2;
  border-radius: 50%;
  outline: none;
  cursor: pointer;
  position: relative;
  background-color: #ffffff;
  transition: all 0.2s;
}

.radio-input:checked {
  border-color: #1144ff;
}

.radio-input:checked::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #1144ff;
}

.option-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.option-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 500; /* Medium */
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.text-input {
  width: 100%;
  height: 52px;
  padding: 16px 20px;
  border: 1px solid #c2c2c2;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500; /* Medium */
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  outline: none;
  transition: border-color 0.2s;
  background-color: #ffffff;
}

.text-input:focus:not(:disabled) {
  border-color: #1144ff;
}

.text-input::placeholder {
  color: #8a8a8a;
}

.text-input:disabled {
  background-color: #f7f8fb;
  cursor: not-allowed;
}

.file-input-wrapper {
  display: flex;
  gap: 16px;
  width: 100%;
}

.file-name-input {
  flex: 1;
  min-width: 0;
}

.file-select-btn {
  height: 52px;
  padding: 14px 24px;
  background-color: #1e2124;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 500; /* Medium */
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.2);
  transition: background-color 0.2s;
}

.file-select-btn:hover:not(:disabled) {
  background-color: #2a2a2a;
}

.file-select-btn:disabled {
  background-color: #e8e8e8;
  color: #8a8a8a;
  cursor: not-allowed;
  box-shadow: none;
}

/* 안내 섹션 */
.info-section {
  padding-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-text-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-title {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600; /* SemiBold */
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0f0f0f;
  margin: 0;
  white-space: nowrap;
}

.info-description {
  font-family: 'Pretendard', sans-serif;
  font-weight: 400; /* Regular */
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #585858;
  margin: 0;
  white-space: nowrap;
}

.info-links {
  display: flex;
  gap: 20px;
}

.info-link {
  font-family: 'Pretendard', sans-serif;
  font-weight: 600; /* SemiBold */
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0218c3;
  text-decoration: none;
  cursor: pointer;
  border-bottom: 1px solid #0218c3;
  padding: 2px 0;
  white-space: nowrap;
  transition: opacity 0.2s;
}

.info-link:hover {
  opacity: 0.8;
}

/* 하단 버튼 */
.modal-footer {
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: auto;
}

.save-btn {
  padding: 16px 40px;
  background-color: #1144ff;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-weight: 600; /* SemiBold */
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.2s;
}

.save-btn:hover {
  background-color: #0a35d9;
}

.save-btn:disabled {
  background-color: #e8e8e8;
  color: #8a8a8a;
  cursor: not-allowed;
}

/* 에러 메시지 */
.error-message {
  padding: 12px 16px;
  background-color: #FFF2F2;
  border: 1px solid #FF4D4F;
  border-radius: 6px;
  color: #FF4D4F;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}

/* 로딩 스피너 */
.loading-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-right: 8px;
  vertical-align: middle;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
