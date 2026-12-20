<template>
  <PageTitle
    :title="boardInfo.title"
    :subtitle="boardInfo.description"
  />

  <div class="board-view">
    <!-- 로딩 -->
    <div v-if="loading" class="loading-container">
      <p>게시글을 불러오는 중...</p>
    </div>

    <!-- 에러 -->
    <div v-else-if="error" class="error-container">
      <p>{{ error }}</p>
      <button @click="goList">목록으로 돌아가기</button>
    </div>

    <!-- 메인 컨텐츠 -->
    <div v-else class="main-container">

  <div class="board-view-content">
    <!-- 게시글 컨테이너 -->
      <div class="post-container">
        <!-- 게시글 제목 -->
        <div class="post-title-section">
          <h2 class="post-title">{{ post?.title || '제목 없음' }}</h2>
        </div>

        <!-- 게시글 정보 -->
        <div class="post-info-section">
          <div class="post-date-group">
            <span class="info-label">등록일</span>
            <span class="info-value">{{ formatDate(post?.date) }}</span>
          </div>
          <div class="post-actions-group">
            <!-- 게시글 더보기 메뉴 -->
            <div class="post-more-wrapper">
              <button class="action-btn" @click="togglePostMenu">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="4" cy="10" r="1.5" fill="#8A8A8A"/>
                  <circle cx="10" cy="10" r="1.5" fill="#8A8A8A"/>
                  <circle cx="16" cy="10" r="1.5" fill="#8A8A8A"/>
                </svg>
              </button>
              <div v-if="showPostMenu" class="dropdown-menu">
                <template v-if="post?.authorId === currentUser?.id">
                  <button class="dropdown-item" @click="editPost">수정하기</button>
                  <button class="dropdown-item dropdown-item--delete" @click="deletePost">삭제하기</button>
                </template>
                <button v-else class="dropdown-item" @click="reportPost">신고하기</button>
              </div>
            </div>
            <button class="action-btn" @click="toggleLike">
              <img :src="likeIcon" alt="좋아요" />
              <span class="like-count">{{ post?.likes ?? 0 }}</span>
            </button>
            <button class="action-btn action-btn--no-hover" @click="sharePost">
              <img :src="shareIcon" alt="공유" />
            </button>
          </div>
        </div>

        <!-- 썸네일 이미지 -->
        <div v-if="post?.thumbnailUrl" class="post-thumbnail">
          <img :src="post.thumbnailUrl" alt="게시글 썸네일" />
        </div>

        <!-- 게시글 본문 -->
        <div class="post-content-section">
          <div class="post-content" v-html="post?.content"></div>
        </div>

        <!-- 첨부파일 -->
        <div v-if="post?.fileUrl" class="post-attachment">
          <div class="attachment-label">첨부파일</div>
          <div class="attachment-card">
            <div class="file-icon">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.667 2.667H8.001C7.294 2.667 6.616 2.948 6.116 3.448C5.616 3.948 5.334 4.626 5.334 5.333V26.667C5.334 27.374 5.616 28.052 6.116 28.552C6.616 29.052 7.294 29.333 8.001 29.333H24.001C24.708 29.333 25.386 29.052 25.886 28.552C26.386 28.052 26.667 27.374 26.667 26.667V10.667L18.667 2.667Z" stroke="#8A8A8A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M18.667 2.667V10.667H26.667" stroke="#8A8A8A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="file-info">
              <span class="file-name">{{ post.fileName }}</span>
              <span class="file-ext">{{ getFileExtension(post.fileName) }}</span>
            </div>
            <a :href="post.fileUrl" :download="post.fileName" class="download-btn" target="_blank">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.5 12.5V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M5.83334 8.33333L10 12.5L14.1667 8.33333" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M10 12.5V2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>다운로드</span>
            </a>
          </div>
        </div>
      </div>

      <!-- 댓글 섹션 (past-papers는 댓글 없음) -->
      <div class="comments-section">
        <!-- 댓글 목록 -->
        <div class="comments-list">
          <div v-if="comments.length === 0" class="no-comments">
            <p>아직 댓글이 없습니다. 첫 댓글을 작성해보세요!</p>
          </div>
          <div class="comment-item" v-for="comment in comments" :key="comment.id">
            <div class="comment-header">
              <div class="comment-author">
                <div
                  class="author-avatar"
                  :class="{ 'author-avatar--clickable': !comment.isAnonymous }"
                  @click="!comment.isAnonymous && goToAuthorProfile(comment.authorId, comment.authorRole)"
                >
                  <img v-if="comment.authorProfileImage && !comment.isAnonymous" :src="comment.authorProfileImage" alt="프로필" />
                </div>
                <div class="author-info">
                  <div class="author-name-row">
                    <span
                      class="author-name"
                      :class="{ 'author-name--clickable': !comment.isAnonymous }"
                      @click="!comment.isAnonymous && goToAuthorProfile(comment.authorId, comment.authorRole)"
                    >{{ comment.isAnonymous ? '익명' : (comment.author || '사용자') }}</span>
                  </div>
                  <p class="comment-text">{{ comment.content }}</p>
                  <!-- 댓글 이미지 -->
                  <div v-if="comment.imageUrl" class="comment-image">
                    <img :src="comment.imageUrl" alt="댓글 이미지" />
                  </div>
                  <div class="comment-meta">
                    <span class="comment-date">{{ formatDate(comment.date) }}</span>
                    <button class="reply-btn" @click="toggleReply(comment.id)">답글쓰기</button>
                    <button class="like-btn" :class="{ active: comment.isLiked }" @click="toggleCommentLike(comment.id)">
                      <img v-if="comment.isLiked" src="@/assets/icons/like-blue.svg" alt="좋아요" class="like-icon" />
                      <img v-else src="@/assets/icons/like-outline.svg" alt="좋아요" class="like-icon" />
                      <span v-if="comment.likeCount > 0">{{ comment.likeCount }}</span>
                    </button>
                  </div>
                </div>
              </div>
              <div class="comment-more-wrapper">
                <button class="comment-more-btn" @click="toggleCommentMenu(comment.id)">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="4" cy="10" r="1.5" fill="#8A8A8A"/>
                    <circle cx="10" cy="10" r="1.5" fill="#8A8A8A"/>
                    <circle cx="16" cy="10" r="1.5" fill="#8A8A8A"/>
                  </svg>
                </button>
                <div v-if="showCommentMenu === comment.id" class="dropdown-menu">
                  <button v-if="comment.authorId === currentUser?.id" class="dropdown-item dropdown-item--delete" @click="deleteComment(comment.id)">삭제하기</button>
                  <button v-else class="dropdown-item" @click="reportComment(comment.id)">신고하기</button>
                </div>
              </div>
            </div>

            <!-- 답글 작성 영역 -->
            <div v-if="replyingTo === comment.id" class="reply-write-section">
              <div class="reply-write-container">
                <div class="reply-write-header">
                  <span class="current-user-name">{{ currentUserName }}</span>
                  <span class="char-count">{{ replyText.length }}/3000</span>
                </div>
                <div class="reply-write-body">
                  <!-- 이미지 미리보기 -->
                  <div v-if="replyImagePreview" class="image-preview">
                    <img :src="replyImagePreview" alt="첨부 이미지" />
                    <button class="remove-image-btn" @click="removeReplyImage">×</button>
                  </div>
                  <textarea
                    v-model="replyText"
                    class="reply-textarea"
                    placeholder=""
                    maxlength="3000"
                  ></textarea>
                  <div class="reply-write-toolbar">
                    <div class="toolbar-left">
                      <input type="file" ref="replyImageInput" accept="image/*" @change="handleReplyImage" style="display: none" />
                      <button class="toolbar-btn" @click="$refs.replyImageInput.click()">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z" fill="#8A8A8A"/>
                        </svg>
                      </button>
                      <button class="toolbar-btn emoji-toggle-btn" @click.stop="toggleReplyEmojiPicker">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="12" r="10" stroke="#8A8A8A" stroke-width="2" fill="none"/>
                          <circle cx="9" cy="10" r="1.5" fill="#8A8A8A"/>
                          <circle cx="15" cy="10" r="1.5" fill="#8A8A8A"/>
                          <path d="M8 14C8 14 9.5 16 12 16C14.5 16 16 14 16 14" stroke="#8A8A8A" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                      </button>
                      <!-- 이모지 피커 -->
                      <div v-if="showReplyEmojiPicker" class="emoji-picker" @click.stop>
                        <button v-for="emoji in emojiList" :key="emoji" class="emoji-btn" @click="insertReplyEmoji(emoji)">{{ emoji }}</button>
                      </div>
                    </div>
                    <div class="toolbar-right">
                      <button class="cancel-btn" @click="cancelReply">취소</button>
                      <button class="reply-submit-btn" @click="submitReply(comment.id)">등록</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 대댓글 (답글) 목록 -->
            <div v-if="comment.replies && comment.replies.length > 0" class="replies-list">
              <div class="reply-item" v-for="reply in comment.replies" :key="reply.id">
                <div class="reply-indicator">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 4V10H12" stroke="#C2C2C2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
                <div class="comment-header">
                  <div class="comment-author">
                    <div
                      class="author-avatar small"
                      :class="{ 'author-avatar--clickable': !reply.isAnonymous }"
                      @click="!reply.isAnonymous && goToAuthorProfile(reply.authorId, reply.authorRole)"
                    >
                      <img v-if="reply.authorProfileImage && !reply.isAnonymous" :src="reply.authorProfileImage" alt="프로필" />
                    </div>
                    <div class="author-info">
                      <div class="author-name-row">
                        <span
                          class="author-name"
                          :class="{ 'author-name--clickable': !reply.isAnonymous }"
                          @click="!reply.isAnonymous && goToAuthorProfile(reply.authorId, reply.authorRole)"
                        >{{ reply.isAnonymous ? '익명' : (reply.author || '사용자') }}</span>
                      </div>
                      <p class="comment-text">{{ reply.content }}</p>
                      <!-- 답글 이미지 -->
                      <div v-if="reply.imageUrl" class="comment-image">
                        <img :src="reply.imageUrl" alt="답글 이미지" />
                      </div>
                      <div class="comment-meta">
                        <span class="comment-date">{{ formatDate(reply.date) }}</span>
                        <button class="like-btn" :class="{ active: reply.isLiked }" @click="toggleCommentLike(reply.id)">
                          <img v-if="reply.isLiked" src="@/assets/icons/like-blue.svg" alt="좋아요" class="like-icon" />
                          <img v-else src="@/assets/icons/like-outline.svg" alt="좋아요" class="like-icon" />
                          <span v-if="reply.likeCount > 0">{{ reply.likeCount }}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div class="comment-more-wrapper">
                    <button class="comment-more-btn" @click="toggleCommentMenu(reply.id)">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="4" cy="10" r="1.5" fill="#8A8A8A"/>
                        <circle cx="10" cy="10" r="1.5" fill="#8A8A8A"/>
                        <circle cx="16" cy="10" r="1.5" fill="#8A8A8A"/>
                      </svg>
                    </button>
                    <div v-if="showCommentMenu === reply.id" class="dropdown-menu">
                      <button v-if="reply.authorId === currentUser?.id" class="dropdown-item dropdown-item--delete" @click="deleteComment(reply.id)">삭제하기</button>
                      <button v-else class="dropdown-item" @click="reportComment(reply.id)">신고하기</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 댓글 작성 -->
        <div class="comment-write-section">
          <div class="comment-write-header">
            <span class="current-user-name">{{ currentUserName }}</span>
            <span class="char-count">{{ commentText.length }}/3000</span>
          </div>
          <div class="comment-write-body">
            <!-- 이미지 미리보기 -->
            <div v-if="commentImagePreview" class="image-preview">
              <img :src="commentImagePreview" alt="첨부 이미지" />
              <button class="remove-image-btn" @click="removeCommentImage">×</button>
            </div>
            <textarea
              v-model="commentText"
              class="comment-textarea"
              placeholder=""
              maxlength="3000"
            ></textarea>
            <div class="comment-write-toolbar">
              <div class="toolbar-left">
                <input type="file" ref="commentImageInput" accept="image/*" @change="handleCommentImage" style="display: none" />
                <button class="toolbar-btn" @click="$refs.commentImageInput.click()">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z" fill="#8A8A8A"/>
                  </svg>
                </button>
                <button class="toolbar-btn emoji-toggle-btn" @click.stop="toggleCommentEmojiPicker">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="#8A8A8A" stroke-width="2" fill="none"/>
                    <circle cx="9" cy="10" r="1.5" fill="#8A8A8A"/>
                    <circle cx="15" cy="10" r="1.5" fill="#8A8A8A"/>
                    <path d="M8 14C8 14 9.5 16 12 16C14.5 16 16 14 16 14" stroke="#8A8A8A" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                </button>
                <!-- 이모지 피커 -->
                <div v-if="showCommentEmojiPicker" class="emoji-picker" @click.stop>
                  <button v-for="emoji in emojiList" :key="emoji" class="emoji-btn" @click="insertCommentEmoji(emoji)">{{ emoji }}</button>
                </div>
              </div>
              <div class="toolbar-right">
                <label class="anonymous-checkbox">
                  <input type="checkbox" v-model="commentAnonymous" />
                  <span>익명 글 쓰기</span>
                </label>
                <button class="submit-btn" @click="submitComment" :disabled="commentSubmitting">
                  {{ commentSubmitting ? '등록 중...' : '등록' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 신고 모달 -->
      <div v-if="showReportModal" class="modal-overlay" @click.self="closeReportModal">
        <div class="report-modal">
          <h3>신고하기</h3>
          <p class="report-description">신고 사유를 선택해주세요.</p>
          <div class="report-reasons">
            <label v-for="reason in reportReasons" :key="reason.value" class="report-reason">
              <input type="radio" v-model="selectedReportReason" :value="reason.value" />
              <span>{{ reason.label }}</span>
            </label>
          </div>
          <textarea
            v-if="selectedReportReason === 'OTHER'"
            v-model="reportDetail"
            class="report-detail-textarea"
            placeholder="상세 사유를 입력해주세요"
            maxlength="500"
          ></textarea>
          <div class="report-modal-actions">
            <button class="cancel-btn" @click="closeReportModal">취소</button>
            <button class="submit-btn" @click="submitReport" :disabled="!selectedReportReason">신고하기</button>
          </div>
        </div>
      </div>

      <!-- 하단 네비게이션 버튼 -->
      <div class="bottom-navigation">
        <Button
          icon-position="left"
          icon-type="chevron"
          icon-color="gray"
          padding="7px 15px 7px 18px"
          background-color="white"
          border-style="solid"
          border-width="1px"
          border-color="#c2c2c2"
          border-radius="6px"
          text-color="#0f0f0f"
          font-size="18"
          font-weight="400"
          :disabled="!post?.prevPost"
          :class="{ 'btn-disabled': !post?.prevPost }"
          @click="goPrev"
        >
          이전글
        </Button>
        <Button
          padding="11px 18px"
          background-color="white"
          border-style="solid"
          border-width="1px"
          border-color="#c2c2c2"
          border-radius="6px"
          text-color="#0f0f0f"
          font-size="20"
          font-weight="400"
          @click="goList"
        >
          목록
        </Button>
        <Button
          icon-position="right"
          icon-type="chevron"
          icon-color="gray"
          padding="7px 18px 7px 15px"
          background-color="white"
          border-style="solid"
          border-width="1px"
          border-color="#c2c2c2"
          border-radius="6px"
          text-color="#0f0f0f"
          font-size="18"
          font-weight="400"
          :disabled="!post?.nextPost"
          :class="{ 'btn-disabled': !post?.nextPost }"
          @click="goNext"
        >
          다음글
        </Button>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import Button from '@/components/common/Button.vue'
import api from '@/utils/api'
import { formatDate } from '@/utils/format'
import PageTitle from '@/components/common/PageTitle.vue'

// Props
const props = defineProps({
  boardSlug: {
    type: String,
    required: true
  },
  id: {
    type: [String, Number],
    required: true
  }
})

const router = useRouter()

// 아이콘 이미지
const likeIconOutline = new URL('@/assets/icons/like-outline.svg', import.meta.url).href
const likeIconFilled = new URL('@/assets/icons/like-blue.svg', import.meta.url).href
const shareIcon = ref(new URL('@/assets/icons/share.svg', import.meta.url).href)

// 좋아요 상태
const isLiked = ref(false)
const likeIcon = computed(() => isLiked.value ? likeIconFilled : likeIconOutline)

// 게시글 데이터
const post = ref(null)
const loading = ref(true)
const error = ref(null)

// 댓글 데이터
const comments = ref([])
const commentsLoading = ref(false)

// 댓글 작성
const commentText = ref('')
const commentAnonymous = ref(false)
const commentSubmitting = ref(false)

// 답글 기능
const replyingTo = ref(null)
const replyText = ref('')

// 게시글/댓글 메뉴
const showPostMenu = ref(false)
const showCommentMenu = ref(null)

// 이미지 첨부
const commentImagePreview = ref(null)
const commentImageFile = ref(null)
const replyImagePreview = ref(null)
const replyImageFile = ref(null)

// 이모지 피커
const showCommentEmojiPicker = ref(false)
const showReplyEmojiPicker = ref(false)
const emojiList = [
  '😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂',
  '😉', '😍', '🥰', '😘', '😋', '😎', '🤩', '🥳', '😏', '😒',
  '😞', '😔', '😟', '😕', '🙁', '😣', '😖', '😫', '😩', '🥺',
  '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶',
  '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥',
  '👍', '👎', '👏', '🙌', '🤝', '❤️', '💔', '💕', '💖', '✨',
  '🔥', '💯', '🎉', '🎊', '💪', '🙏', '👀', '💬', '💭', '🤦'
]

// 신고 모달
const showReportModal = ref(false)
const reportType = ref(null) // 'post' or 'comment'
const reportTargetId = ref(null)
const selectedReportReason = ref('')
const reportDetail = ref('')
const reportReasons = [
  { value: 'SPAM', label: '스팸/광고' },
  { value: 'ABUSE', label: '욕설/비하' },
  { value: 'INAPPROPRIATE', label: '부적절한 내용' },
  { value: 'ILLEGAL', label: '불법 정보' },
  { value: 'OTHER', label: '기타' }
]

// 현재 사용자 정보
const currentUser = ref(null)
const isLoggedIn = computed(() => !!localStorage.getItem('accessToken'))

const fetchCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      currentUser.value = JSON.parse(userStr)
    }
  } catch (e) {
    currentUser.value = null
  }
}

