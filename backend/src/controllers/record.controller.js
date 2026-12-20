const gov24Service = require('../services/gov24.service');
const prisma = require('../utils/prisma');
const { extractStudentRecord } = require('../utils/pythonRunner');
const fs = require('fs');

/**
 * 생활기록부 데이터를 데이터베이스에 저장 (전체 교체)
 * @param {number} userId - 사용자 ID
 * @param {object} extractedData - Python 파서에서 추출된 데이터
 */
async function saveStudentRecord(userId, extractedData) {
  // Student 조회 또는 생성
  let student = await prisma.student.findUnique({ where: { userId } });

  if (!student) {
    console.log('[Record] Student 레코드 없음, 새로 생성...');
    student = await prisma.student.create({
      data: { userId }
    });
  }

  const studentId = student.id;

  // 트랜잭션으로 전체 삭제 후 삽입
  await prisma.$transaction(async (tx) => {
    // 1. 기존 데이터 전체 삭제
    console.log('[Record] 기존 데이터 삭제 중...');
    await Promise.all([
      tx.studentRecord.deleteMany({ where: { studentId } }),
      tx.studentAward.deleteMany({ where: { studentId } }),
      tx.studentCertification.deleteMany({ where: { studentId } }),
      tx.studentActivity.deleteMany({ where: { studentId } }),
      tx.studentSubjectScore.deleteMany({ where: { studentId } }),
      tx.studentSubjectPerformance.deleteMany({ where: { studentId } }),
      tx.studentReadingRecord.deleteMany({ where: { studentId } }),
    ]);
    console.log('[Record] 기존 데이터 삭제 완료');

    // 2. 출결 및 행동특성 저장 (StudentRecord)
    if (extractedData.attendance) {
      await saveAttendanceRecords(tx, studentId, extractedData.attendance, extractedData.character);
    }

    // 3. 수상경력 저장 (StudentAward)
    if (extractedData.award && extractedData.award.length > 0) {
      await saveAwards(tx, studentId, extractedData.award);
    }

    // 4. 자격증 저장 (StudentCertification)
    if (extractedData.qualification && extractedData.qualification.length > 0) {
      await saveCertifications(tx, studentId, extractedData.qualification);
    }

    // 5. 창의적 체험활동 저장 (StudentActivity)
    if (extractedData.creative) {
      await saveCreativeActivities(tx, studentId, extractedData.creative);
    }

    // 6. 교과 성적 저장 (StudentSubjectScore)
    if (extractedData.scores) {
      await saveSubjectScores(tx, studentId, extractedData.scores);
    }

    // 7. 세부능력특기사항 저장 (StudentSubjectPerformance)
    if (extractedData.ability) {
      await saveSubjectPerformances(tx, studentId, extractedData.ability);
    }

    // 8. 독서활동 저장 (StudentReadingRecord)
    if (extractedData.book) {
      await saveReadingRecords(tx, studentId, extractedData.book);
    }

    console.log('[Record] 모든 데이터 저장 완료');
  });
}

/**
 * 출결 및 행동특성 데이터 저장
 */
async function saveAttendanceRecords(tx, studentId, attendance, character) {
  const records = [];

  // 학년별 데이터 생성
  for (let year = 1; year <= 3; year++) {
    const yearKey = `${year}학년`;
    const yearData = attendance[yearKey];
    const characterData = character?.[yearKey];

    if (!yearData) continue;

    records.push({
      studentId,
      year,
      attendanceDays: yearData.출석일수 || 0,
      absenceDaysDisease: yearData.질병결석 || 0,
      absenceDaysUnauthorized: yearData.무단결석 || 0,
      absenceDaysEtc: yearData.기타결석 || 0,
      tardinessDisease: yearData.질병지각 || 0,
      tardinessUnauthorized: yearData.무단지각 || 0,
      tardinessEtc: yearData.기타지각 || 0,
      earlyLeaveDisease: yearData.질병조퇴 || 0,
      earlyLeaveUnauthorized: yearData.무단조퇴 || 0,
      earlyLeaveEtc: yearData.기타조퇴 || 0,
      absenceDuringClassDisease: yearData.질병결과 || 0,
      absenceDuringClassUnauthorized: yearData.무단결과 || 0,
      absenceDuringClassEtc: yearData.기타결과 || 0,
      // 행동특성
      diligenceLabel: characterData?.성실?.평가 || null,
      diligenceDesc: characterData?.성실?.내용 || null,
      cooperationLabel: characterData?.협동?.평가 || null,
      cooperationDesc: characterData?.협동?.내용 || null,
      leadershipLabel: characterData?.리더십?.평가 || null,
      leadershipDesc: characterData?.리더십?.내용 || null,
    });
  }

  if (records.length > 0) {
    await tx.studentRecord.createMany({ data: records });
    console.log(`[Record] 출결/행동특성 ${records.length}건 저장 완료`);
  }
}

