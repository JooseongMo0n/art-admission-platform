const axios = require('axios');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * API 실행 로그를 파일에 기록 (개발 환경에서만)
 */
function writeApiLog(logMessage) {
  // 프로덕션 환경에서는 로그 작성 안 함
  if (process.env.NODE_ENV === 'production') {
    return;
  }

  const logDir = path.join(__dirname, '../../logs');
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  const logFile = path.join(logDir, 'gov24_api.log');
  fs.appendFileSync(logFile, logMessage + '\n', 'utf8');

  // 콘솔에도 출력
  console.log(logMessage);
}

/**
 * 정부24 전자증명서 API 서비스
 * 생활기록부 등 전자증명서 조회 및 다운로드
 */
class Gov24Service {
  constructor() {
    // 개발환경: testapi.dpaper.kr:444, 운영환경: api.dpaper.kr
    this.API_HOST = process.env.NODE_ENV === 'production'
      ? 'https://api.dpaper.kr'
      : 'https://testapi.dpaper.kr:444';
    this.API_PUBLIC_KEY = process.env.GOV24_API_PUBLIC_KEY;
    this.API_PRIVATE_KEY = process.env.GOV24_API_PRIVATE_KEY;
    this.API_UTLINSTT_CODE = process.env.GOV24_INSTITUTION_CODE;
    this.RECIPIENT_WALLET_ADDRESS = process.env.GOV24_WALLET_ADDRESS;
  }

  /**
   * API 요청에 필요한 해시 생성 (공개키 사용)
   */
  generateApiKeyHash(queryString) {
    return crypto
      .createHmac('sha256', this.API_PUBLIC_KEY)
      .update(queryString)
      .digest('base64');
  }