const currentUserName = computed(() => {
  if (!currentUser.value) return '로그인이 필요합니다'
  if (commentAnonymous.value) return '익명'
  return currentUser.value.nickname || currentUser.value.name || '사용자'
})

// 게시판 타이틀 매핑
const boardTitles = {
  'free-board': { title: '자유게시판', description: '자유롭게 소통하는 공간입니다.' },
  'success-stories': { title: '합격후기', description: '합격의 기쁨을 나눠주세요.' },
  'past-papers': { title: '실기 기출문제', description: '실기 기출문제를 공유합니다.' },
  'notice': { title: '공지사항', description: '중요한 공지사항입니다.' }
}

const boardInfo = computed(() => boardTitles[props.boardSlug] || { title: '게시판', description: '' })

// 실기 기출문제 여부
const isPastPapers = computed(() => props.boardSlug === 'past-papers')

// 게시글 조회
const fetchPost = async () => {
  loading.value = true
  error.value = null
  try {
    // 모든 게시판 공통으로 community API 사용
    const apiUrl = `/community/${props.boardSlug}/${props.id}`

    const response = await api.get(apiUrl)
    if (response.data.success) {
      const data = response.data.data
      post.value = data
      // 백엔드에서 isLiked를 보내면 사용, 없으면 false
      isLiked.value = data?.isLiked ?? false
    }
  } catch (err) {
    console.error('게시글 조회 실패:', err)
    error.value = err.response?.data?.message || '게시글을 불러올 수 없습니다.'
  } finally {
    loading.value = false
  }
}

