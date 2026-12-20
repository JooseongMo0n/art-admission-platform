<template>
  <div class="chat-page">
    <!-- Left Panel: Conversation List -->
    <div class="chat-sidebar" :class="{ 'chat-sidebar--hidden-mobile': selectedConversationId }">
      <!-- Page Header -->
      <div class="page-header">
        <h1 class="page-header__title">메시지</h1>
      </div>

      <!-- Filter Section -->
      <div class="filter-section">
        <!-- Filter Tabs -->
        <div class="filter-tabs">
          <button
            class="filter-tab"
            :class="{ 'filter-tab--active': activeTab === 'all' }"
            @click="activeTab = 'all'"
          >
            전체
          </button>
          <button
            class="filter-tab"
            :class="{ 'filter-tab--active': activeTab === 'unread' }"
            @click="activeTab = 'unread'"
          >
            안 읽음
            <span v-if="unreadCount > 0" class="filter-tab__badge">{{ unreadCount }}</span>
          </button>
          <button
            v-if="userRole === 'student'"
            class="filter-tab"
            :class="{ 'filter-tab--active': activeTab === 'ai' }"
            @click="activeTab = 'ai'"
          >
            AI 질의응답
          </button>
          <button
            class="filter-tab"
            :class="{ 'filter-tab--active': activeTab === 'favorites' }"
            @click="activeTab = 'favorites'"
          >
            즐겨찾기
          </button>
        </div>

        <!-- Search Input -->
        <div class="search-wrapper">
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="대화 검색"
            @input="handleSearch"
          />
          <svg class="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M9.16667 15.8333C12.8486 15.8333 15.8333 12.8486 15.8333 9.16667C15.8333 5.48477 12.8486 2.5 9.16667 2.5C5.48477 2.5 2.5 5.48477 2.5 9.16667C2.5 12.8486 5.48477 15.8333 9.16667 15.8333Z" stroke="#8A8A8A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M17.5 17.5L13.875 13.875" stroke="#8A8A8A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>

      <!-- Conversation List (for all, unread, favorites tabs) -->
      <div v-if="activeTab !== 'ai'" class="conversation-list">
        <div v-if="loading" class="loading-state">
          로딩 중...
        </div>

        <div v-else-if="filteredConversations.length === 0" class="empty-state">
          <div v-if="activeTab === 'all'">
            <p class="empty-state__message">대화 내역이 없습니다.</p>
            <p class="empty-state__hint">비실기 컨설팅 신청 후 이용할 수 있습니다.</p>
          </div>
          <div v-else-if="activeTab === 'unread'">
            <p class="empty-state__message">읽지 않은 메시지가 없습니다.</p>
          </div>
          <div v-else-if="activeTab === 'favorites'">
            <p class="empty-state__message">즐겨찾기한 대화가 없습니다.</p>
          </div>
        </div>

        <div
          v-else
          v-for="conversation in filteredConversations"
          :key="conversation.id"
          class="conversation-item"
          :class="{
            'conversation-item--unread': conversation.unreadCount > 0,
            'conversation-item--selected': conversation.id === selectedConversationId
          }"
        >
          <div class="conversation-item__avatar" @click="selectConversation(conversation.id)">
            <img
              :src="conversation.partner?.profileImage || defaultAvatar"
              :alt="conversation.partner?.name"
            />
          </div>
          <div class="conversation-item__content" @click="selectConversation(conversation.id)">
            <div class="conversation-item__header">
              <div class="conversation-item__name-wrapper">
                <span class="conversation-item__name">{{ conversation.partner?.name || '알 수 없음' }}</span>
                <span v-if="conversation.classTitle" class="conversation-item__class">{{ conversation.classTitle }}</span>
                <span v-else-if="conversation.type === 'student_admin'" class="conversation-item__class conversation-item__class--admin">운영진 문의</span>
              </div>
              <span class="conversation-item__time">{{ formatTime(conversation.lastMessageAt) }}</span>
            </div>
            <button
              class="favorite-btn"
              :class="{ 'favorite-btn--active': conversation.isFavorite }"
              @click.stop="toggleFavorite(conversation.id)"
              :title="conversation.isFavorite ? '고정 해제' : '상단 고정'"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M16 12V4H17V2H7V4H8V12L6 14V16H11.2V22H12.8V16H18V14L16 12Z" :fill="conversation.isFavorite ? '#1144FF' : '#C2C2C2'"/>
              </svg>
            </button>
            <div class="conversation-item__preview">
              <p class="conversation-item__message">{{ getMessagePreview(conversation.lastMessage) }}</p>
              <span v-if="conversation.unreadCount > 0" class="conversation-item__badge">
                {{ conversation.unreadCount }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- AI Chat History List (for AI tab) -->
      <div v-else class="ai-chat-list">
        <!-- 로딩 -->
        <div v-if="aiLoading" class="loading-state">
          로딩 중...
        </div>

        <!-- 리포트는 있지만 AI 질의응답 내역 없음 -->
        <div v-else-if="hasAvailableTicket && aiReports.length === 0" class="empty-state">
          <p class="empty-state__message">AI 질의응답 내역이 없습니다.</p>
          <p class="empty-state__hint">구매한 리포트에서 AI 멘토와 채팅을 시작해보세요.</p>
        </div>

        <!-- AI 질의응답 내역 목록 -->
        <div
          v-else
          v-for="report in aiReports"
          :key="report.id"
          class="ai-chat-item"
          @click="openAIChat(report)"
        >
          <div class="ai-chat-item__icon">
            <div class="ai-avatar">AI</div>
          </div>
          <div class="ai-chat-item__content">
            <div class="ai-chat-item__header">
              <span class="ai-chat-item__title">{{ report.universityName }} {{ report.department }}</span>
              <span class="ai-chat-item__time">{{ formatDate(report.createdAt) }}</span>
            </div>
            <div class="ai-chat-item__info">
              <span class="ai-chat-item__type">{{ report.admissionCategory }}</span>
              <span class="ai-chat-item__count">질문 {{ report.chatCount || 0 }}회 / 10회</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Panel: Chat Room -->
    <div class="chat-main" :class="{ 'chat-main--visible-mobile': selectedConversationId }">
      <!-- No Conversation Selected -->
      <div v-if="!selectedConversationId" class="chat-empty">
        <!-- AI 탭: 이용 가능한 리포트 없음 -->
        <div v-if="activeTab === 'ai' && !hasAvailableTicket" class="chat-locked">
          <div class="chat-locked__icon">
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- 자물쇠 몸통 -->
              <g filter="url(#lockShadow)">
                <rect x="30" y="50" width="40" height="35" rx="6" fill="url(#lockGradient)"/>
              </g>

              <!-- 자물쇠 고리 -->
              <path d="M40 50V35C40 29.4772 44.4772 25 50 25C55.5228 25 60 29.4772 60 35V50" stroke="url(#lockRingGradient)" stroke-width="6" stroke-linecap="round"/>

              <!-- 키홀 -->
              <circle cx="50" cy="65" r="5" fill="white" opacity="0.9"/>
              <rect x="48" y="65" width="4" height="10" rx="2" fill="white" opacity="0.9"/>

              <!-- 빛나는 효과 -->
              <circle cx="50" cy="50" r="45" fill="url(#glowGradient)" opacity="0.15"/>

              <defs>
                <!-- 몸통 그라디언트 -->
                <linearGradient id="lockGradient" x1="30" y1="50" x2="70" y2="85" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#1144FF"/>
                  <stop offset="1" stop-color="#0033DD"/>
                </linearGradient>

                <!-- 고리 그라디언트 -->
                <linearGradient id="lockRingGradient" x1="40" y1="25" x2="60" y2="50" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#4169FF"/>
                  <stop offset="1" stop-color="#1144FF"/>
                </linearGradient>

                <!-- 빛나는 효과 -->
                <radialGradient id="glowGradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#1144FF" stop-opacity="0.3"/>
                  <stop offset="100%" stop-color="#1144FF" stop-opacity="0"/>
                </radialGradient>

                <!-- 그림자 -->
                <filter id="lockShadow" x="26" y="48" width="48" height="43" filterUnits="userSpaceOnUse">
                  <feFlood flood-opacity="0" result="BackgroundImageFix"/>
                  <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                  <feOffset dy="2"/>
                  <feGaussianBlur stdDeviation="2"/>
                  <feComposite in2="hardAlpha" operator="out"/>
                  <feColorMatrix type="matrix" values="0 0 0 0 0.0666667 0 0 0 0 0.266667 0 0 0 0 1 0 0 0 0.2 0"/>
                  <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                  <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
                </filter>
              </defs>
            </svg>
          </div>
          <h3 class="chat-locked__title">AI 질의응답은 유료 리포트 전용 기능입니다.</h3>
          <p class="chat-locked__desc">
            미대입시 플랫폼 AI 멘토는 학생님 리포트에 입력된 성적·생활기록부 정보를 전형별 환산식과<br>
            합격선 기준으로 분석한 리포트 결과를 바탕으로, 전형별 점수 구조와 환산 방식, 결과 해석 등 지원 판단에 참고할 수 있는 기준과 정보를<br>
            이해하기 쉽게 설명해 드리는 질의응답 기능입니다.
          </p>
          <p class="chat-locked__desc">
            또한 헷갈리기 쉬운 입시 용어와 전형 구조에 대해서도 질문을 통해 확인하실 수 있습니다.<br>
            다만, 대학 선택이나 지원 여부에 대한 추천·판단은 제공하지 않습니다.
          </p>
          <button class="chat-locked__button" @click="router.push('/student/report')">
            유료 리포트 구매하기
          </button>
        </div>

        <!-- 전체/안읽음/즐겨찾기 탭: 수강 중이거나 이용 가능한 리포트권이 있는 경우 -->
        <div v-else-if="activeTab !== 'ai' && (userRole === 'instructor' || userRole === 'teacher' || hasActiveClass || hasAvailableTicket)" class="chat-empty__content">
          <svg width="160" height="160" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- 배경 원 -->
            <circle cx="60" cy="60" r="60" fill="#F7F8FB"/>

            <!-- 큰 말풍선 (메인) -->
            <g filter="url(#shadow1)">
              <path d="M35 38C35 33.5817 38.5817 30 43 30H77C81.4183 30 85 33.5817 85 38V58C85 62.4183 81.4183 66 77 66H65L55 75V66H43C38.5817 66 35 62.4183 35 58V38Z" fill="url(#gradient1)"/>
            </g>

            <!-- 작은 말풍선 (뒤쪽) -->
            <g filter="url(#shadow2)">
              <path d="M45 52C45 47.5817 48.5817 44 53 44H87C91.4183 44 95 47.5817 95 52V72C95 76.4183 91.4183 80 87 80H75L65 89V80H53C48.5817 80 45 76.4183 45 72V52Z" fill="url(#gradient2)"/>
            </g>

            <!-- 점 3개 (타이핑 효과) -->
            <circle cx="62" cy="62" r="3" fill="white"/>
            <circle cx="70" cy="62" r="3" fill="white"/>
            <circle cx="78" cy="62" r="3" fill="white"/>

            <!-- 그라디언트 정의 -->
            <defs>
              <linearGradient id="gradient1" x1="35" y1="30" x2="85" y2="66" gradientUnits="userSpaceOnUse">
                <stop stop-color="#1144FF"/>
                <stop offset="1" stop-color="#0033DD"/>
              </linearGradient>

              <linearGradient id="gradient2" x1="45" y1="44" x2="95" y2="80" gradientUnits="userSpaceOnUse">
                <stop stop-color="#E8EDFF"/>
                <stop offset="1" stop-color="#D4DFFF"/>
              </linearGradient>

              <filter id="shadow1" x="31" y="28" width="58" height="51" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix"/>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                <feOffset dy="2"/>
                <feGaussianBlur stdDeviation="2"/>
                <feComposite in2="hardAlpha" operator="out"/>
                <feColorMatrix type="matrix" values="0 0 0 0 0.0666667 0 0 0 0 0.266667 0 0 0 0 1 0 0 0 0.15 0"/>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
              </filter>

              <filter id="shadow2" x="41" y="42" width="58" height="51" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feFlood flood-opacity="0" result="BackgroundImageFix"/>
                <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                <feOffset dy="2"/>
                <feGaussianBlur stdDeviation="2"/>
                <feComposite in2="hardAlpha" operator="out"/>
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.08 0"/>
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
              </filter>
            </defs>
          </svg>
          <p class="chat-empty__title">이어가던 대화를 다시 시작해 볼까요?</p>
          <p class="chat-empty__desc">대화를 선택하고 자유롭게 이야기해 보세요.</p>
        </div>

        <!-- 전체/안읽음/즐겨찾기 탭: 컨설팅 미이용 학생 안내 -->
        <div v-else-if="activeTab !== 'ai' && userRole === 'student'" class="chat-locked">
          <div class="chat-locked__icon">
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- 자물쇠 몸통 -->
              <g filter="url(#lockShadow2)">
                <rect x="30" y="50" width="40" height="35" rx="6" fill="url(#lockGradient2)"/>
              </g>

              <!-- 자물쇠 고리 -->
              <path d="M40 50V35C40 29.4772 44.4772 25 50 25C55.5228 25 60 29.4772 60 35V50" stroke="url(#lockRingGradient2)" stroke-width="6" stroke-linecap="round"/>

              <!-- 키홀 -->
              <circle cx="50" cy="65" r="5" fill="white" opacity="0.9"/>
              <rect x="48" y="65" width="4" height="10" rx="2" fill="white" opacity="0.9"/>

              <!-- 빛나는 효과 -->
              <circle cx="50" cy="50" r="45" fill="url(#glowGradient2)" opacity="0.15"/>

              <defs>
                <!-- 몸통 그라디언트 -->
                <linearGradient id="lockGradient2" x1="30" y1="50" x2="70" y2="85" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#1144FF"/>
                  <stop offset="1" stop-color="#0033DD"/>
                </linearGradient>

                <!-- 고리 그라디언트 -->
                <linearGradient id="lockRingGradient2" x1="40" y1="25" x2="60" y2="50" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#4169FF"/>
                  <stop offset="1" stop-color="#1144FF"/>
                </linearGradient>

                <!-- 빛나는 효과 -->
                <radialGradient id="glowGradient2" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#1144FF" stop-opacity="0.3"/>
                  <stop offset="100%" stop-color="#1144FF" stop-opacity="0"/>
                </radialGradient>

                <!-- 그림자 -->
                <filter id="lockShadow2" x="26" y="48" width="48" height="43" filterUnits="userSpaceOnUse">
                  <feFlood flood-opacity="0" result="BackgroundImageFix"/>
                  <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                  <feOffset dy="2"/>
                  <feGaussianBlur stdDeviation="2"/>
                  <feComposite in2="hardAlpha" operator="out"/>
                  <feColorMatrix type="matrix" values="0 0 0 0 0.0666667 0 0 0 0 0.266667 0 0 0 0 1 0 0 0 0.2 0"/>
                  <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow"/>
                  <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape"/>
                </filter>
              </defs>
            </svg>
          </div>
          <h3 class="chat-locked__title">채팅은 '비실기 컨설팅' 클래스를 수강 등록한 학생과,<br>미대입시 플랫폼에 컨설팅 강사로 등록된 선생님만 이용할 수 있습니다.</h3>
          <p class="chat-locked__desc">
            '학생'님이 신청한 강의의 날짜·시간 변경, 보강 안내, 과제 공지 등<br>
            수업 운영에 필요한 내용을 빠르게 전달하기 위한 공식 채팅창입니다.
          </p>
          <p class="chat-locked__desc">
            미대입시 플랫폼는 '학생' 님이 지원하고자 하는 학교·학과의 생기부 관리 및 서류 작성에<br>
            우수한 경력과 이력을 가진 전문 선생님을 매칭해드립니다.
          </p>
          <button class="chat-locked__button" @click="router.push('/student/consulting')">
            비실기전형 컨설팅 상담하기
          </button>
        </div>
      </div>

      <!-- Chat Room Content -->
      <div v-else class="chat-room-container">
        <!-- Chat Header -->
        <div class="chat-header">
          <!-- Mobile Back Button -->
          <button class="chat-header__back" @click="closeChat">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="chat-header__info">
            <img
              :src="selectedConversation?.partner?.profileImage || defaultAvatar"
              :alt="selectedConversation?.partner?.name"
              class="chat-header__avatar"
            />
            <div class="chat-header__text">
              <div class="chat-header__name-wrapper">
                <span class="chat-header__name">{{ selectedConversation?.partner?.name || '알 수 없음' }}</span>
                <span v-if="selectedConversation?.classTitle" class="chat-header__class">{{ selectedConversation.classTitle }}</span>
              </div>
              <span v-if="isTyping" class="chat-header__typing">입력 중...</span>
            </div>
          </div>
          <button
            class="chat-header__favorite"
            :class="{ 'chat-header__favorite--active': selectedConversation?.isFavorite }"
            @click="toggleConversationFavorite"
            :title="selectedConversation?.isFavorite ? '고정 해제' : '상단 고정'"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M16 12V4H17V2H7V4H8V12L6 14V16H11.2V22H12.8V16H18V14L16 12Z" :fill="selectedConversation?.isFavorite ? '#1144FF' : '#8A8A8A'"/>
            </svg>
          </button>
        </div>

        <!-- Messages Area -->
        <div class="messages-area" ref="messagesContainer">
          <div v-if="messagesLoading" class="loading-state">
            로딩 중...
          </div>

          <template v-else>
            <div
              v-for="message in messages"
              :key="message.id"
              class="message"
              :class="{ 'message--mine': message.senderId === currentUserId }"
            >
              <div class="message__content">
                <!-- 텍스트 메시지 -->
                <p v-if="message.messageType === 'text'" class="message__text">{{ message.content }}</p>

                <!-- 이미지 메시지 -->
                <div v-else-if="message.messageType === 'image'" class="message__image">
                  <img :src="message.fileUrl" :alt="message.content || '이미지'" @click="openImage(message.fileUrl)" />
                </div>

                <!-- 파일 메시지 -->
                <a v-else-if="message.messageType === 'file'" :href="message.fileUrl" target="_blank" class="message__file" download>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M13 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V9L13 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M13 2V9H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span>{{ message.content || '파일' }}</span>
                </a>

                <div class="message__meta">
                  <span class="message__time">{{ formatMessageTime(message.createdAt) }}</span>
                  <span v-if="message.senderId === currentUserId" class="message__read-status">
                    {{ message.isRead ? `읽음 ${formatMessageTime(message.readAt)}` : '읽지 않음' }}
                  </span>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- Message Input -->
        <div class="message-input">
          <input
            ref="fileInput"
            type="file"
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
            style="display: none"
            @change="handleFileSelect"
          />
          <button class="message-input__attach" @click="$refs.fileInput.click()" title="이미지 첨부">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M21.44 11.05L12.25 20.24C11.1242 21.3658 9.59723 21.9983 8.005 21.9983C6.41277 21.9983 4.88581 21.3658 3.76 20.24C2.63419 19.1142 2.00166 17.5872 2.00166 15.995C2.00166 14.4028 2.63419 12.8758 3.76 11.75L12.33 3.18C13.0806 2.42944 14.0991 2.00699 15.16 2.00699C16.2209 2.00699 17.2394 2.42944 17.99 3.18C18.7406 3.93056 19.163 4.94909 19.163 6.01C19.163 7.07091 18.7406 8.08944 17.99 8.84L9.41 17.41C9.03472 17.7853 8.52545 17.9965 7.995 17.9965C7.46455 17.9965 6.95528 17.7853 6.58 17.41C6.20472 17.0347 5.99353 16.5255 5.99353 15.995C5.99353 15.4645 6.20472 14.9553 6.58 14.58L15.07 6.1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <input
            v-model="newMessage"
            type="text"
            class="message-input__field"
            placeholder="메시지를 입력하세요..."
            @keydown.enter="handleKeyDown"
            @input="handleTyping"
          />
          <button
            class="message-input__send"
            :disabled="!newMessage.trim()"
            @click="handleSendMessage"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- AI Chat Modal -->
    <AIChatModal
      v-model="showAIChatModal"
      :report-id="selectedReportId"
      @close="showAIChatModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useChat, useSocket } from '@/composables/useSocket'
import api from '@/utils/api'
import AIChatModal from '@/components/chat/AIChatModal.vue'
import defaultAvatar from '@/assets/placeholder.svg'

const router = useRouter()
const route = useRoute()
const {
  isTyping,
  isConnected,
  connect,
  joinRoom,
  leaveRoom,
  sendMessage: socketSendMessage,
  markAsRead,
  setTyping,
  setupListeners,
  cleanupListeners
} = useChat()

const { emit } = useSocket()

// State
const conversations = ref([])
const loading = ref(true)
const activeTab = ref('all')
const searchQuery = ref('')
const userRole = ref(null) // 'student' | 'instructor' | null
const hasActiveClass = ref(false) // 현재 수강 중인 강의 여부
const hasAvailableTicket = ref(false) // 현재 이용 가능한 리포트권 여부

// AI Chat state
const aiReports = ref([])
const aiLoading = ref(false)
const showAIChatModal = ref(false)
const selectedReportId = ref(null)

// Chat Room state
const selectedConversationId = ref(null)
const messages = ref([])
const newMessage = ref('')
const messagesLoading = ref(false)
const currentUserId = ref(null)
const messagesContainer = ref(null)
const fileInput = ref(null)
const typingTimeout = ref(null)

// 안 읽은 메시지 수
const unreadCount = computed(() => {
  return conversations.value.reduce((count, conv) => count + (conv.unreadCount || 0), 0)
})

// 필터된 대화 목록
const filteredConversations = computed(() => {
  let result = conversations.value

  // 탭 필터
  if (activeTab.value === 'unread') {
    result = result.filter(conv => conv.unreadCount > 0)
  } else if (activeTab.value === 'favorites') {
    result = result.filter(conv => conv.isFavorite)
  }

  // 검색 필터
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(conv =>
      conv.partner?.name?.toLowerCase().includes(query) ||
      conv.lastMessage?.content?.toLowerCase().includes(query)
    )
  }

  // 정렬: 고정된 것(isFavorite) 먼저, 그 다음 최신순
  return result.sort((a, b) => {
    // 고정 여부로 먼저 정렬
    if (a.isFavorite && !b.isFavorite) return -1
    if (!a.isFavorite && b.isFavorite) return 1

    // 둘 다 고정이거나 둘 다 일반이면 최신 메시지 시간순
    const timeA = new Date(a.lastMessageAt || a.updatedAt).getTime()
    const timeB = new Date(b.lastMessageAt || b.updatedAt).getTime()
    return timeB - timeA
  })
})

