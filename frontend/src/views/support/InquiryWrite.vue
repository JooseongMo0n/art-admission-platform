<template>
  <PageTitle
    title="문의 작성"
    subtitle="문의하실 내용을 남겨주세요."
  />

  <div class="inquiry-write">
    <div class="inquiry-write-content">
      <!-- 작성 폼 -->
      <div class="write-form">
        <!-- 카테고리 필드 -->
        <div class="form-row">
          <div class="form-label-wrapper">
            <span class="form-label">카테고리</span>
            <span class="required">*</span>
          </div>
          <select v-model="form.category" class="select-input">
            <option value="">선택해주세요</option>
            <option value="서비스 이용">서비스 이용</option>
            <option value="결제/환불">결제/환불</option>
            <option value="기술 문의">기술 문의</option>
            <option value="제휴/협력">제휴/협력</option>
            <option value="기타">기타</option>
          </select>
        </div>

        <!-- 제목 필드 -->
        <div class="form-row">
          <div class="form-label-wrapper">
            <span class="form-label">제목</span>
            <span class="required">*</span>
          </div>
          <input
            type="text"
            v-model="form.title"
            placeholder="제목을 입력해주세요."
            class="title-input"
          />
        </div>

        <!-- 내용 필드 -->
        <div class="form-row form-row--content">
          <div class="form-label-wrapper">
            <span class="form-label">내용</span>
            <span class="required">*</span>
          </div>
          <textarea
            v-model="form.content"
            placeholder="문의 내용을 입력해주세요."
            class="content-textarea"
            rows="10"
          ></textarea>
        </div>

        <!-- 비밀글 설정 -->
        <div class="form-row">
          <div class="form-label-wrapper">
            <span class="form-label">비밀글</span>
          </div>
          <div class="secret-wrapper">
            <label class="secret-checkbox">
              <input type="checkbox" v-model="form.isSecret" />
              <span>비밀글로 등록</span>
            </label>
            <input
              v-if="form.isSecret"
              type="password"
              v-model="form.password"
              placeholder="비밀번호 (4자리 이상)"
              class="password-input"
            />
          </div>
        </div>
      </div>

      <!-- 하단 버튼 -->
      <div class="bottom-actions">
        <Button
          class="list-btn"
          padding="10px 50px"
          background-color="white"
          border-style="solid"
          border-width="1px"
          border-color="#1144ff"
          border-radius="6px"
          text-color="#1144ff"
          :font-size="22"
          :font-weight="600"
          @click="goToList"
        >
          목록
        </Button>
        <Button
          class="submit-btn"
          padding="10px 50px"
          background-color="#1144ff"
          border-style="none"
          border-radius="6px"
          text-color="#ffffff"
          :font-size="22"
          :font-weight="600"
          @click="submitInquiry"
          :disabled="submitting"
        >
          {{ submitting ? '등록 중...' : '등록' }}
        </Button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/utils/api'
import Button from '@/components/common/Button.vue'
import PageTitle from '@/components/common/PageTitle.vue'

const router = useRouter()

const form = reactive({
  category: '',
  title: '',
  content: '',
  isSecret: false,
  password: ''
})

const submitting = ref(false)

const goToList = () => {
  router.push('/support/inquiry')
}

const submitInquiry = async () => {
  // 유효성 검사
  if (!form.category) {
    alert('카테고리를 선택해주세요.')
    return
  }
  if (!form.title.trim()) {
    alert('제목을 입력해주세요.')
    return
  }
  if (!form.content.trim()) {
    alert('내용을 입력해주세요.')
    return
  }
  if (form.isSecret && (!form.password || form.password.length < 4)) {
    alert('비밀글 비밀번호는 4자리 이상이어야 합니다.')
    return
  }

  submitting.value = true

  try {
    const payload = {
      category: form.category,
      title: form.title,
      content: form.content,
      isSecret: form.isSecret,
      password: form.isSecret ? form.password : null
    }

    const response = await api.post('/inquiries', payload)

    if (response.data.success) {
      alert('문의가 등록되었습니다.')
      router.push('/support/inquiry')
    }
  } catch (err) {
    console.error('문의 등록 실패:', err)
    alert(err.response?.data?.message || '문의 등록에 실패했습니다.')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.inquiry-write-content {
  display: flex;
  flex-direction: column;
  gap: 52px;
}

/* 작성 폼 */
.write-form {
  width: 100%;
  border-top: 2px solid #0f0f0f;
  padding: 40px 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 폼 행 */
.form-row {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 4px;
}

.form-row--content {
  align-items: flex-start;
}

.form-label-wrapper {
  width: 120px;
  display: flex;
  align-items: flex-start;
  flex-shrink: 0;
}

.form-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.3;
  letter-spacing: -0.64px;
}

.required {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #1144ff;
  line-height: 1.3;
  letter-spacing: -0.64px;
}

/* 셀렉트 입력 */
.select-input {
  flex: 1;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  height: 52px;
  padding: 0 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -0.72px;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  outline: none;
  cursor: pointer;
  appearance: none;
  background-image: url('@/assets/icons/dropdown.svg');
  background-repeat: no-repeat;
  background-position: right 16px center;
  background-size: 20px 20px;
}

.select-input:focus {
  border-color: #1144ff;
}

/* 제목 입력 */
.title-input {
  flex: 1;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  height: 52px;
  padding: 0 20px;
  text-align: left;
  font-size: 18px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -0.72px;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  outline: none;
}

.title-input::placeholder {
  color: #8a8a8a;
  text-align: left;
}

.title-input:focus {
  border-color: #1144ff;
}

/* 내용 입력 */
.content-textarea {
  flex: 1;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -0.72px;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  outline: none;
  resize: vertical;
  min-height: 200px;
}

.content-textarea::placeholder {
  color: #8a8a8a;
}

.content-textarea:focus {
  border-color: #1144ff;
}

/* 비밀글 설정 */
.secret-wrapper {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
}

.secret-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.secret-checkbox input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.secret-checkbox span {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -0.64px;
}

.password-input {
  width: 200px;
  height: 44px;
  padding: 0 16px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #0f0f0f;
  letter-spacing: -0.64px;
  outline: none;
}

.password-input::placeholder {
  color: #8a8a8a;
}

.password-input:focus {
  border-color: #1144ff;
}

/* 하단 버튼 */
.bottom-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .inquiry-write-content {
    margin-top: 40px;
    gap: 0;
  }

  .write-form {
    padding: 40px 0 20px 0;
    gap: 20px;
  }

  .form-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .form-label-wrapper {
    width: 120px;
  }

  .select-input,
  .title-input,
  .content-textarea {
    width: 100%;
  }

  .secret-wrapper {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .password-input {
    width: 100%;
  }

  .bottom-actions {
    flex-direction: row;
    justify-content: space-between;
  }

  .list-btn,
  .submit-btn {
    padding: 10px 18px !important;
    font-size: 16px !important;
  }
}
</style>