// 댓글 목록 조회
const fetchComments = async () => {
  commentsLoading.value = true
  try {
    const response = await api.get(`/community/${props.boardSlug}/${props.id}/comments`)
    if (response.data.success) {
      comments.value = response.data.data || []
    }
  } catch (err) {
    console.error('댓글 조회 실패:', err)
  } finally {
    commentsLoading.value = false
  }
}

// 댓글 작성
const submitComment = async () => {
  if (!isLoggedIn.value) {
    alert('로그인이 필요합니다.')
    router.push('/login')
    return
  }
  if (!commentText.value.trim()) return

  commentSubmitting.value = true
  try {
    const response = await api.post(`/community/${props.boardSlug}/${props.id}/comments`, {
      content: commentText.value,
      isAnonymous: commentAnonymous.value
    })
    if (response.data.success) {
      commentText.value = ''
      commentAnonymous.value = false
      await fetchComments()
    }
  } catch (err) {
    console.error('댓글 작성 실패:', err)
    if (err.response?.status === 401) {
      alert('로그인이 필요합니다.')
      router.push('/login')
    } else {
      alert(err.response?.data?.message || '댓글 작성에 실패했습니다.')
    }
  } finally {
    commentSubmitting.value = false
  }
}

// 답글 기능
const toggleReply = (commentId) => {
  if (replyingTo.value === commentId) {
    replyingTo.value = null
    replyText.value = ''
  } else {
    replyingTo.value = commentId
    replyText.value = ''
  }
}

