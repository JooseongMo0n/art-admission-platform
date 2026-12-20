/**
 * 사이트 설정 컨트롤러
 * 회사 정보, 이용약관, 개인정보취급방침 등 관리
 */
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const prisma = require('../utils/prisma');

/**
 * 이용약관 HTML에서 환불정책 섹션에 id="refund" 자동 추가
 */
function addRefundSectionId(html) {
  if (!html) return html;

  // 이미 id="refund"가 있는 경우 그대로 반환
  if (html.includes('id="refund"') || html.includes("id='refund'")) {
    return html;
  }

  // 1차 시도: h1~h6 태그 중 "환불" 텍스트를 포함하는 첫 번째 태그에 id="refund" 추가
  const headingRegex = /<(h[1-6])([^>]*)>([^<]*환불[^<]*)<\/\1>/gi;
  let found = false;

  let result = html.replace(headingRegex, (match, tag, attrs, content) => {
    if (found) return match; // 첫 번째만 처리
    found = true;

    // 이미 id가 있는 경우
    if (attrs.includes('id=')) {
      return match;
    }

    return `<${tag}${attrs} id="refund">${content}</${tag}>`;
  });

  // 2차 시도: heading에서 못 찾은 경우, <p><b>환불</b></p> 패턴 시도
  if (!found) {
    // <p><b>제22조 (청약철회 및 환불)</b></p> 형태 매칭
    const pBoldRegex = /<p([^>]*)><b>([^<]*환불[^<]*)<\/b><\/p>/gi;
    result = result.replace(pBoldRegex, (match, attrs, content) => {
      if (found) return match;
      found = true;

      if (attrs.includes('id=')) {
        return match;
      }

      return `<p${attrs} id="refund"><b>${content}</b></p>`;
    });
  }

  // 3차 시도: <p><b> 사이에 공백이 있는 경우도 처리
  if (!found) {
    const pBoldSpaceRegex = /<p([^>]*)>\s*<b>([^<]*환불[^<]*)<\/b>\s*<\/p>/gi;
    result = result.replace(pBoldSpaceRegex, (match, attrs, content) => {
      if (found) return match;
      found = true;

      if (attrs.includes('id=')) {
        return match;
      }

      return `<p${attrs} id="refund"><b>${content}</b></p>`;
    });
  }

  return result;
}

class SiteSettingsController {
  /**
   * GET /api/v1/site-settings/:key
   * 특정 설정 조회 (공개)
   */
  async getSetting(req, res) {
    try {
      const { key } = req.params;

      const setting = await prisma.siteSetting.findUnique({
        where: { settingKey: key }
      });

      if (!setting) {
        return error(res, '설정을 찾을 수 없습니다.', 404, 'SETTING_NOT_FOUND');
      }

      // 이용약관인 경우 환불정책 섹션에 id="refund" 자동 추가
      let content = setting.settingValue;
      if (key === 'terms') {
        content = addRefundSectionId(content);
      }

      return success(res, {
        key: setting.settingKey,
        name: setting.settingName,
        content: content,
        type: setting.settingType
      }, '설정 조회 성공');
    } catch (err) {
      logger.error('Get setting error:', { message: err.message });
      return error(res, '설정 조회 중 오류가 발생했습니다.', 500, 'GET_SETTING_ERROR');
    }
  }

  /**
   * GET /api/v1/site-settings/company-info
   * 회사 정보 조회 (Footer용)
   */
  async getCompanyInfo(req, res) {
    try {
      const setting = await prisma.siteSetting.findUnique({
        where: { settingKey: 'company_info' }
      });

      if (!setting) {
        // 기본값 반환 (DB에 데이터 없을 경우 빈 값)
        return success(res, {
          companyName: '',
          ceoName: '',
          businessNumber: '',
          onlineBusinessNumber: '',
          address: '',
          phone: '',
          email: '',
          privacyOfficer: ''
        }, '회사 정보 조회 성공');
      }

      // settingValue가 JSON 문자열인 경우 파싱
      let companyInfo;
      try {
        companyInfo = JSON.parse(setting.settingValue);
      } catch {
        companyInfo = { raw: setting.settingValue };
      }

      return success(res, companyInfo, '회사 정보 조회 성공');
    } catch (err) {
      logger.error('Get company info error:', { message: err.message });
      return error(res, '회사 정보 조회 중 오류가 발생했습니다.', 500, 'GET_COMPANY_INFO_ERROR');
    }
  }