// 사용자 정보 가져오기
const fetchUserInfo = async () => {
  try {
    const response = await api.get('/auth/me')
    const userData = response.data.data
    userRole.value = userData.role // 'student' | 'instructor'
    hasActiveClass.value = userData.hasActiveClass || false
    hasAvailableTicket.value = userData.hasAvailableTicket || false
  } catch (error) {
    console.error('사용자 정보 로딩 실패:', error)
    userRole.value = null
  }
}

// 대화 목록 가져오기
const fetchConversations = async () => {
  loading.value = true
  try {
    const response = await api.get('/chat/conversations')
    conversations.value = response.data.data || []
    console.log('대화 목록:', conversations.value)
    console.log('클래스 정보:', conversations.value.map(c => ({
      id: c.id,
      partner: c.partner?.name,
      classTitle: c.classTitle,
      type: c.type
    })))
  } catch (error) {
    console.error('대화 목록 로딩 실패:', error)
    conversations.value = []
  } finally {
    loading.value = false
  }
}

// AI 리포트 목록 가져오기 (채팅 가능한 유료 리포트만)
const fetchAIReports = async () => {
  aiLoading.value = true
  try {
    const response = await api.get('/ai-reports', {
      params: { reportType: 'paid' }
    })
    const reports = response.data.data?.reports || []

    // 각 리포트의 채팅 수 조회
    const reportsWithChatCount = await Promise.all(
      reports.map(async (report) => {
        try {
          const chatResponse = await api.get(`/ai-reports/${report.id}/chat`)
          return {
            ...report,
            chatCount: chatResponse.data.data?.chatHistories?.length || 0
          }
        } catch {
          return { ...report, chatCount: 0 }
        }
      })
    )

    aiReports.value = reportsWithChatCount
  } catch (error) {
    console.error('AI 리포트 로딩 실패:', error)
    aiReports.value = []
  } finally {
    aiLoading.value = false
  }
}

