/**
 * 전체 입시결과 추출 스크립트 (Anthropic API 사용)
 *
 * 사용법:
 *   node extract-all-cutlines.js <csvType>
 *
 * csvType: 수시_학생부, 수시_실기, 정시_가군, 정시_나군, 정시_다군
 */
import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const anthropic = new Anthropic();

// CSV 파일 위치: ai/resources/
const RESOURCES_DIR = path.join(__dirname, '../../ai/resources');
const CSV_FILES = {
  '수시_실기': path.join(RESOURCES_DIR, '수시_실기.csv'),
  '수시_학생부': path.join(RESOURCES_DIR, '수시_학생부.csv'),
  '정시_가군': path.join(RESOURCES_DIR, '정시_가군.csv'),
  '정시_나군': path.join(RESOURCES_DIR, '정시_나군.csv'),
  '정시_다군': path.join(RESOURCES_DIR, '정시_다군.csv'),
};

const PDF_DIR = path.join(__dirname, '../../../docs/admission-pdfs');

/**
 * 대학별 파일 찾기
 */
function findUniversityFile(universityName, type) {
  const files = fs.readdirSync(PDF_DIR);
  const keyword = type.startsWith('수시') ? '수시' : '정시';
  const univVariants = [universityName, universityName + '학교', universityName.replace('대', '대학교')];

  // 정확한 매칭 먼저
  let matched = files.filter(f =>
    univVariants.some(v => f.includes(v)) &&
    f.includes(keyword) &&
    (f.endsWith('.pdf') || f.endsWith('.jpg') || f.endsWith('.png'))
  );

  // 없으면 통합 파일 찾기
  if (matched.length === 0) {
    matched = files.filter(f =>
      univVariants.some(v => f.includes(v)) &&
      (f.includes('입시결과') || f.includes('전형결과')) &&
      (f.endsWith('.pdf') || f.endsWith('.jpg') || f.endsWith('.png'))
    );
  }

  return matched.length > 0 ? path.join(PDF_DIR, matched[0]) : null;
}

/**
 * Claude API로 데이터 추출
 */
async function extractWithClaude(filePath, universityName, targets, csvType) {
  const isJungsi = csvType.startsWith('정시');
  const targetList = targets.map(t => `- ${t.전형명}_${t.학과}`).join('\n');

  const fileBuffer = fs.readFileSync(filePath);
  const base64Data = fileBuffer.toString('base64');
  const ext = path.extname(filePath).toLowerCase();

  let mediaType;
  if (ext === '.pdf') mediaType = 'application/pdf';
  else if (ext === '.jpg' || ext === '.jpeg') mediaType = 'image/jpeg';
  else if (ext === '.png') mediaType = 'image/png';
  else throw new Error(`지원하지 않는 파일 형식: ${ext}`);

  const prompt = isJungsi
    ? `이 문서는 ${universityName}의 정시 입시결과입니다.

다음 전형/학과의 데이터를 추출해주세요:
${targetList}

JSON 형식으로만 출력:
{
  "전형명_학과": {
    "경쟁률": 숫자 또는 null,
    "합격선": { "최고": 숫자, "평균": 숫자, "최저": 숫자 },
    "영어등급": 숫자 또는 null
  }
}

주의:
- 경쟁률 "3.5:1"은 3.5로 변환
- 없는 값은 null
- JSON만 출력, 다른 텍스트 없이`
    : `이 문서는 ${universityName}의 수시 입시결과입니다.

다음 전형/학과의 데이터를 추출해주세요:
${targetList}

JSON 형식으로만 출력:
{
  "전형명_학과": {
    "경쟁률": 숫자 또는 null,
    "합격선": { "최고": 숫자, "평균": 숫자, "최저": 숫자 }
  }
}

주의:
- 경쟁률 "3.5:1"은 3.5로 변환
- 합격선은 내신등급 (낮을수록 좋음)
- 없는 값은 null
- JSON만 출력, 다른 텍스트 없이`;

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 4096,
    messages: [{
      role: 'user',
      content: [
        {
          type: ext === '.pdf' ? 'document' : 'image',
          source: {
            type: 'base64',
            media_type: mediaType,
            data: base64Data
          }
        },
        { type: 'text', text: prompt }
      ]
    }]
  });

  const text = response.content[0].text;

  // JSON 추출
  let jsonText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const jsonStart = jsonText.indexOf('{');
  const jsonEnd = jsonText.lastIndexOf('}');
  if (jsonStart !== -1 && jsonEnd !== -1) {
    jsonText = jsonText.substring(jsonStart, jsonEnd + 1);
  }

  return {
    data: JSON.parse(jsonText),
    tokensUsed: response.usage.input_tokens + response.usage.output_tokens
  };
}