  /**
   * 문서열람번호로 증명서 목록 조회 (Java SDK wrapper 사용)
   * @param {string} pinNo - 문서열람번호 (6자리)
   * @param {string} submitterName - 제출자명
   * @returns {Promise<Object>} 조회 결과
   */
  async getCertificateListByPin(pinNo, submitterName) {
    const startTime = Date.now();
    try {
      writeApiLog('============================================================');
      writeApiLog(`[정부24 API 실행 로그] ${new Date().toISOString().replace('T', ' ').substring(0, 19)}`);
      writeApiLog('============================================================');
      writeApiLog('API명: 전자증명서 유통 목록 조회 (API 41)');
      writeApiLog('엔드포인트: POST /api/dist/v2.0/proofs/distribution');
      writeApiLog('요청 파라미터:');
      writeApiLog(`  - ecdwAdres: ${this.RECIPIENT_WALLET_ADDRESS}`);
      writeApiLog(`  - pinNo: ${pinNo}`);
      writeApiLog(`  - presentnNm: ${submitterName}`);
      writeApiLog(`  - dbxStatsCode: 0`);

      const javaWrapperDir = path.join(__dirname, '../../java-wrapper');
      const libPath = path.join(__dirname, '../../../docs/gov24/API_SDK-2.0.1.0_b/API_SDK/ecid_api_sdk_example_v2/lib/*');

      const command = `cd "${javaWrapperDir}" && java -cp ".:${libPath}" Gov24Wrapper list "${this.API_HOST}" "${this.API_PUBLIC_KEY}" "${this.API_PRIVATE_KEY}" "${this.API_UTLINSTT_CODE}" "${this.RECIPIENT_WALLET_ADDRESS}" "${pinNo}" "${submitterName}" 2>/dev/null`;

      const output = execSync(command, {
        encoding: 'utf8',
        timeout: 30000,
        maxBuffer: 10 * 1024 * 1024 // 10MB
      });

      const firstLine = output.split('\n')[0];
      const result = JSON.parse(firstLine);

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
      writeApiLog('응답 코드: ' + (result.rspnsCode || (result.success ? '100' : '500')));
      writeApiLog('응답 메시지: ' + (result.rspnsMssage || (result.success ? 'Success!' : 'Failed')));
      writeApiLog(`처리 시간: ${elapsed}초`);
      writeApiLog(`조회된 증명서 수: ${result.data?.length || 0}개`);
      writeApiLog('상태: 성공');
      writeApiLog('============================================================\n');

      return result;

    } catch (error) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
      writeApiLog('응답 코드: 500');
      writeApiLog('응답 메시지: ' + error.message);
      writeApiLog(`처리 시간: ${elapsed}초`);
      writeApiLog('상태: 실패');
      writeApiLog('에러 상세: ' + error.message);
      writeApiLog('============================================================\n');

      // Java 실행 에러인 경우 stdout 파싱 시도
      if (error.stdout) {
        try {
          const firstLine = error.stdout.toString().split('\n')[0];
          return JSON.parse(firstLine);
        } catch (parseError) {
          console.error('[Gov24] JSON 파싱 실패:', error.stdout);
        }
      }

      return {
        success: false,
        data: null,
        message: error.message || '증명서 조회에 실패했습니다.'
      };
    }
  }

  /**
   * 전자증명서 다운로드 (Java SDK wrapper 사용)
   * @param {Object} docInfo - 문서 정보
   * @param {string} userId - 사용자 ID
   * @returns {Promise<Object>} 다운로드 결과
   */
  async downloadCertificate(docInfo, userId) {
    const startTime = Date.now();
    try {
      writeApiLog('============================================================');
      writeApiLog(`[정부24 API 실행 로그] ${new Date().toISOString().replace('T', ' ').substring(0, 19)}`);
      writeApiLog('============================================================');
      writeApiLog('API명: 전자증명서 다운로드 (API 33)');
      writeApiLog('엔드포인트: POST /api/issue/v2.0/proof/download');
      writeApiLog('요청 파라미터:');
      writeApiLog(`  - docId: ${docInfo.docId}`);
      writeApiLog(`  - docPackageId: ${docInfo.docPackageId}`);
      writeApiLog(`  - presentnEcdwAdres: ${docInfo.presentnEcdwAdres}`);
      writeApiLog(`  - receptEcdwAdres: ${this.RECIPIENT_WALLET_ADDRESS}`);
      writeApiLog(`  - userId: ${userId}`);

      // 저장 디렉토리 생성
      const uploadDir = path.join(__dirname, '../../uploads/certificates', userId);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const timestamp = Date.now();
      const filename = `certificate_${docInfo.docId}_${timestamp}.pdf`;
      const outputPath = path.join(uploadDir, filename);

      const javaWrapperDir = path.join(__dirname, '../../java-wrapper');
      const libPath = path.join(__dirname, '../../../docs/gov24/API_SDK-2.0.1.0_b/API_SDK/ecid_api_sdk_example_v2/lib/*');

      const command = `cd "${javaWrapperDir}" && java -cp ".:${libPath}" Gov24Wrapper download "${this.API_HOST}" "${this.API_PUBLIC_KEY}" "${this.API_PRIVATE_KEY}" "${this.API_UTLINSTT_CODE}" "${this.RECIPIENT_WALLET_ADDRESS}" "${docInfo.docId}" "${docInfo.docPackageId}" "${docInfo.presentnEcdwAdres}" "${outputPath}" 2>/dev/null`;

      const output = execSync(command, {
        encoding: 'utf8',
        timeout: 60000,
        maxBuffer: 10 * 1024 * 1024
      });

      const firstLine = output.split('\n')[0];
      const result = JSON.parse(firstLine);

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
      const fileSize = fs.existsSync(outputPath) ? (fs.statSync(outputPath).size / 1024).toFixed(2) : 0;

      writeApiLog('응답 코드: ' + (result.rspnsCode || (result.success ? '100' : '500')));
      writeApiLog('응답 메시지: ' + (result.rspnsMssage || (result.success ? 'Success!' : 'Failed')));
      writeApiLog(`처리 시간: ${elapsed}초`);
      writeApiLog(`저장 파일: ${filename}`);
      writeApiLog(`파일 크기: ${fileSize} KB`);
      writeApiLog('상태: 성공');
      writeApiLog('============================================================\n');

      return {
        ...result,
        filename: filename
      };

    } catch (error) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
      writeApiLog('응답 코드: 500');
      writeApiLog('응답 메시지: ' + error.message);
      writeApiLog(`처리 시간: ${elapsed}초`);
      writeApiLog('상태: 실패');
      writeApiLog('에러 상세: ' + error.message);
      writeApiLog('============================================================\n');

      if (error.stdout) {
        try {
          const firstLine = error.stdout.toString().split('\n')[0];
          return JSON.parse(firstLine);
        } catch (parseError) {
          console.error('[Gov24] JSON 파싱 실패:', error.stdout);
        }
      }

      return {
        success: false,
        filePath: null,
        message: error.message || '다운로드에 실패했습니다.'
      };
    }
  }

  /**
   * 전자증명서 다운로드 URL 요청
   * @param {Object} docInfo - 문서 정보
   * @returns {Promise<Object>} 다운로드 URL
   */
  async getDownloadUrl(docInfo) {
    const API_PATH = '/api/issue/v2.0/proof/download/url';

    const params = new URLSearchParams({
      presentnEcdwAdres: docInfo.presentnEcdwAdres,
      docId: docInfo.docId,
      receptEcdwAdres: this.RECIPIENT_WALLET_ADDRESS,
      docPackageId: docInfo.docPackageId,
    });

    const queryString = params.toString();
    const apiKeyHashcd = this.generateApiKeyHash(queryString);

    const headers = {
      apiKeyHashcd: apiKeyHashcd,
      apiUtlInsttCode: this.API_UTLINSTT_CODE,
    };

    const requestUrl = `${this.API_HOST}${API_PATH}?${queryString}`;

    try {
      const response = await axios.get(requestUrl, { headers });

      if (response.data.rspnsCode === '100') {
        return {
          success: true,
          downloadUrl: response.data.downloadUrl,
          message: '다운로드 URL 발급 성공'
        };
      } else {
        return {
          success: false,
          downloadUrl: null,
          message: response.data.rspnsMssage || 'URL 발급 실패'
        };
      }
    } catch (error) {
      console.error('Gov24 Download URL Error:', error.message);
      return {
        success: false,
        downloadUrl: null,
        message: error.response?.data?.rspnsMssage || error.message
      };
    }
  }

}

module.exports = new Gov24Service();