const cancelReply = () => {
  replyingTo.value = null
  replyText.value = ''
  replyImagePreview.value = null
  replyImageFile.value = null
  showReplyEmojiPicker.value = false
}

// 게시글 메뉴
const togglePostMenu = () => {
  showPostMenu.value = !showPostMenu.value
  showCommentMenu.value = null
}

// 댓글 메뉴
const toggleCommentMenu = (commentId) => {
  if (showCommentMenu.value === commentId) {
    showCommentMenu.value = null
  } else {
    showCommentMenu.value = commentId
    showPostMenu.value = false
  }
}

// 게시글 신고
const reportPost = () => {
  showPostMenu.value = false
  reportType.value = 'post'
  reportTargetId.value = props.id
  selectedReportReason.value = ''
  reportDetail.value = ''
  showReportModal.value = true
}

// 게시글 수정
const editPost = () => {
  showPostMenu.value = false
  router.push(`/community/${props.boardSlug}/${props.id}/edit`)
}

// 게시글 삭제
const deletePost = async () => {
  showPostMenu.value = false
  if (!confirm('게시글을 삭제하시겠습니까?')) return

  try {
    const response = await api.delete(`/community/${props.boardSlug}/${props.id}`)
    if (response.data.success) {
      alert('게시글이 삭제되었습니다.')
      router.push(`/community/${props.boardSlug}`)
    }
  } catch (err) {
    console.error('게시글 삭제 실패:', err)
    alert(err.response?.data?.message || '게시글 삭제에 실패했습니다.')
  }
}

