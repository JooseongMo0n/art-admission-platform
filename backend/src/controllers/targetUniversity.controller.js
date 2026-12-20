/**
 * 목표대학 컨트롤러
 * 목표대학 CRUD
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

class TargetUniversityController {
  /**
   * GET /api/v1/target-universities
   * 목표대학 목록 조회
   */
  async getTargetUniversities(req, res) {
    try {
      const userId = req.user.userId;
      const { admissionType, admissionCategory, admissionSubType } = req.query;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const where = {
        studentId: student.id,
        ...(admissionType && { admissionType }),
        ...(admissionCategory && { admissionCategory }), // 수시(early) or 정시(regular) 필터
        ...(admissionSubType && { admissionSubType }) // 생기부(record) or 실기(practical) 필터
      };

      const targetUniversities = await prisma.targetUniversity.findMany({
        where,
        orderBy: { priority: 'asc' }
      });

      // 대학 정보 조회 (코드 또는 이름으로)
      const universityNames = targetUniversities
        .map(u => u.universityName)
        .filter(Boolean);

      const universitiesWithInfo = universityNames.length > 0
        ? await prisma.university.findMany({
            where: { name: { in: universityNames } },
            select: { id: true, name: true, code: true, region: true, admissionUrl: true }
          })
        : [];

      const universityInfoMap = universitiesWithInfo.reduce((acc, u) => {
        acc[u.name] = { id: u.id, code: u.code, region: u.region, admissionUrl: u.admissionUrl };
        return acc;
      }, {});

      // Cutline에서 모집인원, 경쟁률 조회
      const cutlineData = await prisma.cutline.findMany({
        where: {
          university: { name: { in: universityNames } }
        },
        include: {
          university: { select: { name: true } },
          department: { select: { name: true } }
        }
      });

      // Cutline 데이터를 대학+학과+전형 키로 매핑
      const cutlineMap = cutlineData.reduce((acc, c) => {
        const key = `${c.university.name}|${c.department.name}|${c.admissionType}`;
        acc[key] = {
          capacity: c.admissionQuota,
          competitionRate: c.competitionRatio
        };
        return acc;
      }, {});

      // 대학 정보 추가 (지역, 입학처 URL, 모집인원, 경쟁률)
      const enrichedUniversities = targetUniversities.map(u => {
        const cutlineKey = `${u.universityName}|${u.department}|${u.admissionType}`;
        const cutline = cutlineMap[cutlineKey] || {};
        return {
          ...u,
          region: u.universityName ? universityInfoMap[u.universityName]?.region || null : null,
          admissionUrl: u.universityName ? universityInfoMap[u.universityName]?.admissionUrl || null : null,
          capacity: cutline.capacity || null,
          competitionRate: cutline.competitionRate || null
        };
      });

      return success(res, {
        universities: enrichedUniversities,
        total: enrichedUniversities.length
      }, '목표대학 목록 조회 성공');
    } catch (err) {
      logger.error('Get target universities error:', { message: err.message });
      return error(res, '목표대학 목록 조회 중 오류가 발생했습니다.', 500, 'GET_UNIVERSITIES_ERROR');
    }
  }

  /**
   * POST /api/v1/target-universities
   * 목표대학 추가
   */
  async addTargetUniversity(req, res) {
    try {
      const userId = req.user.userId;
      const { universityCode, universityName, department, admissionType, admissionCategory, priority } = req.body;

      if (!universityName) {
        return error(res, '대학명은 필수입니다.', 400, 'UNIVERSITY_NAME_REQUIRED');
      }

      // seed 데이터에 있는 대학인지 확인
      const validUniversity = await prisma.university.findFirst({
        where: { name: universityName }
      });

      if (!validUniversity) {
        return error(res, '등록된 대학이 아닙니다. 대학 목록에서 선택해주세요.', 400, 'INVALID_UNIVERSITY');
      }

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // admissionSubType 자동 파생: 실기 포함 여부로 구분
      const derivedSubType = admissionType && admissionType.includes('실기') ? 'practical' : 'record';

      // 중복 체크 (대학명 + 학과 + 전형유형 + 수시/정시 + 생기부/실기 기준)
      const existing = await prisma.targetUniversity.findFirst({
        where: {
          studentId: student.id,
          universityName,
          department,
          admissionType: admissionType || null,
          admissionCategory: admissionCategory || 'early',
          admissionSubType: derivedSubType
        }
      });

      if (existing) {
        return error(res, '이미 추가된 대학/학과/전형입니다.', 409, 'DUPLICATE_UNIVERSITY');
      }

      // 현재 최대 priority 조회
      const maxPriority = await prisma.targetUniversity.findFirst({
        where: { studentId: student.id },
        orderBy: { priority: 'desc' },
        select: { priority: true }
      });

      const targetUniversity = await prisma.targetUniversity.create({
        data: {
          studentId: student.id,
          universityCode,
          universityName,
          department,
          admissionType: admissionType || null,
          admissionCategory: admissionCategory || 'early',
          admissionSubType: derivedSubType,
          priority: priority || (maxPriority?.priority || 0) + 1
        }
      });

      return success(res, targetUniversity, '목표대학이 추가되었습니다.', 201);
    } catch (err) {
      logger.error('Add target university error:', { message: err.message });
      return error(res, '목표대학 추가 중 오류가 발생했습니다.', 500, 'ADD_UNIVERSITY_ERROR');
    }
  }

  /**
   * PUT /api/v1/target-universities/:id
   * 목표대학 수정
   */
  async updateTargetUniversity(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const { universityName, department, admissionType, priority } = req.body;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const targetUniversity = await prisma.targetUniversity.findFirst({
        where: {
          id: parseInt(id),
          studentId: student.id
        }
      });

      if (!targetUniversity) {
        return error(res, '목표대학을 찾을 수 없습니다.', 404, 'UNIVERSITY_NOT_FOUND');
      }

      const updated = await prisma.targetUniversity.update({
        where: { id: parseInt(id) },
        data: {
          ...(universityName && { universityName }),
          ...(department !== undefined && { department }),
          ...(admissionType && { admissionType }),
          ...(priority !== undefined && { priority })
        }
      });

      return success(res, updated, '목표대학이 수정되었습니다.');
    } catch (err) {
      logger.error('Update target university error:', { message: err.message });
      return error(res, '목표대학 수정 중 오류가 발생했습니다.', 500, 'UPDATE_UNIVERSITY_ERROR');
    }
  }

  /**
   * DELETE /api/v1/target-universities/:id
   * 목표대학 삭제
   */
  async deleteTargetUniversity(req, res) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      const targetUniversity = await prisma.targetUniversity.findFirst({
        where: {
          id: parseInt(id),
          studentId: student.id
        }
      });

      if (!targetUniversity) {
        return error(res, '목표대학을 찾을 수 없습니다.', 404, 'UNIVERSITY_NOT_FOUND');
      }

      await prisma.targetUniversity.delete({
        where: { id: parseInt(id) }
      });

      return success(res, null, '목표대학이 삭제되었습니다.');
    } catch (err) {
      logger.error('Delete target university error:', { message: err.message });
      return error(res, '목표대학 삭제 중 오류가 발생했습니다.', 500, 'DELETE_UNIVERSITY_ERROR');
    }
  }

  /**
   * POST /api/v1/target-universities/bulk
   * 목표대학 일괄 추가 (배치표에서 선택한 대학들)
   */
  async addBulkTargetUniversities(req, res) {
    try {
      const userId = req.user.userId;
      const { universities } = req.body; // [{ universityName, department, admissionType }]

      if (!universities || !Array.isArray(universities) || universities.length === 0) {
        return error(res, '추가할 대학 목록이 필요합니다.', 400, 'UNIVERSITIES_REQUIRED');
      }

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 현재 최대 priority 조회
      const maxPriorityRecord = await prisma.targetUniversity.findFirst({
        where: { studentId: student.id },
        orderBy: { priority: 'desc' },
        select: { priority: true }
      });

      let currentPriority = (maxPriorityRecord?.priority || 0) + 1;
      const addedUniversities = [];
      const skippedUniversities = [];

      for (const uni of universities) {
        const { universityName, department, admissionType, requiresRecord } = uni;

        if (!universityName) {
          skippedUniversities.push({ ...uni, reason: '대학명 누락' });
          continue;
        }

        // 중복 체크 (대학명 + 학과 + 전형유형 기준)
        const existing = await prisma.targetUniversity.findFirst({
          where: {
            studentId: student.id,
            universityName,
            department: department || null,
            admissionType: admissionType || 'early'
          }
        });

        if (existing) {
          skippedUniversities.push({ ...uni, reason: '이미 추가됨' });
          continue;
        }

        // 대학 코드 조회
        const universityRecord = await prisma.university.findFirst({
          where: { name: universityName },
          select: { code: true }
        });

        const targetUniversity = await prisma.targetUniversity.create({
          data: {
            studentId: student.id,
            universityCode: universityRecord?.code || null,
            universityName,
            department: department || null,
            admissionType: admissionType || 'early',
            requiresRecord: requiresRecord || false, // 생기부 필요 여부
            priority: currentPriority++
          }
        });

        addedUniversities.push(targetUniversity);
      }

      return success(res, {
        added: addedUniversities,
        skipped: skippedUniversities,
        addedCount: addedUniversities.length,
        skippedCount: skippedUniversities.length
      }, `${addedUniversities.length}개 대학이 추가되었습니다.`, 201);
    } catch (err) {
      logger.error('Add bulk target universities error:', { message: err.message });
      return error(res, '목표대학 일괄 추가 중 오류가 발생했습니다.', 500, 'BULK_ADD_ERROR');
    }
  }

  /**
   * PUT /api/v1/target-universities/reorder
   * 목표대학 순서 변경
   */
  async reorderTargetUniversities(req, res) {
    try {
      const userId = req.user.userId;
      const { orders } = req.body; // [{ id: 1, priority: 1 }, { id: 2, priority: 2 }]

      if (!orders || !Array.isArray(orders)) {
        return error(res, '순서 정보가 필요합니다.', 400, 'ORDERS_REQUIRED');
      }

      const student = await prisma.student.findUnique({
        where: { userId }
      });

      if (!student) {
        return error(res, '학생 프로필이 없습니다.', 404, 'STUDENT_NOT_FOUND');
      }

      // 트랜잭션으로 순서 업데이트
      await prisma.$transaction(
        orders.map(order =>
          prisma.targetUniversity.updateMany({
            where: {
              id: order.id,
              studentId: student.id
            },
            data: { priority: order.priority }
          })
        )
      );

      // 업데이트된 목록 반환
      const updated = await prisma.targetUniversity.findMany({
        where: { studentId: student.id },
        orderBy: { priority: 'asc' }
      });

      return success(res, updated, '순서가 변경되었습니다.');
    } catch (err) {
      logger.error('Reorder target universities error:', { message: err.message });
      return error(res, '순서 변경 중 오류가 발생했습니다.', 500, 'REORDER_ERROR');
    }
  }
}

module.exports = new TargetUniversityController();