  /**
   * GET /api/v1/site-settings/social-links
   * SNS 링크 조회 (Footer용)
   */
  async getSocialLinks(req, res) {
    try {
      const setting = await prisma.siteSetting.findUnique({
        where: { settingKey: 'social_links' }
      });

      if (!setting) {
        // 기본값 반환
        return success(res, {
          instagram: '',
          youtube: '',
          blog: ''
        }, 'SNS 링크 조회 성공');
      }

      let socialLinks;
      try {
        socialLinks = JSON.parse(setting.settingValue);
      } catch {
        socialLinks = { instagram: '', youtube: '', blog: '' };
      }

      return success(res, socialLinks, 'SNS 링크 조회 성공');
    } catch (err) {
      logger.error('Get social links error:', { message: err.message });
      return error(res, 'SNS 링크 조회 중 오류가 발생했습니다.', 500, 'GET_SOCIAL_LINKS_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/site-settings/social-links
   * SNS 링크 수정 (관리자용)
   */
  async updateSocialLinks(req, res) {
    try {
      const { instagram, youtube, blog } = req.body;
      const userId = req.user.userId;

      const socialLinks = { instagram, youtube, blog };

      await prisma.siteSetting.upsert({
        where: { settingKey: 'social_links' },
        update: {
          settingValue: JSON.stringify(socialLinks),
          updatedBy: userId
        },
        create: {
          settingKey: 'social_links',
          settingName: 'SNS 링크',
          settingValue: JSON.stringify(socialLinks),
          settingType: 'json',
          description: 'Footer에 표시되는 SNS 링크',
          updatedBy: userId
        }
      });

      return success(res, socialLinks, 'SNS 링크가 저장되었습니다.');
    } catch (err) {
      logger.error('Update social links error:', { message: err.message });
      return error(res, 'SNS 링크 저장 중 오류가 발생했습니다.', 500, 'UPDATE_SOCIAL_LINKS_ERROR');
    }
  }

  /**
   * GET /api/v1/admin/site-settings
   * 전체 설정 목록 조회 (관리자용)
   */
  async getAllSettings(req, res) {
    try {
      const settings = await prisma.siteSetting.findMany({
        orderBy: { settingKey: 'asc' }
      });

      return success(res, settings, '설정 목록 조회 성공');
    } catch (err) {
      logger.error('Get all settings error:', { message: err.message });
      return error(res, '설정 목록 조회 중 오류가 발생했습니다.', 500, 'GET_SETTINGS_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/site-settings/:key
   * 설정 수정 (관리자용)
   */
  async updateSetting(req, res) {
    try {
      const { key } = req.params;
      let { name, value, type, description } = req.body;
      const userId = req.user.userId;

      // 이용약관인 경우, 환불정책 섹션에 자동으로 id 추가
      if (key === 'terms' && value) {
        value = addRefundSectionId(value);
      }

      const setting = await prisma.siteSetting.upsert({
        where: { settingKey: key },
        update: {
          settingName: name,
          settingValue: value,
          settingType: type,
          description,
          updatedBy: userId
        },
        create: {
          settingKey: key,
          settingName: name || key,
          settingValue: value,
          settingType: type || 'text',
          description,
          updatedBy: userId
        }
      });

      return success(res, setting, '설정이 저장되었습니다.');
    } catch (err) {
      logger.error('Update setting error:', { message: err.message, stack: err.stack });
      console.error('Update setting full error:', err);
      return error(res, '설정 저장 중 오류가 발생했습니다.', 500, 'UPDATE_SETTING_ERROR');
    }
  }

  /**
   * GET /api/v1/site-settings/homepage-sections
   * 홈페이지 섹션 조회 (공개)
   */
  async getHomepageSections(req, res) {
    try {
      const setting = await prisma.siteSetting.findUnique({
        where: { settingKey: 'homepage_sections' }
      });

      // 기본값
      const defaultSections = {
        heroMain: {
          title: '무료 합격예측,\n지금 나의 경쟁력을 확인하세요',
          description: '실시간 지원자 성적과 비교하고,\n전년도 합격생 패턴까지 AI가 분석해드립니다.',
          buttonText: '지금 시작하기'
        },
        heroSlides: {
          slide1: { image: '', title: '미대입시 플랫폼를 시작해보세요!\n이용권 쿠폰', description: '쿠폰 이용하고, 무료 합격예측 확인해보세요.' },
          slide2: { image: '', title: '', description: '' },
          slide3: { image: '', title: '', description: '' }
        },
        bannerImages: {
          image1: '',
          link1: '',
          image2: '',
          link2: '',
          image3: '',
          link3: ''
        },
        universityStats: {
          snu: 0,
          hongik: 0,
          kookmin: 0,
          korea: 0,
          ewha: 0,
          kyunghee: 0
        },
        cardLarge: {
          tag: 'AI 분석',
          title: 'Al분석이란?',
          description: '실제 입시 데이터를 바탕으로 한 진짜 \'나에게 맞는\' 입시 전략,\n지금 미대입시 플랫폼와 함께 시작해 보세요.',
          buttonText: '자세히보기'
        },
        cardMbti: {
          title: '🎨 미대입시 MBTI: 나는 어떤 입시유형일까?',
          description: '설명을 입력해 주세요.',
          buttonText: '바로가기'
        },
        reviewSection: {
          subtitle: '제자들이 직접 전하는',
          titleBold1: '미대입시 플랫폼',
          titleLight: '와 함께 이룬 ',
          titleBold2: '합격 후기',
          buttonText: 'View more'
        }
      };

      if (!setting) {
        return success(res, defaultSections, '홈페이지 섹션 조회 성공');
      }

      let sections;
      try {
        sections = JSON.parse(setting.settingValue);

        // 빈 문자열을 제외하고 병합하는 헬퍼 함수
        const mergeWithDefaults = (defaults, saved) => {
          if (!saved) return defaults;
          const result = { ...defaults };
          for (const key of Object.keys(saved)) {
            if (saved[key] !== '' && saved[key] !== null && saved[key] !== undefined) {
              result[key] = saved[key];
            }
          }
          return result;
        };

        // 기본값과 병합 (빈 값은 기본값 유지)
        sections = {
          heroMain: mergeWithDefaults(defaultSections.heroMain, sections.heroMain),
          heroSlides: {
            slide1: mergeWithDefaults(defaultSections.heroSlides.slide1, sections.heroSlides?.slide1),
            slide2: mergeWithDefaults(defaultSections.heroSlides.slide2, sections.heroSlides?.slide2),
            slide3: mergeWithDefaults(defaultSections.heroSlides.slide3, sections.heroSlides?.slide3)
          },
          bannerImages: mergeWithDefaults(defaultSections.bannerImages, sections.bannerImages),
          universityStats: mergeWithDefaults(defaultSections.universityStats, sections.universityStats),
          cardLarge: mergeWithDefaults(defaultSections.cardLarge, sections.cardLarge),
          cardMbti: mergeWithDefaults(defaultSections.cardMbti, sections.cardMbti),
          reviewSection: mergeWithDefaults(defaultSections.reviewSection, sections.reviewSection),
          adBanners: sections.adBanners || []
        };
      } catch {
        sections = defaultSections;
      }

      return success(res, sections, '홈페이지 섹션 조회 성공');
    } catch (err) {
      logger.error('Get homepage sections error:', { message: err.message });
      return error(res, '홈페이지 섹션 조회 중 오류가 발생했습니다.', 500, 'GET_HOMEPAGE_SECTIONS_ERROR');
    }
  }

  /**
   * PUT /api/v1/site-settings/homepage-sections
   * 홈페이지 섹션 수정 (관리자용)
   */
  async updateHomepageSections(req, res) {
    try {
      const { heroMain, heroSlides, bannerImages, universityStats, cardLarge, cardMbti, reviewSection, adBanners } = req.body;
      const userId = req.user.userId;

      const sections = { heroMain, heroSlides, bannerImages, universityStats, cardLarge, cardMbti, reviewSection, adBanners };

      await prisma.siteSetting.upsert({
        where: { settingKey: 'homepage_sections' },
        update: {
          settingValue: JSON.stringify(sections),
          updatedBy: userId
        },
        create: {
          settingKey: 'homepage_sections',
          settingName: '홈페이지 섹션',
          settingValue: JSON.stringify(sections),
          settingType: 'json',
          description: '홈페이지 메인 섹션 텍스트',
          updatedBy: userId
        }
      });

      return success(res, sections, '홈페이지 섹션이 저장되었습니다.');
    } catch (err) {
      logger.error('Update homepage sections error:', { message: err.message });
      return error(res, '홈페이지 섹션 저장 중 오류가 발생했습니다.', 500, 'UPDATE_HOMEPAGE_SECTIONS_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/site-settings/company-info
   * 회사 정보 수정 (관리자용)
   */
  async updateCompanyInfo(req, res) {
    try {
      const {
        companyName,
        ceoName,
        businessNumber,
        onlineBusinessNumber,
        address,
        phone,
        email,
        privacyOfficer
      } = req.body;
      const userId = req.user.userId;

      const companyInfo = {
        companyName,
        ceoName,
        businessNumber,
        onlineBusinessNumber,
        address,
        phone,
        email,
        privacyOfficer
      };

      const setting = await prisma.siteSetting.upsert({
        where: { settingKey: 'company_info' },
        update: {
          settingValue: JSON.stringify(companyInfo),
          updatedBy: userId
        },
        create: {
          settingKey: 'company_info',
          settingName: '회사 정보',
          settingValue: JSON.stringify(companyInfo),
          settingType: 'json',
          description: 'Footer에 표시되는 회사 정보',
          updatedBy: userId
        }
      });

      return success(res, companyInfo, '회사 정보가 저장되었습니다.');
    } catch (err) {
      logger.error('Update company info error:', { message: err.message });
      return error(res, '회사 정보 저장 중 오류가 발생했습니다.', 500, 'UPDATE_COMPANY_INFO_ERROR');
    }
  }

  /**
   * GET /api/v1/site-settings/search-keywords
   * 검색 인기 키워드 조회 (공개)
   */
  async getSearchKeywords(req, res) {
    try {
      const { filter } = req.query; // 모집요강, 컨설팅 클래스, 커뮤니티, 기출문제

      const defaultKeywords = {
        '모집요강': [],
        '컨설팅 클래스': [],
        '커뮤니티': [],
        '기출문제': []
      };

      const setting = await prisma.siteSetting.findUnique({
        where: { settingKey: 'search_keywords' }
      });

      if (!setting) {
        // 설정이 없으면 빈 객체 반환
        if (filter) {
          return success(res, [], '검색 키워드 조회 성공');
        }
        return success(res, defaultKeywords, '검색 키워드 조회 성공');
      }

      let keywords;
      try {
        keywords = { ...defaultKeywords, ...JSON.parse(setting.settingValue) };
      } catch {
        keywords = defaultKeywords;
      }

      // 특정 필터만 요청한 경우
      if (filter && keywords[filter]) {
        return success(res, keywords[filter], '검색 키워드 조회 성공');
      }

      return success(res, keywords, '검색 키워드 조회 성공');
    } catch (err) {
      logger.error('Get search keywords error:', { message: err.message });
      return error(res, '검색 키워드 조회 중 오류가 발생했습니다.', 500, 'GET_SEARCH_KEYWORDS_ERROR');
    }
  }

  /**
   * PUT /api/v1/admin/site-settings/search-keywords
   * 검색 인기 키워드 수정 (관리자용)
   */
  async updateSearchKeywords(req, res) {
    try {
      const { keywords } = req.body;
      // keywords: { '모집요강': [...], '컨설팅 클래스': [...], '커뮤니티': [...] }
      const userId = req.user.userId;

      if (!keywords || typeof keywords !== 'object') {
        return error(res, '키워드 데이터가 필요합니다.', 400, 'INVALID_KEYWORDS');
      }

      await prisma.siteSetting.upsert({
        where: { settingKey: 'search_keywords' },
        update: {
          settingValue: JSON.stringify(keywords),
          updatedBy: userId
        },
        create: {
          settingKey: 'search_keywords',
          settingName: '검색 인기 키워드',
          settingValue: JSON.stringify(keywords),
          settingType: 'json',
          description: '검색 페이지에 표시되는 필터별 인기 키워드',
          updatedBy: userId
        }
      });

      return success(res, keywords, '검색 키워드가 저장되었습니다.');
    } catch (err) {
      logger.error('Update search keywords error:', { message: err.message });
      return error(res, '검색 키워드 저장 중 오류가 발생했습니다.', 500, 'UPDATE_SEARCH_KEYWORDS_ERROR');
    }
  }

  /**
   * 실제 검색어 통계 조회 (관리자용)
   * GET /api/v1/site-settings/search-stats
   */
  async getSearchStats(req, res) {
    try {
      const { days = 7, limit = 20 } = req.query;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(days));

      // 기간 내 검색어별 검색 횟수 집계
      const stats = await prisma.searchKeyword.groupBy({
        by: ['keyword'],
        where: {
          createdAt: {
            gte: startDate
          }
        },
        _count: {
          keyword: true
        },
        orderBy: {
          _count: {
            keyword: 'desc'
          }
        },
        take: parseInt(limit)
      });

      const formattedStats = stats.map(item => ({
        keyword: item.keyword,
        count: item._count.keyword
      }));

      // 오늘 검색 횟수
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayCount = await prisma.searchKeyword.count({
        where: {
          createdAt: {
            gte: today
          }
        }
      });

      // 전체 검색 횟수
      const totalCount = await prisma.searchKeyword.count({
        where: {
          createdAt: {
            gte: startDate
          }
        }
      });

      return success(res, {
        period: `${days}일`,
        todayCount,
        totalCount,
        topKeywords: formattedStats
      }, '검색 통계 조회 성공');
    } catch (err) {
      logger.error('Get search stats error:', { message: err.message });
      return error(res, '검색 통계 조회 중 오류가 발생했습니다.', 500, 'GET_SEARCH_STATS_ERROR');
    }
  }
}

module.exports = new SiteSettingsController();