// 댓글 신고
const reportComment = (commentId) => {
  showCommentMenu.value = null
  reportType.value = 'comment'
  reportTargetId.value = commentId
  selectedReportReason.value = ''
  reportDetail.value = ''
  showReportModal.value = true
}

// 댓글 삭제
const deleteComment = async (commentId) => {
  showCommentMenu.value = null
  if (!confirm('댓글을 삭제하시겠습니까?')) return

  try {
    const response = await api.delete(`/community/comments/${commentId}`)
    if (response.data.success) {
      await fetchComments()
    }
  } catch (err) {
    console.error('댓글 삭제 실패:', err)
    alert(err.response?.data?.message || '댓글 삭제에 실패했습니다.')
  }
}

// 신고 모달 닫기
const closeReportModal = () => {
  showReportModal.value = false
  reportType.value = null
  reportTargetId.value = null
  selectedReportReason.value = ''
  reportDetail.value = ''
}

// 신고 제출
const submitReport = async () => {
  if (!selectedReportReason.value) return

  try {
    const endpoint = reportType.value === 'post'
      ? `/community/posts/${reportTargetId.value}/report`
      : `/community/comments/${reportTargetId.value}/report`

    const response = await api.post(endpoint, {
      reason: selectedReportReason.value,
      detail: reportDetail.value
    })

    if (response.data.success) {
      alert('신고가 접수되었습니다.')
      closeReportModal()
    }
  } catch (err) {
    console.error('신고 실패:', err)
    if (err.response?.status === 401) {
      alert('로그인이 필요합니다.')
      router.push('/login')
    } else {
      alert(err.response?.data?.message || '신고 처리에 실패했습니다.')
    }
  }
}

// 댓글 좋아요 토글
const toggleCommentLike = async (commentId) => {
  const token = localStorage.getItem('accessToken')
  if (!token) {
    alert('로그인이 필요합니다.')
    router.push('/login')
    return
  }

  try {
    const response = await api.post(`/community/comments/${commentId}/like`)
    if (response.data.success) {
      await fetchComments()
    }
  } catch (err) {
    console.error('댓글 좋아요 실패:', err)
    if (err.response?.status === 401) {
      alert('로그인이 필요합니다.')
      router.push('/login')
    }
  }
}

// 이모지 피커 토글
const toggleCommentEmojiPicker = () => {
  showCommentEmojiPicker.value = !showCommentEmojiPicker.value
  showReplyEmojiPicker.value = false
}

const toggleReplyEmojiPicker = () => {
  showReplyEmojiPicker.value = !showReplyEmojiPicker.value
  showCommentEmojiPicker.value = false
}

// 이모지 삽입
const insertCommentEmoji = (emoji) => {
  commentText.value += emoji
  showCommentEmojiPicker.value = false
}

const insertReplyEmoji = (emoji) => {
  replyText.value += emoji
  showReplyEmojiPicker.value = false
}

// 이미지 첨부 핸들러
const handleCommentImage = (event) => {
  const file = event.target.files[0]
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      alert('이미지 크기는 5MB 이하여야 합니다.')
      return
    }
    commentImageFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      commentImagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const handleReplyImage = (event) => {
  const file = event.target.files[0]
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      alert('이미지 크기는 5MB 이하여야 합니다.')
      return
    }
    replyImageFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      replyImagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const removeCommentImage = () => {
  commentImagePreview.value = null
  commentImageFile.value = null
}

const removeReplyImage = () => {
  replyImagePreview.value = null
  replyImageFile.value = null
}

