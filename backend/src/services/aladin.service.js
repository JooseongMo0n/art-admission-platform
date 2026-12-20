/**
 * 알라딘 도서 검색 API 서비스
 * AI가 추천한 도서가 실제로 존재하는지 검증하는 용도
 *
 * API 문서: https://blog.aladin.co.kr/openapi/5353290
 * TTB 키 발급: https://www.aladin.co.kr/ttb/wblog_manage.aspx
 */

const axios = require('axios');

const ALADIN_API_URL = 'http://www.aladin.co.kr/ttb/api/ItemSearch.aspx';
const TTB_KEY = process.env.ALADIN_TTB_KEY;

/**
 * 알라딘 API로 도서 검색
 * @param {string} query - 검색어 (도서 제목)
 * @param {string} queryType - 검색 타입 (Title, Author, Publisher)
 * @returns {Promise<Array>} 검색 결과 배열
 */
async function searchBooks(query, queryType = 'Title') {
  if (!TTB_KEY) {
    console.warn('[Aladin] TTB_KEY가 설정되지 않았습니다. 도서 검증을 건너뜁니다.');
    return null;
  }

  try {
    const params = {
      ttbkey: TTB_KEY,
      Query: query,
      QueryType: queryType,
      MaxResults: 5,
      start: 1,
      SearchTarget: 'Book',
      output: 'js',  // JSON 형식
      Version: '20131101'
    };

    const response = await axios.get(ALADIN_API_URL, {
      params,
      timeout: 5000
    });

    // 알라딘 API는 JSONP 형식으로 반환하므로 파싱 필요
    let data = response.data;

    // JSONP 응답 처리 (function(...) 형태일 경우)
    if (typeof data === 'string') {
      // "callback({...})" 형태에서 JSON 추출
      const match = data.match(/\{[\s\S]*\}/);
      if (match) {
        data = JSON.parse(match[0]);
      }
    }

    return data.item || [];
  } catch (error) {
    console.error('[Aladin] 검색 오류:', error.message);
    return [];
  }
}

/**
 * 도서 제목으로 정확한 도서 정보 찾기
 * @param {string} title - 도서 제목
 * @param {string} author - 저자명 (선택, 정확도 향상용)
 * @returns {Promise<Object|null>} 찾은 도서 정보 또는 null
 */
async function findBook(title, author = '') {
  const results = await searchBooks(title, 'Title');

  if (!results || results.length === 0) {
    return null;
  }

  // 저자명이 있으면 저자 매칭 시도
  if (author) {
    const authorMatch = results.find(book =>
      book.author && book.author.includes(author.replace(' 저', '').trim())
    );
    if (authorMatch) {
      return formatBookData(authorMatch);
    }
  }

  // 제목이 가장 유사한 첫 번째 결과 반환
  return formatBookData(results[0]);
}

/**
 * 알라딘 API 응답을 표준 형식으로 변환
 */
function formatBookData(aladinBook) {
  return {
    title: aladinBook.title?.replace(/ - .*$/, '') || '',  // 부제목 제거
    author: aladinBook.author?.replace(/\s*\(지은이\).*$/, '') || '',
    publisher: aladinBook.publisher || '',
    cover: aladinBook.cover || '',
    link: aladinBook.link || '',
    isbn: aladinBook.isbn13 || aladinBook.isbn || '',
    description: aladinBook.description || '',
    verified: true
  };
}

/**
 * AI가 생성한 도서 목록을 검증하고 실제 도서 정보로 대체
 * @param {Array} aiBooks - AI가 생성한 도서 목록 [{title, author, publisher}, ...]
 * @returns {Promise<Array>} 검증된 도서 목록
 */
