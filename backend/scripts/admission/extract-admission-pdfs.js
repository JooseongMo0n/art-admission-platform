/**
 * PDF → JSON 추출 스크립트 (개발용)
 * Claude CLI로 PDF에서 입시결과를 추출하여 JSON 파일로 저장
 *
 * 사용법:
 *   node scripts/extract-admission-pdfs.js                 # 전체
 *   node scripts/extract-admission-pdfs.js --file 협성대   # 특정 파일
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { processAdmissionPDF } = require('../src/services/admissionResult.service');

const PDF_DIR = path.join(__dirname, '../../docs/admission-pdfs');

const NAME_MAP = {
  '협성대': '협성대학교',
  '인천가톨릭대': '인천가톨릭대학교',
  '한국공학대': '한국공학대학교',
  '순천향대': '순천향대학교',
  '원광대': '원광대학교',
  '중앙대': '중앙대학교',
  '동국대(WISE)': '동국대학교(WISE캠퍼스)',
  '유원대': '유원대학교',
  '한국성서대': '한국성서대학교',
  '홍익대': '홍익대학교',
  '국민대': '국민대학교',
  '건국대': '건국대학교',
  '서울대': '서울대학교',
};

function extractUniversityName(filename) {
  const match = filename.match(/^(.+?)_\d{4}/);
  if (!match) return null;
  const shortName = match[1];
  return NAME_MAP[shortName] || (shortName.endsWith('대') ? shortName + '학교' : shortName);
}

async function extractPDFs(targetFile = null) {
  console.log('='.repeat(60));
  console.log('📄 PDF → JSON 추출 (Claude CLI)');
  console.log('='.repeat(60));

  const files = fs.readdirSync(PDF_DIR)
    .filter(f => f.endsWith('.pdf'))
    .filter(f => !targetFile || f.toLowerCase().includes(targetFile.toLowerCase()));

  console.log(`처리할 PDF: ${files.length}개\n`);

  for (const file of files) {
    const filePath = path.join(PDF_DIR, file);
    const jsonPath = filePath.replace('.pdf', '.json');
    const universityName = extractUniversityName(file);

    console.log(`\n📄 ${file}`);
    console.log(`   대학: ${universityName}`);

    // 이미 JSON 있으면 스킵
    if (fs.existsSync(jsonPath)) {
      console.log('   ⏭️  JSON 이미 존재 - 건너뜀');
      continue;
    }

    try {
      console.log('   🤖 Claude CLI로 추출 중...');
      const result = await processAdmissionPDF(filePath, universityName);

      if (result.success) {
        fs.writeFileSync(jsonPath, JSON.stringify(result.data, null, 2), 'utf-8');
        const count = result.data.reduce((s, d) => s + (d.results?.length || 0), 0);
        console.log(`   ✅ 저장: ${path.basename(jsonPath)} (${count}건)`);
      } else {
        console.log(`   ❌ 실패: ${result.error}`);
      }
    } catch (err) {
      console.log(`   ❌ 오류: ${err.message}`);
    }
  }

  console.log('\n완료!');
}

const args = process.argv.slice(2);
const fileIdx = args.indexOf('--file');
const targetFile = fileIdx !== -1 ? args[fileIdx + 1] : null;

extractPDFs(targetFile);