const submitReply = async (commentId) => {
  if (!isLoggedIn.value) {
    alert('로그인이 필요합니다.')
    router.push('/login')
    return
  }
  if (!replyText.value.trim()) return

  try {
    const response = await api.post(`/community/${props.boardSlug}/${props.id}/comments`, {
      content: replyText.value,
      parentCommentId: commentId
    })
    if (response.data.success) {
      replyingTo.value = null
      replyText.value = ''
      await fetchComments()
    }
  } catch (err) {
    console.error('답글 작성 실패:', err)
    if (err.response?.status === 401) {
      alert('로그인이 필요합니다.')
      router.push('/login')
    } else {
      alert(err.response?.data?.message || '답글 작성에 실패했습니다.')
    }
  }
}

// 좋아요
const toggleLike = async () => {
  // 로그인 상태 확인
  const token = localStorage.getItem('accessToken')
  if (!token) {
    alert('로그인이 필요합니다.')
    router.push('/login')
    return
  }

  try {
    const response = await api.post(`/community/${props.boardSlug}/${props.id}/like`)
    if (response.data.success) {
      isLiked.value = response.data.data?.isLiked ?? !isLiked.value
      await fetchPost()
    }
  } catch (err) {
    console.error('좋아요 실패:', err)
    // 401 에러 시에도 로그인 필요 메시지 (토큰 만료 등)
    if (err.response?.status === 401) {
      alert('로그인이 필요합니다.')
      router.push('/login')
    }
  }
}

// 공유하기
const sharePost = async () => {
  const url = window.location.href
  const title = post.value?.title || '게시글'

  // Web Share API 지원 시 (모바일 등)
  if (navigator.share) {
    try {
      await navigator.share({
        title: title,
        url: url
      })
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('공유 실패:', err)
      }
    }
  } else {
    // 클립보드에 URL 복사
    try {
      await navigator.clipboard.writeText(url)
      alert('링크가 클립보드에 복사되었습니다.')
    } catch (err) {
      // 클립보드 API 지원 안 할 경우 fallback
      const textArea = document.createElement('textarea')
      textArea.value = url
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      alert('링크가 클립보드에 복사되었습니다.')
    }
  }
}

// 파일 확장자 추출
const getFileExtension = (filename) => {
  if (!filename) return ''
  const ext = filename.split('.').pop()?.toUpperCase()
  return ext ? `${ext} 파일` : ''
}

// 네비게이션 핸들러
const goPrev = () => {
  if (post.value?.prevPost) {
    router.push(`/community/${props.boardSlug}/${post.value.prevPost.id}`)
  }
}

const goList = () => {
  router.push(`/community/${props.boardSlug}`)
}

const goNext = () => {
  if (post.value?.nextPost) {
    router.push(`/community/${props.boardSlug}/${post.value.nextPost.id}`)
  }
}

// 작성자 프로필로 이동
const goToAuthorProfile = (authorId, authorRole) => {
  if (!authorId) return

  const role = authorRole || 'student'
  let path = '/user-info/student'

  if (role === 'instructor') {
    path = `/user-info/instructor/${authorId}`
  } else if (role === 'academy') {
    path = `/user-info/academy/${authorId}`
  } else if (role === 'teacher') {
    path = `/user-info/teacher/${authorId}`
  } else {
    path = `/user-info/student/${authorId}`
  }

  router.push(path)
}

// 외부 클릭 시 메뉴 닫기
const handleClickOutside = (event) => {
  const target = event.target
  // 메뉴 닫기
  if (!target.closest('.post-more-wrapper')) {
    showPostMenu.value = false
  }
  if (!target.closest('.comment-more-wrapper')) {
    showCommentMenu.value = null
  }
  // 이모지 피커 닫기 (이모지 버튼이나 피커 영역 외부 클릭 시)
  if (!target.closest('.emoji-picker') && !target.closest('.emoji-toggle-btn')) {
    showCommentEmojiPicker.value = false
    showReplyEmojiPicker.value = false
  }
}

// props.id 변경 감지 (이전글/다음글 이동 시)
watch(() => props.id, (newId, oldId) => {
  if (newId !== oldId) {
    // 스크롤 상단으로 이동
    window.scrollTo(0, 0)
    fetchPost()
    fetchComments()
    // 상태 초기화
    showPostMenu.value = false
    showCommentMenu.value = null
    replyingTo.value = null
    replyText.value = ''
    commentText.value = ''
  }
})