// 현재 선택된 대화
const selectedConversation = computed(() => {
  return conversations.value.find(c => c.id === selectedConversationId.value)
})

// 대화 선택
const selectConversation = async (conversationId) => {
  // 이전 대화방 나가기
  if (selectedConversationId.value) {
    leaveRoom(selectedConversationId.value)
  }

  selectedConversationId.value = conversationId

  // 메시지 로드
  await fetchMessages(conversationId)

  // 대화방 입장 및 읽음 처리
  joinRoom(conversationId)
  markAsRead(conversationId)

  // 로컬 대화 목록에서 읽음 처리 (UI 즉시 업데이트)
  const conversation = conversations.value.find(c => c.id === conversationId)
  if (conversation) {
    conversation.unreadCount = 0
  }
}

// 메시지 목록 가져오기
const fetchMessages = async (conversationId) => {
  messagesLoading.value = true
  try {
    const response = await api.get(`/chat/conversations/${conversationId}`)
    const data = response.data.data

    messages.value = data.messages || []

    // 현재 사용자 ID 가져오기 (없을 때만)
    if (!currentUserId.value) {
      const meResponse = await api.get('/auth/me')
      currentUserId.value = meResponse.data.data?.id
    }
  } catch (error) {
    console.error('메시지 로딩 실패:', error)
    messages.value = []
  } finally {
    messagesLoading.value = false
    // 로딩 완료 후 즉시 스크롤 (첫 진입이므로 부드럽게 할 필요 없음)
    nextTick(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
      }
    })
  }
}

