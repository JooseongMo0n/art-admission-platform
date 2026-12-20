/**
 * Python 스크립트 실행 유틸리티
 * 생기부 PDF 추출을 위한 Python 스크립트 실행
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

/**
 * 생기부 PDF에서 데이터 추출
 * Python에서 JSON 파일로 저장 → Node.js에서 파일 읽기 (인코딩 깨짐 방지)
 * @param {string} pdfPath - PDF 파일 절대 경로
 * @returns {Promise<object>} 추출된 데이터
 */
async function extractStudentRecord(pdfPath) {
  return new Promise((resolve, reject) => {
    const scriptDir = path.join(__dirname, '../../ai/schoolRecordExtract');
    // 새로운 pdfplumber 기반 추출기 사용
    const scriptPath = path.join(scriptDir, 'main_v2.py');

    // 가상환경의 Python 사용
    const venvPython = path.join(scriptDir, 'venv/bin/python');
    const pythonCommand = require('fs').existsSync(venvPython)
      ? venvPython
      : (process.platform === 'win32' ? 'python' : 'python3');

    const pythonProcess = spawn(pythonCommand, [scriptPath, pdfPath], {
      cwd: scriptDir,
    });

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', async (code) => {
      console.log('[PythonRunner] Process exited with code:', code);
      console.log('[PythonRunner] stdout:', stdout);
      console.log('[PythonRunner] stderr:', stderr);

      // stdout에서 JSON 파일 경로 추출 (마지막 줄이 파일 경로)
      const lines = stdout.trim().split('\n');
      const jsonFilePath = lines[lines.length - 1].trim();

      if (!jsonFilePath || !jsonFilePath.endsWith('.json')) {
        console.error('[PythonRunner] Invalid output path:', jsonFilePath);
        console.error('[PythonRunner] Full stdout:', stdout);
        console.error('[PythonRunner] stderr:', stderr);
        reject(new Error(stderr || '생기부 PDF 추출 중 오류가 발생했습니다.'));
        return;
      }

      try {
        // JSON 파일 읽기 (UTF-8)
        const jsonContent = await fs.readFile(jsonFilePath, 'utf-8');
        const result = JSON.parse(jsonContent);

        // 임시 파일 삭제
        await fs.unlink(jsonFilePath).catch(() => {});

        if (result.success) {
          resolve(result.data);
        } else {
          reject(new Error(result.error || '생기부 추출 실패'));
        }
      } catch (parseError) {
        console.error('[PythonRunner] JSON read/parse error:', parseError);
        console.error('[PythonRunner] jsonFilePath:', jsonFilePath);
        reject(new Error('생기부 추출 결과 파싱 실패'));
      }
    });

    pythonProcess.on('error', (err) => {
      console.error('[PythonRunner] Process error:', err);
      reject(new Error('Python 실행 오류: ' + err.message));
    });
  });
}

module.exports = {
  extractStudentRecord,
};