onMounted(() => {
  fetchCurrentUser()
  fetchPost()
  fetchComments()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.board-view-content {
  display: flex;
  flex-direction: column;
  gap: 52px;
}

/* 게시글 컨테이너 */
.post-container {
  width: 100%;
  border-top: 2px solid #0f0f0f;
  display: flex;
  flex-direction: column;
}

/* 게시글 제목 */
.post-title-section {
  border-bottom: 1px solid #e8e8e8;
  padding: 40px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.post-title {
  font-family: 'Pretendard', sans-serif;
  font-size: 28px;
  font-weight: 600;
  color: #0f0f0f;
  line-height: 1.3;
  letter-spacing: -0.96px;
  margin: 0;
}

/* 게시글 정보 */
.post-info-section {
  border-bottom: 1px solid #e8e8e8;
  padding: 20px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.post-date-group {
  display: flex;
  gap: 10px;
  align-items: center;
}

.info-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 500;
  color: #8a8a8a;
  line-height: 1.3;
  letter-spacing: -0.6px;
}

.info-value {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 300;
  color: #8a8a8a;
  line-height: 1.3;
  letter-spacing: -0.6px;
}

.post-actions-group {
  display: flex;
  gap: 10px;
  align-items: center;
}

.action-btn {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.action-btn img {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  object-fit: contain;
  transition: transform 0.2s;
}

.action-btn:hover img {
  transform: scale(1.1);
}

.action-btn--no-hover:hover img {
  transform: none;
}

/* 썸네일 이미지 */
.post-thumbnail {
  width: 100%;
  height: auto;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.post-thumbnail img {
  max-width: 100%;
  height: auto;
  object-fit: contain;
  object-position: center;
}

/* 게시글 본문 */
.post-content-section {
  border-bottom: 1px solid #e8e8e8;
  padding: 40px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.post-content {
  font-family: 'Pretendard', sans-serif;
  font-size: 17px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.7;
  letter-spacing: -0.6px;
  margin: 0;
  flex: 1;
}

/* 첨부파일 */
.post-attachment {
  padding: 24px 0;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attachment-label {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #8a8a8a;
}

.attachment-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background-color: #f7f8fb;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
}

.file-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.file-info .file-name {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #0f0f0f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-info .file-ext {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: #8a8a8a;
}

.download-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  background-color: #1144ff;
  border-radius: 6px;
  text-decoration: none;
  color: white;
  transition: all 0.2s;
  flex-shrink: 0;
}

.download-btn:hover {
  background-color: #0d36cc;
}

.download-btn span {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 600;
}

/* 댓글 섹션 */
.comments-section {
  width: 100%;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 30px;
  margin-bottom: 40px;
}

.comment-item {
  width: 100%;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.comment-author {
  display: flex;
  gap: 12px;
  flex: 1;
}

.author-avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background-color: #e8e8e8;
  flex-shrink: 0;
  overflow: hidden;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.author-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.author-name {
  font-family: 'Pretendard', sans-serif;
  font-size: 17px;
  font-weight: 600;
  color: #0f0f0f;
  line-height: 1.3;
}

.author-name--clickable {
  cursor: pointer;
  transition: color 0.2s;
}

.author-name--clickable:hover {
  color: #1144ff;
  text-decoration: underline;
}

.author-avatar--clickable {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.author-avatar--clickable:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(17, 68, 255, 0.2);
}

.comment-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.6;
  letter-spacing: -0.6px;
  margin: 0;
  white-space: pre-wrap;
}

.comment-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.comment-date {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #8a8a8a;
  line-height: 1.3;
}

.reply-btn {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #8a8a8a;
  line-height: 1.3;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}

.like-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}

.like-btn span {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: #8a8a8a;
  line-height: 1.3;
}

.like-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  transition: transform 0.2s;
}

.like-btn:hover .like-icon {
  transform: scale(1.15);
}

.comment-more-btn {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  flex-shrink: 0;
}

/* 답글 작성 */
.reply-write-section {
  margin-top: 16px;
  padding-left: 54px;
}

.reply-write-container {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 16px;
  background-color: #f7f8fb;
}

.reply-write-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.reply-write-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reply-textarea {
  width: 100%;
  min-height: 60px;
  padding: 12px;
  border: none;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.6;
  letter-spacing: -0.6px;
  resize: vertical;
  outline: none;
  background-color: white;
}

.reply-write-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cancel-btn {
  padding: 10px 28px;
  background-color: white;
  border: 1px solid #c2c2c2;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 500;
  color: #585858;
  line-height: 1;
  letter-spacing: -0.6px;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn:hover {
  background-color: #f7f8fb;
  border-color: #8a8a8a;
}

.reply-submit-btn {
  padding: 10px 28px;
  background-color: #1144ff;
  border: none;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 600;
  color: white;
  line-height: 1;
  letter-spacing: -0.6px;
  cursor: pointer;
  transition: all 0.2s;
}

.reply-submit-btn:hover {
  background-color: #0a35d9;
}

/* 댓글 작성 */
.comment-write-section {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 20px;
  background-color: white;
}

.comment-write-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.current-user-name {
  font-family: 'Pretendard', sans-serif;
  font-size: 17px;
  font-weight: 600;
  color: #0f0f0f;
  line-height: 1.3;
}

.char-count {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: #8a8a8a;
  line-height: 1.3;
}

.comment-write-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.comment-textarea {
  width: 100%;
  min-height: 80px;
  padding: 12px;
  border: none;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0f0f0f;
  line-height: 1.6;
  letter-spacing: -0.6px;
  resize: vertical;
  outline: none;
}

.comment-write-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toolbar-left {
  display: flex;
  gap: 8px;
}

.toolbar-btn {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.anonymous-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.anonymous-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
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
  font-size: 12px;
  color: #1144ff;
}

.anonymous-checkbox span {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #8a8a8a;
  line-height: 1.3;
}

.submit-btn {
  padding: 10px 28px;
  background-color: #1144ff;
  border: none;
  border-radius: 6px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 600;
  color: white;
  line-height: 1;
  letter-spacing: -0.6px;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:hover {
  background-color: #0a35d9;
}

.checkbox-wrapper input[type="checkbox"] {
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

.checkbox-wrapper input[type="checkbox"]:checked::before {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 16px;
  color: #1144ff;
}

.checkbox-wrapper label {
  font-family: 'Inter', 'Noto Sans KR', sans-serif;
  font-size: 21px;
  font-weight: 500;
  color: #8a8a8a;
  letter-spacing: -0.84px;
  cursor: pointer;
  margin: 0;
}

.emoji-text {
  font-family: 'Inter', 'Noto Sans KR', sans-serif;
  font-size: 21px;
  font-weight: 500;
  color: black;
  letter-spacing: -0.84px;
}

/* 하단 네비게이션 */
.bottom-navigation {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding-top: 40px;
}

.btn-disabled {
  opacity: 0.5;
  cursor: not-allowed !important;
  pointer-events: none;
}

/* 로딩 및 에러 상태 */
.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 20px;
}

.loading-container p,
.error-container p {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  color: #8a8a8a;
}

.error-container button {
  padding: 12px 24px;
  background-color: #1144ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
}

/* 댓글 없음 */
.no-comments {
  padding: 40px;
  text-align: center;
}

.no-comments p {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  color: #8a8a8a;
}

/* 좋아요 카운트 */
.like-count {
  font-size: 14px;
  font-weight: 500;
  color: #0f0f0f;
  min-width: 16px;
  display: inline-block;
}

/* 게시글/댓글 더보기 메뉴 */
.post-more-wrapper,
.comment-more-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  min-width: 100px;
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  overflow: hidden;
}

.dropdown-item {
  display: block;
  width: 100%;
  padding: 12px 16px;
  background: none;
  border: none;
  text-align: left;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #0f0f0f;
  cursor: pointer;
  transition: background-color 0.2s;
}

.dropdown-item:hover {
  background-color: #f7f8fb;
}

.dropdown-item--delete {
  color: #e85555;
}

.dropdown-item--delete:hover {
  background-color: #fef2f2;
}

/* 대댓글 목록 */
.replies-list {
  margin-top: 16px;
  padding-left: 54px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.reply-item {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.reply-indicator {
  flex-shrink: 0;
  padding-top: 4px;
}

.reply-item .comment-header {
  flex: 1;
}

.reply-item .author-avatar.small {
  width: 32px;
  height: 32px;
}

/* 댓글 이미지 */
.comment-image {
  margin-top: 8px;
  max-width: 300px;
}

.comment-image img {
  max-width: 100%;
  border-radius: 8px;
}

/* 이미지 미리보기 */
.image-preview {
  position: relative;
  display: inline-block;
  margin-bottom: 8px;
}

.image-preview img {
  max-width: 200px;
  max-height: 150px;
  border-radius: 8px;
  object-fit: cover;
}

.remove-image-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #ff4d4d;
  color: white;
  border: none;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 이모지 피커 */
.emoji-picker {
  position: absolute;
  bottom: 100%;
  left: 0;
  width: 280px;
  max-height: 200px;
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  overflow-y: auto;
  z-index: 100;
  margin-bottom: 8px;
}

.emoji-btn {
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  border-radius: 6px;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.emoji-btn:hover {
  background-color: #f0f0f0;
}

.toolbar-left {
  position: relative;
}

/* 신고 모달 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.report-modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 100%;
  max-width: 400px;
  margin: 0 16px;
}

.report-modal h3 {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: #0f0f0f;
  margin: 0 0 8px;
}

.report-description {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #8a8a8a;
  margin: 0 0 20px;
}

.report-reasons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.report-reason {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.report-reason input[type="radio"] {
  width: 18px;
  height: 18px;
  margin: 0;
  cursor: pointer;
}

.report-reason span {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  color: #0f0f0f;
}

.report-detail-textarea {
  width: 100%;
  min-height: 80px;
  padding: 12px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  resize: vertical;
  outline: none;
  margin-bottom: 16px;
}

.report-detail-textarea:focus {
  border-color: #1144ff;
}

.report-modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.report-modal-actions .cancel-btn {
  padding: 10px 20px;
}

.report-modal-actions .submit-btn {
  padding: 10px 20px;
}

.report-modal-actions .submit-btn:disabled {
  background-color: #c2c2c2;
  cursor: not-allowed;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .board-view-content {
    margin-top: 40px;
    gap: 52px;
  }

  /* 게시글 제목 */
  .post-title-section {
    padding: 40px 0;
  }

  .post-title {
    font-size: 22px;
    line-height: 1.3;
    letter-spacing: -0.8px;
  }

  /* 게시글 정보 */
  .post-info-section {
    padding: 20px 0;
  }

  .post-date-group {
    gap: 4px;
  }

  .info-label {
    font-size: 15px;
    line-height: 1.3;
    letter-spacing: -0.6px;
  }

  .info-value {
    font-size: 15px;
    line-height: 1.3;
    letter-spacing: -0.6px;
  }

  .comment-text {
    font-size: 15px;
  }

  .author-name {
    font-size: 16px;
  }

  .post-actions-group {
    gap: 10px;
  }

  .action-btn {
    width: auto;
    height: auto;
  }

  /* 게시글 본문 */
  .post-content-section {
    padding: 40px 0;
  }

  .post-content {
    font-size: 16px;
    line-height: 1.7;
    letter-spacing: -0.6px;
  }

  /* 첨부파일 모바일 */
  .attachment-card {
    gap: 12px;
    padding: 14px 16px;
  }

  .file-icon {
    width: 32px;
    height: 32px;
  }

  .file-icon svg {
    width: 28px;
    height: 28px;
  }

  .download-btn {
    padding: 10px 16px;
  }

  /* 댓글 섹션 */
  .comments-section {
    display: block;
  }

  .comment-write-toolbar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .toolbar-right {
    justify-content: space-between;
  }

  /* 하단 네비게이션 */
  .bottom-navigation {
    gap: 10px;
    padding-top: 0;
  }
}
</style>