// Enter 키 처리 (한글 조합 중이 아닐 때만 전송)
const handleKeyDown = (event) => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault()
    handleSendMessage()
  }
}

// 메시지 전송
const handleSendMessage = () => {
  if (!newMessage.value.trim() || !selectedConversationId.value) return

  socketSendMessage(selectedConversationId.value, newMessage.value)
  newMessage.value = ''

  // 타이핑 상태 해제
  setTyping(selectedConversationId.value, false)
  if (typingTimeout.value) {
    clearTimeout(typingTimeout.value)
  }
}

// 타이핑 상태 처리
const handleTyping = () => {
  if (!selectedConversationId.value) return

  setTyping(selectedConversationId.value, true)

  // 이전 타이머 취소
  if (typingTimeout.value) {
    clearTimeout(typingTimeout.value)
  }

  // 2초 후 타이핑 상태 해제
  typingTimeout.value = setTimeout(() => {
    setTyping(selectedConversationId.value, false)
  }, 2000)
}

// 스크롤을 맨 아래로
const scrollToBottom = (smooth = false) => {
  nextTick(() => {
    if (!messagesContainer.value) return

    // 이미 하단 근처에 있는지 확인 (50px 이내)
    const container = messagesContainer.value
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 50

    // 이미 하단이면 즉시 스크롤, 아니면 부드럽게
    if (smooth && !isNearBottom) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      })
    } else {
      container.scrollTop = container.scrollHeight
    }
  })
}

