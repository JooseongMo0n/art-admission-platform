/**
 * JSON에서 Cutline 시드 (Production용)
 * 미리 추출된 JSON 파일에서 DB에 저장
 *
 * ※ PDF 추출은 extract-admission-pdfs.js 사용 (개발용, Claude CLI 필요)
 *
 * 사용법:
 *   node scripts/seed-cutlines-from-pdf.js              # 전체 JSON 처리
 *   node scripts/seed-cutlines-from-pdf.js --file 협성대 # 특정 파일만
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { saveAdmissionResults } = require('../src/services/admissionResult.service');

const JSON_DIR = path.join(__dirname, '../../docs/admission-pdfs');

async function seedFromJSON(targetFile = null) {
  console.log('='.repeat(60));
  console.log('📥 JSON → DB 시드');
  console.log('='.repeat(60));
  console.log(`JSON 폴더: ${JSON_DIR}\n`);

  const files = fs.readdirSync(JSON_DIR)
    .filter(f => f.endsWith('.json') && !f.includes('extracted'))
    .filter(f => !targetFile || f.toLowerCase().includes(targetFile.toLowerCase()));

  console.log(`처리할 JSON: ${files.length}개\n`);

  const results = { success: [], failed: [] };

  for (const file of files) {
    const filePath = path.join(JSON_DIR, file);

    console.log(`\n📄 ${file}`);

    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const datasets = Array.isArray(data) ? data : [data];
      const totalRecords = datasets.reduce((s, d) => s + (d.results?.length || 0), 0);

      for (const dataset of datasets) {
        const saveResult = await saveAdmissionResults(dataset);
        if (saveResult.success) {
          console.log(`   💾 ${dataset.admissionCategory || '기타'}: +${saveResult.created} / ↻${saveResult.updated}`);
        } else {
          console.log(`   ❌ 저장 실패: ${saveResult.error}`);
        }
      }

      results.success.push({ file, records: totalRecords });

    } catch (err) {
      console.log(`   ❌ 오류: ${err.message}`);
      results.failed.push({ file, error: err.message });
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 결과');
  console.log('='.repeat(60));
  console.log(`✅ 성공: ${results.success.length}개`);
  console.log(`❌ 실패: ${results.failed.length}개`);
}

const args = process.argv.slice(2);
const fileIdx = args.indexOf('--file');
const targetFile = fileIdx !== -1 ? args[fileIdx + 1] : null;

seedFromJSON(targetFile)
  .then(() => process.exit(0))
  .catch(err => {
    console.error('오류:', err);
    process.exit(1);
  });
