const prisma = require('../utils/prisma');
const logger = require('../utils/logger');

/**
 * 대학교 관리 컨트롤러
 */
const universityController = {
  /**
   * 전체 대학 목록 조회 (관리자용)
   * GET /api/v1/admin/universities
   */
  async getAdminUniversities(req, res) {
    try {
      const { search, region, page = 1, limit = 20 } = req.query;
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {};
      if (search) {
        where.name = { contains: search, mode: 'insensitive' };
      }
      if (region) {
        where.region = region;
      }

      const [universities, total] = await Promise.all([
        prisma.university.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { name: 'asc' },
          include: {
            _count: {
              select: { classes: true }
            }
          }
        }),
        prisma.university.count({ where })
      ]);

      res.json({
        success: true,
        data: universities.map(u => ({
          ...u,
          classCount: u._count.classes
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('getAdminUniversities error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 대학 상세 조회
   * GET /api/v1/admin/universities/:id
   */
  async getUniversity(req, res) {
    try {
      const { id } = req.params;

      const university = await prisma.university.findUnique({
        where: { id: parseInt(id) },
        include: {
          classes: {
            select: {
              id: true,
              title: true,
              instructor: {
                select: {
                  displayName: true,
                  user: {
                    select: { name: true }
                  }
                }
              }
            }
          }
        }
      });

      if (!university) {
        return res.status(404).json({
          success: false,
          message: '대학을 찾을 수 없습니다.'
        });
      }

      res.json({
        success: true,
        data: university
      });
    } catch (error) {
      console.error('getUniversity error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 대학 정보 수정 (컨설팅 수 등)
   * PUT /api/v1/admin/universities/:id
   */
  async updateUniversity(req, res) {
    try {
      const { id } = req.params;
      const { consultingCount, logoUrl, isActive } = req.body;

      const updateData = {};
      if (consultingCount !== undefined) {
        updateData.consultingCount = parseInt(consultingCount);
      }
      if (logoUrl !== undefined) {
        updateData.logoUrl = logoUrl;
      }
      if (isActive !== undefined) {
        updateData.isActive = isActive;
      }

      const university = await prisma.university.update({
        where: { id: parseInt(id) },
        data: updateData
      });

      res.json({
        success: true,
        data: university,
        message: '대학 정보가 수정되었습니다.'
      });
    } catch (error) {
      console.error('updateUniversity error:', error);
      if (error.code === 'P2025') {
        return res.status(404).json({
          success: false,
          message: '대학을 찾을 수 없습니다.'
        });
      }
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 홈 표시용 대학 컨설팅 수 일괄 수정
   * PUT /api/v1/admin/universities/bulk-consulting-count
   */
  async bulkUpdateConsultingCount(req, res) {
    try {
      const { universities } = req.body;
      // universities: [{ id: 1, consultingCount: 100 }, ...]

      if (!Array.isArray(universities)) {
        return res.status(400).json({
          success: false,
          message: 'universities 배열이 필요합니다.'
        });
      }

      const updates = await Promise.all(
        universities.map(u =>
          prisma.university.update({
            where: { id: u.id },
            data: { consultingCount: parseInt(u.consultingCount) }
          })
        )
      );

      res.json({
        success: true,
        data: updates,
        message: '컨설팅 수가 일괄 수정되었습니다.'
      });
    } catch (error) {
      console.error('bulkUpdateConsultingCount error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 대학 생성
   * POST /api/v1/admin/universities
   */
  async createUniversity(req, res) {
    try {
      const { code, name, category, region, consultingCount, logoUrl } = req.body;

      if (!code || !name) {
        return res.status(400).json({
          success: false,
          message: '대학 코드와 이름은 필수입니다.'
        });
      }

      const university = await prisma.university.create({
        data: {
          code,
          name,
          category,
          region,
          consultingCount: consultingCount || 0,
          logoUrl
        }
      });

      res.status(201).json({
        success: true,
        data: university,
        message: '대학이 생성되었습니다.'
      });
    } catch (error) {
      console.error('createUniversity error:', error);
      if (error.code === 'P2002') {
        return res.status(400).json({
          success: false,
          message: '이미 존재하는 대학 코드입니다.'
        });
      }
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 전체 대학 목록 조회 (공개용 - 드롭다운용)
   * GET /api/v1/universities
   * @query {string} region - 지역 필터
   * @query {string} search - 대학명 검색
   * @query {string} admissionCategory - 수시/정시 필터 (early/regular) - 커트라인 데이터가 있는 대학만 반환
   */
  async getPublicUniversities(req, res) {
    try {
      const { region, search, admissionCategory } = req.query;

      // admissionCategory가 있으면 해당 카테고리의 커트라인 데이터가 있는 대학만 조회
      if (admissionCategory) {
        // 커트라인이 있는 대학 ID 목록 조회
        const cutlinesWithData = await prisma.cutline.findMany({
          where: {
            admissionCategory,
            ...(region && { university: { region } })
          },
          select: { universityId: true },
          distinct: ['universityId']
        });

        const universityIdsWithCutline = cutlinesWithData.map(c => c.universityId);

        if (universityIdsWithCutline.length === 0) {
          return res.json({ success: true, data: [] });
        }

        const where = {
          isActive: true,
          id: { in: universityIdsWithCutline }
        };
        if (region) {
          where.region = region;
        }
        if (search) {
          where.name = { contains: search, mode: 'insensitive' };
        }

        const universities = await prisma.university.findMany({
          where,
          select: {
            id: true,
            code: true,
            name: true,
            shortName: true,
            region: true
          },
          orderBy: { name: 'asc' }
        });

        return res.json({
          success: true,
          data: universities
        });
      }

      // admissionCategory 없으면 전체 대학 반환 (기존 동작)
      const where = { isActive: true };
      if (region) {
        where.region = region;
      }
      if (search) {
        where.name = { contains: search, mode: 'insensitive' };
      }

      const universities = await prisma.university.findMany({
        where,
        select: {
          id: true,
          code: true,
          name: true,
          shortName: true,
          region: true
        },
        orderBy: { name: 'asc' }
      });

      res.json({
        success: true,
        data: universities
      });
    } catch (error) {
      console.error('getPublicUniversities error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 지역 목록 조회
   * GET /api/v1/universities/regions
   * @query {string} admissionCategory - 수시/정시 필터 (early/regular) - 커트라인 데이터가 있는 대학의 지역만 반환
   */
  async getRegions(req, res) {
    try {
      const { admissionCategory } = req.query;

      // admissionCategory가 있으면 해당 카테고리의 커트라인 데이터가 있는 대학의 지역만 조회
      if (admissionCategory) {
        const cutlinesWithData = await prisma.cutline.findMany({
          where: { admissionCategory },
          select: {
            university: {
              select: { region: true }
            }
          },
          distinct: ['universityId']
        });

        const regionsFromCutlines = [...new Set(
          cutlinesWithData
            .map(c => c.university?.region)
            .filter(Boolean)
        )].sort();

        return res.json({
          success: true,
          data: regionsFromCutlines
        });
      }

      // admissionCategory 없으면 전체 지역 반환 (기존 동작)
      const regions = await prisma.university.findMany({
        where: {
          isActive: true,
          region: { not: null }
        },
        select: { region: true },
        distinct: ['region'],
        orderBy: { region: 'asc' }
      });

      res.json({
        success: true,
        data: regions.map(r => r.region).filter(Boolean)
      });
    } catch (error) {
      console.error('getRegions error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 대학의 학과 목록 조회
   * GET /api/v1/universities/:universityId/departments
   * @query {string} search - 학과명 검색
   * @query {string} admissionCategory - 수시/정시 필터 (early/regular) - 커트라인 데이터가 있는 학과만 반환
   */
  async getDepartments(req, res) {
    try {
      const { universityId } = req.params;
      const { search, admissionCategory } = req.query;

      // admissionCategory가 있으면 해당 카테고리의 커트라인 데이터가 있는 학과만 조회
      if (admissionCategory) {
        // 커트라인이 있는 학과 ID 목록 조회
        const cutlinesWithData = await prisma.cutline.findMany({
          where: {
            universityId: parseInt(universityId),
            admissionCategory
          },
          select: { departmentId: true },
          distinct: ['departmentId']
        });

        const departmentIdsWithCutline = cutlinesWithData.map(c => c.departmentId);

        if (departmentIdsWithCutline.length === 0) {
          return res.json({ success: true, data: [] });
        }

        const where = {
          universityId: parseInt(universityId),
          id: { in: departmentIdsWithCutline }
        };
        if (search) {
          where.name = { contains: search, mode: 'insensitive' };
        }

        const departments = await prisma.department.findMany({
          where,
          select: {
            id: true,
            name: true,
            category: true
          },
          orderBy: { name: 'asc' }
        });

        return res.json({
          success: true,
          data: departments
        });
      }

      // admissionCategory 없으면 전체 학과 반환 (기존 동작)
      const where = { universityId: parseInt(universityId) };
      if (search) {
        where.name = { contains: search, mode: 'insensitive' };
      }

      const departments = await prisma.department.findMany({
        where,
        select: {
          id: true,
          name: true,
          category: true
        },
        orderBy: { name: 'asc' }
      });

      res.json({
        success: true,
        data: departments
      });
    } catch (error) {
      console.error('getDepartments error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 전체 학과(전공) 목록 조회
   * GET /api/v1/universities/departments
   */
  async getAllDepartments(req, res) {
    try {
      const { search } = req.query;

      const where = {};
      if (search) {
        where.name = { contains: search, mode: 'insensitive' };
      }

      const departments = await prisma.department.findMany({
        where,
        select: {
          id: true,
          name: true,
          category: true,
          university: {
            select: {
              id: true,
              name: true,
              region: true
            }
          }
        },
        orderBy: { name: 'asc' }
      });

      // 중복 제거된 학과명 목록
      const uniqueDepartmentNames = [...new Set(departments.map(d => d.name))];

      res.json({
        success: true,
        data: {
          departments,
          uniqueNames: uniqueDepartmentNames
        }
      });
    } catch (error) {
      console.error('getAllDepartments error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 전형유형 목록 조회
   * GET /api/v1/universities/admission-types
   */
  async getAdmissionTypes(req, res) {
    try {
      // 전형유형은 Cutline에서 distinct로 가져옴
      const admissionTypes = await prisma.cutline.findMany({
        where: {
          admissionType: { not: null }
        },
        select: { admissionType: true },
        distinct: ['admissionType']
      });

      // 기본 전형유형 목록 (DB에 없을 경우 대비)
      const defaultTypes = ['학생부종합전형', '학생부교과전형', '실기위주전형', '논술위주전형'];
      const dbTypes = admissionTypes.map(a => a.admissionType).filter(Boolean);
      const uniqueTypes = [...new Set([...dbTypes, ...defaultTypes])];

      res.json({
        success: true,
        data: uniqueTypes
      });
    } catch (error) {
      console.error('getAdmissionTypes error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 대학+전공별 전형유형 조회
   * GET /api/v1/universities/:universityId/departments/:departmentId/admission-types
   * @query {string} admissionCategory - 수시/정시 필터 (early/regular) - 해당 카테고리의 커트라인 데이터에서 전형유형 조회
   */
  async getAdmissionTypesByDepartment(req, res) {
    try {
      const { universityId, departmentId } = req.params;
      const { admissionCategory } = req.query;

      // 해당 대학+전공의 커트라인 데이터에서 전형유형 distinct 조회
      const where = {
        universityId: parseInt(universityId),
        departmentId: parseInt(departmentId),
        admissionType: { not: null }
      };

      // admissionCategory가 있으면 해당 카테고리만 필터링
      if (admissionCategory) {
        where.admissionCategory = admissionCategory;
      }

      const admissionTypes = await prisma.cutline.findMany({
        where,
        select: { admissionType: true },
        distinct: ['admissionType']
      });

      const types = admissionTypes.map(a => a.admissionType).filter(Boolean);

      res.json({
        success: true,
        data: types
      });
    } catch (error) {
      console.error('getAdmissionTypesByDepartment error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 성적 배치표 데이터 조회
   * GET /api/v1/universities/placement-table
   * @query {number} offset - 페이지네이션 offset (기본: 0)
   * @query {number} limit - 한 번에 가져올 개수 (기본: 50)
   */
  async getPlacementTable(req, res) {
    try {
      const { regions, universityIds, departmentIds, admissionTypes, admissionType, admissionCategory, admissionGroup, year, viewOption, targetUniversities } = req.query;
      const userId = req.user?.userId; // 인증된 사용자 (옵션)

      // 디버깅: 필터 파라미터 로그
      logger.info('[배치표] 요청 파라미터', {
        viewOption,
        admissionCategory,
        userId,
        regions,
        admissionTypes
      });

      // 페이지네이션 파라미터
      const offset = parseInt(req.query.offset) || 0;
      const limit = parseInt(req.query.limit) || 50;

      const where = {};

      // 수시/정시 필터 (admissionCategory: early=수시, regular=정시)
      if (admissionCategory) {
        where.admissionCategory = admissionCategory;
      }

      // viewOption에 따른 필터링
      // mySelection: 선택한 대학만 보기
      // recommendation: 내 성적대 추천 (±20점)
      // expanded: 확장 보기 (더 많은 결과)

      if (viewOption === 'mySelection' && targetUniversities) {
        // 선택한 대학명 목록으로 필터링
        const uniNames = targetUniversities.split(',').map(n => n.trim());
        where.university = { name: { in: uniNames } };
      } else {
        // 지역 필터
        if (regions) {
          const regionList = regions.split(',');
          where.university = { region: { in: regionList } };
        }
      }

      // 대학 필터
      if (universityIds) {
        const uniIds = universityIds.split(',').map(id => parseInt(id));
        where.universityId = { in: uniIds };
      }

      // 학과 필터
      if (departmentIds) {
        const deptIds = departmentIds.split(',').map(id => parseInt(id));
        where.departmentId = { in: deptIds };
      }

      // 전형유형 필터
      if (admissionTypes) {
        const typeList = admissionTypes.split(',');
        where.admissionType = { in: typeList };
      }

      // 년도 필터 (기본: 최신년도)
      if (year) {
        where.year = parseInt(year);
      }

      // 정시 가나다군 필터 (selectionCriteria.group으로 필터링)
      // Note: Prisma doesn't support direct JSON field filtering easily,
      // so we'll filter in memory after fetching

      // 성적대 추천/확장 보기용 학생 성적 미리 조회
      let studentAvgGrade = null; // 수시용: 학생 평균 내신 등급
      let studentTotalScore = null; // 정시용: 학생 수능/모의고사 총점

      // 필터링용 학생 성적 조회 (recommendation/expanded 전용)
      let filterStudentAvgGrade = null;
      let filterStudentTotalScore = null;

      if (userId && (viewOption === 'recommendation' || viewOption === 'expanded')) {
        try {
          const student = await prisma.student.findUnique({
            where: { userId }
          });

          if (student) {
            if (admissionCategory === 'early') {
              // 수시: 학생 평균 내신 등급 계산
              const gradeService = require('../services/gradeCalculation.service');
              const avgResult = await gradeService.calculateStudentAverageGrade(student.id);
              if (avgResult) {
                filterStudentAvgGrade = parseFloat(avgResult.avgGrade);
                studentAvgGrade = filterStudentAvgGrade; // 표시용으로도 사용
                logger.info('[배치표] 학생 성적 조회 성공 (필터링용)', {
                  studentId: student.id,
                  filterStudentAvgGrade,
                  viewOption
                });
              } else {
                logger.warn('[배치표] 학생 성적 조회 실패 - avgResult 없음', { studentId: student.id });
              }
            } else if (admissionCategory === 'regular') {
              // 정시: 최신 모의고사/수능 점수 조회
              const latestMockExam = await prisma.mockExamScore.findFirst({
                where: { studentId: student.id },
                orderBy: { examDate: 'desc' }
              });

              if (latestMockExam) {
                // 백분위 합계로 총점 계산 (국어 + 수학 + 탐구1 + 탐구2)
                const koreanPercentile = parseFloat(latestMockExam.koreanPercentile) || 0;
                const mathPercentile = parseFloat(latestMockExam.mathPercentile) || 0;
                const elective1Percentile = parseFloat(latestMockExam.elective1Percentile) || 0;
                const elective2Percentile = parseFloat(latestMockExam.elective2Percentile) || 0;
                filterStudentTotalScore = koreanPercentile + mathPercentile + elective1Percentile + elective2Percentile;
                studentTotalScore = filterStudentTotalScore; // 표시용으로도 사용
              }
            }
          }
        } catch (gradeErr) {
          console.error('Student grade lookup error:', gradeErr);
          logger.error('성적 조회 실패:', { userId, gradeErr: gradeErr.message });
        }
      }

      // 성적대 필터링 시 페이지네이션 적용 여부 결정
      // recommendation/expanded는 메모리 필터링이 필요하므로 전체 조회 후 필터링
      const needsMemoryFilter = viewOption === 'recommendation' || viewOption === 'expanded';

      let cutlines = await prisma.cutline.findMany({
        where,
        include: {
          university: {
            select: {
              id: true,
              name: true,
              region: true
            }
          },
          department: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: [
          { university: { name: 'asc' } },
          { department: { name: 'asc' } }
        ],
        // 메모리 필터링이 필요하면 전체 조회, 아니면 페이지네이션 적용
        ...(needsMemoryFilter ? {} : { skip: offset, take: limit })
      });

      // 정시 가나다군 필터링 (JSON 필드라서 메모리에서 필터)
      if (admissionGroup) {
        cutlines = cutlines.filter(c => c.selectionCriteria?.group === admissionGroup);
      }

      // 정시 생기부/실기 필터링 (admissionSubType: record=생기부, practical=실기+생기부실기)
      const { admissionSubType } = req.query;
      if (admissionCategory === 'regular' && admissionSubType) {
        cutlines = cutlines.filter(c => {
          const ratio = c.selectionCriteria?.ratio || '';
          const hasRecord = ratio.includes('학생부');
          const hasPractical = ratio.includes('실기');

          if (admissionSubType === 'record') {
            // 생기부만 (학생부 포함, 실기 미포함)
            return hasRecord && !hasPractical;
          } else if (admissionSubType === 'practical') {
            // 실기 포함 전형 (실기만 + 생기부+실기 모두 포함)
            // 생기부+실기는 실기전형 페이지에서 표시하되, requiresRecord 플래그로 구분
            return hasPractical;
          }
          return true;
        });
      }

      // 대학별 환산 성적 계산 (필터링용)
      // AI 리포트처럼 대학별 환산식을 적용하여 더 정확한 필터링
      let universitySpecificGrades = new Map();

      if (userId && admissionCategory === 'early' && (viewOption === 'recommendation' || viewOption === 'expanded')) {
        try {
          const student = await prisma.student.findUnique({
            where: { userId }
          });

          if (student) {
            const gradeService = require('../services/gradeCalculation.service');
            const universities = cutlines.map(c => ({
              universityName: c.university.name,
              admissionType: c.admissionType,
              departmentName: c.department.name
            }));

            universitySpecificGrades = await gradeService.calculateGradesForUniversities(student.id, universities);

            logger.info('[배치표] 대학별 환산 성적 계산 완료 (필터링용)', {
              studentId: student.id,
              universitiesCount: universities.length,
              calculatedGradesCount: universitySpecificGrades.size
            });
          }
        } catch (gradeErr) {
          logger.error('[배치표] 대학별 환산 성적 계산 실패:', { userId, error: gradeErr.message });
          // 실패 시 단순 평균으로 폴백
        }
      }

      // 성적대 추천/확장 보기 필터링
      logger.info('[배치표] 필터링 전', {
        viewOption,
        cutlinesCount: cutlines.length,
        filterStudentAvgGrade,
        filterStudentTotalScore,
        hasUniversitySpecificGrades: universitySpecificGrades.size > 0
      });

      if (viewOption === 'recommendation' || viewOption === 'expanded') {
        // 전형 유형 판별 헬퍼 함수
        const isSkillType = (cutline) => {
          // 실기전형 여부 확인: hasPracticalExam, admissionType에 '실기' 포함, 또는 practicalExamRatio > 0
          return cutline.hasPracticalExam ||
                 (cutline.admissionType && cutline.admissionType.includes('실기')) ||
                 (cutline.practicalExamRatio && parseFloat(cutline.practicalExamRatio) > 0);
        };

        // 실기 반영비 가져오기 (Decimal을 숫자로 변환)
        const getPracticalRatio = (cutline) => {
          if (cutline.practicalExamRatio) {
            return parseFloat(cutline.practicalExamRatio);
          }
          // selectionRatio에서 실기 비율 파싱 (예: "실기 60%, 학생부 40%")
          if (cutline.selectionRatio) {
            const match = cutline.selectionRatio.match(/실기\s*(\d+(?:\.\d+)?)/);
            if (match) return parseFloat(match[1]);
          }
          return 0;
        };

        // 수시 전형별 추천 범위 계산
        const getEarlyGradeRange = (cutline, viewOption) => {
          const isSkill = isSkillType(cutline);
          const practicalRatio = getPracticalRatio(cutline);

          if (viewOption === 'recommendation') {
            // [내 성적대 추천받기] - 현실적 추천
            return isSkill ? 0.5 : 0.3; // 실기전형 ±0.5등급, 교과/학종 ±0.3등급
          } else {
            // [확장보기] - 도전 가능성 탐색
            if (isSkill && practicalRatio >= 70) {
              // 실기 반영비 70% 이상: 비대칭 범위 (-1 ~ +2등급)
              return { lower: -1.0, upper: 2.0 };
            } else if (isSkill) {
              // 실기 반영비 70% 미만: ±1등급
              return 1.0;
            } else {
              // 교과/학종: ±0.5등급
              return 0.5;
            }
          }
        };

        // 정시 필터링 범위 (기존 로직 유지)
        const scoreRange = viewOption === 'recommendation' ? 20 : 30;

        if (admissionCategory === 'early' && (filterStudentAvgGrade !== null || universitySpecificGrades.size > 0)) {
          // 수시: 대학별 환산 성적 또는 학생 평균 내신 등급과 대학 합격선 평균 등급 비교 (전형별 차등 적용)
          const beforeFilterCount = cutlines.length;
          let sampleLog = null;
          let useUniversityGradeCount = 0;
          let useSimpleGradeCount = 0;

          cutlines = cutlines.filter((c, index) => {
            const avgPassGrade = parseFloat(c.avgScore);
            if (isNaN(avgPassGrade) || avgPassGrade <= 0) return false; // 합격선 정보 없으면 제외

            // 대학별 환산 성적 사용 (AI 리포트와 동일한 정확도)
            const gradeKey = `${c.university.name}_${c.admissionType || ''}`;
            const universityGrade = universitySpecificGrades.get(gradeKey);

            let studentGradeForFilter;
            if (universityGrade?.preciseGrade) {
              studentGradeForFilter = parseFloat(universityGrade.preciseGrade);
              useUniversityGradeCount++;
            } else {
              studentGradeForFilter = filterStudentAvgGrade;
              useSimpleGradeCount++;
            }

            if (!studentGradeForFilter) return false;

            const gradeRange = getEarlyGradeRange(c, viewOption);
            const diff = studentGradeForFilter - avgPassGrade; // 양수면 학생이 합격선보다 낮음(불리), 음수면 높음(유리)

            let result;
            if (typeof gradeRange === 'object') {
              // 비대칭 범위 (-1 ~ +2등급): lower는 유리한 방향, upper는 불리한 방향
              // diff가 음수(학생이 유리)면 lower로 비교, 양수(학생이 불리)면 upper로 비교
              result = diff >= gradeRange.lower && diff <= gradeRange.upper;
            } else {
              // 대칭 범위
              result = Math.abs(diff) <= gradeRange;
            }

            // 첫 3개만 샘플 로그
            if (index < 3 && !sampleLog) {
              sampleLog = {
                university: c.university.name,
                department: c.department.name,
                avgPassGrade,
                studentGradeForFilter,
                usingUniversitySpecificGrade: !!universityGrade?.preciseGrade,
                diff,
                gradeRange,
                result
              };
            }

            return result;
          });

          logger.info('[배치표] 필터 적용 상세', {
            beforeFilterCount,
            afterFilterCount: cutlines.length,
            filterStudentAvgGrade,
            useUniversityGradeCount,
            useSimpleGradeCount,
            sampleLog
          });
        } else if (admissionCategory === 'regular' && filterStudentTotalScore !== null) {
          // 정시: 학생 수능 점수와 대학 합격선 점수 비교
          cutlines = cutlines.filter(c => {
            // 정시는 percentile이나 convertedScore 사용
            const passingScore = parseFloat(c.percentile) || parseFloat(c.avgScore) || 0;
            if (passingScore <= 0) return false; // 합격선 정보 없으면 제외
            const diff = Math.abs(filterStudentTotalScore - passingScore);
            return diff <= scoreRange;
          });
        }

        logger.info('[배치표] 필터링 후', {
          viewOption,
          cutlinesCount: cutlines.length,
          admissionCategory,
          filteredByGrade: admissionCategory === 'early' && filterStudentAvgGrade !== null
        });

        // 학생 성적이 없으면 빈 결과 반환 (성적 입력 필요)
        if (admissionCategory === 'early' && filterStudentAvgGrade === null && universitySpecificGrades.size === 0) {
          logger.warn('성적대 추천 필터: 학생 성적 없음', { userId, viewOption });
          return res.json({
            success: true,
            data: [],
            pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
            message: '성적 정보가 없습니다. 성적을 입력한 후 다시 시도해주세요.'
          });
        }
        if (admissionCategory === 'regular' && studentTotalScore === null) {
          logger.warn('성적대 추천 필터: 학생 수능 성적 없음', { userId, viewOption });
          return res.json({
            success: true,
            data: [],
            pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
            message: '모의고사/수능 성적이 없습니다. 성적을 입력한 후 다시 시도해주세요.'
          });
        }
      }

      // 학생 성적 계산 (로그인한 경우)
      let studentGrades = new Map();
      let studentId = null;

      if (userId) {
        try {
          // 사용자의 학생 프로필 조회
          const student = await prisma.student.findUnique({
            where: { userId }
          });

          if (student) {
            studentId = student.id;

            // StudentGrade에서 전체 평균 등급 계산 (더 정확함)
            const studentGradeRecords = await prisma.studentGrade.findMany({
              where: { studentId: student.id }
            });

            if (studentGradeRecords.length > 0) {
              const validGrades = studentGradeRecords
                .filter(g => g.totalAverage != null)
                .map(g => parseFloat(g.totalAverage));

              if (validGrades.length > 0) {
                const sum = validGrades.reduce((a, b) => a + b, 0);
                studentAvgGrade = (sum / validGrades.length).toFixed(2);
                console.log(`[배치표] 학생 평균 등급 (StudentGrade): ${studentAvgGrade}`);
              }
            }

            // 대학별 세부 성적 계산
            // 필터링에서 이미 계산했으면 재사용, 아니면 새로 계산
            if (universitySpecificGrades.size > 0) {
              studentGrades = universitySpecificGrades;
              logger.info('[배치표] 필터링용 환산 성적 재사용', { gradesCount: studentGrades.size });
            } else {
              const gradeService = require('../services/gradeCalculation.service');
              const universities = cutlines.map(c => ({
                universityName: c.university.name,
                admissionType: c.admissionType,
                departmentName: c.department.name // 학과명 추가 (정확한 매칭용)
              }));

              studentGrades = await gradeService.calculateGradesForUniversities(studentId, universities);
              logger.info('[배치표] 대학별 환산 성적 계산 (표시용)', { gradesCount: studentGrades.size });
            }

            // 환산 성적 샘플 로그 (처음 3개)
            let sampleCount = 0;
            for (const [key, value] of studentGrades.entries()) {
              if (sampleCount < 3) {
                logger.info('[배치표] 환산 성적 샘플', { key, value });
                sampleCount++;
              } else {
                break;
              }
            }
          }
        } catch (gradeError) {
          console.error('Grade calculation error:', gradeError);
          // 성적 계산 실패해도 배치표는 반환
        }
      }

      // 프론트엔드 형식에 맞게 변환
      let foundGradeCount = 0;
      let fallbackGradeCount = 0;

      const data = cutlines.map((c, index) => {
        // 학생 성적 조회
        const gradeKey = `${c.university.name}_${c.admissionType || ''}`;
        const studentGrade = studentGrades.get(gradeKey);

        // 합격선과의 차이 계산
        let myGradeDisplay = '-';
        let diffDisplay = '-';
        let passLevel = '-';

        // 대학별 환산 등급 우선 사용, 없으면 단순 평균 등급으로 fallback
        const effectiveGrade = (studentGrade && studentGrade.preciseGrade) || studentAvgGrade;

        // 디버깅: 처음 3개만 로그
        if (index < 3) {
          logger.info('[배치표] 성적 표시 로직', {
            university: c.university.name,
            admissionType: c.admissionType,
            gradeKey,
            hasStudentGrade: !!studentGrade,
            preciseGrade: studentGrade?.preciseGrade,
            fallbackGrade: studentAvgGrade,
            effectiveGrade
          });
        }

        if (studentGrade && studentGrade.preciseGrade) {
          foundGradeCount++;
        } else if (studentAvgGrade) {
          fallbackGradeCount++;
        }

        if (effectiveGrade) {
          myGradeDisplay = effectiveGrade;

          // 합격선 평균과 비교하여 차이 계산
          // 등급은 낮을수록 좋으므로: (컷 - 내등급)으로 계산
          // 양수(+) = 내가 더 좋음, 음수(-) = 내가 더 나쁨
          const avgPassGrade = parseFloat(c.avgScore);
          if (!isNaN(avgPassGrade) && avgPassGrade > 0) {
            const studentGradeNum = parseFloat(effectiveGrade);
            const diff = (avgPassGrade - studentGradeNum).toFixed(2);
            diffDisplay = diff > 0 ? `+${diff}` : diff;

            // 합격 단계 판정 (AI 리포트와 동일한 기준 적용)
            // 성적 차이를 기반으로 합격 확률 추정
            const gradeDiff = studentGradeNum - avgPassGrade;
            let estimatedProbability;

            if (gradeDiff <= -0.5) {
              // 컷보다 0.5등급 이상 좋음
              estimatedProbability = 85;
            } else if (gradeDiff <= 0) {
              // 컷과 동일하거나 약간 좋음
              estimatedProbability = 70;
            } else if (gradeDiff <= 0.3) {
              // 컷보다 0.3등급까지 나쁨
              estimatedProbability = 50;
            } else if (gradeDiff <= 0.7) {
              // 컷보다 0.7등급까지 나쁨
              estimatedProbability = 20;
            } else {
              // 컷보다 0.7등급 이상 나쁨
              estimatedProbability = 5;
            }

            // AI 리포트와 동일한 기준으로 합격단계 판정
            if (estimatedProbability >= 80) passLevel = '원활';
            else if (estimatedProbability >= 60) passLevel = '적정';
            else if (estimatedProbability >= 30) passLevel = '가능';
            else if (estimatedProbability >= 10) passLevel = '불안';
            else passLevel = '위험';
          }
        }

        // 정시 전형 유형 판별 (생기부/실기/생기부+실기/수능전용)
        const ratio = c.selectionCriteria?.ratio || '';
        const hasRecordInRatio = ratio.includes('학생부');
        const hasPracticalInRatio = ratio.includes('실기');
        let admissionSubTypeValue = 'suneung'; // 기본: 수능전용
        if (hasRecordInRatio && hasPracticalInRatio) {
          admissionSubTypeValue = 'both';
        } else if (hasRecordInRatio) {
          admissionSubTypeValue = 'record';
        } else if (hasPracticalInRatio) {
          admissionSubTypeValue = 'practical';
        }

        return {
          id: c.id,
          selected: false,
          university: c.university.name,
          universityId: c.universityId,
          region: c.university.region,
          department: c.department.name,
          departmentId: c.departmentId,
          admissionType: c.admissionType,
          admissionName: c.admissionType, // 학교별 전형명 (정시용)
          admissionSubType: admissionSubTypeValue, // 생기부/실기/생기부+실기/수능전용
          requiresRecord: admissionSubTypeValue === 'both' || admissionSubTypeValue === 'record', // 생기부 필요 여부
          prevRecruit: c.prevYearQuota || '-',
          recruit: c.admissionQuota || '-',
          prevRatio: c.competitionRatio ? `${c.competitionRatio}:1` : '-',
          elementRatio: c.selectionCriteria?.ratio || '-',
          evalItem: c.evaluationItems?.join(' · ') || '-',
          prevPass: (c.maxScore || c.avgScore || c.minScore)
            ? `${c.maxScore ?? '-'} / ${c.avgScore ?? '-'} / ${c.minScore ?? '-'}`
            : '-',
          myGrade: myGradeDisplay,
          diff: diffDisplay,
          passLevel: passLevel,
          skill: c.hasPracticalExam ? '실기포함' : '-',
          minScore: c.minimumAcademicRequirement || '-',
          note: c.remarks || '-',
          // 정시용 추가 필드
          group: c.selectionCriteria?.group || null, // 가군/나군/다군
          actualRatio: c.selectionCriteria?.actualRatio || '-', // 실질 반영비
          practicalSubject: c.selectionCriteria?.practicalSubject || '-', // 실기과목
          prevPassScore: c.prevYearPassScore || '-', // 전년도 합격생 환산점
          percentile: '-', // 백분위 표준점수 (수능 점수 기반, 추후 구현)
          englishGrade: c.selectionCriteria?.englishGrade?.avg || '-', // 영어등급
          passScore: '-', // 합격생 환산점수 (추후 구현)
          myScore: '-', // 내환산 점수 (추후 구현)
          scoreDiff: '-', // 점수차이 (추후 구현)
          nonPractical: c.hasPracticalExam ? '-' : 'O' // 비실기 여부
        };
      });

      logger.info('[배치표] 성적 표시 결과', {
        totalCutlines: cutlines.length,
        foundGradeCount,
        fallbackGradeCount,
        studentGradesSize: studentGrades.size,
        studentAvgGrade
      });

      // 메모리 필터링 후 페이지네이션 적용
      let paginatedData = data;
      let totalForPagination = data.length;

      if (needsMemoryFilter) {
        // 메모리 필터링이 적용된 경우: 필터링된 전체 결과에서 페이지네이션
        totalForPagination = data.length;
        paginatedData = data.slice(offset, offset + limit);
      } else {
        // DB 페이지네이션이 적용된 경우
        totalForPagination = await prisma.cutline.count({ where });
      }

      res.json({
        success: true,
        data: paginatedData,
        hasStudentGrade: studentGrades.size > 0,
        pagination: {
          offset,
          limit,
          total: totalForPagination,
          hasMore: offset + paginatedData.length < totalForPagination
        }
      });
    } catch (error) {
      console.error('getPlacementTable error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  }
};

/**
 * 합격 단계 판정
 * @param {number} studentGrade - 학생 등급
 * @param {number} avgPassGrade - 합격선 평균 등급
 * @param {number} minPassGrade - 합격선 하한 등급
 * @param {number} maxPassGrade - 합격선 상한 등급
 * @returns {string} 합격 단계 ('원활', '적정', '가능', '불안', '위험')
 */
function calculatePassLevel(studentGrade, avgPassGrade, minPassGrade, maxPassGrade) {
  // 등급은 낮을수록 좋음 (1등급 > 9등급)
  // 합격선 대비 학생 등급 위치 계산

  if (!avgPassGrade || avgPassGrade <= 0) return '-';

  // 합격선 범위 설정
  const upperBound = maxPassGrade || avgPassGrade * 0.8; // 상위 합격선
  const lowerBound = minPassGrade || avgPassGrade * 1.3; // 하위 합격선

  // 학생이 상위 합격선보다 좋은 경우 (등급이 낮음)
  if (studentGrade <= upperBound) {
    return '원활'; // 70% 이상 확률
  }

  // 학생이 평균 합격선보다 좋거나 같은 경우
  if (studentGrade <= avgPassGrade) {
    return '적정'; // 40~69% 확률
  }

  // 학생이 평균보다 약간 낮지만 하위 합격선 내인 경우
  const midPoint = (avgPassGrade + lowerBound) / 2;
  if (studentGrade <= midPoint) {
    return '가능'; // 20~39% 확률
  }

  // 학생이 하위 합격선 근처인 경우
  if (studentGrade <= lowerBound) {
    return '불안'; // 10~19% 확률
  }

  // 학생이 하위 합격선보다 낮은 경우
  return '위험'; // 10% 미만 확률
}

module.exports = universityController;