// 메시지 프리뷰 텍스트 생성
const getMessagePreview = (message) => {
  if (!message) return '대화를 시작하세요'

  if (message.messageType === 'image') {
    return '사진을 보냈습니다'
  }

  if (message.messageType === 'file') {
    return message.content || '파일을 보냈습니다'
  }

  return message.content || '대화를 시작하세요'
}

// 파일 선택 처리
const handleFileSelect = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  // 파일 크기 제한 (10MB)
  if (file.size > 10 * 1024 * 1024) {
    alert('파일 크기는 10MB 이하여야 합니다.')
    event.target.value = ''
    return
  }

  try {
    // 파일 타입 확인
    const isImage = file.type.startsWith('image/')
    const messageType = isImage ? 'image' : 'file'

    // 파일 업로드
    const formData = new FormData()
    formData.append('file', file)

    // 이미지면 /uploads/image, 문서면 /uploads/file
    const uploadEndpoint = isImage ? '/uploads/image' : '/uploads/file'
    const uploadResponse = await api.post(uploadEndpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    if (!uploadResponse.data.success) {
      throw new Error('파일 업로드 실패')
    }

    const fileUrl = uploadResponse.data.data.url

    // 파일 이름을 content로 전송 (파일 타입인 경우)
    const content = isImage ? null : file.name

    // 메시지 전송
    emit('send_message', {
      conversationId: selectedConversationId.value,
      content,
      fileUrl,
      messageType
    })

    // input 초기화
    event.target.value = ''
  } catch (error) {
    console.error('파일 업로드 실패:', error)
    alert('파일 업로드에 실패했습니다.')
    event.target.value = ''
  }
}

// 즐겨찾기 토글 (목록)
const toggleFavorite = async (conversationId) => {
  try {
    await api.put(`/chat/conversations/${conversationId}/favorite`)

    // 로컬 상태 업데이트
    const conversation = conversations.value.find(c => c.id === conversationId)
    if (conversation) {
      conversation.isFavorite = !conversation.isFavorite
    }
  } catch (error) {
    console.error('즐겨찾기 토글 실패:', error)
    alert('즐겨찾기 설정에 실패했습니다.')
  }
}

// 즐겨찾기 토글 (채팅 헤더)
const toggleConversationFavorite = async () => {
  if (!selectedConversationId.value) return
  await toggleFavorite(selectedConversationId.value)
}

// AI 채팅 모달 열기
const openAIChat = (report) => {
  selectedReportId.value = report.id
  showAIChatModal.value = true
}

// 이미지 크게 보기
const openImage = (url) => {
  window.open(url, '_blank')
}

// 채팅방 닫기 (모바일에서 목록으로 돌아가기)
const closeChat = () => {
  if (selectedConversationId.value) {
    leaveRoom(selectedConversationId.value)
  }
  selectedConversationId.value = null
  messages.value = []
}

// 검색 핸들러
const handleSearch = () => {
  // debounce 처리 필요시 추가
}