/**
 * 수상경력 저장
 */
async function saveAwards(tx, studentId, awards) {
  const data = awards.map(award => ({
    studentId,
    year: award.학년 || 1,
    semester: award.학기 || null,
    awardName: award.수상명 || '',
    awardGrade: award.등급 || null,
    awardingOrganization: award.수여기관 || null,
    awardType: award.교내외구분 || null,
    participants: award.참가대상 || null,
  }));

  if (data.length > 0) {
    await tx.studentAward.createMany({ data });
    console.log(`[Record] 수상경력 ${data.length}건 저장 완료`);
  }
}

/**
 * 자격증 저장
 */
async function saveCertifications(tx, studentId, certifications) {
  const data = certifications.map(cert => ({
    studentId,
    year: cert.학년 || 1,
    certificationType: cert.종류 || null,
    certificationName: cert.자격증명 || cert.명칭 || '',
    certificationNumber: cert.번호 || null,
    issuingOrganization: cert.발급기관 || null,
  }));

  if (data.length > 0) {
    await tx.studentCertification.createMany({ data });
    console.log(`[Record] 자격증 ${data.length}건 저장 완료`);
  }
}

/**
 * 창의적 체험활동 저장
 */
async function saveCreativeActivities(tx, studentId, creative) {
  const activities = [];

  // 영역 타입 매핑 (ActivityType enum: autonomous, club, volunteer, career)
  const activityTypeMap = {
    '자율활동': 'autonomous',
    '동아리활동': 'club',
    '진로활동': 'career',
  };

  for (let year = 1; year <= 3; year++) {
    const yearKey = `${year}학년`;
    const yearData = creative[yearKey];

    if (!yearData) continue;

    // 자율활동
    if (yearData.자율활동) {
      activities.push({
        studentId,
        year,
        activityType: 'autonomous',
        activityContent: yearData.자율활동.특기사항 || null,
        activityHours: yearData.자율활동.시간 || 0,
      });
    }

    // 동아리활동
    if (yearData.동아리활동) {
      activities.push({
        studentId,
        year,
        activityType: 'club',
        activityContent: yearData.동아리활동.특기사항 || null,
        activityHours: yearData.동아리활동.시간 || 0,
      });
    }

    // 진로활동
    if (yearData.진로활동) {
      activities.push({
        studentId,
        year,
        activityType: 'career',
        activityContent: yearData.진로활동.특기사항 || null,
        activityHours: yearData.진로활동.시간 || 0,
      });
    }
  }

  if (activities.length > 0) {
    await tx.studentActivity.createMany({ data: activities });
    console.log(`[Record] 창의적 체험활동 ${activities.length}건 저장 완료`);
  }
}

/**
 * 교과 성적 저장
 */
async function saveSubjectScores(tx, studentId, scores) {
  const data = [];

  // 카테고리 매핑
  const categoryMap = {
    '일반': 'general',
    '진로': 'career',
    '체육예술': 'arts_physical',
  };

  for (let year = 1; year <= 3; year++) {
    const yearKey = `${year}학년`;
    const yearData = scores[yearKey];

    if (!yearData) continue;

    for (const [categoryName, subjects] of Object.entries(yearData)) {
      const category = categoryMap[categoryName];
      if (!category) continue;

      for (const subject of subjects) {
        data.push({
          studentId,
          year,
          semester: subject.학기 || 1,
          subjectCategory: category,
          subjectName: subject.과목 || '',
          credits: subject.단위수 || 0,
          achievementLevel: subject.성취도 || null,
          gradeLevel: subject.석차등급 || null,
          rawScore: subject.원점수 || null,
          subjectAverage: subject.과목평균 || null,
          standardDeviation: subject.표준편차 || null,
          totalStudents: subject.수강자수 || null,
        });
      }
    }
  }

  if (data.length > 0) {
    await tx.studentSubjectScore.createMany({ data });
    console.log(`[Record] 교과 성적 ${data.length}건 저장 완료`);
  }
}

