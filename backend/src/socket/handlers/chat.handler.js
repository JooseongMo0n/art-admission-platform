/**
 * 채팅 Socket 이벤트 핸들러
 */
const prisma = require('../../utils/prisma');
const logger = require('../../utils/logger');

/**
 * 금칙어 필터링
 */
function filterProhibitedWords(content) {
  const phonePattern = /(\d{2,3}[-.\s]?\d{3,4}[-.\s]?\d{4})/g;
  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

  return content
    .replace(phonePattern, '[연락처 삭제됨]')
    .replace(emailPattern, '[이메일 삭제됨]');
}

/**
 * 채팅 이벤트 핸들러 등록
 */
function registerHandlers(io, socket) {
  /**
   * 대화방 입장
   */
  socket.on('join_room', async (data) => {
    try {
      const { conversationId } = data;

      // 권한 확인
      const conversation = await prisma.chatConversation.findUnique({
        where: { id: parseInt(conversationId) },
        include: {
          student: true,
          instructor: true
        }
      });

      if (!conversation) {
        return socket.emit('error', { message: '대화방을 찾을 수 없습니다.' });
      }

      const student = await prisma.student.findUnique({ where: { userId: socket.userId } });
      const instructor = await prisma.instructor.findUnique({ where: { userId: socket.userId } });

      const hasAccess =
        (student && conversation.studentId === student.id) ||
        (instructor && conversation.instructorId === instructor.id) ||
        socket.userRole === 'admin';

      if (!hasAccess) {
        return socket.emit('error', { message: '접근 권한이 없습니다.' });
      }

      // 룸 조인
      const roomName = `conversation:${conversationId}`;
      socket.join(roomName);

      logger.info('User joined room', { userId: socket.userId, room: roomName });

      // 읽음 처리
      const updatedCount = await prisma.chatMessage.updateMany({
        where: {
          conversationId: parseInt(conversationId),
          senderId: { not: socket.userId },
          isRead: false
        },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });

      // 읽음 처리가 있었다면 상대방에게 알림
      if (updatedCount.count > 0) {
        socket.to(roomName).emit('messages_read', {
          conversationId,
          readBy: socket.userId
        });
      }

      socket.emit('joined_room', { conversationId, success: true });
    } catch (err) {
      logger.error('Join room error:', { message: err.message });
      socket.emit('error', { message: '대화방 입장 중 오류가 발생했습니다.' });
    }
  });

  /**
   * 대화방 퇴장
   */
  socket.on('leave_room', (data) => {
    const { conversationId } = data;
    const roomName = `conversation:${conversationId}`;
    socket.leave(roomName);

    logger.info('User left room', { userId: socket.userId, room: roomName });
  });

  /**
   * 메시지 전송
   */
  socket.on('send_message', async (data) => {
    try {
      console.log('[CHAT] send_message received:', JSON.stringify(data));
      const { conversationId, content, messageType = 'text', fileUrl } = data;

      // 텍스트 메시지는 content 필수, 파일/이미지는 fileUrl 필수
      if (messageType === 'text' && (!content || content.trim().length === 0)) {
        return socket.emit('error', { message: '메시지 내용을 입력해주세요.' });
      }

      if ((messageType === 'image' || messageType === 'file') && !fileUrl) {
        return socket.emit('error', { message: '파일 URL이 필요합니다.' });
      }

      const conversation = await prisma.chatConversation.findUnique({
        where: { id: parseInt(conversationId) }
      });
      console.log('[CHAT] conversation found:', conversation?.id, 'isActive:', conversation?.isActive);

      if (!conversation || !conversation.isActive) {
        return socket.emit('error', { message: '활성화된 대화방이 아닙니다.' });
      }

      // 금칙어 필터링 (텍스트 메시지만)
      const filteredContent = content ? filterProhibitedWords(content) : null;
      console.log('[CHAT] filteredContent:', filteredContent, 'messageType:', messageType);

      // 메시지 저장
      console.log('[CHAT] Creating message with data:', { conversationId: parseInt(conversationId), senderId: socket.userId, content: filteredContent, fileUrl, messageType });
      const message = await prisma.chatMessage.create({
        data: {
          conversationId: parseInt(conversationId),
          senderId: socket.userId,
          content: filteredContent,
          fileUrl: fileUrl || null,
          messageType,
          isRead: false
        },
        include: {
          sender: {
            select: { id: true, name: true, nickname: true, profileImageUrl: true }
          }
        }
      });
      console.log('[CHAT] Message created:', message.id);

      // 대화방 업데이트
      await prisma.chatConversation.update({
        where: { id: parseInt(conversationId) },
        data: {
          lastMessageAt: new Date(),
          updatedAt: new Date()
        }
      });

      // 룸 전체에 메시지 브로드캐스트
      const roomName = `conversation:${conversationId}`;
      io.to(roomName).emit('message_received', {
        message: {
          id: message.id,
          conversationId: message.conversationId,
          senderId: message.senderId,
          senderName: message.sender?.name || message.sender?.nickname,
          senderImage: message.sender?.profileImageUrl,
          content: message.content,
          fileUrl: message.fileUrl,
          messageType: message.messageType,
          isRead: message.isRead,
          readAt: message.readAt,
          createdAt: message.createdAt
        }
      });

      // 상대방에게 알림
      let targetUserId;
      if (conversation.type === 'student_instructor') {
        const student = await prisma.student.findUnique({
          where: { id: conversation.studentId }
        });
        const instructor = await prisma.instructor.findUnique({
          where: { id: conversation.instructorId }
        });

        targetUserId = socket.userId === student?.userId
          ? instructor?.userId
          : student?.userId;
      }

      if (targetUserId) {
        // 알림 프리뷰 텍스트 생성
        let preview;
        if (messageType === 'image') {
          preview = '사진을 보냈습니다';
        } else if (messageType === 'file') {
          preview = filteredContent || '파일을 보냈습니다';
        } else {
          preview = filteredContent ? filteredContent.substring(0, 50) : '';
        }

        io.to(`user:${targetUserId}`).emit('new_message_notification', {
          conversationId,
          message: {
            senderId: socket.userId,
            preview
          }
        });
      }

      logger.info('Message sent', { conversationId, senderId: socket.userId });
    } catch (err) {
      console.error('Send message error FULL:', err);
      logger.error('Send message error:', { message: err.message, stack: err.stack });
      socket.emit('error', { message: '메시지 전송 중 오류가 발생했습니다.' });
    }
  });

  /**
   * 읽음 처리
   */
  socket.on('mark_as_read', async (data) => {
    try {
      const { conversationId } = data;

      await prisma.chatMessage.updateMany({
        where: {
          conversationId: parseInt(conversationId),
          senderId: { not: socket.userId },
          isRead: false
        },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });

      // 상대방에게 읽음 알림
      const roomName = `conversation:${conversationId}`;
      socket.to(roomName).emit('messages_read', {
        conversationId,
        readBy: socket.userId
      });
    } catch (err) {
      logger.error('Mark as read error:', { message: err.message });
    }
  });

  /**
   * 타이핑 표시
   */
  socket.on('typing', (data) => {
    const { conversationId, isTyping } = data;
    const roomName = `conversation:${conversationId}`;

    socket.to(roomName).emit('user_typing', {
      conversationId,
      userId: socket.userId,
      isTyping
    });
  });
}

module.exports = {
  registerHandlers
};
