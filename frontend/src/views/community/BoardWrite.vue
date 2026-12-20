<template>
  <PageTitle
    :title="boardInfo.title"
    :subtitle="boardInfo.description"
  />

  <div class="board-write">

  <div class="board-write-content">
    <!-- 작성 폼 -->
      <div class="write-form">
        <!-- 구분 필드 -->
        <div class="form-row">
          <div class="form-label-wrapper">
            <span class="form-label">태그</span>
            <span class="required">*</span>
          </div>
          <div class="form-input-wrapper">
            <div class="select-box" @click="focusTagInput">
              <input
                ref="tagInputRef"
                type="text"
                v-model="customTagInput"
                @focus="showTagDropdown = true"
                @keydown="handleCustomTagKeydown"
                :placeholder="selectedTags.length > 0 ? '태그 직접 입력' : '태그 선택 또는 직접 입력'"
                class="tag-input-field"
              />
              <span class="add-icon" @click.stop="addCustomTag">+</span>
              <!-- 태그 드롭다운 -->
              <div v-if="showTagDropdown" class="tag-dropdown" @click.stop>
                <div
                  v-for="tag in filteredTags"
                  :key="tag"
                  class="tag-option"
                  :class="{ selected: selectedTags.includes(tag) }"
                  @click="toggleTag(tag)"
                >
                  {{ tag }}
                  <span v-if="selectedTags.includes(tag)" class="check-icon">✓</span>
                </div>
                <div v-if="filteredTags.length === 0 && customTagInput.trim()" class="tag-option-hint">
                  Enter를 눌러 "{{ customTagInput.trim() }}" 태그 추가
                </div>
              </div>
            </div>
            <div class="tag-list" v-if="selectedTags.length > 0">
              <span
                v-for="tag in selectedTags"
                :key="tag"
                class="tag-badge"
                @click="removeTag(tag)"
              >
                {{ tag }} ×
              </span>
            </div>
          </div>
        </div>

        <!-- 제목 필드 -->
        <div class="form-row">
          <div class="form-label-wrapper">
            <span class="form-label">제목</span>
            <span class="required">*</span>
          </div>
          <input
            type="text"
            v-model="postTitle"
            placeholder="제목을 입력해주세요."
            class="title-input"
          />
        </div>

        <!-- 합격후기 전용 필드 -->
        <template v-if="boardSlug === 'success-stories'">
          <!-- 대학명 -->
          <div class="form-row">
            <div class="form-label-wrapper">
              <span class="form-label">대학명</span>
              <span class="required">*</span>
            </div>
            <input
              type="text"
              v-model="universityName"
              placeholder="대학명을 입력해주세요."
              class="title-input"
            />
          </div>

          <!-- 학과 -->
          <div class="form-row">
            <div class="form-label-wrapper">
              <span class="form-label">학과</span>
              <span class="required">*</span>
            </div>
            <input
              type="text"
              v-model="department"
              placeholder="학과를 입력해주세요."
              class="title-input"
            />
          </div>

          <!-- 입시전형 -->
          <div class="form-row">
            <div class="form-label-wrapper">
              <span class="form-label">입시전형</span>
              <span class="required">*</span>
            </div>
            <select v-model="admissionType" class="select-input">
              <option value="">선택해주세요</option>
              <option value="early">수시</option>
              <option value="regular">정시</option>
            </select>
          </div>
        </template>

        <!-- 실기 기출문제 전용 필드 -->
        <template v-if="boardSlug === 'past-papers'">
          <!-- 입시전형 (수시/정시) -->
          <div class="form-row">
            <div class="form-label-wrapper">
              <span class="form-label">입시전형</span>
              <span class="required">*</span>
            </div>
            <select v-model="admissionType" class="select-input select-input--narrow">
              <option value="">선택해주세요</option>
              <option value="early">수시</option>
              <option value="regular">정시</option>
            </select>
          </div>
        </template>

        <!-- 에디터 -->
        <div class="editor-wrapper">
          <div class="editor-label">
            <span class="form-label">내용</span>
            <span class="required">*</span>
          </div>
          <div class="editor-container">
            <QuillEditor
              ref="quillEditor"
              v-model:content="editorContent"
              contentType="html"
              :toolbar="toolbarOptions"
              theme="snow"
              placeholder="내용을 입력하세요..."
            />
          </div>
        </div>

        <!-- 파일 첨부 -->
        <div class="form-row form-row-file">
          <input
            type="text"
            v-model="fileName"
            placeholder="파일제목.pdf"
            class="file-input"
            readonly
          />
          <button class="file-attach-btn" @click="triggerFileInput">
            <span>파일첨부</span>
          </button>
          <input
            ref="fileInputRef"
            type="file"
            @change="handleFileChange"
            style="display: none"
            accept=".pdf,.doc,.docx,.hwp,.jpg,.jpeg,.png"
          />
        </div>

        <!-- 경고 박스 -->
        <div class="warning-box">
          <div class="warning-icon">
            <img :src="alertCircleIcon" alt="alert" />
          </div>
          <div class="warning-text">
            <p>서비스 오류 신고, 질문 등은 채널톡 문의 바랍니다.</p>
            <p>다음에 해당하는 경우 사전 통지 없이 게시글이 삭제 및 이용에 제한이 있을 수 있습니다.</p>
            <p>욕설, 비방, 음란물 등 불건전한 글이나 저작권 침해, 명예훼손의 우려가 있는 경우</p>
            <p>게시판의 성격에 부합하지 않는다고 판단(상업적 광고, 반복글 등)되는 경우</p>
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
        <div class="right-actions">
          <div class="anonymous-checkbox">
            <input type="checkbox" id="anonymous" v-model="isAnonymous" />
            <label for="anonymous">익명 글 쓰기</label>
          </div>
          <Button
            class="submit-btn"
            padding="10px 50px"
            background-color="#e3e9ff"
            border-style="none"
            border-radius="6px"
            text-color="#1144ff"
            :font-size="22"
            :font-weight="600"
            @click="submitPost"
            :disabled="submitting"
          >
            {{ submitting ? (isEditMode ? '수정 중...' : '등록 중...') : (isEditMode ? '수정' : '등록') }}
          </Button>
        </div>
      </div>
  </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'
