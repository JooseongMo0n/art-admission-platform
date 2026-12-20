/**
 * 채팅 컨트롤러
 * REST API for chat (Socket.io 보조)
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class ChatController {
  /**
   * GET /api/v1/chat/conversations
   * 내 대화방 목록 조회
   */
  async getConversations(req, res) {
    try {
      const userId = req.user.userId;

      // 학생인 경우
      const student = await prisma.student.findUnique({
        where: { userId }
      });

      // 강사인 경우
      const instructor = await prisma.instructor.findUnique({
        where: { userId }
      });

      let conversations;

      if (student) {
        conversations = await prisma.chatConversation.findMany({
          where: {
            studentId: student.id,
            isActive: true
          },
          include: {
            instructor: {
              include: {
                user: { select: { name: true, nickname: true, profileImageUrl: true } }
              }
            },
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1
            },
            booking: {
              include: {
                class: { select: { title: true } }
              }
            }
          },
          orderBy: { updatedAt: 'desc' }
        });
      } else if (instructor) {
        conversations = await prisma.chatConversation.findMany({
          where: {
            instructorId: instructor.id,
            isActive: true
          },
          include: {
            student: {
              include: {
                user: { select: { name: true, nickname: true, profileImageUrl: true } }
              }
            },
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1
            },
            booking: {
              include: {
                class: { select: { title: true } }
              }
            }
          },
          orderBy: { updatedAt: 'desc' }
        });
      } else {
        return error(res, '채팅 권한이 없습니다.', 403, 'NO_PERMISSION');
      }

      // 읽지 않은 메시지 수 계산
      const formattedConversations = await Promise.all(
        conversations.map(async (conv) => {
          const unreadCount = await prisma.chatMessage.count({
            where: {
              conversationId: conv.id,
              senderId: { not: userId },
              isRead: false
            }
          });

          return {
            id: conv.id,
            type: conv.type,
            partner: student ? {
              type: 'instructor',
              name: conv.instructor?.displayName || conv.instructor?.user?.name,
              profileImage: conv.instructor?.user?.profileImageUrl
            } : {
              type: 'student',
              name: conv.student?.user?.name || conv.student?.user?.nickname,
              profileImage: conv.student?.user?.profileImageUrl
            },
            lastMessage: conv.messages[0] || null,
            lastMessageAt: conv.lastMessageAt || conv.updatedAt,
            unreadCount,
            isFavorite: student ? conv.studentFavorite : conv.instructorFavorite,
            classTitle: conv.booking?.class?.title,
            isActive: conv.isActive,
            updatedAt: conv.updatedAt
          };
        })
      );

      return success(res, formattedConversations, '대화방 목록 조회 성공');
    } catch (err) {
      logger.error('Get conversations error:', { message: err.message });
      return error(res, '대화방 목록 조회 중 오류가 발생했습니다.', 500, 'GET_CONVERSATIONS_ERROR');
    }
  }

  /**
   * POST /api/v1/chat/conversations
   * 대화방 생성 (운영진 채팅용)
   */
  async createConversation(req, res) {
    try {
      const userId = req.user.userId;
      const { type, bookingId } = req.body;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 운영진 채팅 생성
      if (type === 'student_admin') {
        // 기존 활성 대화방 확인
        const existing = await prisma.chatConversation.findFirst({
          where: {
            studentId: student.id,
            type: 'student_admin',
            isActive: true
          }
        });

        if (existing) {
          return success(res, existing, '기존 대화방이 있습니다.');
        }

        const conversation = await prisma.chatConversation.create({
          data: {
            type: 'student_admin',
            studentId: student.id,
            isActive: true,
            activatedAt: new Date()
          }
        });

        return success(res, conversation, '대화방이 생성되었습니다.', 201);
      }

      // 강사 채팅 생성 (예약 필수)
      if (type === 'student_instructor' && bookingId) {
        const booking = await prisma.classBooking.findFirst({
          where: {
            id: parseInt(bookingId),
            studentId: student.id,
            status: { in: ['in_progress', 'completed'] }
          }
        });

        if (!booking) {
          return error(res, '진행 중인 수업이 없습니다.', 404, 'BOOKING_NOT_FOUND');
        }

        // 첫 수업 완료 확인
        const firstSession = await prisma.classSession.findFirst({
          where: {
            bookingId: booking.id,
            sessionNumber: 1,
            status: 'completed'
          }
        });

        if (!firstSession) {
          return error(res, '첫 수업 완료 후 채팅이 가능합니다.', 403, 'FIRST_SESSION_NOT_COMPLETED');
        }

        const conversation = await prisma.chatConversation.create({
          data: {
            type: 'student_instructor',
            studentId: student.id,
            instructorId: booking.instructorId,
            bookingId: booking.id,
            isActive: true,
            activatedAt: new Date()
          }
        });

        return success(res, conversation, '강사 채팅방이 생성되었습니다.', 201);
      }

      return error(res, '유효하지 않은 요청입니다.', 400, 'INVALID_REQUEST');
    } catch (err) {
      logger.error('Create conversation error:', { message: err.message });
      return error(res, '대화방 생성 중 오류가 발생했습니다.', 500, 'CREATE_CONVERSATION_ERROR');
    }
  }

  /**
   * GET /api/v1/chat/conversations/:id
   * 대화방 메시지 조회
   */
  async getMessages(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const conversation = await prisma.chatConversation.findUnique({
        where: { id: parseInt(id) },
        include: {
          student: true,
          instructor: true,
          booking: {
            include: {
              class: { select: { title: true } }
            }
          }
        }
      });

      if (!conversation) {
        return error(res, '대화방을 찾을 수 없습니다.', 404, 'CONVERSATION_NOT_FOUND');
      }

      // 권한 확인
      const student = await prisma.student.findUnique({ where: { userId } });
      const instructor = await prisma.instructor.findUnique({ where: { userId } });

      const hasAccess =
        (student && conversation.studentId === student.id) ||
        (instructor && conversation.instructorId === instructor.id) ||
        req.user.role === 'admin';

      if (!hasAccess) {
        return error(res, '접근 권한이 없습니다.', 403, 'NO_ACCESS');
      }

      const [messages, total] = await Promise.all([
        prisma.chatMessage.findMany({
          where: { conversationId: parseInt(id) },
          include: {
            sender: {
              select: { name: true, nickname: true, profileImageUrl: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit)
        }),
        prisma.chatMessage.count({
          where: { conversationId: parseInt(id) }
        })
      ]);

      // 읽음 처리
      await prisma.chatMessage.updateMany({
        where: {
          conversationId: parseInt(id),
          senderId: { not: userId },
          isRead: false
        },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });

      // 상대방 정보 및 즐겨찾기 상태
      let otherUser = null;
      let isFavorite = false;

      if (student && conversation.instructorId) {
        otherUser = {
          id: conversation.instructor.userId,
          name: conversation.instructor.name,
          nickname: conversation.instructor.nickname,
          profileImageUrl: conversation.instructor.profileImageUrl
        };
        isFavorite = conversation.studentFavorite;
      } else if (instructor && conversation.studentId) {
        otherUser = {
          id: conversation.student.userId,
          name: conversation.student.name,
          nickname: conversation.student.nickname,
          profileImageUrl: conversation.student.profileImageUrl
        };
        isFavorite = conversation.instructorFavorite;
      }

      return success(res, {
        messages: messages.reverse(), // 시간순 정렬
        otherUser,
        isFavorite,
        classTitle: conversation.booking?.class?.title,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      }, '메시지 조회 성공');
    } catch (err) {
      logger.error('Get messages error:', { message: err.message });
      return error(res, '메시지 조회 중 오류가 발생했습니다.', 500, 'GET_MESSAGES_ERROR');
    }
  }

  /**
   * POST /api/v1/chat/conversations/:id/messages
   * 메시지 전송 (REST fallback)
   */
  async sendMessage(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { content, messageType = 'text', fileUrl } = req.body;

      // 텍스트 메시지는 content 필수, 파일/이미지는 fileUrl 필수
      if (messageType === 'text' && (!content || content.trim().length === 0)) {
        return error(res, '메시지 내용을 입력해주세요.', 400, 'CONTENT_REQUIRED');
      }

      if ((messageType === 'image' || messageType === 'file') && !fileUrl) {
        return error(res, '파일 URL이 필요합니다.', 400, 'FILE_URL_REQUIRED');
      }

      const conversation = await prisma.chatConversation.findUnique({
        where: { id: parseInt(id) }
      });

      if (!conversation || !conversation.isActive) {
        return error(res, '활성화된 대화방이 아닙니다.', 404, 'CONVERSATION_NOT_ACTIVE');
      }

      // 금칙어 필터링 (텍스트 메시지만)
      const filteredContent = content ? this.filterProhibitedWords(content) : null;

      const message = await prisma.chatMessage.create({
        data: {
          conversationId: parseInt(id),
          senderId: userId,
          content: filteredContent,
          fileUrl: fileUrl || null,
          messageType,
          isRead: false
        },
        include: {
          sender: {
            select: { name: true, nickname: true, profileImageUrl: true }
          }
        }
      });

      // 대화방 업데이트
      await prisma.chatConversation.update({
        where: { id: parseInt(id) },
        data: {
          lastMessageAt: new Date(),
          updatedAt: new Date()
        }
      });

      return success(res, message, '메시지가 전송되었습니다.', 201);
    } catch (err) {
      logger.error('Send message error:', { message: err.message });
      return error(res, '메시지 전송 중 오류가 발생했습니다.', 500, 'SEND_MESSAGE_ERROR');
    }
  }

  /**
   * GET /api/v1/chat/unread-count
   * 읽지 않은 메시지 총 개수
   */
  async getUnreadCount(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({ where: { userId } });
      const instructor = await prisma.instructor.findUnique({ where: { userId } });

      let conversationIds = [];

      if (student) {
        const conversations = await prisma.chatConversation.findMany({
          where: { studentId: student.id, isActive: true },
          select: { id: true }
        });
        conversationIds = conversations.map(c => c.id);
      } else if (instructor) {
        const conversations = await prisma.chatConversation.findMany({
          where: { instructorId: instructor.id, isActive: true },
          select: { id: true }
        });
        conversationIds = conversations.map(c => c.id);
      }

      const unreadCount = await prisma.chatMessage.count({
        where: {
          conversationId: { in: conversationIds },
          senderId: { not: userId },
          isRead: false
        }
      });

      return success(res, { unreadCount }, '읽지 않은 메시지 수 조회 성공');
    } catch (err) {
      logger.error('Get unread count error:', { message: err.message });
      return error(res, '조회 중 오류가 발생했습니다.', 500, 'GET_UNREAD_ERROR');
    }
  }

  /**
   * PUT /api/v1/chat/conversations/:id/favorite
   * 즐겨찾기 토글
   */
  async toggleFavorite(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const conversation = await prisma.chatConversation.findUnique({
        where: { id: parseInt(id) }
      });

      if (!conversation) {
        return error(res, '대화방을 찾을 수 없습니다.', 404, 'CONVERSATION_NOT_FOUND');
      }

      // 권한 확인
      const student = await prisma.student.findUnique({ where: { userId } });
      const instructor = await prisma.instructor.findUnique({ where: { userId } });

      let updateData = {};
      let currentFavorite = false;

      if (student && conversation.studentId === student.id) {
        currentFavorite = conversation.studentFavorite;
        updateData = { studentFavorite: !currentFavorite };
      } else if (instructor && conversation.instructorId === instructor.id) {
        currentFavorite = conversation.instructorFavorite;
        updateData = { instructorFavorite: !currentFavorite };
      } else {
        return error(res, '접근 권한이 없습니다.', 403, 'NO_ACCESS');
      }

      const updated = await prisma.chatConversation.update({
        where: { id: parseInt(id) },
        data: updateData
      });

      return success(res, {
        isFavorite: student ? updated.studentFavorite : updated.instructorFavorite
      }, '즐겨찾기가 업데이트되었습니다.');
    } catch (err) {
      logger.error('Toggle favorite error:', { message: err.message });
      return error(res, '즐겨찾기 업데이트 중 오류가 발생했습니다.', 500, 'TOGGLE_FAVORITE_ERROR');
    }
  }

  /**
   * GET /api/v1/chat/unread-messages
   * 읽지 않은 메시지 목록 (대화방별)
   */
  async getUnreadMessages(req, res) {
    try {
      const userId = req.user.userId;

      const student = await prisma.student.findUnique({ where: { userId } });
      const instructor = await prisma.instructor.findUnique({ where: { userId } });

      let conversationIds = [];

      if (student) {
        const conversations = await prisma.chatConversation.findMany({
          where: { studentId: student.id, isActive: true },
          select: { id: true }
        });
        conversationIds = conversations.map(c => c.id);
      } else if (instructor) {
        const conversations = await prisma.chatConversation.findMany({
          where: { instructorId: instructor.id, isActive: true },
          select: { id: true }
        });
        conversationIds = conversations.map(c => c.id);
      }

      // 대화방별 읽지 않은 메시지
      const unreadMessages = await prisma.chatMessage.findMany({
        where: {
          conversationId: { in: conversationIds },
          senderId: { not: userId },
          isRead: false
        },
        include: {
          sender: {
            select: { name: true, nickname: true, profileImageUrl: true }
          },
          conversation: {
            include: {
              student: {
                include: {
                  user: { select: { name: true, nickname: true } }
                }
              },
              instructor: {
                include: {
                  user: { select: { name: true, nickname: true } }
                }
              },
              booking: {
                include: {
                  class: { select: { title: true } }
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      // 대화방별로 그룹화
      const groupedByConversation = unreadMessages.reduce((acc, msg) => {
        const convId = msg.conversationId;
        if (!acc[convId]) {
          acc[convId] = {
            conversationId: convId,
            classTitle: msg.conversation.booking?.class?.title,
            partner: student ? {
              type: 'instructor',
              name: msg.conversation.instructor?.displayName || msg.conversation.instructor?.user?.name
            } : {
              type: 'student',
              name: msg.conversation.student?.user?.name || msg.conversation.student?.user?.nickname
            },
            messages: []
          };
        }
        acc[convId].messages.push({
          id: msg.id,
          content: msg.content,
          messageType: msg.messageType,
          sender: msg.sender,
          createdAt: msg.createdAt
        });
        return acc;
      }, {});

      const result = Object.values(groupedByConversation);

      return success(res, {
        unreadMessages: result,
        totalCount: unreadMessages.length
      }, '읽지 않은 메시지 조회 성공');
    } catch (err) {
      logger.error('Get unread messages error:', { message: err.message });
      return error(res, '조회 중 오류가 발생했습니다.', 500, 'GET_UNREAD_MESSAGES_ERROR');
    }
  }

  /**
   * 금칙어 필터링
   */
  filterProhibitedWords(content) {
    // 전화번호 패턴
    const phonePattern = /(\d{2,3}[-.\s]?\d{3,4}[-.\s]?\d{4})/g;
    // 이메일 패턴
    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

    let filtered = content
      .replace(phonePattern, '[연락처 삭제됨]')
      .replace(emailPattern, '[이메일 삭제됨]');

    return filtered;
  }
}

module.exports = new ChatController();
