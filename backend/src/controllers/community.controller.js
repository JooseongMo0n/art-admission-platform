const prisma = require('../utils/prisma');
const striptags = require('striptags');
const { getCdnUrl } = require('../config/s3.config');

// HTML 태그 제거 함수
const stripHtml = (html) => {
  if (!html) return '';
  // striptags로 모든 HTML 태그 제거
  let text = striptags(html);
  // HTML 엔티티 변환
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  // 연속 공백/줄바꿈 제거
  text = text.replace(/\s+/g, ' ');
  return text.trim();
};

// 본문에서 첫 번째 이미지 URL 추출 함수
const extractFirstImage = (content) => {
  if (!content) return null;
  // <img src="..."> 패턴에서 src 값 추출
  const imgMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imgMatch ? imgMatch[1] : null;
};

class CommunityController {
  // ============================================================
  // 게시판 정보
  // ============================================================

  /**
   * 게시판 목록 조회
   * GET /api/v1/community/boards
   */
  async getBoards(req, res) {
    try {
      const boards = await prisma.communityBoard.findMany({
        where: { isActive: true },
        orderBy: { id: 'asc' }
      });

      return res.json({
        success: true,
        data: boards
      });
    } catch (error) {
      console.error('Get boards error:', error);
      return res.status(500).json({
        success: false,
        message: '게시판 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  // ============================================================
  // 게시글 목록 및 상세
  // ============================================================

  /**
   * 게시글 목록 조회
   * GET /api/v1/community/:boardSlug
   */
  async getPosts(req, res) {
    try {
      const { boardSlug } = req.params;
      const {
        page = 1,
        limit = 10,
        sort = 'latest',
        category,
        search,
        tag,
        dateFilter,
        admissionType
      } = req.query;

      // 게시판 존재 확인
      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      // 조건 구성
      const where = {
        boardId: board.id,
        isHidden: false
      };

      if (category && category !== '전체') {
        where.category = category;
      }

      // 날짜 필터
      if (dateFilter && dateFilter !== 'all') {
        const now = new Date();
        let startDate;

        if (dateFilter === 'today') {
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        } else if (dateFilter === '7days') {
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        } else if (dateFilter === '30days') {
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }

        if (startDate) {
          where.createdAt = { gte: startDate };
        }
      }

      if (search && search.trim()) {
        where.OR = [
          { title: { contains: search.trim(), mode: 'insensitive' } },
          { content: { contains: search.trim(), mode: 'insensitive' } }
        ];
      }

      // 태그 필터링 (배열에 특정 태그 포함 여부)
      if (tag && tag.trim()) {
        where.tags = { has: tag.trim() };
      }

      // 입시전형 필터링 (수시/정시)
      if (admissionType && admissionType.trim()) {
        where.admissionType = admissionType.trim();
      }

      // 정렬 설정
      const orderBy = [];
      orderBy.push({ isPinned: 'desc' }); // 고정글 먼저

      switch (sort) {
        case 'popular':
          orderBy.push({ likeCount: 'desc' });
          break;
        case 'views':
          orderBy.push({ viewCount: 'desc' });
          break;
        default: // latest
          orderBy.push({ createdAt: 'desc' });
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [posts, total] = await Promise.all([
        prisma.communityPost.findMany({
          where,
          orderBy,
          skip,
          take: parseInt(limit),
          include: {
            author: {
              select: {
                id: true,
                name: true,
                nickname: true,
                role: true
              }
            }
          }
        }),
        prisma.communityPost.count({ where })
      ]);

      // 로그인한 사용자의 좋아요 여부 확인
      const userId = req.user?.userId;
      let likedPostIds = [];
      if (userId && posts.length > 0) {
        const postIds = posts.map(p => p.id);
        const userLikes = await prisma.communityPostLike.findMany({
          where: {
            userId: userId,
            postId: { in: postIds }
          },
          select: { postId: true }
        });
        likedPostIds = userLikes.map(like => like.postId);
      }

      // 데이터 변환
      const formattedPosts = posts.map(post => ({
        id: post.id,
        title: post.title,
        description: stripHtml(post.preview || post.content).substring(0, 100),
        tags: post.tags,
        author: post.author?.nickname || post.author?.name || '익명',
        authorId: post.authorId,
        authorRole: post.author?.role || 'student',
        views: post.viewCount,
        likes: post.likeCount,
        comments: post.commentCount,
        date: post.createdAt,
        isHot: post.isHot,
        isPinned: post.isPinned,
        isLiked: likedPostIds.includes(post.id),
        thumbnail: post.thumbnailUrl,
        category: post.category
      }));

      return res.json({
        success: true,
        data: formattedPosts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get posts error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 게시글 상세 조회
   * GET /api/v1/community/:boardSlug/:id
   */
  async getPost(req, res) {
    try {
      const { boardSlug, id } = req.params;

      // 게시판 존재 확인
      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      const post = await prisma.communityPost.findFirst({
        where: {
          id: parseInt(id),
          boardId: board.id,
          isHidden: false
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              nickname: true,
              role: true
            }
          },
          comments: {
            where: { isHidden: false },
            include: {
              author: {
                select: {
                  id: true,
                  name: true,
                  nickname: true,
                  role: true
                }
              },
              replies: {
                where: { isHidden: false },
                include: {
                  author: {
                    select: {
                      id: true,
                      name: true,
                      nickname: true,
                      role: true
                    }
                  }
                },
                orderBy: { createdAt: 'asc' }
              }
            },
            orderBy: { createdAt: 'asc' }
          }
        }
      });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '게시글을 찾을 수 없습니다.'
        });
      }

      // 조회수 증가
      await prisma.communityPost.update({
        where: { id: post.id },
        data: { viewCount: { increment: 1 } }
      });

      // 이전글 조회 (현재 게시글보다 이전에 작성된 글 중 가장 최신)
      const prevPost = await prisma.communityPost.findFirst({
        where: {
          boardId: board.id,
          isHidden: false,
          createdAt: { lt: post.createdAt }
        },
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true }
      });

      // 다음글 조회 (현재 게시글보다 이후에 작성된 글 중 가장 오래된)
      const nextPost = await prisma.communityPost.findFirst({
        where: {
          boardId: board.id,
          isHidden: false,
          createdAt: { gt: post.createdAt }
        },
        orderBy: { createdAt: 'asc' },
        select: { id: true, title: true }
      });

      // 로그인 사용자의 좋아요 여부 확인
      let isLiked = false;
      const userId = req.user?.userId;
      if (userId) {
        const existingLike = await prisma.communityPostLike.findUnique({
          where: {
            postId_userId: {
              postId: post.id,
              userId: userId
            }
          }
        });
        isLiked = !!existingLike;
      }

      return res.json({
        success: true,
        data: {
          id: post.id,
          title: post.title,
          content: post.content,
          tags: post.tags,
          author: post.author?.nickname || post.author?.name || '익명',
          authorId: post.authorId,
          authorRole: post.author?.role || 'student',
          views: post.viewCount + 1,
          likes: post.likeCount,
          isLiked,
          date: post.createdAt,
          isHot: post.isHot,
          isPinned: post.isPinned,
          thumbnail: post.thumbnailUrl,
          category: post.category,
          fileUrl: post.fileUrl,
          fileName: post.fileName,
          prevPost: prevPost ? { id: prevPost.id, title: prevPost.title } : null,
          nextPost: nextPost ? { id: nextPost.id, title: nextPost.title } : null,
          comments: post.comments.filter(c => !c.parentCommentId).map(comment => ({
            id: comment.id,
            content: comment.content,
            author: comment.author?.nickname || comment.author?.name || '익명',
            authorId: comment.authorId,
            authorRole: comment.author?.role || 'student',
            date: comment.createdAt,
            likeCount: comment.likeCount || 0,
            isAnonymous: comment.isAnonymous || false,
            replies: comment.replies.map(reply => ({
              id: reply.id,
              content: reply.content,
              author: reply.author?.nickname || reply.author?.name || '익명',
              authorId: reply.authorId,
              authorRole: reply.author?.role || 'student',
              date: reply.createdAt,
              likeCount: reply.likeCount || 0
            }))
          }))
        }
      });
    } catch (error) {
      console.error('Get post error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 조회 중 오류가 발생했습니다.'
      });
    }
  }

  // ============================================================
  // 게시글 CRUD
  // ============================================================

  /**
   * 게시글 작성
   * POST /api/v1/community/:boardSlug
   */
  async createPost(req, res) {
    try {
      const { boardSlug } = req.params;
      let { title, content, tags = [], category, thumbnailUrl, admissionType, universityName, department } = req.body;
      const userId = req.user?.userId;

      // FormData로 보낸 tags 파싱 (JSON string일 수 있음)
      if (typeof tags === 'string') {
        try {
          tags = JSON.parse(tags);
        } catch (e) {
          tags = [];
        }
      }

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      // 게시판 존재 확인
      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      if (!title || !content) {
        return res.status(400).json({
          success: false,
          message: '제목과 내용은 필수입니다.'
        });
      }

      // 썸네일이 명시적으로 제공되지 않으면 본문에서 첫 번째 이미지 자동 추출
      const finalThumbnailUrl = thumbnailUrl || extractFirstImage(content);

      // 파일 첨부 처리
      let fileUrl = null;
      let fileName = null;
      if (req.file) {
        // S3 업로드된 경우 (location), 로컬 저장된 경우 (path)
        fileUrl = req.file.location ? getCdnUrl(req.file.key) : `/uploads/${req.file.filename}`;
        // 한글 파일명 인코딩 처리 (multer는 latin1으로 인코딩함)
        fileName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
      }

      const post = await prisma.communityPost.create({
        data: {
          boardId: board.id,
          authorId: userId,
          title,
          content,
          preview: content.substring(0, 200),
          tags: tags,
          category: category || null,
          thumbnailUrl: finalThumbnailUrl,
          fileUrl,
          fileName,
          admissionType: admissionType || null,
          universityName: universityName || null,
          department: department || null
        }
      });

      return res.status(201).json({
        success: true,
        message: '게시글이 등록되었습니다.',
        data: post
      });
    } catch (error) {
      console.error('Create post error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 등록 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 게시글 수정
   * PUT /api/v1/community/:boardSlug/:id
   */
  async updatePost(req, res) {
    try {
      const { boardSlug, id } = req.params;
      let { title, content, tags, category, thumbnailUrl, admissionType, universityName, department } = req.body;
      const userId = req.user?.userId;

      // FormData로 보낸 tags 파싱 (JSON string일 수 있음)
      if (typeof tags === 'string') {
        try {
          tags = JSON.parse(tags);
        } catch (e) {
          tags = undefined;
        }
      }

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      // 게시판 존재 확인
      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      const post = await prisma.communityPost.findFirst({
        where: {
          id: parseInt(id),
          boardId: board.id
        }
      });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '게시글을 찾을 수 없습니다.'
        });
      }

      if (post.authorId !== userId) {
        return res.status(403).json({
          success: false,
          message: '수정 권한이 없습니다.'
        });
      }

      const updateData = {};
      if (title) updateData.title = title;
      if (content) {
        updateData.content = content;
        updateData.preview = content.substring(0, 200);
        // 본문이 수정되면 썸네일도 재추출 (명시적 thumbnailUrl이 없는 경우)
        if (thumbnailUrl === undefined) {
          updateData.thumbnailUrl = extractFirstImage(content);
        }
      }
      if (tags !== undefined) updateData.tags = tags;
      if (category !== undefined) updateData.category = category;
      if (thumbnailUrl !== undefined) updateData.thumbnailUrl = thumbnailUrl;
      if (admissionType !== undefined) updateData.admissionType = admissionType || null;
      if (universityName !== undefined) updateData.universityName = universityName || null;
      if (department !== undefined) updateData.department = department || null;

      // 파일 첨부 처리 (새 파일이 업로드된 경우)
      if (req.file) {
        updateData.fileUrl = req.file.location ? getCdnUrl(req.file.key) : `/uploads/${req.file.filename}`;
        // 한글 파일명 인코딩 처리 (multer는 latin1으로 인코딩함)
        updateData.fileName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
      }

      const updatedPost = await prisma.communityPost.update({
        where: { id: post.id },
        data: updateData
      });

      return res.json({
        success: true,
        message: '게시글이 수정되었습니다.',
        data: updatedPost
      });
    } catch (error) {
      console.error('Update post error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 수정 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 게시글 삭제
   * DELETE /api/v1/community/:boardSlug/:id
   */
  async deletePost(req, res) {
    try {
      const { boardSlug, id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      // 게시판 존재 확인
      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      const post = await prisma.communityPost.findFirst({
        where: {
          id: parseInt(id),
          boardId: board.id
        }
      });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '게시글을 찾을 수 없습니다.'
        });
      }

      if (post.authorId !== userId) {
        return res.status(403).json({
          success: false,
          message: '삭제 권한이 없습니다.'
        });
      }

      await prisma.communityPost.delete({
        where: { id: post.id }
      });

      return res.json({
        success: true,
        message: '게시글이 삭제되었습니다.'
      });
    } catch (error) {
      console.error('Delete post error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 삭제 중 오류가 발생했습니다.'
      });
    }
  }

  // ============================================================
  // 좋아요
  // ============================================================

  /**
   * 게시글 좋아요 토글
   * POST /api/v1/community/:boardSlug/:id/like
   */
  async toggleLike(req, res) {
    try {
      const { boardSlug, id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      const post = await prisma.communityPost.findFirst({
        where: {
          id: parseInt(id),
          boardId: board.id
        }
      });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '게시글을 찾을 수 없습니다.'
        });
      }

      // 이미 좋아요 했는지 확인
      const existingLike = await prisma.communityPostLike.findUnique({
        where: {
          postId_userId: {
            postId: post.id,
            userId: userId
          }
        }
      });

      let isLiked;
      let updatedPost;

      if (existingLike) {
        // 좋아요 취소
        await prisma.communityPostLike.delete({
          where: { id: existingLike.id }
        });
        updatedPost = await prisma.communityPost.update({
          where: { id: post.id },
          data: { likeCount: { decrement: 1 } }
        });
        isLiked = false;
      } else {
        // 좋아요 추가
        await prisma.communityPostLike.create({
          data: {
            postId: post.id,
            userId: userId
          }
        });
        updatedPost = await prisma.communityPost.update({
          where: { id: post.id },
          data: { likeCount: { increment: 1 } }
        });
        isLiked = true;
      }

      return res.json({
        success: true,
        message: isLiked ? '좋아요가 추가되었습니다.' : '좋아요가 취소되었습니다.',
        data: {
          isLiked,
          likeCount: updatedPost.likeCount
        }
      });
    } catch (error) {
      console.error('Toggle like error:', error);
      return res.status(500).json({
        success: false,
        message: '좋아요 처리 중 오류가 발생했습니다.'
      });
    }
  }