// 시간 포맷
const formatTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date

  // 오늘인 경우 시간만 표시
  if (diff < 24 * 60 * 60 * 1000 && date.getDate() === now.getDate()) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }

  // 어제인 경우
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.getDate() === yesterday.getDate()) {
    return '어제'
  }

  // 그 외
  return `${date.getMonth() + 1}/${date.getDate()}`
}

// 날짜 포맷
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

// 메시지 시간 포맷
const formatMessageTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 탭 변경 시 데이터 로드
watch(activeTab, (newTab) => {
  if (newTab === 'ai' && aiReports.value.length === 0 && userRole.value === 'student') {
    fetchAIReports()
  }
})

// 소켓 연결 상태 모니터링
watch(isConnected, (connected) => {
  console.log('소켓 연결 상태 변경:', connected)
})

onMounted(async () => {
  // 소켓 연결 먼저 시작
  connect()

  // 소켓 이벤트 리스너 설정 (연결 여부와 상관없이 등록)
  setupListeners({
    onMessage: (message) => {
      console.log('메시지 수신:', message)
      // 현재 선택된 대화방의 메시지면 추가
      if (message.conversationId === selectedConversationId.value) {
        messages.value.push(message)

        // 내가 보낸 메시지면 즉시 스크롤, 상대방 메시지면 부드럽게
        const isMine = message.senderId === currentUserId.value
        scrollToBottom(!isMine)

        // 상대방 메시지면 읽음 처리
        if (!isMine) {
          markAsRead(selectedConversationId.value)
        }
      }

      // 대화 목록 새로고침
      fetchConversations()
    },
    onNotification: (data) => {
      console.log('알림 수신:', data)
      // 대화 목록 새로고침
      fetchConversations()
    },
    onRead: (data) => {
      console.log('읽음 처리:', data)

      // 현재 대화방의 메시지 읽음 상태 업데이트
      if (data.conversationId === selectedConversationId.value) {
        const now = new Date().toISOString()
        messages.value.forEach(msg => {
          if (msg.senderId === currentUserId.value && !msg.isRead) {
            msg.isRead = true
            msg.readAt = now
          }
        })
      }

      // 대화방 목록에서 읽음 상태 업데이트
      const conv = conversations.value.find(c => c.id === data.conversationId)
      if (conv) {
        conv.unreadCount = 0
      }
    },
    onError: (data) => {
      console.error('Socket error:', data)
    }
  })

  console.log('소켓 연결 상태:', isConnected.value)

  await fetchUserInfo()
  fetchConversations()
})

onUnmounted(() => {
  // 현재 대화방에서 나가기
  if (selectedConversationId.value) {
    leaveRoom(selectedConversationId.value)
  }
  cleanupListeners()
  if (typingTimeout.value) {
    clearTimeout(typingTimeout.value)
  }
})
</script>

<style scoped>
.chat-page {
  display: flex;
  width: 100%;
  height: calc(100vh - 150px);
  max-height: calc(100vh - 150px);
  background-color: #ffffff;
  overflow: hidden;
}

/* Left Sidebar */
.chat-sidebar {
  width: 480px;
  flex-shrink: 0;
  border-right: 1px solid #E8E8E8;
  display: flex;
  flex-direction: column;
  background-color: #FFFFFF;
}

.page-header {
  height: 80px;
  padding: 0 20px;
  border-bottom: 1px solid #E8E8E8;
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.page-header__title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.96px;
  color: #0F0F0F;
  margin: 0;
}

/* Filter Section */
.filter-section {
  padding: 16px 20px;
  border-bottom: 1px solid #E8E8E8;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background-color: #F7F8FB;
  border: none;
  border-radius: 20px;
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #585858;
  cursor: pointer;
  white-space: nowrap;
}


.filter-tab--active {
  background-color: #1144FF;
  color: #FFFFFF;
}

.filter-tab__badge {
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  background-color: #FF4444;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  text-align: center;
  color: #FFFFFF;
}

.filter-tab--active .filter-tab__badge {
  background-color: #FFFFFF;
  color: #1144FF;
}

.search-wrapper {
  position: relative;
  width: 100%;
}

.search-input {
  width: 100%;
  height: 44px;
  padding: 0 16px 0 44px;
  background-color: #F7F8FB;
  border: 1px solid #E8E8E8;
  border-radius: 8px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  color: #0F0F0F;
  outline: none;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #1144FF;
  background-color: #FFFFFF;
}

.search-input::placeholder {
  color: #C2C2C2;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

/* Conversation List */
.conversation-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.loading-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state__message {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #0F0F0F;
  margin: 0 0 8px 0;
}

.empty-state__hint {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  color: #8A8A8A;
  margin: 0;
}

.conversation-item {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #F7F8FB;
  cursor: pointer;
}


.conversation-item--unread {
  background-color: #F0F4FF;
}

.conversation-item--selected {
  background-color: #E6EBFF;
}

.conversation-item__avatar {
  flex-shrink: 0;
}

.conversation-item__avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.conversation-item__content {
  flex: 1;
  min-width: 0;
  position: relative;
  padding-right: 36px;
}

.conversation-item__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.conversation-item__name-wrapper {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  margin-right: 8px;
}

.conversation-item__name {
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.6px;
  color: #0F0F0F;
}

.conversation-item__class {
  font-family: 'Pretendard', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.48px;
  color: #8A8A8A;
}

.conversation-item__time {
  font-family: 'Pretendard', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.48px;
  color: #8A8A8A;
  white-space: nowrap;
}

.favorite-btn {
  position: absolute;
  top: 0;
  right: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: all 0.2s;
}

.favorite-btn:hover {
  transform: scale(1.15);
}

.favorite-btn svg {
  width: 18px;
  height: 18px;
  transition: all 0.2s;
}

.conversation-item__preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.conversation-item__message {
  flex: 1;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.4;
  letter-spacing: -0.6px;
  color: #585858;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conversation-item--unread .conversation-item__message {
  font-weight: 600;
  color: #0F0F0F;
}

.conversation-item__badge {
  flex-shrink: 0;
  min-width: 24px;
  height: 24px;
  padding: 0 8px;
  background-color: #1144FF;
  border-radius: 12px;
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 24px;
  text-align: center;
  color: #FFFFFF;
}

/* AI Chat List */
.ai-chat-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.ai-chat-item {
  display: flex;
  gap: 16px;
  padding: 20px;
  border-bottom: 1px solid #E8E8E8;
  cursor: pointer;
}


.ai-chat-item__icon {
  flex-shrink: 0;
}

.ai-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #504FFB 0%, #7B61FF 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #FFFFFF;
}