/**
 * CSV에서 대학별 타겟 조회
 */
function getUniversityTargets(universityName, csvType) {
  const csvPath = CSV_FILES[csvType];
  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true
  });

  const isJungsi = csvType.startsWith('정시');
  const filtered = records.filter(r => r['대학'] === universityName);

  return filtered.map(r => ({
    전형명: isJungsi ? r['학교별 전형명'] : r['전형명'],
    학과: isJungsi ? r['학과'] : r['모집단위'],
  }));
}

/**
 * CSV 업데이트
 */
function updateCsv(csvType, universityName, extractedData) {
  const csvPath = CSV_FILES[csvType];
  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true
  });

  const isJungsi = csvType.startsWith('정시');
  let updatedCount = 0;

  for (const record of records) {
    if (record['대학'] !== universityName) continue;

    const 전형명 = isJungsi ? record['학교별 전형명'] : record['전형명'];
    const 학과 = isJungsi ? record['학과'] : record['모집단위'];
    const key = `${전형명}_${학과}`;

    if (extractedData[key]) {
      const data = extractedData[key];
      record['경쟁률'] = data.경쟁률 ?? '';
      record['합격선_최고'] = data.합격선?.최고 ?? '';
      record['합격선_평균'] = data.합격선?.평균 ?? '';
      record['합격선_최저'] = data.합격선?.최저 ?? '';
      if (isJungsi) {
        record['영어등급'] = data.영어등급 ?? '';
      }
      updatedCount++;
    }
  }

  // 컬럼 정리
  const columns = Object.keys(records[0]);
  if (!columns.includes('경쟁률')) columns.push('경쟁률');
  if (!columns.includes('합격선_최고')) columns.push('합격선_최고');
  if (!columns.includes('합격선_평균')) columns.push('합격선_평균');
  if (!columns.includes('합격선_최저')) columns.push('합격선_최저');
  if (isJungsi && !columns.includes('영어등급')) columns.push('영어등급');

  const output = stringify(records, { header: true, columns });
  fs.writeFileSync(csvPath, output, 'utf-8');

  return updatedCount;
}

/**
 * 메인 실행
 */
async function main() {
  const csvType = process.argv[2];

  if (!csvType || !CSV_FILES[csvType]) {
    console.log(`
사용법: ANTHROPIC_API_KEY=sk-xxx node extract-all-cutlines.js <csvType>

csvType 옵션:
  - 수시_실기
  - 수시_학생부
  - 정시_가군
  - 정시_나군
  - 정시_다군
`);
    process.exit(1);
  }

  console.log(`\n=== ${csvType} 입시결과 추출 시작 ===\n`);

  // CSV에서 대학 목록 추출
  const csvPath = CSV_FILES[csvType];
  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: true,
    relax_column_count: true
  });

  const universities = [...new Set(records.map(r => r['대학']))];
  console.log(`총 ${universities.length}개 대학 처리 예정\n`);

  let totalTokens = 0;
  let successCount = 0;
  let skipCount = 0;

  for (const univ of universities) {
    const filePath = findUniversityFile(univ, csvType);

    if (!filePath) {
      console.log(`[SKIP] ${univ} - 파일 없음`);
      skipCount++;
      continue;
    }

    const targets = getUniversityTargets(univ, csvType);
    if (targets.length === 0) {
      console.log(`[SKIP] ${univ} - 타겟 없음`);
      skipCount++;
      continue;
    }

    try {
      console.log(`[처리중] ${univ} (${targets.length}개 학과)...`);

      const result = await extractWithClaude(filePath, univ, targets, csvType);
      const updatedCount = updateCsv(csvType, univ, result.data);

      totalTokens += result.tokensUsed;
      successCount++;

      console.log(`  ✓ ${updatedCount}개 업데이트, ${result.tokensUsed} 토큰 사용`);

      // API 레이트 리밋 방지
      await new Promise(r => setTimeout(r, 1000));
    } catch (err) {
      console.log(`  ✗ 오류: ${err.message}`);
    }
  }

  console.log(`\n=== 완료 ===`);
  console.log(`성공: ${successCount}개 대학`);
  console.log(`스킵: ${skipCount}개 대학`);
  console.log(`총 토큰: ${totalTokens}`);
}

main().catch(console.error);
