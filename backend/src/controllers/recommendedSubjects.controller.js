/**
 * 전공연계 권장과목 Controller
 * - 학과별 핵심/권장과목 CRUD
 * - 학생 이수현황 비교
 */
const prisma = require('../utils/prisma');

/**
 * 권장과목 목록 조회
 * GET /api/v1/recommended-subjects
 * Query: year, universityId, departmentName, source
 */
exports.list = async (req, res) => {
  try {
    const { year, universityId, departmentName, source, page = 1, limit = 50 } = req.query;

    const where = {};
    if (year) where.year = parseInt(year);
    if (universityId) where.universityId = parseInt(universityId);
    if (departmentName) where.departmentName = { contains: departmentName };
    if (source) where.source = source;

    const [items, total] = await Promise.all([
      prisma.departmentRecommendedSubject.findMany({
        where,
        include: {
          university: {
            select: { id: true, name: true, code: true }
          }
        },
        orderBy: [
          { universityId: 'asc' },
          { departmentName: 'asc' }
        ],
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit)
      }),
      prisma.departmentRecommendedSubject.count({ where })
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('권장과목 목록 조회 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 권장과목 상세 조회
 * GET /api/v1/recommended-subjects/:id
 */
exports.get = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await prisma.departmentRecommendedSubject.findUnique({
      where: { id: parseInt(id) },
      include: {
        university: {
          select: { id: true, name: true, code: true }
        }
      }
    });

    if (!item) {
      return res.status(404).json({ success: false, error: '권장과목을 찾을 수 없습니다.' });
    }

    res.json({ success: true, data: item });
  } catch (error) {
    console.error('권장과목 조회 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 권장과목 생성
 * POST /api/v1/recommended-subjects
 */
exports.create = async (req, res) => {
  try {
    const {
      universityId,
      departmentName,
      collegeName,
      year,
      coreSubjects,
      recommendedSubjects,
      source
    } = req.body;

    const item = await prisma.departmentRecommendedSubject.create({
      data: {
        universityId: parseInt(universityId),
        departmentName,
        collegeName,
        year: parseInt(year),
        coreSubjects: coreSubjects || [],
        recommendedSubjects: recommendedSubjects || [],
        source: source || '직접입력'
      },
      include: {
        university: {
          select: { id: true, name: true, code: true }
        }
      }
    });

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    console.error('권장과목 생성 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 권장과목 수정
 * PUT /api/v1/recommended-subjects/:id
 */
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      departmentName,
      collegeName,
      coreSubjects,
      recommendedSubjects,
      source
    } = req.body;

    const item = await prisma.departmentRecommendedSubject.update({
      where: { id: parseInt(id) },
      data: {
        departmentName,
        collegeName,
        coreSubjects,
        recommendedSubjects,
        source
      },
      include: {
        university: {
          select: { id: true, name: true, code: true }
        }
      }
    });

    res.json({ success: true, data: item });
  } catch (error) {
    console.error('권장과목 수정 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 권장과목 삭제
 * DELETE /api/v1/recommended-subjects/:id
 */
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.departmentRecommendedSubject.delete({
      where: { id: parseInt(id) }
    });

    res.json({ success: true, message: '삭제되었습니다.' });
  } catch (error) {
    console.error('권장과목 삭제 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * CSV 일괄 업로드
 * POST /api/v1/recommended-subjects/bulk
 * Body: { items: [{ universityName, departmentName, ... }] }
 */
exports.bulkCreate = async (req, res) => {
  try {
    const { items, year, source = '일괄업로드' } = req.body;

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ success: false, error: 'items 배열이 필요합니다.' });
    }

    let created = 0;
    let skipped = 0;
    const errors = [];

    for (const item of items) {
      try {
        // 대학 찾기
        const university = await prisma.university.findFirst({
          where: { name: item.universityName || item.university }
        });

        if (!university) {
          errors.push(`대학 없음: ${item.universityName || item.university}`);
          skipped++;
          continue;
        }

        await prisma.departmentRecommendedSubject.upsert({
          where: {
            universityId_departmentName_year: {
              universityId: university.id,
              departmentName: item.departmentName || item.department,
              year: parseInt(year || item.year || 2026)
            }
          },
          create: {
            universityId: university.id,
            departmentName: item.departmentName || item.department,
            collegeName: item.collegeName || item.college,
            year: parseInt(year || item.year || 2026),
            coreSubjects: item.coreSubjects || [],
            recommendedSubjects: item.recommendedSubjects || [],
            source
          },
          update: {
            collegeName: item.collegeName || item.college,
            coreSubjects: item.coreSubjects || [],
            recommendedSubjects: item.recommendedSubjects || [],
            source
          }
        });
        created++;
      } catch (err) {
        errors.push(`${item.departmentName}: ${err.message}`);
        skipped++;
      }
    }

    res.json({
      success: true,
      stats: { created, skipped, total: items.length },
      errors: errors.length > 0 ? errors.slice(0, 10) : undefined
    });
  } catch (error) {
    console.error('권장과목 일괄 업로드 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 대학별 권장과목 조회 (대학 ID로)
 * GET /api/v1/recommended-subjects/university/:universityId
 */
exports.getByUniversity = async (req, res) => {
  try {
    const { universityId } = req.params;
    const { year = 2026 } = req.query;

    const items = await prisma.departmentRecommendedSubject.findMany({
      where: {
        universityId: parseInt(universityId),
        year: parseInt(year)
      },
      orderBy: { departmentName: 'asc' }
    });

    res.json({ success: true, data: items });
  } catch (error) {
    console.error('대학별 권장과목 조회 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 학생 이수현황과 권장과목 비교
 * GET /api/v1/recommended-subjects/match
 * Query: universityId, departmentName, studentId
 */
exports.matchWithStudent = async (req, res) => {
  try {
    const { universityId, departmentName, studentId, year = 2026 } = req.query;

    if (!universityId || !departmentName) {
      return res.status(400).json({
        success: false,
        error: 'universityId와 departmentName이 필요합니다.'
      });
    }

    // 권장과목 조회
    const recommended = await prisma.departmentRecommendedSubject.findFirst({
      where: {
        universityId: parseInt(universityId),
        departmentName,
        year: parseInt(year)
      }
    });

    if (!recommended) {
      return res.json({
        success: true,
        data: {
          found: false,
          message: '해당 학과의 권장과목 정보가 없습니다.'
        }
      });
    }

    // 학생 이수과목 조회 (studentId가 있는 경우)
    let studentSubjects = [];
    if (studentId) {
      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId: studentId },
        select: { grades: true }
      });

      if (studentProfile?.grades) {
        // grades에서 과목명 추출 (grades 구조에 따라 조정 필요)
        const grades = typeof studentProfile.grades === 'string'
          ? JSON.parse(studentProfile.grades)
          : studentProfile.grades;

        if (Array.isArray(grades)) {
          studentSubjects = grades.map(g => g.subjectName || g.subject).filter(Boolean);
        }
      }
    }

    // 비교 결과 생성
    const coreSubjects = (recommended.coreSubjects || []).map(subject => ({
      subject,
      status: studentSubjects.includes(subject) ? 'completed' : 'not_taken'
    }));

    const recommendedSubjects = (recommended.recommendedSubjects || []).map(subject => ({
      subject,
      status: studentSubjects.includes(subject) ? 'completed' : 'not_taken'
    }));

    const coreCompleted = coreSubjects.filter(s => s.status === 'completed').length;
    const recommendedCompleted = recommendedSubjects.filter(s => s.status === 'completed').length;
    const totalRequired = coreSubjects.length + recommendedSubjects.length;
    const totalCompleted = coreCompleted + recommendedCompleted;

    res.json({
      success: true,
      data: {
        found: true,
        university: recommended.universityId,
        department: recommended.departmentName,
        college: recommended.collegeName,
        coreSubjects: {
          total: coreSubjects.length,
          completed: coreCompleted,
          items: coreSubjects
        },
        recommendedSubjects: {
          total: recommendedSubjects.length,
          completed: recommendedCompleted,
          items: recommendedSubjects
        },
        matchRate: totalRequired > 0
          ? Math.round((totalCompleted / totalRequired) * 100)
          : 0
      }
    });
  } catch (error) {
    console.error('이수현황 비교 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * 연도별 통계 조회
 * GET /api/v1/recommended-subjects/stats
 */
exports.getStats = async (req, res) => {
  try {
    const stats = await prisma.departmentRecommendedSubject.groupBy({
      by: ['year', 'source'],
      _count: { id: true }
    });

    const yearStats = {};
    for (const stat of stats) {
      if (!yearStats[stat.year]) {
        yearStats[stat.year] = { total: 0, sources: {} };
      }
      yearStats[stat.year].total += stat._count.id;
      yearStats[stat.year].sources[stat.source || '기타'] = stat._count.id;
    }

    res.json({ success: true, data: yearStats });
  } catch (error) {
    console.error('통계 조회 오류:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