.ai-chat-item__content {
  flex: 1;
  min-width: 0;
}

.ai-chat-item__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.ai-chat-item__title {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.72px;
  color: #0F0F0F;
}

.ai-chat-item__time {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.56px;
  color: #8A8A8A;
}

.ai-chat-item__info {
  display: flex;
  gap: 12px;
  align-items: center;
}

.ai-chat-item__type {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #504FFB;
  background-color: #F0EFFF;
  padding: 4px 10px;
  border-radius: 4px;
}

.ai-chat-item__count {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #8A8A8A;
}

/* Right Panel */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #FFFFFF;
}

/* Empty State (No Conversation Selected) */
.chat-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #F7F8FB;
}

.chat-empty__content {
  text-align: center;
  padding: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.chat-empty__content svg {
  margin-bottom: 0;
}

.chat-empty__title {
  font-family: 'Pretendard', sans-serif;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 16px 0 8px 0;
}

.chat-empty__desc {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: -0.56px;
  color: #8A8A8A;
  margin: 0;
}

/* Chat Locked (컨설팅 미이용 학생) */
.chat-locked {
  text-align: center;
  padding: 60px 40px;
  max-width: 700px;
  margin: 0 auto;
}

.chat-locked__icon {
  margin-bottom: 24px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.chat-locked__icon svg {
  display: block;
}

.chat-locked__title {
  font-family: 'Pretendard', sans-serif;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: -0.8px;
  color: #0F0F0F;
  margin: 0 0 24px 0;
}

.chat-locked__desc {
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.6;
  letter-spacing: -0.56px;
  color: #666;
  margin: 0 0 20px 0;
  white-space: pre-line;
}

.chat-locked__button {
  display: inline-block;
  padding: 16px 32px;
  background-color: #1144FF;
  color: white;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 16px;
  transition: background-color 0.2s;
}

.chat-locked__button:hover {
  background-color: #0033DD;
}

/* Chat Room Container */
.chat-room-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* Chat Header */
.chat-header {
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background-color: #FFFFFF;
  border-bottom: 1px solid #E8E8E8;
  flex-shrink: 0;
}

.chat-header__info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.chat-header__avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
}

.chat-header__text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chat-header__name-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chat-header__name {
  font-family: 'Pretendard', sans-serif;
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0F0F0F;
}

.chat-header__class {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #8A8A8A;
  padding: 4px 8px;
  background-color: #F7F8FB;
  border-radius: 4px;
}

.chat-header__typing {
  font-family: 'Pretendard', sans-serif;
  font-size: 13px;
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #1144FF;
}

.chat-header__favorite {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s;
  flex-shrink: 0;
}

.chat-header__favorite:hover {
  background-color: #F7F8FB;
  transform: scale(1.1);
}

.chat-header__favorite svg {
  transition: all 0.2s;
}

/* Messages Area */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background-color: #F7F8FB;
}

.loading-state {
  text-align: center;
  padding: 40px;
  font-family: 'Pretendard', sans-serif;
  font-size: 16px;
  color: #8A8A8A;
}

/* Message */
.message {
  display: flex;
  max-width: 70%;
}

.message--mine {
  align-self: flex-end;
}

.message__content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.message__text {
  padding: 12px 16px;
  background-color: #FFFFFF;
  border-radius: 16px 16px 16px 4px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #0F0F0F;
  margin: 0;
  word-break: break-word;
}

.message--mine .message__text {
  background-color: #1144FF;
  color: #FFFFFF;
  border-radius: 16px 16px 4px 16px;
}

.message__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}

.message--mine .message__meta {
  flex-direction: row-reverse;
}

.message__time {
  font-family: 'Pretendard', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.48px;
  color: #8A8A8A;
}

.message__read-status {
  font-family: 'Pretendard', sans-serif;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.44px;
  color: #1144FF;
  white-space: nowrap;
}

.message__image {
  max-width: 300px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
}

.message__image img {
  width: 100%;
  height: auto;
  display: block;
}

.message__file {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background-color: #F7F8FB;
  border-radius: 12px;
  text-decoration: none;
  color: #0F0F0F;
  transition: background-color 0.2s;
}

.message__file:hover {
  background-color: #E8E8E8;
}

.message__file svg {
  flex-shrink: 0;
  color: #1144FF;
}

