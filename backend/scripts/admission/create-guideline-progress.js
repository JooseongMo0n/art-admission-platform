const fs = require('fs');
const path = require('path');

// seed-universities.js에서 대학 목록 가져오기
const seedPath = path.join(__dirname, '../seed/seed-universities.js');
const seedContent = fs.readFileSync(seedPath, 'utf8');

// 대학명만 추출 (artUniversityDict의 키들)
const univNames = [];
const regex = /"([^"]+)":\s*\[/g;
let m;
while ((m = regex.exec(seedContent)) !== null) {
  const name = m[1];
  // 대학명만 (학과명 제외)
  if (name && (name.includes('대학') || name.endsWith('대'))) {
    univNames.push(name);
  }
}

// 중복 제거 및 정렬
const uniqueUnivs = [...new Set(univNames)].sort((a, b) => a.localeCompare(b, 'ko'));

// docs/guidelines 폴더의 PDF 파일 확인 (수시 기준)
const guidelinesDir = path.join(__dirname, '../../../docs/guidelines');
const existingPdfs = new Set();

if (fs.existsSync(guidelinesDir)) {
  fs.readdirSync(guidelinesDir).forEach(file => {
    // macOS NFD → NFC 정규화
    const normalizedFile = file.normalize('NFC');
    if (normalizedFile.endsWith('_수시.pdf')) {
      // 파일명에서 대학명 추출 (예: 가천대학교_수시.pdf → 가천대학교)
      const univName = normalizedFile.replace('_수시.pdf', '');
      existingPdfs.add(univName);
    }
  });
}

// extracted 폴더의 JSON 파일 확인 (수시 기준)
const extractedDir = path.join(guidelinesDir, 'extracted');
const extractedJsons = new Set();

if (fs.existsSync(extractedDir)) {
  fs.readdirSync(extractedDir).forEach(file => {
    const normalizedFile = file.normalize('NFC');
    if (normalizedFile.endsWith('_수시.json')) {
      const univName = normalizedFile.replace('_수시.json', '');
      extractedJsons.add(univName);
    }
  });
}

// 마크다운 생성
let md = `# 모집요강 PDF 추출 진행 현황

총 대학 수: ${uniqueUnivs.length}개
PDF 확보: ${existingPdfs.size}개
추출 완료: ${extractedJsons.size}개

## 상태 표시
- [x] 추출 완료 (JSON 생성됨)
- [-] PDF 있음 (추출 대기)
- [ ] PDF 없음

---

`;

uniqueUnivs.forEach(univ => {
  const hasPdf = existingPdfs.has(univ);
  const hasJson = extractedJsons.has(univ);

  let status;
  if (hasJson) {
    status = '[x]';
  } else if (hasPdf) {
    status = '[-]';
  } else {
    status = '[ ]';
  }

  md += `- ${status} ${univ}\n`;
});

// 파일 저장
const outputPath = path.join(__dirname, 'guideline-progress.md');
fs.writeFileSync(outputPath, md);

console.log(`생성 완료: ${outputPath}`);
console.log(`\n총 대학 수: ${uniqueUnivs.length}개`);
console.log(`PDF 확보: ${existingPdfs.size}개`);
console.log(`추출 완료: ${extractedJsons.size}개`);