/**
 * 세부능력특기사항 저장
 */
async function saveSubjectPerformances(tx, studentId, ability) {
  const data = [];

  const categoryMap = {
    '일반': 'general',
    '진로': 'career',
    '체육예술': 'arts_physical',
  };

  for (const [yearNum, yearData] of Object.entries(ability)) {
    const year = parseInt(yearNum);

    for (const [categoryName, subjects] of Object.entries(yearData)) {
      const category = categoryMap[categoryName];
      if (!category) continue;

      for (const [subjectName, content] of Object.entries(subjects)) {
        if (content) {
          data.push({
            studentId,
            year,
            subjectCategory: category,
            subject: subjectName,
            performanceDetails: content,
          });
        }
      }
    }
  }

  if (data.length > 0) {
    await tx.studentSubjectPerformance.createMany({ data });
    console.log(`[Record] 세부능력특기사항 ${data.length}건 저장 완료`);
  }
}

/**
 * 독서활동 저장
 */
async function saveReadingRecords(tx, studentId, book) {
  const data = [];

  for (let year = 1; year <= 3; year++) {
    const yearKey = `${year}학년`;
    const yearBooks = book[yearKey];

    if (!yearBooks || !Array.isArray(yearBooks)) continue;

    for (const bookItem of yearBooks) {
      if (bookItem.도서명) {
        data.push({
          studentId,
          year,
          bookTitle: bookItem.도서명,
          author: bookItem.저자 || null,
          publisher: bookItem.출판사 || null,
        });
      }
    }
  }

  if (data.length > 0) {
    await tx.studentReadingRecord.createMany({ data });
    console.log(`[Record] 독서활동 ${data.length}건 저장 완료`);
  }
}

/**
 * 생활기록부 컨트롤러
 */