.message__file span {
  font-family: 'Pretendard', sans-serif;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Message Input */
.message-input {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background-color: #FFFFFF;
  border-top: 1px solid #E8E8E8;
  flex-shrink: 0;
}

.message-input__attach {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  color: #8A8A8A;
  border-radius: 8px;
  transition: all 0.2s;
  flex-shrink: 0;
}

.message-input__attach:hover {
  background-color: #F7F8FB;
  color: #1144FF;
}

.message-input__field {
  flex: 1;
  height: 48px;
  padding: 0 16px;
  border: 1px solid #E8E8E8;
  border-radius: 24px;
  font-family: 'Pretendard', sans-serif;
  font-size: 15px;
  font-weight: 400;
  letter-spacing: -0.6px;
  color: #0F0F0F;
  outline: none;
  transition: border-color 0.2s;
}

.message-input__field:focus {
  border-color: #1144FF;
}

.message-input__field::placeholder {
  color: #C2C2C2;
}

.message-input__send {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1144FF;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: #FFFFFF;
  transition: background-color 0.2s;
}

.message-input__send:hover:not(:disabled) {
  background-color: #0D35CC;
}

.message-input__send:disabled {
  background-color: #C2C2C2;
  cursor: not-allowed;
}

/* Mobile Back Button - Hidden on Desktop */
.chat-header__back {
  display: none;
}

/* ========================================
   Mobile Responsive (768px and below)
   ======================================== */
@media (max-width: 768px) {
  .chat-page {
    height: 100vh;
    max-height: 100vh;
    position: relative;
  }

  /* Sidebar - Full width on mobile */
  .chat-sidebar {
    width: 100%;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10;
    border-right: none;
  }

  .chat-sidebar--hidden-mobile {
    display: none;
  }

  /* Page Header - Mobile */
  .page-header {
    height: 60px;
    padding: 0 16px;
  }

  .page-header__title {
    font-size: 20px;
  }

  /* Filter Section - Mobile */
  .filter-section {
    padding: 12px 16px;
    gap: 10px;
  }

  .filter-tabs {
    gap: 6px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .filter-tabs::-webkit-scrollbar {
    display: none;
  }

  .filter-tab {
    padding: 6px 12px;
    font-size: 13px;
    flex-shrink: 0;
  }

  .filter-tab__badge {
    min-width: 16px;
    height: 16px;
    padding: 0 5px;
    font-size: 11px;
    line-height: 16px;
  }

  .search-input {
    height: 40px;
    font-size: 14px;
    padding: 0 12px 0 40px;
  }

  .search-icon {
    left: 12px;
    width: 18px;
    height: 18px;
  }

  /* Conversation Item - Mobile */
  .conversation-item {
    padding: 12px 16px;
    gap: 10px;
  }

  .conversation-item__avatar img {
    width: 44px;
    height: 44px;
  }

  .conversation-item__content {
    padding-right: 32px;
  }

  .conversation-item__name {
    font-size: 14px;
  }

  .conversation-item__class {
    font-size: 11px;
  }

  .conversation-item__time {
    font-size: 11px;
  }

  .conversation-item__message {
    font-size: 13px;
  }

  .conversation-item__badge {
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    font-size: 11px;
    line-height: 20px;
  }

  .favorite-btn {
    width: 24px;
    height: 24px;
  }

  .favorite-btn svg {
    width: 16px;
    height: 16px;
  }

  /* AI Chat Item - Mobile */
  .ai-chat-item {
    padding: 14px 16px;
    gap: 12px;
  }

  .ai-avatar {
    width: 44px;
    height: 44px;
    font-size: 14px;
  }

  .ai-chat-item__title {
    font-size: 15px;
  }

  .ai-chat-item__time {
    font-size: 12px;
  }

  .ai-chat-item__type {
    font-size: 12px;
    padding: 3px 8px;
  }

  .ai-chat-item__count {
    font-size: 12px;
  }

  /* Main Area - Full screen on mobile when selected */
  .chat-main {
    display: none;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
  }

  .chat-main--visible-mobile {
    display: flex;
  }

  /* Chat Empty State - Mobile */
  .chat-empty {
    display: none;
  }

  /* Chat Locked - Mobile */
  .chat-locked {
    padding: 40px 20px;
  }

  .chat-locked__icon svg {
    width: 80px;
    height: 80px;
  }

  .chat-locked__title {
    font-size: 16px;
    line-height: 1.5;
  }

  .chat-locked__desc {
    font-size: 14px;
    line-height: 1.6;
  }

  .chat-locked__desc br {
    display: none;
  }

  .chat-locked__button {
    padding: 14px 24px;
    font-size: 14px;
    width: 100%;
    max-width: 280px;
  }

  /* Chat Header - Mobile */
  .chat-header {
    height: 56px;
    padding: 0 12px;
    gap: 8px;
  }

  .chat-header__back {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    background: none;
    border: none;
    cursor: pointer;
    color: #0F0F0F;
    border-radius: 50%;
    flex-shrink: 0;
    margin-right: 4px;
  }

  .chat-header__back:active {
    background-color: #F7F8FB;
  }

  .chat-header__info {
    gap: 10px;
  }

  .chat-header__avatar {
    width: 36px;
    height: 36px;
  }

  .chat-header__name {
    font-size: 15px;
  }

  .chat-header__class {
    font-size: 11px;
    padding: 3px 6px;
  }

  .chat-header__typing {
    font-size: 11px;
  }

  .chat-header__favorite {
    width: 36px;
    height: 36px;
  }

  .chat-header__favorite svg {
    width: 18px;
    height: 18px;
  }

  /* Messages Area - Mobile */
  .messages-area {
    padding: 12px 16px;
    gap: 12px;
  }

  .message {
    max-width: 85%;
  }

  .message__text {
    padding: 10px 14px;
    font-size: 14px;
    border-radius: 14px 14px 14px 4px;
  }

  .message--mine .message__text {
    border-radius: 14px 14px 4px 14px;
  }

  .message__time {
    font-size: 11px;
  }

  .message__read-status {
    font-size: 10px;
  }

  .message__image {
    max-width: 220px;
    border-radius: 10px;
  }

  .message__file {
    padding: 10px 12px;
    gap: 10px;
    border-radius: 10px;
  }

  .message__file svg {
    width: 20px;
    height: 20px;
  }

  .message__file span {
    font-size: 13px;
  }

  /* Message Input - Mobile */
  .message-input {
    padding: 12px 12px;
    gap: 8px;
    /* iOS Safari bottom padding */
    padding-bottom: calc(12px + env(safe-area-inset-bottom, 0));
  }

  .message-input__attach {
    width: 36px;
    height: 36px;
  }

  .message-input__attach svg {
    width: 20px;
    height: 20px;
  }

  .message-input__field {
    height: 40px;
    padding: 0 14px;
    font-size: 14px;
    border-radius: 20px;
  }

  .message-input__send {
    width: 40px;
    height: 40px;
  }

  .message-input__send svg {
    width: 20px;
    height: 20px;
  }

  /* Empty State - Mobile */
  .empty-state {
    padding: 40px 20px;
  }

  .empty-state__message {
    font-size: 16px;
  }

  .empty-state__hint {
    font-size: 13px;
  }

  .loading-state {
    font-size: 14px;
    padding: 30px;
  }
}

/* Extra small devices */
@media (max-width: 375px) {
  .filter-tab {
    padding: 5px 10px;
    font-size: 12px;
  }

  .conversation-item__avatar img {
    width: 40px;
    height: 40px;
  }

  .conversation-item__name {
    font-size: 13px;
  }

  .conversation-item__message {
    font-size: 12px;
  }

  .chat-header__name {
    font-size: 14px;
  }

  .message__text {
    font-size: 13px;
    padding: 9px 12px;
  }

  .message-input__field {
    font-size: 13px;
  }
}
</style>
