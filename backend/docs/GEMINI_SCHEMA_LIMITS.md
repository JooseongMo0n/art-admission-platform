# Gemini 3 Pro API - 스키마 제한 사항

## 문제 발견 일자
2026-01-24

## 문제 요약
Gemini 3 Pro Preview API에서 `responseSchema`를 사용한 구조화된 JSON 출력 시, 복잡한 중첩 스키마가 있으면 **약 12개 top-level 속성** 제한이 있음.

## 상세 분석

### 테스트 결과

| 테스트 케이스 | 속성 수 | 바이트 | 결과 |
|-------------|--------|-------|------|
| 3 복잡 + 9 단순 | 12 | 11,417 | ✅ OK |
| 3 복잡 + 10 단순 | 13 | 11,733 | ❌ FAIL |
| 27 단순 (복잡 제외) | 27 | 8,210 | ✅ OK |
| 250 단순 문자열 | 250 | 7,825 | ✅ OK |
| 깊은 중첩 6단계 (단일) | 1 | ~500 | ✅ OK |

### 핵심 발견

1. **제한은 바이트 크기가 아님** - 8KB가 실패하고 11KB가 성공하는 경우 있음
2. **제한은 단순 속성 개수가 아님** - 250개 단순 속성도 작동함
3. **제한은 복잡도 + 속성 수 조합** - 깊은 중첩(depth 4+)이 있을 때 ~12개 속성 제한

### 복잡한 속성의 정의

우리 스키마에서 "복잡한" 속성:
- `autonomousActivityAnalysis`: 49개 중첩 필드, depth 4
- `clubActivityAnalysis`: 59개 중첩 필드, depth 5
- `careerActivityAnalysis`: 56개 중첩 필드, depth 6

## 해결책

### 스키마 청크 분할

```javascript
/**
 * 스키마를 청크로 분할 (Gemini 3 Pro 제한 우회)
 */
function splitSchemaIntoChunks(schema) {
  if (!schema || !schema.properties) {
    return [schema];
  }

  const props = Object.keys(schema.properties);

  // 12개 이하면 분할 불필요
  if (props.length <= 12) {
    return [schema];
  }

  const chunks = [];

  // Chunk 1: 처음 12개 (복잡한 속성 포함)
  const chunk1 = {
    type: 'object',
    properties: {},
    required: []
  };
  for (const prop of props.slice(0, 12)) {
    chunk1.properties[prop] = schema.properties[prop];
    if (schema.required?.includes(prop)) chunk1.required.push(prop);
  }
  chunks.push(chunk1);

  // 나머지: 10개씩 분할
  const remaining = props.slice(12);
  for (let i = 0; i < remaining.length; i += 10) {
    const chunk = { type: 'object', properties: {}, required: [] };
    for (const prop of remaining.slice(i, i + 10)) {
      chunk.properties[prop] = schema.properties[prop];
      if (schema.required?.includes(prop)) chunk.required.push(prop);
    }
    chunks.push(chunk);
  }

  return chunks;
}
```

### 병렬 API 호출 및 결과 병합

```javascript
// 청크별로 병렬 호출
const results = await Promise.all(
  chunks.map(chunk => model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: chunk
    }
  }))
);

// 결과 병합
const merged = {};
for (const result of results) {
  Object.assign(merged, JSON.parse(result.response.text()));
}
```

## 적용된 파일

- `backend/src/services/aiAnalysis.service.js`
  - `splitSchemaIntoChunks()` 함수 추가
  - `callGeminiWithChunkedSchema()` 함수 추가
  - `runComprehensiveEvaluation()` 수정

## 주의사항

1. **청크당 최대 12개 속성** 유지 (복잡한 중첩이 있을 때)
2. **복잡한 속성은 첫 번째 청크에** 포함시켜야 함
3. **프롬프트에 청크별 지시 추가** 필요 (특정 필드만 생성하도록)

## 에러 메시지

Gemini API가 이 제한을 초과하면:
```json
{
  "error": {
    "code": 400,
    "message": "Request contains an invalid argument.",
    "status": "INVALID_ARGUMENT"
  }
}
```

이 에러가 발생하면 스키마 복잡도/크기를 확인하세요.

## 관련 테스트 스크립트

- `temp/test-gemini-*.js` - 다양한 제한 테스트
- `temp/test-chunked-api.js` - 청크 분할 테스트

## 참고

- Gemini 공식 문서에는 이 제한이 명시되어 있지 않음
- 경험적으로 발견된 제한이므로 향후 API 업데이트로 변경될 수 있음