  // ============================================================
  // 댓글
  // ============================================================

  /**
   * 댓글 목록 조회
   * GET /api/v1/community/:boardSlug/:id/comments
   */
  async getComments(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const comments = await prisma.communityComment.findMany({
        where: {
          postId: parseInt(id),
          isHidden: false,
          parentCommentId: null // 최상위 댓글만
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              nickname: true,
              profileImageUrl: true,
              role: true
            }
          },
          replies: {
            where: { isHidden: false },
            include: {
              author: {
                select: {
                  id: true,
                  name: true,
                  nickname: true,
                  profileImageUrl: true,
                  role: true
                }
              }
            },
            orderBy: { createdAt: 'asc' }
          }
        },
        orderBy: { createdAt: 'asc' }
      });

      // 현재 사용자의 좋아요 여부 확인
      let userLikedCommentIds = [];
      if (userId) {
        const allCommentIds = [];
        comments.forEach(c => {
          allCommentIds.push(c.id);
          c.replies.forEach(r => allCommentIds.push(r.id));
        });

        const userLikes = await prisma.communityCommentLike.findMany({
          where: {
            userId: userId,
            commentId: { in: allCommentIds }
          },
          select: { commentId: true }
        });
        userLikedCommentIds = userLikes.map(l => l.commentId);
      }

      const formattedComments = comments.map(comment => ({
        id: comment.id,
        content: comment.content,
        author: comment.author?.nickname || comment.author?.name || '익명',
        authorId: comment.authorId,
        authorRole: comment.author?.role || 'student',
        authorProfileImage: comment.author?.profileImageUrl || null,
        date: comment.createdAt,
        likeCount: comment.likeCount || 0,
        isLiked: userLikedCommentIds.includes(comment.id),
        isAnonymous: comment.isAnonymous || false,
        replies: comment.replies.map(reply => ({
          id: reply.id,
          content: reply.content,
          author: reply.author?.nickname || reply.author?.name || '익명',
          authorId: reply.authorId,
          authorRole: reply.author?.role || 'student',
          authorProfileImage: reply.author?.profileImageUrl || null,
          date: reply.createdAt,
          likeCount: reply.likeCount || 0,
          isLiked: userLikedCommentIds.includes(reply.id),
          isAnonymous: reply.isAnonymous || false
        }))
      }));

      return res.json({
        success: true,
        data: formattedComments
      });
    } catch (error) {
      console.error('Get comments error:', error);
      return res.status(500).json({
        success: false,
        message: '댓글 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 댓글 작성
   * POST /api/v1/community/:boardSlug/:id/comments
   */
  async createComment(req, res) {
    try {
      const { id } = req.params;
      const { content, parentCommentId, isAnonymous = false } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      if (!content) {
        return res.status(400).json({
          success: false,
          message: '댓글 내용은 필수입니다.'
        });
      }

      const post = await prisma.communityPost.findUnique({
        where: { id: parseInt(id) }
      });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '게시글을 찾을 수 없습니다.'
        });
      }

      // 대댓글인 경우 부모 댓글 확인
      if (parentCommentId) {
        const parentComment = await prisma.communityComment.findUnique({
          where: { id: parseInt(parentCommentId) }
        });
        if (!parentComment || parentComment.postId !== post.id) {
          return res.status(400).json({
            success: false,
            message: '유효하지 않은 부모 댓글입니다.'
          });
        }
      }

      const comment = await prisma.communityComment.create({
        data: {
          postId: post.id,
          authorId: userId,
          content,
          isAnonymous: isAnonymous === true || isAnonymous === 'true',
          parentCommentId: parentCommentId ? parseInt(parentCommentId) : null
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              nickname: true
            }
          }
        }
      });

      // 댓글 수 업데이트
      await prisma.communityPost.update({
        where: { id: post.id },
        data: { commentCount: { increment: 1 } }
      });

      return res.status(201).json({
        success: true,
        message: '댓글이 등록되었습니다.',
        data: {
          id: comment.id,
          content: comment.content,
          author: comment.author?.nickname || comment.author?.name || '익명',
          authorId: comment.authorId,
          date: comment.createdAt
        }
      });
    } catch (error) {
      console.error('Create comment error:', error);
      return res.status(500).json({
        success: false,
        message: '댓글 등록 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 댓글 삭제
   * DELETE /api/v1/community/comments/:commentId
   */
  async deleteComment(req, res) {
    try {
      const { commentId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      const comment = await prisma.communityComment.findUnique({
        where: { id: parseInt(commentId) }
      });

      if (!comment) {
        return res.status(404).json({
          success: false,
          message: '댓글을 찾을 수 없습니다.'
        });
      }

      if (comment.authorId !== userId) {
        return res.status(403).json({
          success: false,
          message: '삭제 권한이 없습니다.'
        });
      }

      // 대댓글 수 확인
      const replyCount = await prisma.communityComment.count({
        where: { parentCommentId: comment.id }
      });

      await prisma.communityComment.delete({
        where: { id: comment.id }
      });

      // 댓글 수 업데이트 (대댓글 포함)
      await prisma.communityPost.update({
        where: { id: comment.postId },
        data: { commentCount: { decrement: 1 + replyCount } }
      });

      return res.json({
        success: true,
        message: '댓글이 삭제되었습니다.'
      });
    } catch (error) {
      console.error('Delete comment error:', error);
      return res.status(500).json({
        success: false,
        message: '댓글 삭제 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 댓글 좋아요 토글
   * POST /api/v1/community/comments/:id/like
   */
  async toggleCommentLike(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      const comment = await prisma.communityComment.findUnique({
        where: { id: parseInt(id) }
      });

      if (!comment) {
        return res.status(404).json({
          success: false,
          message: '댓글을 찾을 수 없습니다.'
        });
      }

      // 이미 좋아요 했는지 확인
      const existingLike = await prisma.communityCommentLike.findUnique({
        where: {
          commentId_userId: {
            commentId: comment.id,
            userId: userId
          }
        }
      });

      let isLiked;
      let updatedComment;

      if (existingLike) {
        // 좋아요 취소
        await prisma.communityCommentLike.delete({
          where: { id: existingLike.id }
        });
        updatedComment = await prisma.communityComment.update({
          where: { id: comment.id },
          data: { likeCount: { decrement: 1 } }
        });
        isLiked = false;
      } else {
        // 좋아요 추가
        await prisma.communityCommentLike.create({
          data: {
            commentId: comment.id,
            userId: userId
          }
        });
        updatedComment = await prisma.communityComment.update({
          where: { id: comment.id },
          data: { likeCount: { increment: 1 } }
        });
        isLiked = true;
      }

      return res.json({
        success: true,
        message: isLiked ? '좋아요가 추가되었습니다.' : '좋아요가 취소되었습니다.',
        data: {
          isLiked,
          likeCount: updatedComment.likeCount
        }
      });
    } catch (error) {
      console.error('Toggle comment like error:', error);
      return res.status(500).json({
        success: false,
        message: '좋아요 처리 중 오류가 발생했습니다.'
      });
    }
  }

  // ============================================================
  // 인기 태그
  // ============================================================

  /**
   * 인기 태그 조회 (어드민이 설정한 태그 반환)
   * GET /api/v1/community/:boardSlug/popular-tags
   */
  async getPopularTags(req, res) {
    try {
      const { boardSlug } = req.params;

      // 게시판 존재 확인
      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      // 어드민이 설정한 인기 태그 반환
      return res.json({
        success: true,
        data: board.popularTags || []
      });
    } catch (error) {
      console.error('Get popular tags error:', error);
      return res.status(500).json({
        success: false,
        message: '인기 태그 조회 중 오류가 발생했습니다.'
      });
    }
  }

  // ============================================================
  // 어드민 기능
  // ============================================================

  /**
   * 어드민 - 게시글 목록 조회 (모든 게시판)
   * GET /api/v1/admin/community/posts
   */
  async getAdminPosts(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        boardSlug,
        sort = 'latest',
        search,
        isHidden
      } = req.query;

      const where = {};

      if (boardSlug) {
        const board = await prisma.communityBoard.findUnique({
          where: { slug: boardSlug }
        });
        if (board) {
          where.boardId = board.id;
        }
      }

      if (search && search.trim()) {
        where.OR = [
          { title: { contains: search.trim(), mode: 'insensitive' } },
          { content: { contains: search.trim(), mode: 'insensitive' } }
        ];
      }

      if (isHidden === 'true') {
        where.isHidden = true;
      } else if (isHidden === 'false') {
        where.isHidden = false;
      }

      const orderBy = [];
      switch (sort) {
        case 'popular':
          orderBy.push({ likeCount: 'desc' });
          break;
        case 'views':
          orderBy.push({ viewCount: 'desc' });
          break;
        default:
          orderBy.push({ createdAt: 'desc' });
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [posts, total] = await Promise.all([
        prisma.communityPost.findMany({
          where,
          orderBy,
          skip,
          take: parseInt(limit),
          include: {
            board: true,
            author: {
              select: {
                id: true,
                name: true,
                nickname: true,
                email: true
              }
            }
          }
        }),
        prisma.communityPost.count({ where })
      ]);

      return res.json({
        success: true,
        data: posts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get admin posts error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 게시글 숨김/표시 토글
   * PUT /api/v1/admin/community/posts/:id/toggle-hide
   */
  async toggleHidePost(req, res) {
    try {
      const { id } = req.params;

      const post = await prisma.communityPost.findUnique({
        where: { id: parseInt(id) }
      });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '게시글을 찾을 수 없습니다.'
        });
      }

      const updatedPost = await prisma.communityPost.update({
        where: { id: post.id },
        data: { isHidden: !post.isHidden }
      });

      return res.json({
        success: true,
        message: post.isHidden ? '게시글이 공개되었습니다.' : '게시글이 숨김 처리되었습니다.',
        data: updatedPost
      });
    } catch (error) {
      console.error('Toggle hide post error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 상태 변경 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 게시글 고정/해제 토글
   * PUT /api/v1/admin/community/posts/:id/toggle-pin
   */
  async togglePinPost(req, res) {
    try {
      const { id } = req.params;

      const post = await prisma.communityPost.findUnique({
        where: { id: parseInt(id) }
      });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '게시글을 찾을 수 없습니다.'
        });
      }

      const updatedPost = await prisma.communityPost.update({
        where: { id: post.id },
        data: { isPinned: !post.isPinned }
      });

      return res.json({
        success: true,
        message: post.isPinned ? '게시글 고정이 해제되었습니다.' : '게시글이 고정되었습니다.',
        data: updatedPost
      });
    } catch (error) {
      console.error('Toggle pin post error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 상태 변경 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 게시글 삭제
   * DELETE /api/v1/admin/community/posts/:id
   */
  async adminDeletePost(req, res) {
    try {
      const { id } = req.params;

      const post = await prisma.communityPost.findUnique({
        where: { id: parseInt(id) }
      });

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '게시글을 찾을 수 없습니다.'
        });
      }

      await prisma.communityPost.delete({
        where: { id: post.id }
      });

      return res.json({
        success: true,
        message: '게시글이 삭제되었습니다.'
      });
    } catch (error) {
      console.error('Admin delete post error:', error);
      return res.status(500).json({
        success: false,
        message: '게시글 삭제 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 댓글 목록 조회
   * GET /api/v1/admin/community/comments
   */
  async getAdminComments(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        isHidden,
        boardSlug
      } = req.query;

      const where = {};

      if (isHidden === 'true') {
        where.isHidden = true;
      } else if (isHidden === 'false') {
        where.isHidden = false;
      }

      if (search && search.trim()) {
        where.content = { contains: search.trim(), mode: 'insensitive' };
      }

      // 게시판 필터
      if (boardSlug) {
        const board = await prisma.communityBoard.findUnique({
          where: { slug: boardSlug }
        });
        if (board) {
          where.post = { boardId: board.id };
        }
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      const [comments, total] = await Promise.all([
        prisma.communityComment.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit),
          include: {
            post: {
              select: {
                id: true,
                title: true,
                board: {
                  select: {
                    id: true,
                    name: true,
                    slug: true
                  }
                }
              }
            },
            author: {
              select: {
                id: true,
                name: true,
                nickname: true
              }
            }
          }
        }),
        prisma.communityComment.count({ where })
      ]);

      return res.json({
        success: true,
        data: comments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get admin comments error:', error);
      return res.status(500).json({
        success: false,
        message: '댓글 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 댓글 숨김/표시 토글
   * PUT /api/v1/admin/community/comments/:id/toggle-hide
   */
  async toggleHideComment(req, res) {
    try {
      const { id } = req.params;

      const comment = await prisma.communityComment.findUnique({
        where: { id: parseInt(id) }
      });

      if (!comment) {
        return res.status(404).json({
          success: false,
          message: '댓글을 찾을 수 없습니다.'
        });
      }

      const updatedComment = await prisma.communityComment.update({
        where: { id: comment.id },
        data: { isHidden: !comment.isHidden }
      });

      return res.json({
        success: true,
        message: comment.isHidden ? '댓글이 공개되었습니다.' : '댓글이 숨김 처리되었습니다.',
        data: updatedComment
      });
    } catch (error) {
      console.error('Toggle hide comment error:', error);
      return res.status(500).json({
        success: false,
        message: '댓글 상태 변경 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 어드민 - 댓글 삭제
   * DELETE /api/v1/admin/community/comments/:id
   */
  async adminDeleteComment(req, res) {
    try {
      const { id } = req.params;

      const comment = await prisma.communityComment.findUnique({
        where: { id: parseInt(id) }
      });

      if (!comment) {
        return res.status(404).json({
          success: false,
          message: '댓글을 찾을 수 없습니다.'
        });
      }

      await prisma.communityComment.delete({
        where: { id: comment.id }
      });

      return res.json({
        success: true,
        message: '댓글이 삭제되었습니다.'
      });
    } catch (error) {
      console.error('Admin delete comment error:', error);
      return res.status(500).json({
        success: false,
        message: '댓글 삭제 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 게시판별 인기태그 조회 (어드민)
   * GET /api/v1/admin/community/boards/:boardSlug/popular-tags
   */
  async getAdminPopularTags(req, res) {
    try {
      const { boardSlug } = req.params;

      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      return res.json({
        success: true,
        data: {
          boardId: board.id,
          boardName: board.name,
          boardSlug: board.slug,
          popularTags: board.popularTags || []
        }
      });
    } catch (error) {
      console.error('Get admin popular tags error:', error);
      return res.status(500).json({
        success: false,
        message: '인기태그 조회 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 게시판별 인기태그 수정 (어드민)
   * PUT /api/v1/admin/community/boards/:boardSlug/popular-tags
   */
  async updatePopularTags(req, res) {
    try {
      const { boardSlug } = req.params;
      const { tags } = req.body;

      if (!Array.isArray(tags)) {
        return res.status(400).json({
          success: false,
          message: 'tags는 배열이어야 합니다.'
        });
      }

      const board = await prisma.communityBoard.findUnique({
        where: { slug: boardSlug }
      });

      if (!board) {
        return res.status(404).json({
          success: false,
          message: '존재하지 않는 게시판입니다.'
        });
      }

      // 태그 정리 (공백 제거, 중복 제거)
      const cleanedTags = [...new Set(tags.map(t => t.trim()).filter(t => t))];

      const updatedBoard = await prisma.communityBoard.update({
        where: { slug: boardSlug },
        data: { popularTags: cleanedTags }
      });

      return res.json({
        success: true,
        data: {
          boardId: updatedBoard.id,
          boardName: updatedBoard.name,
          boardSlug: updatedBoard.slug,
          popularTags: updatedBoard.popularTags
        },
        message: '인기태그가 수정되었습니다.'
      });
    } catch (error) {
      console.error('Update popular tags error:', error);
      return res.status(500).json({
        success: false,
        message: '인기태그 수정 중 오류가 발생했습니다.'
      });
    }
  }

  /**
   * 전체 게시판 인기태그 목록 조회 (어드민)
   * GET /api/v1/admin/community/popular-tags
   */
  async getAllBoardsPopularTags(req, res) {
    try {
      const boards = await prisma.communityBoard.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          slug: true,
          popularTags: true
        },
        orderBy: { id: 'asc' }
      });

      return res.json({
        success: true,
        data: boards
      });
    } catch (error) {
      console.error('Get all boards popular tags error:', error);
      return res.status(500).json({
        success: false,
        message: '인기태그 목록 조회 중 오류가 발생했습니다.'
      });
    }
  }
}

module.exports = new CommunityController();