import PageTitle from '@/components/common/PageTitle.vue'

// Props
const props = defineProps({
  boardSlug: {
    type: String,
    required: true
  },
  id: {
    type: [String, Number],
    default: null
  }
})

// 수정 모드 여부
const isEditMode = computed(() => !!props.id)

const router = useRouter()
const route = useRoute()

// 아이콘
const tagIcon = ref(new URL('@/assets/icons/icon-tag.svg', import.meta.url).href)
const alertCircleIcon = ref(new URL('@/assets/icons/board-write-alert.svg', import.meta.url).href)

// 게시판 타이틀 매핑
const boardTitles = {
  'free-board': { title: '자유게시판', description: '자유롭게 소통하는 공간입니다.' },
  'success-stories': { title: '합격후기', description: '합격의 기쁨을 나눠주세요.' },
  'past-papers': { title: '실기 기출문제', description: '실기 기출문제를 공유합니다.' },
  'past-papers-2': { title: '면접 기출문제', description: '면접 기출문제를 공유합니다.' }
}

const boardInfo = computed(() => {
  const info = boardTitles[props.boardSlug] || { title: '게시판', description: '' }
  if (isEditMode.value) {
    return { title: `${info.title} 수정`, description: '게시글을 수정합니다.' }
  }
  return info
})

// 폼 데이터
const postTitle = ref('')
const fileName = ref('')
const isAnonymous = ref(false)
const selectedFile = ref(null)
const submitting = ref(false)

// 태그 관련
const showTagDropdown = ref(false)
const selectedTags = ref([])