const recordController = {
  /**
   * 문서열람번호로 생활기록부 조회 및 데이터 추출
   * POST /api/v1/records/verify-pin
   */
  async verifyPin(req, res) {
    let downloadedFilePath = null;

    try {
      const { pinNo } = req.body;
      const userId = req.user?.userId;
      // 인증된 사용자의 이름 사용
      const submitterName = req.user?.name || req.user?.nickname;

      if (!pinNo) {
        return res.status(400).json({
          success: false,
          message: '문서열람번호가 필요합니다.'
        });
      }

      if (!submitterName) {
        return res.status(400).json({
          success: false,
          message: '사용자 이름 정보가 없습니다. 마이페이지에서 이름을 등록해주세요.'
        });
      }

      console.log('[Record] 문서열람번호로 증명서 조회:', { pinNo, submitterName });

      // 1. 증명서 목록 조회
      const listResult = await gov24Service.getCertificateListByPin(pinNo, submitterName);

      if (!listResult.success) {
        return res.status(400).json({
          success: false,
          message: listResult.message
        });
      }

      if (!listResult.data || listResult.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: '조회된 증명서가 없습니다. 문서열람번호와 이름을 확인해주세요.'
        });
      }

      console.log('[Record] 조회된 증명서 목록:', listResult.data.length, '개');

      // 2. 생활기록부 찾기 (증명서 종류로 필터링)
      const studentRecord = listResult.data.find(cert =>
        cert.docKndNm && (
          cert.docKndNm.includes('학교생활기록부') ||
          cert.docKndNm.includes('생활기록부') ||
          cert.docKndNm.includes('학생부')
        )
      );

      if (!studentRecord) {
        return res.status(404).json({
          success: false,
          message: '생활기록부를 찾을 수 없습니다. 다른 증명서가 조회되었습니다.',
          certificates: listResult.data.map(c => c.docKndNm)
        });
      }

      console.log('[Record] 생활기록부 발견:', studentRecord.docKndNm);

      // 3. 생활기록부 다운로드
      const downloadResult = await gov24Service.downloadCertificate({
        docId: studentRecord.docId,
        docPackageId: studentRecord.docPackageId,
        presentnEcdwAdres: studentRecord.presentnEcdwAdres
      }, userId);

      if (!downloadResult.success) {
        return res.status(500).json({
          success: false,
          message: '생활기록부 다운로드에 실패했습니다.'
        });
      }

      downloadedFilePath = downloadResult.filePath;
      console.log('[Record] 생활기록부 다운로드 완료:', downloadedFilePath);

      // 4. Python 스크립트로 데이터 추출
      console.log('[Record] 생활기록부 데이터 추출 시작...');
      const extractedData = await extractStudentRecord(downloadedFilePath);

      console.log('[Record] 데이터 추출 완료');

      // 5. 데이터베이스 저장 (전체 교체)
      console.log('[Record] 데이터베이스 저장 시작...');
      await saveStudentRecord(userId, extractedData);
      console.log('[Record] 데이터베이스 저장 완료');

      res.json({
        success: true,
        data: extractedData,
        message: '생활기록부를 성공적으로 불러왔습니다.'
      });
    } catch (error) {
      console.error('[Record] verifyPin error:', error);
      res.status(500).json({
        success: false,
        message: error.message || '서버 오류가 발생했습니다.'
      });
    } finally {
      // 다운로드한 파일 삭제
      if (downloadedFilePath && fs.existsSync(downloadedFilePath)) {
        try {
          fs.unlinkSync(downloadedFilePath);
          console.log('[Record] 임시 파일 삭제:', downloadedFilePath);
        } catch (unlinkError) {
          console.error('[Record] 임시 파일 삭제 실패:', unlinkError);
        }
      }
    }
  },

  /**
   * 증명서 다운로드 URL 요청
   * POST /api/v1/records/download-url
   */
  async getDownloadUrl(req, res) {
    try {
      const { docId, docPackageId, presentnEcdwAdres } = req.body;

      if (!docId || !docPackageId || !presentnEcdwAdres) {
        return res.status(400).json({
          success: false,
          message: '필수 문서 정보가 누락되었습니다.'
        });
      }

      const result = await gov24Service.getDownloadUrl({
        docId,
        docPackageId,
        presentnEcdwAdres
      });

      if (result.success) {
        res.json({
          success: true,
          downloadUrl: result.downloadUrl,
          message: result.message
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message
        });
      }
    } catch (error) {
      console.error('getDownloadUrl error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 증명서 다운로드 및 서버 저장
   * POST /api/v1/records/download
   */
  async downloadCertificate(req, res) {
    try {
      const userId = req.user?.id; // 인증된 사용자
      const { docId, docPackageId, presentnEcdwAdres } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: '로그인이 필요합니다.'
        });
      }

      if (!docId || !docPackageId || !presentnEcdwAdres) {
        return res.status(400).json({
          success: false,
          message: '필수 문서 정보가 누락되었습니다.'
        });
      }

      const result = await gov24Service.downloadCertificate({
        docId,
        docPackageId,
        presentnEcdwAdres
      }, userId);

      if (result.success) {
        res.json({
          success: true,
          filePath: result.filePath,
          filename: result.filename,
          message: result.message
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message
        });
      }
    } catch (error) {
      console.error('downloadCertificate error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  },

  /**
   * 학생 생활기록부 데이터 조회
   * GET /api/v1/records/:studentId
   */
  async getStudentRecords(req, res) {
    try {
      const { studentId } = req.params;

      const records = await prisma.studentRecord.findMany({
        where: { studentId: parseInt(studentId) },
        orderBy: [{ year: 'desc' }, { semester: 'desc' }]
      });

      // 관련 데이터도 함께 조회
      const [grades, activities, awards, certifications, subjects, performances, readings] = await Promise.all([
        prisma.studentGrade.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: { semester: 'desc' }
        }),
        prisma.studentActivity.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }, { semester: 'desc' }]
        }),
        prisma.studentAward.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }]
        }),
        prisma.studentCertification.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }]
        }),
        prisma.studentSubjectScore.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }, { semester: 'desc' }]
        }),
        prisma.studentSubjectPerformance.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }, { semester: 'desc' }]
        }),
        prisma.studentReadingRecord.findMany({
          where: { studentId: parseInt(studentId) },
          orderBy: [{ year: 'desc' }]
        })
      ]);

      res.json({
        success: true,
        data: {
          records,
          grades,
          activities,
          awards,
          certifications,
          subjects,
          performances,
          readings
        }
      });
    } catch (error) {
      console.error('getStudentRecords error:', error);
      res.status(500).json({
        success: false,
        message: '서버 오류가 발생했습니다.'
      });
    }
  }
};

module.exports = recordController;