async function verifyBooks(aiBooks, contextKeyword = '') {
  if (!TTB_KEY) {
    console.warn('[Aladin] TTB_KEY 없음 - AI 생성 도서를 그대로 반환');
    return aiBooks.map(book => ({
      ...book,
      title: book.title || (book.author ? `${book.author} 관련 서적` : '제목 미확인'),
      verified: false
    }));
  }

  const verifiedBooks = [];

  for (const aiBook of aiBooks) {
    try {
      const hasTitle = aiBook.title && aiBook.title.trim();
      const hasAuthor = aiBook.author && aiBook.author.trim();

      // 1. 제목이 있으면 제목으로 검색
      if (hasTitle) {
        const found = await findBook(aiBook.title, aiBook.author);

        if (found) {
          verifiedBooks.push(found);
          console.log(`[Aladin] 검증 성공: "${aiBook.title}" → "${found.title}"`);
          await sleep(200);
          continue;
        }
      }

      // 2. 제목이 없거나 못 찾으면 "저자 + 맥락 키워드"로 검색
      if (hasAuthor) {
        // 저자 + 맥락 키워드 조합 검색 (예: "빅터 파파넥 디자인")
        const searchQuery = contextKeyword
          ? `${aiBook.author} ${contextKeyword}`.trim()
          : aiBook.author;

        const combinedResults = await searchBooks(searchQuery, 'Keyword');

        if (combinedResults && combinedResults.length > 0) {
          const fallback = formatBookData(combinedResults[0]);
          verifiedBooks.push(fallback);
          const originalTitle = hasTitle ? aiBook.title : '(제목 누락)';
          console.log(`[Aladin] 대체 도서: "${originalTitle}" → "${fallback.title}" (검색: ${searchQuery})`);
          await sleep(200);
          continue;
        }

        // 조합 검색 실패 시 저자만으로 재검색
        const authorResults = await searchBooks(aiBook.author, 'Author');
        if (authorResults && authorResults.length > 0) {
          const fallback = formatBookData(authorResults[0]);
          verifiedBooks.push(fallback);
          const originalTitle = hasTitle ? aiBook.title : '(제목 누락)';
          console.log(`[Aladin] 대체 도서: "${originalTitle}" → "${fallback.title}" (저자: ${aiBook.author})`);
          await sleep(200);
          continue;
        }
      }

      // 3. 그래도 못 찾으면 AI 데이터 그대로 사용 (unverified 표시)
      // title이 없으면 기본값 추가
      const bookWithTitle = {
        ...aiBook,
        title: aiBook.title || (aiBook.author ? `${aiBook.author} 관련 서적` : '제목 미확인'),
        verified: false
      };
      verifiedBooks.push(bookWithTitle);
      console.warn(`[Aladin] 검증 실패: 제목="${aiBook.title || '없음'}", 저자="${aiBook.author || '없음'}"`);

      await sleep(200);
    } catch (error) {
      console.error(`[Aladin] 도서 검증 오류:`, error.message);
      // 에러 발생 시에도 title이 없으면 기본값 추가
      const bookWithTitle = {
        ...aiBook,
        title: aiBook.title || (aiBook.author ? `${aiBook.author} 관련 서적` : '제목 미확인'),
        verified: false
      };
      verifiedBooks.push(bookWithTitle);
    }
  }

  return verifiedBooks;
}

/**
 * 도서 추천 섹션 전체 검증
 * @param {Array} bookRecommendations - AI 생성 추천 도서 섹션 배열
 * @returns {Promise<Array>} 검증된 추천 도서 섹션
 */
async function verifyBookRecommendations(bookRecommendations) {
  if (!Array.isArray(bookRecommendations)) {
    return bookRecommendations;
  }

  const verified = [];

  for (const section of bookRecommendations) {
    if (section.books && Array.isArray(section.books)) {
      // 섹션의 맥락 키워드 추출 (Part4: subjectName, Part3: stageTitle/careerDirection)
      const contextKeyword = section.subjectName || section.stageTitle || section.careerDirection || '';
      const verifiedBooks = await verifyBooks(section.books, contextKeyword);
      verified.push({
        ...section,
        books: verifiedBooks
      });
    } else {
      verified.push(section);
    }
  }

  return verified;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  searchBooks,
  findBook,
  verifyBooks,
  verifyBookRecommendations
};
