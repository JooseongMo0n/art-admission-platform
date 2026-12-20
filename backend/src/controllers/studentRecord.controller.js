/**
 * 생기부 관련 컨트롤러
 * PDF 업로드 및 데이터 추출
 */

const fs = require('fs');
const path = require('path');
const { extractStudentRecord } = require('../utils/pythonRunner');

// PDF 파일 시그니처 검증 (매직 바이트)
const PDF_MAGIC_BYTES = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2D]); // %PDF-

/**
 * 파일이 실제 PDF인지 시그니처로 검증
 * @param {string} filePath - 파일 경로
 * @returns {boolean}
 */
function isPdfFile(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buffer = Buffer.alloc(5);
    fs.readSync(fd, buffer, 0, 5, 0);
    fs.closeSync(fd);
    return buffer.equals(PDF_MAGIC_BYTES);
  } catch {
    return false;
  }
}

/**
 * 생기부 PDF 업로드 및 데이터 추출
 * POST /api/v1/student-record/upload
 */
exports.uploadAndExtract = async (req, res) => {
  let filePath = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'PDF 파일을 업로드해주세요.',
      });
    }

    filePath = req.file.path;

    // PDF 파일 시그니처 검증 (MIME 스푸핑 방지)
    if (!isPdfFile(filePath)) {
      // 검증 실패 시 즉시 파일 삭제
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 PDF 파일입니다.',
      });
    }

    console.log('[StudentRecord] Processing PDF:', filePath);

    // Python 스크립트로 PDF 추출
    const extractedData = await extractStudentRecord(filePath);

    console.log('[StudentRecord] Extraction complete');
    console.log('[StudentRecord] Scores structure:', JSON.stringify(extractedData?.scores, null, 2).substring(0, 500));

    res.json({
      success: true,
      message: '생기부 데이터 추출 성공',
      data: extractedData,
    });
  } catch (error) {
    console.error('[StudentRecord] Extract error:', error);
    res.status(500).json({
      success: false,
      message: error.message || '생기부 추출 중 오류가 발생했습니다.',
    });
  } finally {
    // 임시 파일 삭제
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log('[StudentRecord] Temp file deleted:', filePath);
      } catch (unlinkError) {
        console.error('[StudentRecord] Failed to delete temp file:', unlinkError);
      }
    }
  }
};