// 게시판별 사용 가능한 태그 정의
const boardTags = {
  'free-board': ['수시특강', '정시특강', '수시', '정시', '학원추천', '재수', '반수', '고3', '학원정보', '입시미술학원'],
  'success-stories': ['서류합격', '수시합격', '정시합격', '재수성공', '비실기전형', '면접합격', '생기부전략'],
  'past-papers': ['실기기출', '문제은행', '수시특강', '서울여대', '경희대', '홍대', '미활보', '생기부'],
  'past-papers-regular': ['실기기출', '문제은행', '가군', '나군', '다군', '정시특강', '국민대', '미술학원추천', '미대재수'],
  'past-papers-2': ['면접', '예상질문', '기출질문', '후기', '면접분위기', '홍대면접', '미술사'],
  'notice': ['이벤트', '업데이트 안내', '입시변경사항']
}

const availableTags = computed(() => boardTags[props.boardSlug] || ['일반'])

// 직접 입력 태그
const customTagInput = ref('')
const tagInputRef = ref(null)

// 입력값에 따라 태그 필터링
const filteredTags = computed(() => {
  const input = customTagInput.value.trim().toLowerCase()
  if (!input) return availableTags.value
  return availableTags.value.filter(tag => tag.toLowerCase().includes(input))
})

const focusTagInput = () => {
  tagInputRef.value?.focus()
}

const addCustomTag = () => {
  const input = customTagInput.value.trim()
  if (!input) return

  // 정확히 일치하는 태그가 있으면 그것을 추가
  const exactMatch = availableTags.value.find(tag => tag === input)
  const tagToAdd = exactMatch || input

  if (!selectedTags.value.includes(tagToAdd)) {
    selectedTags.value.push(tagToAdd)
  }
  customTagInput.value = ''
}

const handleCustomTagKeydown = (e) => {
  // 한글 IME 조합 중이면 무시
  if (e.isComposing || e.keyCode === 229) return

  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
    addCustomTag()
  }
}

const toggleTag = (tag) => {
  const index = selectedTags.value.indexOf(tag)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tag)
  }
}

const removeTag = (tag) => {
  const index = selectedTags.value.indexOf(tag)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  }
}

// 드롭다운 외부 클릭 시 닫기
const closeTagDropdown = (e) => {
  if (!e.target.closest('.select-box')) {
    showTagDropdown.value = false
  }
}

// 수정 모드일 때 기존 게시글 불러오기
const fetchPost = async () => {
  if (!isEditMode.value) return

  try {
    const response = await api.get(`/community/${props.boardSlug}/${props.id}`)
    if (response.data.success) {
      const data = response.data.data
      postTitle.value = data.title || ''
      editorContent.value = data.content || ''
      selectedTags.value = data.tags || []
      // 첨부파일 정보
      if (data.fileName) {
        fileName.value = data.fileName
      }
      // 합격후기 필드
      if (props.boardSlug === 'success-stories') {
        universityName.value = data.universityName || ''
        department.value = data.department || ''
        admissionType.value = data.admissionType || ''
      }
      // 실기 기출문제 필드
      if (props.boardSlug === 'past-papers') {
        admissionType.value = data.admissionType || ''
      }
    }
  } catch (err) {
    console.error('게시글 불러오기 실패:', err)
    alert('게시글을 불러올 수 없습니다.')
    router.push(`/community/${props.boardSlug}`)
  }
}

onMounted(() => {
  document.addEventListener('click', closeTagDropdown)
  fetchPost()

  // past-papers 게시판에서 새 글 작성 시 query에서 type 기본값 설정
  if (props.boardSlug === 'past-papers' && !isEditMode.value) {
    const typeFromQuery = route.query.type
    if (typeFromQuery === 'early' || typeFromQuery === 'regular') {
      admissionType.value = typeFromQuery
    }
  }
})

onUnmounted(() => {
  document.removeEventListener('click', closeTagDropdown)
})

// 합격후기 전용 필드
const universityName = ref('')
const department = ref('')
const admissionType = ref('')

// Quill 에디터
const quillEditor = ref(null)
const editorContent = ref(``)

// 파일 입력 ref
const fileInputRef = ref(null)

// Quill 툴바 옵션
const toolbarOptions = [
  [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
  [{ 'size': ['small', false, 'large', 'huge'] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ 'color': [] }, { 'background': [] }],
  [{ 'align': [] }],
  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
  ['link', 'image', 'video'],
  ['clean']
]

// 파일 업로드 핸들러
const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const handleFileChange = (event) => {
  const file = event.target.files?.[0]
  if (file) {
    selectedFile.value = file
    fileName.value = file.name
  }
}

// 목록으로 이동
const goToList = () => {
  // past-papers 게시판일 때 type 유지
  if (props.boardSlug === 'past-papers' && admissionType.value) {
    router.push(`/community/${props.boardSlug}?type=${admissionType.value}`)
  } else {
    router.push(`/community/${props.boardSlug}`)
  }
}

// 글 등록
const submitPost = async () => {
  // 유효성 검사
  if (!postTitle.value.trim()) {
    alert('제목을 입력해주세요.')
    return
  }
  if (!editorContent.value || editorContent.value === '<p><br></p>') {
    alert('내용을 입력해주세요.')
    return
  }

  // 합격후기 필드 유효성 검사
  if (props.boardSlug === 'success-stories') {
    if (!universityName.value.trim()) {
      alert('대학명을 입력해주세요.')
      return
    }
    if (!department.value.trim()) {
      alert('학과를 입력해주세요.')
      return
    }
    if (!admissionType.value) {
      alert('입시전형을 선택해주세요.')
      return
    }
  }

  // 실기 기출문제 필드 유효성 검사
  if (props.boardSlug === 'past-papers') {
    if (!admissionType.value) {
      alert('입시전형을 선택해주세요.')
      return
    }
  }

  submitting.value = true

  try {
    // FormData 생성 (파일 첨부 시)
    const formData = new FormData()
    formData.append('title', postTitle.value)
    formData.append('content', editorContent.value)
    formData.append('isAnonymous', isAnonymous.value)

    // 태그 추가
    if (selectedTags.value.length > 0) {
      formData.append('tags', JSON.stringify(selectedTags.value))
    }

    // 합격후기 추가 필드
    if (props.boardSlug === 'success-stories') {
      formData.append('universityName', universityName.value)
      formData.append('department', department.value)
      formData.append('admissionType', admissionType.value)
    }

    // 실기 기출문제 추가 필드
    if (props.boardSlug === 'past-papers') {
      formData.append('admissionType', admissionType.value)
    }

    if (selectedFile.value) {
      formData.append('file', selectedFile.value)
    }

    let response
    if (isEditMode.value) {
      // 수정 모드
      response = await api.put(`/community/${props.boardSlug}/${props.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
    } else {
      // 작성 모드
      response = await api.post(`/community/${props.boardSlug}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
    }

    if (response.data.success) {
      alert(isEditMode.value ? '게시글이 수정되었습니다.' : '게시글이 등록되었습니다.')
      // 게시글로 이동
      if (isEditMode.value) {
        router.push(`/community/${props.boardSlug}/${props.id}`)
      } else if (response.data.data?.id) {
        router.push({ name: 'board-view', params: { boardSlug: props.boardSlug, id: response.data.data.id } })
      } else {
        goToList()
      }
    }
  } catch (err) {
    console.error('게시글 등록 실패:', err)
    alert(err.response?.data?.message || '게시글 등록에 실패했습니다.')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.board-write-content {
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
  position: relative;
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

.form-input-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

/* 셀렉트 박스 */
.select-box {
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  height: 52px;
  width: 366px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
}

.select-placeholder {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tag-icon {
  width: 16.667px;
  height: 16.667px;
}

.select-placeholder span {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #cccccc;
  letter-spacing: -0.084px;
  line-height: 20px;
}

.add-icon {
  font-family: 'Inter', 'Noto Sans KR', sans-serif;
  font-size: 18px;
  font-weight: 500;
  color: #8a8a8a;
  letter-spacing: -0.72px;
}

/* 태그 드롭다운 */
.tag-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  margin-top: 4px;
  max-height: 200px;
  overflow-y: auto;
}

.tag-option {
  padding: 12px 16px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #0f0f0f;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background-color 0.2s;
}

.tag-option:hover {
  background-color: #f5f5f5;
}

.tag-option.selected {
  background-color: #e6ebff;
  color: #1144ff;
}

.check-icon {
  color: #1144ff;
  font-weight: 600;
}

/* 태그 입력 필드 */
.tag-input-field {
  flex: 1;
  border: none;
  outline: none;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #0f0f0f;
  background: transparent;
}

.tag-input-field::placeholder {
  color: #cccccc;
  font-weight: 700;
  letter-spacing: -0.084px;
}

/* 태그 힌트 */
.tag-option-hint {
  padding: 12px 16px;
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  color: #666;
  background-color: #f9f9f9;
  border-top: 1px solid #e0e0e0;
}

/* 태그 리스트 */
.tag-list {
  display: flex;
  gap: 16px;
  align-items: center;
}

.tag-badge {
  background-color: #e6ebff;
  color: #5f7beb;
  padding: 5px 14px;
  border-radius: 26px;
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.52px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.tag-badge:hover {
  background-color: #d0d9ff;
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

.select-input--narrow {
  flex: none;
  width: 200px;
}

/* 에디터 */
.editor-wrapper {
  width: 100%;
}

.editor-label {
  display: none;
}

.editor-container {
  width: 100%;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 24px;
  overflow: hidden;
}

/* Quill 에디터 커스텀 스타일 */
.editor-container :deep(.ql-toolbar) {
  border: none;
  border-bottom: 1px solid #e2e8f0;
  padding: 12px;
  background-color: #fafafa;
}

.editor-container :deep(.ql-container) {
  border: none;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 16px;
}

.editor-container :deep(.ql-editor) {
  min-height: 400px;
  padding: 24px;
  color: #475569;
  line-height: 1.6;
}

.editor-container :deep(.ql-editor.ql-blank::before) {
  color: #adb5bd;
  font-style: normal;
  left: 24px;
  right: 24px;
}

/* Quill 툴바 버튼 스타일 */
.editor-container :deep(.ql-toolbar button) {
  width: 32px;
  height: 32px;
  padding: 4px;
}

.editor-container :deep(.ql-toolbar button:hover) {
  color: #1144ff;
}

.editor-container :deep(.ql-toolbar button.ql-active) {
  color: #1144ff;
}

.editor-container :deep(.ql-toolbar .ql-stroke) {
  stroke: #475569;
}

.editor-container :deep(.ql-toolbar button:hover .ql-stroke) {
  stroke: #1144ff;
}

.editor-container :deep(.ql-toolbar button.ql-active .ql-stroke) {
  stroke: #1144ff;
}

.editor-container :deep(.ql-toolbar .ql-fill) {
  fill: #475569;
}

.editor-container :deep(.ql-toolbar button:hover .ql-fill) {
  fill: #1144ff;
}

.editor-container :deep(.ql-toolbar button.ql-active .ql-fill) {
  fill: #1144ff;
}

/* Quill 드롭다운 스타일 */
.editor-container :deep(.ql-toolbar select) {
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  padding: 4px 8px;
}

/* 파일 첨부 */
.file-input {
  flex: 1;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  height: 52px;
  padding: 0 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 500;
  color: #8a8a8a;
  letter-spacing: -0.72px;
  text-align: center;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  outline: none;
}

.file-attach-btn {
  background-color: #1144ff;
  color: white;
  border: none;
  border-radius: 6px;
  height: 52px;
  padding: 10px 23px;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.72px;
  cursor: pointer;
  transition: background-color 0.2s;
  flex-shrink: 0;
}

.file-attach-btn:hover {
  background-color: #0d36cc;
}

/* 경고 박스 */
.warning-box {
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  gap: 20px;
  width: 100%;
}

.warning-icon {
  align-self: center;
  width: 40px;
  height: 36px;
  flex-shrink: 0;
}

.warning-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.warning-text {
  flex: 1;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #3a3a3a;
  line-height: 1.5;
  letter-spacing: -0.56px;
}

.warning-text p {
  margin: 0 0 4px 0;
}

.warning-text p:last-child {
  margin: 0;
}

/* 하단 버튼 */
.bottom-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.right-actions {
  display: flex;
  align-items: center;
  gap: 28px;
}

.anonymous-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
}

.anonymous-checkbox input[type="checkbox"] {
  width: 25px;
  height: 25px;
  border: 1px solid #8a8a8a;
  border-radius: 3px;
  cursor: pointer;
  margin: 0;
  appearance: none;
  background-color: white;
  position: relative;
}

.anonymous-checkbox input[type="checkbox"]:checked::before {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 16px;
  color: #1144ff;
}

.anonymous-checkbox label {
  font-family: 'Inter', 'Noto Sans KR', sans-serif;
  font-size: 21px;
  font-weight: 500;
  color: #8a8a8a;
  letter-spacing: -0.84px;
  cursor: pointer;
  margin: 0;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .board-write-content {
    margin-top: 40px;
    gap: 0;
  }

  /* 작성 폼 */
  .write-form {
    padding: 40px 0 20px 0;
    gap: 20px;
  }

  /* 폼 행 */
  .form-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .form-label-wrapper {
    width: 120px;
  }

  .form-label {
    font-size: 16px;
    line-height: 1.3;
    letter-spacing: -0.64px;
  }

  .required {
    font-size: 16px;
    line-height: 1.3;
    letter-spacing: -0.64px;
  }

  .form-input-wrapper {
    width: 100%;
    gap: 10px;
    flex-direction: column;
  }

  /* 셀렉트 박스 */
  .select-box {
    width: 100%;
    height: 52px;
    padding: 16px 20px;
  }

  .tag-list {
    width: 100%;
    gap: 10px;
  }

  /* 제목 입력 */
  .title-input {
    width: 100%;
    height: 52px;
    padding: 16px 20px;
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  /* 에디터 */
  .editor-wrapper {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .editor-label {
    display: flex;
    align-items: flex-start;
    width: 120px;
  }

  .editor-container {
    width: 100%;
  }

  .editor-container :deep(.ql-editor) {
    min-height: 300px;
    padding: 24px;
  }

  /* 파일 첨부 행 - 가로 배치 */
  .form-row-file {
    flex-direction: row;
    align-items: center;
    gap: 4px;
  }

  /* 파일 첨부 */
  .file-input {
    flex: 1;
    width: auto;
    height: 52px;
    padding: 16px 20px;
    font-size: 18px;
    letter-spacing: -0.72px;
  }

  .file-attach-btn {
    width: auto;
    height: 52px;
    padding: 10px 23px;
    font-size: 18px;
    letter-spacing: -0.72px;
    flex-shrink: 0;
  }

  /* 경고 박스 */
  .warning-box {
    padding: 24px;
    gap: 20px;
  }

  .warning-icon {
    width: 40px;
    height: 36px;
  }

  .warning-text {
    font-size: 14px;
    line-height: 1.5;
    letter-spacing: -0.56px;
  }

  /* 하단 버튼 */
  .bottom-actions {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .list-btn,
  .submit-btn {
    padding: 10px 18px !important;
    font-size: 16px !important;
    letter-spacing: -0.64px;
  }

  .right-actions {
    flex-direction: row;
    align-items: center;    gap: 20px;
  }

  .anonymous-checkbox {
    gap: 8px;
  }

  .anonymous-checkbox input[type="checkbox"] {
    width: 25px;
    height: 25px;
  }

  .anonymous-checkbox label {
    font-size: 21px;
    letter-spacing: -0.84px;
  }
}
</style>
