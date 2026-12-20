<template>
    <div class="home">

        <PageContainer :gap="0" :mobileGap="0">
            <!-- Hero Section -->
            <section class="hero-section">
                <div class="hero-container">
                    <!-- Main Banner -->
                    <div class="hero-main">
                        <div class="hero-main__content">
                            <div class="hero-main__text">
                                <h1 class="hero-main__title" style="white-space: pre-line;">{{ formatLineBreaks(homepageSections.heroMain.title) }}</h1>
                                <p class="hero-main__description" style="white-space: pre-line;">{{ formatLineBreaks(homepageSections.heroMain.description) }}</p>
                            </div>
                            <Button padding="1rem 1.25rem 1rem 1.6875rem" gap="0.5rem" font-size="1.5rem" font-weight="600"
                                text-color="#FFFFFF" background-color="#1144FF" icon-position="right" icon-type="arrow"
                                icon-color="white" class="hero-main__button" @click="goToStudentRecordRegister">
                                {{ homepageSections.heroMain.buttonText }}
                            </Button>
                        </div>
                    </div>
    
                    <!-- Right Cards -->
                    <div class="hero-cards">
                        <!-- Card 1: Coupon -->
                        <div class="hero-card hero-card--coupon" @click="handleCouponCardClick" :style="{ backgroundImage: currentHeroSlideImage, cursor: 'pointer' }">
                            <div class="hero-card__content">
                                <div class="hero-card__text">
                                    <h3 class="hero-card__title" style="white-space: pre-line;">{{ formatLineBreaks(currentHeroSlideText.title) }}</h3>
                                    <p class="hero-card__description">{{ currentHeroSlideText.description }}</p>
                                </div>
                                <div class="hero-card__pagination">
                                    <span
                                        v-for="index in totalHeroCardSlides"
                                        :key="index"
                                        class="pagination-dot"
                                        :class="{ 'pagination-dot--active': currentHeroCardSlide === index - 1 }"
                                        @click.stop="setHeroCardSlide(index - 1)"
                                    ></span>
                                </div>
                            </div>
                        </div>
    
                        <!-- Card 2: YouTube -->
                        <div class="hero-card hero-card--youtube" @click="goToYoutube" style="cursor: pointer;">
                            <div class="hero-card__content">
                                <h3 class="hero-card__title hero-card__title--bold">
                                    미대입시 플랫폼 유튜브 바로가기
                                </h3>
                                <p class="hero-card__description">
                                    전국에 분포한 현직 미대입시 1타 강사진들의<br />
                                    강의 영상을 만나보세요
                                </p>
                            </div>
                        </div>
    
                        <!-- Card 3: Stats -->
                        <div class="hero-card hero-card--stats">
                            <div class="hero-card__content">
                                <div>
                                    <h3 class="hero-card__title hero-card__title--black">
                                        미대입시 플랫폼 AI가 분석한<br />
                                        누적 생기부
                                    </h3>
                                    <p class="hero-card__date">{{ stats.date }} 기준</p>
                                </div>
                                <div class="hero-card__number">
                                    <span class="number">{{ formatNumber(stats.totalRecords) }}</span>
                                    <span class="unit">건</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
    
            <!-- Intro Banner Section -->
            <section class="intro-banner">
                <div class="intro-banner__container">
                    <div class="intro-banner__content">
                        <div class="intro-banner__text">
                            <span class="intro-banner__title">미대입시를 위한 전략적 시작, <br class="intro-banner__br" />미대입시 플랫폼</span>
                            <img src="@/assets/placeholder.svg" alt="Logo" class="intro-banner__logo" />
                        </div>
                        <button class="intro-banner__button" @click="goToAbout">
                            <img src="@/assets/icons/chevron-right-black.svg" alt="arrow" class="intro-banner__arrow" />
                        </button>
                    </div>
                </div>
            </section>
    
            <!-- Cards Section -->
            <section class="cards-section">
                <div class="cards-container">
                    <!-- Large Card: AI Analysis -->
                    <div class="card-large">
                        <span class="card-large__tag">{{ homepageSections.cardLarge.tag }}</span>
                        <div class="card-large__content">
                            <div class="card-large__text">
                                <h2 class="card-large__title">{{ homepageSections.cardLarge.title }}</h2>
                                <p class="card-large__description" style="white-space: pre-line;">{{ formatLineBreaks(homepageSections.cardLarge.description) }}</p>
                            </div>
                            <Button padding="0.75rem 0.9375rem 0.75rem 1.125rem" gap="0.25rem" font-size="1rem"
                                font-weight="600" text-color="#FFFFFF" background-color="rgba(255, 255, 255, 0.2)"
                                icon-position="right" icon-type="chevron" icon-color="white" class="card-large__button"
                                @click="goToAiGuide">
                                {{ homepageSections.cardLarge.buttonText }}
                            </Button>
                        </div>
                    </div>
    
                    <!-- Right Cards -->
                    <div class="cards-right">
                        <!-- MBTI Card -->
                        <div class="card-medium card-medium--mbti" @click="goToMbti" style="cursor: pointer;">
                            <div class="card-medium__background">
                                <img src="@/assets/placeholder.svg" alt=""
                                    class="card-medium__bg-image" />
                            </div>
                            <Button text-color="white" icon-color="white" font-size="0.9375rem"
                                padding="0.375rem 0.375rem 0.375rem 1rem" gap="0.5rem" icon-type="chevron"
                                icon-position="right" border-radius="6.1875rem" background-color="rgba(255, 255, 255, 0.3)"
                                class="card-medium__more">{{ homepageSections.cardMbti.buttonText }}</Button>
                            <div class="card-medium__text">
                                <h3 class="card-medium__title">{{ homepageSections.cardMbti.title }}</h3>
                                <p class="card-medium__description">{{ homepageSections.cardMbti.description }}</p>
                            </div>
                        </div>
    
                        <!-- Bottom Two Cards -->
                        <div class="cards-bottom">
                            <!-- Susi Card -->
                            <div class="card-small" @click="goToSusiSample" style="cursor: pointer;">
                                <Button text-color="#345EF8" icon-color="gray" font-size="0.875rem"
                                    padding="0.125rem 0.25rem 0.125rem 0.5rem" gap="0.25rem" icon-type="chevron"
                                    icon-position="right" background-color="white" border-radius="6.1875rem"
                                    class="card-small__more">더보기</Button>
                                <div class="card-small__text">
                                    <h3 class="card-small__title">AI수시 분석 리포트 샘플</h3>
                                    <p class="card-small__description">설명을 입력해 주세요.</p>
                                </div>
                            </div>

                            <!-- Jungsi Card -->
                            <div class="card-small card-small--jungsi" @click="goToJungsiSample" style="cursor: pointer;">
                                <Button text-color="#345EF8" icon-color="gray" font-size="0.875rem"
                                    padding="0.125rem 0.25rem 0.125rem 0.5rem" gap="0.25rem" icon-type="chevron"
                                    icon-position="right" background-color="white" border-radius="6.1875rem"
                                    class="card-small__more">더보기</Button>
                                <div class="card-small__text">
                                    <h3 class="card-small__title">AI 정시 분석 리포트 샘플</h3>
                                    <p class="card-small__description">설명을 입력해 주세요.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

        </PageContainer>

        <!-- Review Section -->
        <section class="review-section">
            <div class="review-container">
                <div class="review-content">
                    <div class="review-text">
                        <p class="review-subtitle">{{ homepageSections.reviewSection.subtitle }}</p>
                        <h2 class="review-title">
                            <span class="bold">{{ homepageSections.reviewSection.titleBold1 }}</span><span class="light">{{ homepageSections.reviewSection.titleLight }}</span><span class="bold">{{ homepageSections.reviewSection.titleBold2 }}</span>
                        </h2>
                    </div>
                    <Button padding="0.4375rem 0.9375rem 0.4375rem 1.125rem" gap="0.5rem" font-size="1.125rem"
                        font-weight="600" text-color="#FFFFFF" background-color="transparent" border-style="solid"
                        border-width="1px" border-color="#FFFFFF" icon-position="right" icon-type="chevron"
                        icon-color="white" border-radius="6.1875rem" class="review-button" @click="goToReviews">
                        {{ homepageSections.reviewSection.buttonText }}
                    </Button>
                </div>
                <img src="@/assets/placeholder.svg" alt="합격 후기" class="review-illustration" />

            </div>
        </section>
        <!-- Consulting Section -->
        <section class="consulting-section">
            <PageContainer :gap="0" :mobileGap="0">
                <div class="consulting-container">
                    <div class="consulting-header">
                        <div class="consulting-header__left">
                            <div class="consulting-header__top">
                                <h2 class="consulting-header__title">컨설팅 클래스</h2>
                                <Button class="consulting-header__button--mobile" :padding="'6px 10px 6px 12px'"
                                    :fontSize="'14px'" :fontWeight="600" :textColor="'#345EF8'" :backgroundColor="'#FFFFFF'"
                                    :borderStyle="'solid'" :borderWidth="'0.0625rem'" :borderColor="'#345EF8'"
                                    :iconPosition="'right'" :iconType="'arrow'" :iconColor="'primary'"
                                    :borderRadius="'6.1875rem'" gap="4" @click="goToConsulting">
                                    더보기
                                </Button>
                            </div>
                            <p class="consulting-header__subtitle">합격률로 검증된 미대입시 학종 강사진을 확인하세요!</p>
                        </div>
                        <Button class="consulting-header__button--desktop" :padding="'0.625rem 0.9375rem 0.625rem 1.125rem'"
                            :fontSize="'1.125rem'" :fontWeight="600" :textColor="'#345EF8'" :backgroundColor="'#FFFFFF'"
                            :borderStyle="'solid'" :borderWidth="'0.0625rem'" :borderColor="'#345EF8'"
                            :iconPosition="'right'" :iconType="'arrow'" :iconColor="'primary'" :borderRadius="'6.1875rem'"
                            @click="goToConsulting">
                            더보기
                        </Button>
                    </div>
                    <p class="consulting-description">
                        합격률로 검증된 국내 우수 미대 학종 강사들을 스카웃하여, 전문적인 전략을 제공합니다.
                    </p>
                    <div class="consulting-cards-wrapper" v-if="mainInstructors.length > 0">
                        <Swiper
                            :modules="consultingSwiperModules"
                            :slides-per-view="4"
                            :space-between="20"
                            :loop="true"
                            :autoplay="{ delay: 3000, disableOnInteraction: false }"
                            :speed="800"
                            :breakpoints="{
                                320: { slidesPerView: 1.2, spaceBetween: 10 },
                                768: { slidesPerView: 4, spaceBetween: 20 },
                                1024: { slidesPerView: 4, spaceBetween: 20 },
                                1440: { slidesPerView: 4, spaceBetween: 20 }
                            }"
                            class="consulting-swiper"
                        >
                            <SwiperSlide
                                v-for="(instructor, index) in mainInstructors"
                                :key="instructor.id"
                            >
                                <div
                                    class="consulting-card"
                                    :class="index % 2 === 0 ? 'consulting-card--elevated' : 'consulting-card--low'"
                                    @click="goToInstructorDetail(instructor.id)"
                                >
                                    <div class="consulting-card__thumbnail">
                                        <img
                                            :src="instructor.profileImage || '/placeholder.svg'"
                                            :alt="instructor.name"
                                            class="consulting-card__image"
                                        />
                                        <div class="consulting-card__overlay">
                                            <span class="consulting-card__badge">HOT</span>
                                            <div class="consulting-card__info">
                                                <h3 class="consulting-card__name">{{ instructor.name }}</h3>
                                                <p class="consulting-card__specialty">{{ instructor.specialty || (instructor.expertise && instructor.expertise.join(' · ')) || '' }}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="consulting-card__content">
                                        <div class="consulting-card__title-box">
                                            <p class="consulting-card__title">{{ instructor.introduction || instructor.bio || '' }}</p>
                                        </div>
                                        <div class="consulting-card__desc-box">
                                            <ul class="consulting-card__list" v-if="getCareerList(instructor).length > 0">
                                                <li v-for="(item, idx) in getCareerList(instructor).slice(0, 5)" :key="idx">
                                                    {{ item }}
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        </Swiper>
                    </div>
                </div>

            </PageContainer>
        </section>

        <PageContainer :gap="0" :mobileGap="0">
    
            <!-- Package Section -->
            <section class="package-section" v-if="packages.length > 0">
                <div class="package-container">
                    <h2 class="package-title">학교별 전문 컨설팅 패키지를<br />확인해 보세요!</h2>
                    <div class="package-cards">
                        <div
                            v-for="pkg in packages"
                            :key="pkg.id"
                            class="package-card"
                            @click="goToPackageDetail(pkg.id)"
                            style="cursor: pointer;"
                        >
                            <div class="package-card__header">
                                <div class="package-card__badges">
                                    <span
                                        v-for="cat in (pkg.categories?.length ? pkg.categories : [{ name: pkg.category || '컨설팅' }])"
                                        :key="cat.id || cat.name"
                                        class="package-card__badge"
                                    >{{ cat.name }}</span>
                                </div>
                                <h3 class="package-card__title">{{ pkg.title }}</h3>
                            </div>
                            <div class="package-card__thumbnail">
                                <img
                                    :src="pkg.thumbnail || defaultPackageThumbnail"
                                    :alt="pkg.title"
                                    class="package-card__image"
                                    @error="(e) => e.target.src = defaultPackageThumbnail"
                                />
                                <div class="package-card__overlay">
                                    <button class="package-card__like" @click.stop="togglePackageLike(pkg)">
                                        <img
                                            :src="pkg.isLiked ? iconLikeActive : iconLike"
                                            alt="like"
                                            class="package-card__like-icon"
                                        />
                                    </button>
                                    <div class="package-card__info">
                                        <span class="package-card__likes">찜 {{ formatNumber(pkg.likeCount || 0) }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            
        </PageContainer>

        <!-- Real Line Section -->
        <section class="realline-section">
            <PageContainer :gap="0" :mobileGap="0">
                <div class="realline-container">
                    <div class="realline-left">
                        <div class="realline-content">
                            <img src="@/assets/icons/icon-academic-cap.svg" alt="학종" class="realline-icon" />
                            <h2 class="realline-title">학종 Real Line</h2>
                            <p class="realline-description">
                                서울 주요 대학의 학종 전형을 기반으로,<br />
                                나의 생활기록부와 진로 방향에 맞는 최적의 전략을 제안합니다.
                            </p>
                        </div>
                        <Button :padding="'0.625rem 0.9375rem 0.625rem 1.125rem'" :fontSize="'1.25rem'" :fontWeight="600"
                            :textColor="'#FFFFFF'" :backgroundColor="'#1144FF'" :iconPosition="'right'"
                            :iconType="'chevron'" :iconColor="'white'" :borderRadius="'6.1875rem'" class="realline-button"
                            @click="goToConsulting">
                            더보기
                        </Button>
                    </div>
                    <div class="realline-right">
                        <div class="realline-grid">
                            <!-- 서울대학교 -->
                            <div class="realline-item" @click="goToConsultingByUniversity('snu')" style="cursor: pointer;">
                                <img src="@/assets/placeholder.svg" alt="서울대학교"
                                    class="realline-item__logo" />
                                <div class="realline-item__text">
                                    <h3 class="realline-item__name">서울대학교</h3>
                                    <p class="realline-item__count">현재 {{ formatNumber(getUniversityCount('snu')) }}명이 컨설팅
                                        진행중</p>
                                </div>
                            </div>

                            <!-- 홍익대학교 -->
                            <div class="realline-item" @click="goToConsultingByUniversity('hongik')" style="cursor: pointer;">
                                <img src="@/assets/placeholder.svg" alt="홍익대학교"
                                    class="realline-item__logo" />
                                <div class="realline-item__text">
                                    <h3 class="realline-item__name">홍익대학교</h3>
                                    <p class="realline-item__count">현재 {{ formatNumber(getUniversityCount('hongik')) }}명이
                                        컨설팅 진행중</p>
                                </div>
                            </div>

                            <!-- 국민대학교 -->
                            <div class="realline-item" @click="goToConsultingByUniversity('kookmin')" style="cursor: pointer;">
                                <img src="@/assets/placeholder.svg" alt="국민대학교"
                                    class="realline-item__logo" />
                                <div class="realline-item__text">
                                    <h3 class="realline-item__name">국민대학교</h3>
                                    <p class="realline-item__count">현재 {{ formatNumber(getUniversityCount('kookmin')) }}명이
                                        컨설팅 진행중</p>
                                </div>
                            </div>

                            <!-- 고려대학교 -->
                            <div class="realline-item" @click="goToConsultingByUniversity('korea')" style="cursor: pointer;">
                                <img src="@/assets/placeholder.svg" alt="고려대학교"
                                    class="realline-item__logo" />
                                <div class="realline-item__text">
                                    <h3 class="realline-item__name">고려대학교</h3>
                                    <p class="realline-item__count">현재 {{ formatNumber(getUniversityCount('korea')) }}명이 컨설팅
                                        진행중</p>
                                </div>
                            </div>

                            <!-- 이화여자대학교 -->
                            <div class="realline-item" @click="goToConsultingByUniversity('ewha')" style="cursor: pointer;">
                                <img src="@/assets/placeholder.svg" alt="이화여자대학교"
                                    class="realline-item__logo" />
                                <div class="realline-item__text">
                                    <h3 class="realline-item__name">이화여자대학교</h3>
                                    <p class="realline-item__count">현재 {{ formatNumber(getUniversityCount('ewha')) }}명이 컨설팅
                                        진행중</p>
                                </div>
                            </div>

                            <!-- 경희대학교 -->
                            <div class="realline-item" @click="goToConsultingByUniversity('kyunghee')" style="cursor: pointer;">
                                <img src="@/assets/placeholder.svg" alt="경희대학교"
                                    class="realline-item__logo" />
                                <div class="realline-item__text">
                                    <h3 class="realline-item__name">경희대학교</h3>
                                    <p class="realline-item__count">현재 {{ formatNumber(getUniversityCount('kyunghee')) }}명이
                                        컨설팅 진행중</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </PageContainer>
        </section>

        <PageContainer :gap="0" :mobileGap="0">
            <!-- Banner Section -->
            <section class="banner-section">
                <div class="banner-container">
                    <!-- Left Main Banner -->
                    <div class="banner-left">
                        <div class="banner-left__bg">
                            <img src="@/assets/placeholder.svg" alt="배너" class="banner-left__image" />
                        </div>
                        <div class="banner-left__content">
                            <div class="banner-left__text">
                                <h2 class="banner-left__title">컨설팅 First Kit</h2>
                                <p class="banner-left__description">
                                    입시 컨설팅의 시작을 위한 필수 정보를 한곳에.<br />
                                    추천 선생님부터 생활기록부 다운로드까지, 가장 먼저 확인해야 할 핵심 리소스를 확인하세요.
                                </p>
                            </div>
                            <div class="banner-left__cards">
                                <div class="banner-card" @click="openChannelTalk">
                                    <div class="banner-card__text">
                                        <h3 class="banner-card__title">맞춤 선생님 찾기</h3>
                                        <p class="banner-card__desc">나에게 맞는 컨설팅 선생님을 찾아보세요!</p>
                                    </div>
                                    <div class="banner-card__icon">
                                        <img src="@/assets/icons/chevron-right.svg" alt="arrow" />
                                    </div>
                                </div>
                                <div class="banner-card">
                                    <div class="banner-card__text">
                                        <h3 class="banner-card__title">생활기록부 간편 불러오기 </h3>
                                        <p class="banner-card__desc">정부24에서 생활기록부 다운로드 하기</p>
                                    </div>
                                    <div class="banner-card__icon">
                                        <img src="@/assets/icons/chevron-right.svg" alt="arrow" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
    
                    <!-- Right Thumbnail -->
                    <div class="banner-right">
                        <div class="banner-thumbnail" :class="{ 'banner-thumbnail--clickable': currentBannerSlideLink }" @click="handleBannerClick">
                            <img :src="currentBannerSlideImage" alt="썸네일"
                                class="banner-thumbnail__image" />
                            <span class="banner-thumbnail__badge">{{ formatSlideNumber(currentBannerSlide) }} / {{ String(totalBannerSlides).padStart(2, '0') }}</span>
                        </div>
                        <div class="banner-pagination">
                            <span
                                v-for="index in totalBannerSlides"
                                :key="index"
                                class="banner-pagination__dot"
                                :class="{ 'banner-pagination__dot--active': currentBannerSlide === index - 1 }"
                                @click="setBannerSlide(index - 1)"
                            ></span>
                        </div>
                    </div>
                </div>
            </section>
    
            <!-- Archive Section -->
            <section class="archive-section">
                <div class="archive-container">
                    <div class="archive-header">
                        <h2 class="archive-header__title">선배가 알려주는 미대입시 기출 자료실</h2>
                        <p class="archive-header__subtitle">성공으로 가는 길, 먼저 걸어간 선배들이 남긴 길잡이</p>
                    </div>
                    <div class="archive-content">
                        <!-- Left Navigation -->
                        <div class="archive-nav">
                            <button
                                v-for="(item, index) in archiveNavItems"
                                :key="index"
                                type="button"
                                class="archive-nav__item"
                                :class="{ 'archive-nav__item--active': currentArchiveNav === index }"
                                @click="setArchiveNav(index)"
                            >
                                <span v-if="currentArchiveNav === index" class="archive-nav__badge"></span>
                                <span v-else class="archive-nav__dot"></span>
                                <span class="archive-nav__title">{{ item.title }}</span>
                                <div class="archive-nav__icon" :class="{ 'archive-nav__icon--grey': currentArchiveNav !== index }">
                                    <img
                                        :src="currentArchiveNav === index ? chevronRightWhite : chevronRight"
                                        alt="arrow"
                                    />
                                </div>
                            </button>
                        </div>
    
                        <!-- Right Main Content -->
                        <div class="archive-main">
                            <div class="archive-main__content">
                                <div class="archive-intro">
                                    <h3 class="archive-intro__title">{{ currentArchiveItem.introTitle }}</h3>
                                    <p class="archive-intro__description" v-html="currentArchiveItem.introDescription"></p>
                                    <Button :padding="'0.625rem 0.9375rem 0.625rem 1.125rem'" :fontSize="'1.25rem'"
                                        :fontWeight="600" :textColor="'#FFFFFF'" :backgroundColor="'#1144FF'"
                                        :iconPosition="'right'" :iconType="'chevron'" :iconColor="'white'"
                                        :borderRadius="'6.1875rem'" class="archive-intro__button"
                                        @click="goToArchivePage">
                                        더보기
                                    </Button>
                                </div>
                                <div class="archive-cards">
                                    <div
                                        v-for="(item, index) in currentArchiveItems.slice(0, 3)"
                                        :key="item.id || index"
                                        class="archive-card"
                                        @click="goToArchiveDetail(item)"
                                        style="cursor: pointer;"
                                    >
                                        <div class="archive-card__thumbnail">
                                            <img
                                                :src="item.thumbnail || item.image || getDefaultArchiveImage(index)"
                                                :alt="item.title"
                                                class="archive-card__image"
                                            />
                                            <div class="archive-card__bookmark">
                                                <svg width="36" height="36" viewBox="0 0 36 36" fill="none"
                                                    xmlns="http://www.w3.org/2000/svg">
                                                    <path
                                                        d="M18 24.75L13.5 27.375V12.375C13.5 11.625 14.0625 11.0625 14.8125 11.0625H21.1875C21.9375 11.0625 22.5 11.625 22.5 12.375V27.375L18 24.75Z"
                                                        fill="white" />
                                                    <path
                                                        d="M18 24.75L13.5 27.375V12.375C13.5 11.625 14.0625 11.0625 14.8125 11.0625H21.1875C21.9375 11.0625 22.5 11.625 22.5 12.375V27.375L18 24.75Z"
                                                        fill="#C2C2C2" />
                                                </svg>
                                            </div>
                                        </div>
                                        <div class="archive-card__content">
                                            <h4 class="archive-card__title">{{ item.title }}</h4>
                                            <p class="archive-card__description">{{ item.subtitle || '-' }}</p>
                                        </div>
                                    </div>
                                    <!-- 데이터가 없을 때 기본 카드 표시 -->
                                    <template v-if="currentArchiveItems.length === 0">
                                        <div v-for="n in 3" :key="'empty-' + n" class="archive-card archive-card--empty">
                                            <div class="archive-card__thumbnail">
                                                <img :src="getDefaultArchiveImage(n - 1)" alt="기출 자료" class="archive-card__image" />
                                            </div>
                                            <div class="archive-card__content">
                                                <h4 class="archive-card__title">등록된 기출이 없습니다</h4>
                                                <p class="archive-card__description">-</p>
                                            </div>
                                        </div>
                                    </template>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
    
            <!-- Board Section -->
            <section class="board-section">
                <div class="board-container">
                    <!-- 자유게시판 -->
                    <div class="board-box">
                        <div class="board-box__header">
                            <h2 class="board-box__title">자유게시판</h2>
                            <Button :padding="'0.625rem 0.9375rem 0.625rem 1.125rem'" :fontSize="'1.125rem'"
                                :fontWeight="600" :textColor="'#345EF8'" :backgroundColor="'#FFFFFF'" :borderStyle="'solid'"
                                :borderWidth="'0.0625rem'" :borderColor="'#345EF8'" :iconPosition="'right'"
                                :iconType="'arrow'" :iconColor="'primary'" :borderRadius="'6.1875rem'"
                                @click="goToFreeBoard">
                                더보기
                            </Button>
                        </div>
                        <div class="board-box__tabs">
                            <button
                                v-for="(tab, index) in boardTabs"
                                :key="index"
                                type="button"
                                class="board-tab"
                                :class="{ 'board-tab--active': currentFreeBoardTab === index }"
                                @click="setFreeBoardTab(index)"
                            >{{ tab }}</button>
                        </div>
                        <div class="board-box__list">
                            <div
                                v-for="post in communityPosts"
                                :key="post.id"
                                class="board-item"
                                @click="goToFreeBoardDetail(post.id)"
                            >
                                <div class="board-item__header">
                                    <span class="board-item__category">{{ post.category || '자유게시판' }}</span>
                                </div>
                                <p class="board-item__title">{{ post.title }}</p>
                                <span class="board-item__date">{{ formatDate(post.date) }}</span>
                            </div>
                            <!-- 게시글이 없을 때 -->
                            <div v-if="communityPosts.length === 0" class="board-item board-item--empty">
                                <p class="board-item__title">게시글이 없습니다.</p>
                            </div>
                        </div>
                    </div>
    
                    <!-- 입시요강 -->
                    <div class="board-box">
                        <div class="board-box__header">
                            <h2 class="board-box__title">입시요강</h2>
                            <Button :padding="'0.625rem 0.9375rem 0.625rem 1.125rem'" :fontSize="'1.125rem'"
                                :fontWeight="600" :textColor="'#345EF8'" :backgroundColor="'#FFFFFF'" :borderStyle="'solid'"
                                :borderWidth="'0.0625rem'" :borderColor="'#345EF8'" :iconPosition="'right'"
                                :iconType="'arrow'" :iconColor="'primary'" :borderRadius="'6.1875rem'">
                                더보기
                            </Button>
                        </div>
                        <div class="board-box__tabs">
                            <button
                                v-for="(tab, index) in boardTabs"
                                :key="index"
                                type="button"
                                class="board-tab"
                                :class="{ 'board-tab--active': currentAdmissionBoardTab === index }"
                                @click="setAdmissionBoardTab(index)"
                            >{{ tab }}</button>
                        </div>
                        <div class="board-box__list">
                            <div class="board-item">
                                <div class="board-item__header">
                                    <span class="board-item__category">홍익대학교</span>
                                </div>
                                <p class="board-item__title">2026학년도 수시 입시모집요강</p>
                                <span class="board-item__date">2025.07.01</span>
                            </div>
                            <div class="board-item">
                                <div class="board-item__header">
                                    <span class="board-item__category">충남대학교</span>
                                </div>
                                <p class="board-item__title">2026학년도 수시 입시모집요강</p>
                                <span class="board-item__date">2025.07.01</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
    
            <!-- Support Section -->
            <section class="support-section">
                <div class="support-container">
                    <div class="support-header">
                        <h2 class="support-header__title">고객센터</h2>
                        <p class="support-header__subtitle">문의하실 사항이 있으시다면 이용해보세요.</p>
                    </div>
                    <div class="support-cards">
                        <div class="support-card" @click="openChannelTalk">
                            <span class="support-card__title">컨설팅 강사 입점 문의</span>
                            <Button :padding="'0.625rem 0.9375rem 0.625rem 1.125rem'" :fontSize="'1.25rem'"
                                :fontWeight="600" :textColor="'#1144FF'" :backgroundColor="'#FFFFFF'"
                                :iconPosition="'right'" :iconType="'chevron'" :iconColor="'primary'"
                                :borderRadius="'6.1875rem'">
                                더보기
                            </Button>
                        </div>
                        <div class="support-card" @click="goToFaq">
                            <span class="support-card__title">FAQ</span>
                            <Button :padding="'0.625rem 0.9375rem 0.625rem 1.125rem'" :fontSize="'1.25rem'"
                                :fontWeight="600" :textColor="'#1144FF'" :backgroundColor="'#FFFFFF'"
                                :iconPosition="'right'" :iconType="'chevron'" :iconColor="'primary'"
                                :borderRadius="'6.1875rem'">
                                더보기
                            </Button>
                        </div>
                        <div class="support-card" @click="openChannelTalk">
                            <span class="support-card__title">1대1 문의하기</span>
                            <Button :padding="'0.625rem 0.9375rem 0.625rem 1.125rem'" :fontSize="'1.25rem'"
                                :fontWeight="600" :textColor="'#1144FF'" :backgroundColor="'#FFFFFF'"
                                :iconPosition="'right'" :iconType="'chevron'" :iconColor="'primary'"
                                :borderRadius="'6.1875rem'">
                                더보기
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

        </PageContainer>

        <!-- Final Banner Section (광고 배너) -->
        <section class="final-banner-section" v-if="currentAdBanner">
            <div class="final-banner">
                <div class="final-banner__background">
                    <img
                        :src="currentAdBanner.image || defaultFinalBannerBg"
                        alt=""
                        class="final-banner__bg-image"
                    />
                    <div class="final-banner__overlay-container" v-if="!currentAdBanner.image">
                        <img src="@/assets/placeholder.svg" alt=""
                            class="final-banner__overlay-image" />
                    </div>
                    <div class="final-banner__dim"></div>
                </div>
                <PageContainer :gap="0" :mobileGap="0">
                    <div class="final-banner__content">
                        <h2 v-if="currentAdBanner.title" class="final-banner__title">{{ currentAdBanner.title }}</h2>
                        <Button
                            v-if="currentAdBanner.showButton !== false"
                            :padding="'0.8125rem 1.5rem 0.875rem'"
                            :fontSize="'1.5rem'"
                            :fontWeight="600"
                            :textColor="'#FFFFFF'"
                            :backgroundColor="'#1144FF'"
                            :borderRadius="'3.125rem'"
                            class="final-banner__button"
                            @click="goToAdLink(currentAdBanner.buttonLink)"
                        >
                            {{ currentAdBanner.buttonText || '바로 시작하기' }}
                        </Button>
                    </div>
                </PageContainer>
                <!-- 슬라이드 인디케이터 -->
                <div class="final-banner__pagination" v-if="adBannerList.length > 1">
                    <span
                        v-for="(banner, index) in adBannerList"
                        :key="banner.id"
                        class="final-banner__dot"
                        :class="{ 'final-banner__dot--active': currentAdBannerIndex === index }"
                        @click="setAdBannerIndex(index)"
                    ></span>
                </div>
            </div>
        </section>
    </div>

    <!-- 찜하기 완료 모달 -->
    <Modal
        :show="showLikeModal"
        variant="centered"
        :show-cancel="false"
        :show-header="false"
        confirm-text="확인"
        @close="showLikeModal = false"
        @confirm="showLikeModal = false"
    >
        <p class="like-modal-message">마이페이지 수강목록 찜한 목록에서<br>확인 가능합니다.</p>
    </Modal>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import api from '@/utils/api'
import { formatDate, formatNumber, formatAdmissionType } from '@/utils/format'
import Button from '@/components/common/Button.vue'
import Modal from '@/components/common/Modal.vue'
import PageContainer from './ai-analysis-report/components/PageContainer.vue'
import chevronRight from '@/assets/icons/chevron-right.svg'
import chevronRightWhite from '@/assets/icons/chevron-right-white.svg'
import iconLike from '@/assets/icons/like-outline.svg'
import iconLikeActive from '@/assets/icons/like-blue.svg'
import archiveImg1 from '@/assets/placeholder.svg'
import archiveImg2 from '@/assets/placeholder.svg'
import archiveImg3 from '@/assets/placeholder.svg'
import packageImg1 from '@/assets/placeholder.svg'
import packageImg2 from '@/assets/placeholder.svg'
import packageImg3 from '@/assets/placeholder.svg'
import defaultBannerThumb from '@/assets/placeholder.svg'
import defaultFinalBannerBg from '@/assets/placeholder.svg'

const router = useRouter()

// Swiper 모듈
const consultingSwiperModules = [Autoplay, Navigation]

// 기본 아카이브 이미지
const archiveImages = [archiveImg1, archiveImg2, archiveImg3]
const getArchiveImage = (index) => archiveImages[index % 3]

// 기본 패키지 이미지
const packageImages = [packageImg1, packageImg2, packageImg3]
const getPackageImage = (index) => packageImages[index % 3]

// ===== 네비게이션 함수 =====
const goToInstructorInquiry = () => {
  router.push('/support/inquiry')
}
const goToFaq = () => {
  router.push('/support/faq')
}
const goToInquiry = () => {
  router.push('/support/inquiry')
}
const goToConsulting = () => {
  router.push('/consulting')
}
const goToInstructorDetail = (instructorId) => {
  router.push(`/user-info/instructor/${instructorId}`)
}

// 강사 경력 리스트 가져오기 (careerHighlights 또는 careerSummary 줄바꿈 분리)
const getCareerList = (instructor) => {
  if (instructor.careerHighlights && instructor.careerHighlights.length > 0) {
    return instructor.careerHighlights
  }
  if (instructor.careerSummary) {
    return instructor.careerSummary.split('\n').filter(line => line.trim())
  }
  return []
}
const universityCodeToName = {
  snu: '서울대학교',
  hongik: '홍익대학교',
  kookmin: '국민대학교',
  korea: '고려대학교',
  ewha: '이화여자대학교',
  kyunghee: '경희대학교'
}
const goToConsultingByUniversity = (universityCode) => {
  const universityName = universityCodeToName[universityCode] || universityCode
  router.push(`/consulting?university=${encodeURIComponent(universityName)}`)
}
const goToAbout = () => {
  alert('준비 중입니다.')
}
const goToAiGuide = () => {
  router.push('/guide/ai')
}
const goToFreeBoard = () => {
  router.push('/community/free-board')
}
const goToFreeBoardDetail = (postId) => {
  router.push(`/community/free-board/${postId}`)
}
const goToAdmissionInfo = () => {
  router.push('/community/admission-info')
}
const openChannelTalk = () => {
  if (window.ChannelIO) {
    window.ChannelIO('showMessenger')
  } else {
    alert('채널톡을 불러오는 중입니다. 잠시 후 다시 시도해주세요.')
  }
}
const goToStudentRecordRegister = () => {
  router.push('/ai/student-record-register')
}
const goToYoutube = () => {
  window.open('https://www.youtube.com/@example', '_blank')
}
const goToMbti = () => {
  alert('MBTI 테스트 페이지는 준비 중입니다.')
}
const goToSusiSample = () => {
  router.push('/ai/sample/susi')
}
const goToJungsiSample = () => {
  router.push('/ai/sample/jungsi')
}
const goToReviews = () => {
  router.push('/community/success-stories')
}

// ===== 이벤트 쿠폰 핸들러 =====
const handleCouponCardClick = async () => {
  const token = localStorage.getItem('accessToken')
  if (!token) {
    if (confirm('이벤트 쿠폰을 받으시려면 로그인이 필요합니다. 로그인 페이지로 이동하시겠습니까?')) {
      router.push('/login')
    }
    return
  }

  try {
    const response = await api.post('/coupons/event/claim',
      { eventType: 'hero_card' },
      { headers: { Authorization: `Bearer ${token}` } }
    )

    if (response.data.success) {
      const { alreadyClaimed, coupon } = response.data.data
      if (alreadyClaimed) {
        alert('이미 발급받은 쿠폰입니다.\n마이페이지 > 이용권 현황에서 확인하실 수 있습니다.')
      } else {
        alert(`🎉 ${coupon.name} 쿠폰이 발급되었습니다!\n마이페이지 > 이용권 현황에서 확인하실 수 있습니다.`)
      }
    } else {
      alert(response.data.message || '쿠폰 발급에 실패했습니다.')
    }
  } catch (error) {
    console.error('이벤트 쿠폰 발급 오류:', error)
    alert(error.response?.data?.message || '쿠폰 발급 중 오류가 발생했습니다.')
  }
}

// ===== 광고 배너 캐러셀 =====
const currentAdIndex = ref(0)
const adBanners = ref([])

const defaultAdBanners = [
  {
    id: 1,
    imageUrl: '/src/assets/placeholder.svg',
    title: '미대 입시를 위한 전략적 시작',
    buttonText: '바로 시작하기',
    link: '/ai/student-record-register',
    order: 1
  }
]

const fetchAdBanners = async () => {
  try {
    const response = await api.get('/ads/banners')
    if (response.data?.data?.length > 0) {
      adBanners.value = response.data.data.sort((a, b) => a.order - b.order)
    } else {
      adBanners.value = defaultAdBanners
    }
  } catch (error) {
    console.error('광고 배너 로드 실패:', error)
    adBanners.value = defaultAdBanners
  }
}

const onAdSlideChange = (swiper) => {
  currentAdIndex.value = swiper.realIndex
}

const goToAdLink = (link) => {
  if (!link) return
  if (link.startsWith('http://') || link.startsWith('https://')) {
    window.open(link, '_blank')
  } else {
    router.push(link)
  }
}

// 광고 배너 리스트 (관리자 설정 또는 API 데이터)
const adBannerList = computed(() => {
  // 미리보기 모드이고 관리자 설정 데이터가 있으면 사용
  if (homepageSections.value.adBanners && homepageSections.value.adBanners.length > 0) {
    return homepageSections.value.adBanners
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map(banner => ({
        id: banner.id,
        image: banner.image || defaultFinalBannerBg,
        title: banner.title || '',
        buttonText: banner.buttonText || '바로가기',
        buttonLink: banner.buttonLink || '',
        showButton: banner.showButton !== false
      }))
  }
  // API에서 가져온 데이터 사용
  if (adBanners.value && adBanners.value.length > 0) {
    return adBanners.value.map(banner => ({
      id: banner.id,
      image: banner.imageUrl || defaultFinalBannerBg,
      title: banner.title || '',
      buttonText: banner.buttonText || '바로가기',
      buttonLink: banner.link || '',
      showButton: banner.showButton !== false
    }))
  }
  // 기본값
  return [{
    id: 1,
    image: defaultFinalBannerBg,
    title: '미대 입시를 위한 전략적 시작',
    buttonText: '바로 시작하기',
    buttonLink: '/ai/student-record-register',
    showButton: true
  }]
})

// 현재 광고 배너 인덱스
const currentAdBannerIndex = ref(0)

// 현재 표시할 광고 배너
const currentAdBanner = computed(() => {
  const banners = adBannerList.value
  if (banners.length === 0) return null
  const index = currentAdBannerIndex.value % banners.length
  return banners[index]
})

// 광고 배너 인덱스 설정
const setAdBannerIndex = (index) => {
  currentAdBannerIndex.value = index
}

// 광고 배너 자동 슬라이드
let adBannerInterval = null

const startAdBannerAutoSlide = () => {
  if (adBannerInterval) clearInterval(adBannerInterval)
  adBannerInterval = setInterval(() => {
    const banners = adBannerList.value
    if (banners.length > 1) {
      currentAdBannerIndex.value = (currentAdBannerIndex.value + 1) % banners.length
    }
  }, 5000) // 5초마다 슬라이드
}

const stopAdBannerAutoSlide = () => {
  if (adBannerInterval) {
    clearInterval(adBannerInterval)
    adBannerInterval = null
  }
}

// ===== 통계 데이터 =====
const stats = ref({
    totalRecords: 0,
    date: ''
})

// ===== 홈페이지 섹션 텍스트 =====
const homepageSections = ref({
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
  },
  adBanners: []
})

// ===== 미리보기 모드 (iframe에서 실행될 때만 활성화) =====
const isPreviewMode = ref(false)

const handlePreviewMessage = (event) => {
  if (event.data?.type === 'HOMEPAGE_PREVIEW_UPDATE' && event.data?.data) {
    // 미리보기 데이터로 즉시 업데이트
    const previewData = event.data.data
    if (previewData.heroMain) homepageSections.value.heroMain = { ...homepageSections.value.heroMain, ...previewData.heroMain }
    if (previewData.heroSlides) {
      if (previewData.heroSlides.slide1) homepageSections.value.heroSlides.slide1 = { ...homepageSections.value.heroSlides.slide1, ...previewData.heroSlides.slide1 }
      if (previewData.heroSlides.slide2) homepageSections.value.heroSlides.slide2 = { ...homepageSections.value.heroSlides.slide2, ...previewData.heroSlides.slide2 }
      if (previewData.heroSlides.slide3) homepageSections.value.heroSlides.slide3 = { ...homepageSections.value.heroSlides.slide3, ...previewData.heroSlides.slide3 }
    }
    if (previewData.bannerImages) homepageSections.value.bannerImages = { ...homepageSections.value.bannerImages, ...previewData.bannerImages }
    if (previewData.universityStats) homepageSections.value.universityStats = { ...homepageSections.value.universityStats, ...previewData.universityStats }
    if (previewData.cardLarge) homepageSections.value.cardLarge = { ...homepageSections.value.cardLarge, ...previewData.cardLarge }
    if (previewData.cardMbti) homepageSections.value.cardMbti = { ...homepageSections.value.cardMbti, ...previewData.cardMbti }
    if (previewData.reviewSection) homepageSections.value.reviewSection = { ...homepageSections.value.reviewSection, ...previewData.reviewSection }
    if (previewData.adBanners) homepageSections.value.adBanners = previewData.adBanners
  }
}

// iframe 내부인지 확인하고 메시지 리스너 등록
if (typeof window !== 'undefined' && window.self !== window.top) {
  isPreviewMode.value = true
  window.addEventListener('message', handlePreviewMessage)
}

// 줄바꿈 처리 헬퍼
const formatLineBreaks = (text) => {
  if (!text) return ''
  return text.replace(/\\n/g, '\n')
}

// ===== 대학별 컨설팅 현황 =====
const universityStats = ref([])

// ===== 메인 페이지 노출 강사 목록 =====
const featuredInstructors = ref([])

// Swiper 설정
const swiperModules = [Autoplay]

// ===== 최신 공지사항 =====
const recentNotices = ref([])

// ===== 최신 면접 기출 =====
const recentInterviews = ref([])

// ===== 실기 기출 (수시/정시) =====
const practicalExamsEarly = ref([])
const practicalExamsRegular = ref([])

// ===== 아카이브 탭 상태 =====
const activeArchiveTab = ref('interview')

// 아카이브 탭별 정보
const archiveTabInfo = {
  interview: {
    title: '면접 기출 아카이빙',
    description: '면접은 준비한 만큼 보입니다.<br />기출 아카이빙을 통해 예상 질문을 미리 만나고,<br />답변 전략을 완성하세요.',
    link: '/community/past-papers'
  },
  'practical-early': {
    title: '실기 기출문제 수시',
    description: '수시 실기 기출문제를 확인하고,<br />체계적인 준비로 합격에 한 발 더 다가가세요.',
    link: '/community/past-papers-2'
  },
  'practical-regular': {
    title: '실기 기출문제 정시',
    description: '정시 실기 기출문제를 확인하고,<br />실전 감각을 키워 합격 가능성을 높이세요.',
    link: '/community/past-papers-2'
  }
}

// 현재 탭의 아카이브 아이템들
const currentArchiveItems = computed(() => {
  switch (activeArchiveTab.value) {
    case 'interview':
      return recentInterviews.value
    case 'practical-early':
      return practicalExamsEarly.value
    case 'practical-regular':
      return practicalExamsRegular.value
    default:
      return []
  }
})

// 아카이브 탭 변경
const changeArchiveTab = (tab) => {
  activeArchiveTab.value = tab
}

// 아카이브 더보기 이동
const goToArchiveDetail = (item) => {
  if (item && item.id) {
    // 면접 기출인 경우
    if (activeArchiveTab.value === 'interview') {
      router.push(`/community/past-papers-2/${item.id}`)
    } else {
      // 실기 기출인 경우
      router.push(`/community/past-papers/${item.id}`)
    }
  } else {
    // item 없이 호출된 경우 (더보기 버튼)
    const link = archiveTabInfo[activeArchiveTab.value]?.link
    if (link) {
      router.push(link)
    }
  }
}

// 기본 아카이브 이미지
const defaultArchiveImages = [
  new URL('@/assets/placeholder.svg', import.meta.url).href,
  new URL('@/assets/placeholder.svg', import.meta.url).href,
  new URL('@/assets/placeholder.svg', import.meta.url).href
]

const getDefaultArchiveImage = (index) => {
  return defaultArchiveImages[index % 3]
}

// ===== 자유게시판 최신글 =====
const communityPosts = ref([])

// ===== 입시요강 최신글 =====
const admissionPosts = ref([])

// ===== 패키지 (클래스) 목록 =====
const packages = ref([])
const showLikeModal = ref(false)
const mainInstructors = ref([])
const defaultPackageThumbnail = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="430" height="280" viewBox="0 0 430 280"><rect fill="#F7F8FB" width="430" height="280"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#C4C4C4" font-size="16">No Image</text></svg>')

// 탭 상태
const freeBoardTab = ref('all')
const admissionTab = ref('all')

// 자유게시판 데이터 로딩
const fetchFreeBoardPosts = async (sort = 'latest') => {
  try {
    const response = await api.get(`/community/free-board?limit=2&sort=${sort}`)
    if (response.data?.success) {
      communityPosts.value = response.data.data || []
    }
  } catch (error) {
    console.error('fetchFreeBoardPosts error:', error)
    communityPosts.value = []
  }
}

// 입시요강 데이터 로딩
const fetchAdmissionPosts = async (sort = 'latest') => {
  try {
    const response = await api.get(`/community/admission-info?limit=2&sort=${sort}`)
    if (response.data?.success) {
      admissionPosts.value = response.data.data || []
    }
  } catch (error) {
    console.error('fetchAdmissionPosts error:', error)
    admissionPosts.value = []
  }
}

// 자유게시판 탭 변경
const handleFreeBoardTabChange = (tab) => {
  freeBoardTab.value = tab
  const sortMap = { all: 'latest', latest: 'latest', popular: 'popular' }
  fetchFreeBoardPosts(sortMap[tab])
}

// 입시요강 탭 변경
const handleAdmissionTabChange = (tab) => {
  admissionTab.value = tab
  const sortMap = { all: 'latest', latest: 'latest', popular: 'popular' }
  fetchAdmissionPosts(sortMap[tab])
}

// 패키지 데이터 로딩
const fetchPackages = async () => {
  try {
    const response = await api.get('/classes/main')
    if (response.data?.success) {
      packages.value = response.data.data || []
    }
  } catch (error) {
    console.error('fetchPackages error:', error)
    packages.value = []
  }
}

// 메인 노출 강사 가져오기
const fetchMainInstructors = async () => {
  try {
    const response = await api.get('/instructors/main')
    if (response.data?.success) {
      mainInstructors.value = response.data.data?.instructors || []
    }
  } catch (error) {
    console.error('fetchMainInstructors error:', error)
    mainInstructors.value = []
  }
}

// 패키지 클릭 시 상세 페이지로 이동
const goToPackageDetail = (id) => {
  router.push(`/consulting/${id}`)
}

// 패키지 찜하기 토글
const togglePackageLike = async (pkg) => {
  const token = localStorage.getItem('accessToken')
  if (!token) {
    alert('로그인이 필요합니다.')
    router.push('/login')
    return
  }

  try {
    if (pkg.isLiked) {
      await api.delete(`/classes/${pkg.id}/like`)
      pkg.isLiked = false
      pkg.likeCount = (pkg.likeCount || 1) - 1
    } else {
      await api.post(`/classes/${pkg.id}/like`)
      pkg.isLiked = true
      pkg.likeCount = (pkg.likeCount || 0) + 1
      // 찜하기 성공 시 모달 표시
      showLikeModal.value = true
    }
  } catch (error) {
    console.error('togglePackageLike error:', error)
    alert('찜하기에 실패했습니다.')
  }
}

// 찜하기 토글
const toggleLike = async (pkg, event) => {
  event.stopPropagation()

  try {
    if (pkg.isLiked) {
      await api.delete(`/classes/${pkg.id}/like`)
      pkg.isLiked = false
      pkg.likeCount--
    } else {
      await api.post(`/classes/${pkg.id}/like`)
      pkg.isLiked = true
      pkg.likeCount++
    }
  } catch (error) {
    if (error.response?.status === 401) {
      alert('로그인이 필요합니다.')
      router.push('/login')
    } else {
      console.error('toggleLike error:', error)
    }
  }
}

// 찜 수 포맷팅
const formatLikeCount = (count) => {
  if (count >= 1000) {
    return (count / 1000).toFixed(1).replace('.0', '') + 'k'
  }
  return count.toLocaleString()
}

// ===== 배너 슬라이드 (publishing) =====
const currentBannerSlide = ref(0)
const totalBannerSlides = 3
let bannerSlideInterval = null

const setBannerSlide = (index) => {
    currentBannerSlide.value = index
}

const nextBannerSlide = () => {
    currentBannerSlide.value = (currentBannerSlide.value + 1) % totalBannerSlides
}

// 히어로 카드 슬라이드
const currentHeroCardSlide = ref(0)
const totalHeroCardSlides = 3
let heroCardSlideInterval = null

const setHeroCardSlide = (index) => {
    currentHeroCardSlide.value = index
}

const nextHeroCardSlide = () => {
    currentHeroCardSlide.value = (currentHeroCardSlide.value + 1) % totalHeroCardSlides
}

// 현재 히어로 슬라이드 배경 이미지
const currentHeroSlideImage = computed(() => {
    const slides = homepageSections.value.heroSlides
    const slideList = [slides.slide1, slides.slide2, slides.slide3]
    const currentSlide = slideList[currentHeroCardSlide.value]
    // 이미지가 없으면 기본 이미지 사용
    if (!currentSlide?.image) {
        return "url('/src/assets/placeholder.svg')"
    }
    return `url('${currentSlide.image}')`
})

// 현재 히어로 슬라이드 텍스트
const currentHeroSlideText = computed(() => {
    const slides = homepageSections.value.heroSlides
    const slideList = [slides.slide1, slides.slide2, slides.slide3]
    return slideList[currentHeroCardSlide.value] || { title: '', description: '' }
})

// 현재 배너 슬라이드 이미지 (banner-right)
const currentBannerSlideImage = computed(() => {
    const images = homepageSections.value.bannerImages
    const imageList = [images.image1, images.image2, images.image3]
    const currentImage = imageList[currentBannerSlide.value]
    // 이미지가 없으면 기본 이미지 사용
    if (!currentImage) {
        return defaultBannerThumb
    }
    return currentImage
})

// 현재 배너 슬라이드 링크
const currentBannerSlideLink = computed(() => {
    const images = homepageSections.value.bannerImages
    const linkList = [images.link1, images.link2, images.link3]
    return linkList[currentBannerSlide.value] || ''
})

// 배너 클릭 시 링크 이동
const handleBannerClick = () => {
    const link = currentBannerSlideLink.value
    if (!link) return

    // 외부 링크인 경우
    if (link.startsWith('http://') || link.startsWith('https://')) {
        window.open(link, '_blank')
    } else {
        // 내부 링크인 경우
        router.push(link)
    }
}

// 슬라이드 자동 재생 시작
const startSlideAutoPlay = () => {
    bannerSlideInterval = setInterval(nextBannerSlide, 3000)
    heroCardSlideInterval = setInterval(nextHeroCardSlide, 3000)
}

// 슬라이드 자동 재생 정지
const stopSlideAutoPlay = () => {
    if (bannerSlideInterval) {
        clearInterval(bannerSlideInterval)
        bannerSlideInterval = null
    }
    if (heroCardSlideInterval) {
        clearInterval(heroCardSlideInterval)
        heroCardSlideInterval = null
    }
}

// 아카이브 네비게이션 (publishing - UI용)
const currentArchiveNav = ref(0)
const archiveNavItems = [
    {
        title: '면접 기출 아카이빙',
        introTitle: '면접 기출 아카이빙',
        introDescription: '면접은 준비한 만큼 보입니다.<br />기출 아카이빙을 통해 예상 질문을 미리 만나고,<br />답변 전략을 완성하세요.',
        route: '/community/past-papers-2'
    },
    {
        title: '실기 기출문제 수시',
        introTitle: '실기 기출문제 수시',
        introDescription: '수시 실기 기출문제를 통해<br />실전 감각을 익히고,<br />합격의 길을 열어보세요.',
        route: '/community/past-papers?type=early'
    },
    {
        title: '실기 기출문제 정시',
        introTitle: '실기 기출문제 정시',
        introDescription: '정시 실기 기출문제를 통해<br />철저한 준비로<br />목표 대학에 한 발 더 다가가세요.',
        route: '/community/past-papers?type=regular'
    }
]

const currentArchiveItem = computed(() => archiveNavItems[currentArchiveNav.value])

const setArchiveNav = (index) => {
    currentArchiveNav.value = index
    // API 아카이브 탭과 동기화
    const tabMap = ['interview', 'practical-early', 'practical-regular']
    activeArchiveTab.value = tabMap[index]
}

const goToArchivePage = () => {
    const currentItem = archiveNavItems[currentArchiveNav.value]
    if (currentItem?.route) {
        router.push(currentItem.route)
    }
}

// 게시판 탭 (publishing - UI용)
const boardTabs = ['전체', '최신글', '인기글']
const currentFreeBoardTab = ref(0)
const currentAdmissionBoardTab = ref(0)

const setFreeBoardTab = (index) => {
    currentFreeBoardTab.value = index
    // API 탭과 동기화
    const tabMap = ['all', 'latest', 'popular']
    handleFreeBoardTabChange(tabMap[index])
}

const setAdmissionBoardTab = (index) => {
    currentAdmissionBoardTab.value = index
    // API 탭과 동기화
    const tabMap = ['all', 'latest', 'popular']
    handleAdmissionTabChange(tabMap[index])
}

// 배너 슬라이드 번호 포맷 (01, 02, 03)
const formatSlideNumber = (num) => {
    return String(num + 1).padStart(2, '0')
}

// ===== 데이터 로딩 (확장) =====
const fetchHomeData = async () => {
  try {
    const [statsRes, universityRes, noticesRes, interviewsRes, practicalEarlyRes, practicalRegularRes, sectionsRes, instructorsRes] = await Promise.all([
      api.get('/home/stats'),
      api.get('/home/university-stats'),
      api.get('/home/recent-notices'),
      api.get('/home/recent-interviews'),
      api.get('/home/recent-practical-exams?admissionType=early'),
      api.get('/home/recent-practical-exams?admissionType=regular'),
      api.get('/site-settings/homepage-sections'),
      api.get('/home/featured-instructors?limit=8')
    ])

    if (statsRes.data.success) {
      stats.value = statsRes.data.data
    }
    if (universityRes.data.success) {
      universityStats.value = universityRes.data.data
    }
    if (noticesRes.data.success) {
      recentNotices.value = noticesRes.data.data
    }
    if (interviewsRes.data.success) {
      recentInterviews.value = interviewsRes.data.data
    }
    if (practicalEarlyRes.data.success) {
      practicalExamsEarly.value = practicalEarlyRes.data.data
    }
    if (practicalRegularRes.data.success) {
      practicalExamsRegular.value = practicalRegularRes.data.data
    }
    if (sectionsRes.data.success && sectionsRes.data.data) {
      homepageSections.value = { ...homepageSections.value, ...sectionsRes.data.data }
    }
    if (instructorsRes.data.success) {
      featuredInstructors.value = instructorsRes.data.data
    }

    // 게시판, 패키지, 강사 데이터 별도 로딩
    await Promise.all([
      fetchFreeBoardPosts(),
      fetchAdmissionPosts(),
      fetchPackages(),
      fetchMainInstructors()
    ])
  } catch (error) {
    console.error('fetchHomeData error:', error)
  }
}

// 대학별 카운트 가져오기
const getUniversityCount = (slug) => {
    return homepageSections.value.universityStats?.[slug] || 0
}

onMounted(() => {
    fetchHomeData()
    fetchAdBanners()
    startSlideAutoPlay()
    startAdBannerAutoSlide()
})

onUnmounted(() => {
    stopSlideAutoPlay()
    stopAdBannerAutoSlide()
    // 미리보기 모드 정리
    if (isPreviewMode.value) {
        window.removeEventListener('message', handlePreviewMessage)
    }
})
</script>

<style scoped>
.home {
    width: 100%;
}

/* Hero Section */
.hero-section {
    padding: 5rem 0 0 0;
    background-color: #FFFFFF;
}

.hero-container {
    widows: 100%;
    display: flex;
    gap: 2.5rem;
    height: 45rem;
}

/* Main Banner */
.hero-main {
    flex: 1;
    min-width: 0;
    background-image: url('@/assets/placeholder.svg');
    background-size: cover;
    background-position: center;
    border-radius: 1.875rem;
    padding: 4rem;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
}

.hero-main__content {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
}

.hero-main__text {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.hero-main__title {
    font-size: 3.75rem;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.15rem;
    color: #504FFB;
}

.hero-main__description {
    font-size: 1.75rem;
    font-weight: 300;
    line-height: 1.3;
    letter-spacing: -0.07rem;
    color: #0F0F0F;
}

.hero-main__button {
    border-radius: 3.75rem !important;
    padding: 1rem 1.25rem 1rem 1.6875rem !important;
    align-self: flex-start;
    width: auto;
}

/* Right Cards */
.hero-cards {
    width: 27.5rem;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.hero-card {
    border-radius: 1.25rem;
    overflow: hidden;
    position: relative;
}

.hero-card__content {
    padding: 2.5rem 1.875rem;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    z-index: 1;
    pointer-events: none;
}

/* Card 1: Coupon */
.hero-card--coupon {
    flex: 1;
    background-size: cover;
    background-position: center;
    color: white;
}

.hero-card--coupon .hero-card__content {
    padding: 2.5rem 1.875rem 1.875rem;
}

.hero-card__text {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.hero-card__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.06rem;
}

.hero-card__title--bold {
    font-weight: 800;
}

.hero-card__title--black {
    color: #000000;
}

.hero-card__description {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.05rem;
}

.hero-card__pagination {
    display: flex;
    gap: 0.25rem;
    pointer-events: auto;
}

.pagination-dot {
    width: 0.375rem;
    height: 0.375rem;
    border-radius: 0.1875rem;
    background-color: rgba(255, 255, 255, 0.4);
    transition: all 0.3s;
    cursor: pointer;
    pointer-events: auto;
}

.pagination-dot:hover:not(.pagination-dot--active) {
    background-color: rgba(255, 255, 255, 0.6);
}

.pagination-dot--active {
    width: 0.875rem;
    background-color: white;
    cursor: default;
}

/* Card 2: YouTube */
.hero-card--youtube {
    height: 9.375rem;
    background: linear-gradient(to left, #345EF8, #1144FF);
    color: white;
}

.hero-card--youtube .hero-card__content {
    padding: 1.875rem;
    gap: 0.625rem;
}

.hero-card--youtube .hero-card__description {
    font-size: 1rem;
    line-height: 1.5;
    letter-spacing: -0.04rem;
}

/* Card 3: Stats */
.hero-card--stats {
    height: 9.125rem;
    background-color: #F0F1F4;
}

.hero-card--stats .hero-card__content {
    flex-direction: row;
    align-items: flex-end;
    padding: 1.875rem;
}

.hero-card--stats .hero-card__title {
    font-size: 1.5rem;
    line-height: 1.3;
    margin-bottom: 0.625rem;
}

.hero-card__date {
    font-family: 'Pretendard', sans-serif;
    font-size: 0.875rem;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.035rem;
    color: rgba(0, 0, 0, 0.3);
}

.hero-card__number {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    line-height: 1;
}

.hero-card__number .number {
    font-family: 'Pretendard', sans-serif;
    font-size: 2.5rem;
    font-weight: 700;
    letter-spacing: -0.1rem;
    color: #1144FF;
}

.hero-card__number .unit {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.5rem;
    font-weight: 500;
    letter-spacing: -0.06rem;
    color: #1144FF;
}

/* Intro Banner Section */
.intro-banner {
    padding: 5rem 0 5rem 0;
}

.intro-banner__container {
    widows: 100%;
}

.intro-banner__content {
    background-color: rgba(0, 226, 224, 0.22);
    height: 7.5rem;
    border-radius: 1.25rem;
    padding: 0 5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.intro-banner__text {
    display: flex;
    align-items: center;
    gap: 1.25rem;
}

.intro-banner__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.06rem;
    color: #1144FF;
}

.intro-banner__br {
    display: none;
}

.intro-banner__logo {
    width: 2rem;
    height: 2.217375rem;
}

.intro-banner__button {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 6.1875rem;
    background-color: white;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform 0.2s;
}

.intro-banner__arrow {
    width: 0.4375rem;
    height: 0.75rem;
}

/* Cards Section */
.cards-section {
    padding: 0 0 5rem 0;
}

.cards-container {
    widows: 100%;
    display: flex;
    gap: 3.75rem;
    height: 47.375rem;
}

/* Large Card - AI Analysis */
.card-large {
    width: 47.375rem;
    height: 47.375rem;
    border-radius: 1.25rem;
    background-image: url('@/assets/placeholder.svg');
    background-size: cover;
    background-position: center;
    padding: 3.125rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    justify-content: flex-end;
    position: relative;
}

.card-large::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 1.25rem;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0) 40.37%, rgba(0, 0, 0, 0.8) 100%);
    pointer-events: none;
}

.card-large__tag {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.05rem;
    color: white;
    position: relative;
    z-index: 1;
}

.card-large__content {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
    position: relative;
    z-index: 1;
}

.card-large__text {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.card-large__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 2.5rem;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.1rem;
    color: white;
}

.card-large__description {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.125rem;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.045rem;
    color: white;
}

.card-large__button {
    background-color: rgba(255, 255, 255, 0.2) !important;
    border-radius: 2.875rem !important;
    padding: 0.75rem 0.9375rem 0.75rem 1.125rem !important;
    backdrop-filter: none !important;
    align-self: flex-start;
    width: auto;
}

.card-large__button :deep(.btn__text) {
    color: white;
}

/* Right Cards */
.cards-right {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

/* Medium Card - MBTI */
.card-medium {
    height: 23.0625rem;
    border-radius: 1.25rem;
    padding: 2.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
}

.card-medium--mbti {
    background-color: #579DE7;
    overflow: hidden;
}

.card-medium__background {
    position: absolute;
    inset: 0;
    pointer-events: none;
    border-radius: 1.25rem;
    overflow: hidden;
    transform: scaleX(-1);
}

.card-medium__bg-image {
    position: absolute;
    left: 14%;
    top: 16.37%;
    height: 155.14%;
    width: auto;
    max-width: none;
}

.card-medium__more {
    align-self: flex-end;
    position: relative;
    z-index: 1;
    backdrop-filter: blur(0.3125rem);
    background-color: rgba(255, 255, 255, 0.3) !important;
}

.card-medium__text {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    position: relative;
    z-index: 1;
}

.card-medium__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 2rem;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.08rem;
    color: white;
}

.card-medium__description {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.05rem;
    color: white;
}

/* Bottom Two Cards */
.cards-bottom {
    display: flex;
    gap: 1.25rem;
    flex: 1;
}

/* Small Cards */
.card-small {
    flex: 1;
    height: 23.0625rem;
    border-radius: 1.25rem;
    padding: 2.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
    background-size: cover;
    background-position: center;
    background-image: url('@/assets/placeholder.svg');
}

.card-small--jungsi {
    background-image: url('@/assets/placeholder.svg');
}

.card-small::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 1.25rem;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.7) 100%);
    pointer-events: none;
}

.card-small__more {
    align-self: flex-end;
    position: relative;
    z-index: 1;
}

.card-small__text {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    position: relative;
    z-index: 1;
}

.card-small__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 2rem;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.08rem;
    color: white;
}

.card-small__description {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.05rem;
    color: white;
}

/* Review Section */
.review-section {
    height: 18.75rem;
    background: linear-gradient(to right, #504FFB, #3A64FF);
    position: relative;
    overflow: hidden;
    margin-bottom: 5rem;
}

.review-container {
    max-width: 1728px;
    min-width: 1728px;
    margin: 0 auto;
    position: relative;
    height: 100%;
    display: flex;
    align-items: center;
}

@media (min-width: 769px) and (max-width: 1600px) {
  .review-container {
    min-width: 1828px;
  }
}

.review-content {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.review-text {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.review-subtitle {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: -0.05rem;
    color: white;
}

.review-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 3rem;
    line-height: 1.3;
    letter-spacing: -0.12rem;
    color: white;
}

.review-title .bold {
    font-weight: 700;
}

.review-title .light {
    font-weight: 200;
}

.review-button {
    align-self: flex-start;
}

.review-button :deep(.btn__text) {
    color: white;
}

.review-illustration {
    position: absolute;
    right: 8.9375rem;
    top: 1.5rem;
    width: 16.75rem;
    height: 18.5rem;
}

/* Consulting Section */
.consulting-section {
    width: 100%;
    background-color: #F7F8FB;
    margin-bottom: 80px;
}

.consulting-container {
    background-color: #F7F8FB;
}

.consulting-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-top: 4.5rem;
}

.consulting-header__left {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
}

.consulting-header__button--mobile {
    display: none;
}

.consulting-header__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 3rem;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.12rem;
    color: #0F0F0F;
}

.consulting-header__subtitle {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 400;
    line-height: 1.8;
    letter-spacing: -0.05rem;
    color: #3A3A3A;
}


.consulting-description {
    font-family: 'Pretendard', sans-serif;
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.08rem;
    color: #0F0F0F;
    margin-bottom: 5rem;
    margin-top: 5rem;
}

.consulting-cards-wrapper {
    width: 100%;
}

.consulting-swiper {
    padding-bottom: 2rem;
}

.consulting-card {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    padding: 1.25rem;
    border-radius: 1.25rem;
    background-color: #FFFFFF;
    box-shadow: 0 0 0.625rem 0 rgba(0, 0, 0, 0.1);
    cursor: pointer;
}

.consulting-card--elevated {
    margin-bottom: 5rem;
}

.consulting-card--low {
    margin-top: 5rem;
}

.consulting-card__thumbnail {
    position: relative;
    height: 16.25rem;
    border-radius: 1.125rem;
    overflow: hidden;
}

.consulting-card__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.consulting-card__overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.2);
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.consulting-card__badge {
    display: inline-flex;
    padding: 0.3125rem 0.875rem;
    border-radius: 0.5rem;
    background-color: #FF6B6B;
    font-family: 'Pretendard', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.04rem;
    color: #FFFFFF;
    align-self: flex-start;
}

.consulting-card__info {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.consulting-card__name {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.06rem;
    color: #FFFFFF;
}

.consulting-card__specialty {
    font-family: 'Pretendard', sans-serif;
    font-size: 1rem;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.04rem;
    color: #FFFFFF;
}

.consulting-card__content {
    background-color: #FFFFFF;
    border-radius: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.consulting-card__title-box {
    background-color: #F5F7FD;
    padding: 0.75rem 0;
    border-radius: 0.5rem;
    text-align: center;
}

.consulting-card__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.05rem;
    color: #1144FF;
}

.consulting-card__desc-box {
    background-color: #FAFAFA;
    padding: 0.625rem;
    border-radius: 0.5rem;
    min-height: 9rem;
}

.consulting-card__list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
}

.consulting-card__list li {
    font-family: 'Pretendard', sans-serif;
    font-size: 1rem;
    font-weight: 300;
    line-height: 1.8;
    letter-spacing: -0.04rem;
    color: #606060;
    padding-left: 1.5rem;
    position: relative;
}

.consulting-card__list li::before {
    content: '•';
    position: absolute;
    left: 0.625rem;
    color: #606060;
}

/* Package Section */
.package-section {
    padding: 5rem 0 5rem 0;
    background-color: #FFFFFF;
}

.package-container {
    widows: 100%;
    display: flex;
    gap: 5rem;
}

.package-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 2rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.08rem;
    color: #0F0F0F;
    flex-shrink: 0;
}

.package-cards {
    flex: 1;
    display: flex;
    gap: 1.25rem;
}

.package-card {
    flex: 1;
    width: 26.875rem;
    border-radius: 1.25rem;
    overflow: hidden;
    background-color: #F7F8FB;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.package-card__header {
    padding: 1.875rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.package-card__badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.package-card__badge {
    display: inline-flex;
    padding: 0.3125rem 0.875rem;
    border-radius: 1.625rem;
    background-color: #E3E9FF;
    font-family: 'Pretendard', sans-serif;
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.0325rem;
    color: #1144FF;
    align-self: flex-start;
}

.package-card__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.06rem;
    color: #0F0F0F;
}

.package-card__thumbnail {
    position: relative;
    height: 18.75rem;
    border-radius: 1.125rem;
    overflow: hidden;
}

.package-card__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.package-card__overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 1.125rem;
}

.package-card__like {
    position: absolute;
    top: 1.5rem;
    right: 1.5rem;
    width: 2.25rem;
    height: 2.25rem;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.package-card__like-icon {
    width: 2.25rem;
    height: 2.25rem;
    transition: transform 0.2s;
}

.package-card__like:hover .package-card__like-icon {
    transform: scale(1.15);
}

.package-card__info {
    position: absolute;
    bottom: 1.5rem;
    left: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.625rem;
}

.package-card__likes {
    font-family: 'Pretendard', sans-serif;
    font-size: 1rem;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.04rem;
    color: #FFFFFF;
}

/* 찜하기 모달 메시지 */
.like-modal-message {
    font-size: 1rem;
    font-weight: 500;
    line-height: 1.5;
    color: #0F0F0F;
    margin: 0;
    text-align: center;
}

/* Real Line Section */
.realline-section {
    margin: 5rem 0;
    padding: 5rem 0 5rem 0;
    background-color: #F7F8FB;
}

.realline-container {
    background-color: #F7F8FB;
    display: flex;
    justify-content: space-between;
    gap: 3.75rem;
}

.realline-left {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    flex-shrink: 0;
    justify-content: space-between;
}

.realline-icon {
    width: 4.375rem;
    height: 4.375rem;
    margin-bottom: 0.625rem;
}

.realline-icon svg {
    width: 100%;
    height: 100%;
}

.realline-title {
    font-family: 'Pretendard', sans-serif;
    font-size: 3rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.12rem;
    color: #0F0F0F;
}

.realline-description {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.05rem;
    color: #3A3A3A;
}

.realline-content {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
}

.realline-button {
    align-self: flex-start;
    box-shadow: 0rem 1.25rem 1.875rem 0rem rgba(17, 68, 255, 0.3);
}

.realline-right {
    width: 51.25rem;
    flex-shrink: 0;
}

.realline-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
}

.realline-item {
    background-color: #FFFFFF;
    border-radius: 0.75rem;
    padding: 1.875rem;
    display: flex;
    align-items: center;
    gap: 1.25rem;
    box-shadow: 0 0.625rem 1.25rem 0 rgba(89, 91, 98, 0.10);
    cursor: pointer;
}

.realline-item__logo {
    width: 3rem;
    height: 3rem;
    object-fit: contain;
    flex-shrink: 0;
}

.realline-item__text {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
}

.realline-item__name {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.06rem;
    color: #0F0F0F;
}

.realline-item__count {
    font-family: 'Pretendard', sans-serif;
    font-size: 0.875rem;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.035rem;
    color: #8A8A8A;
}

/* Banner Section */
.banner-section {
    background-color: #FFFFFF;
}

.banner-container {
    widows: 100%;
    display: flex;
    gap: 1.25rem;
}

.banner-left {
    width: 67.5rem;
    height: 29rem;
    border-radius: 1.5rem;
    position: relative;
    overflow: hidden;
    flex-shrink: 0;
}

.banner-left__bg {
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, #81B1FF, #67A2FF);
}

.banner-left__image {
    position: absolute;
    right: 0%;
    top: -5%;
    width: 25rem;
    height: 29rem;
    object-fit: cover;
    transform: rotate(195deg);
}

.banner-left__content {
    position: relative;
    height: 100%;
    padding: 3.75rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
    z-index: 1;
}

.banner-left__text {
    margin-top: 1rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.banner-left__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 3rem;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.12rem;
    color: #FFFFFF;
}

.banner-left__description {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.05rem;
    color: #FFFFFF;
}

.banner-left__cards {
    display: flex;
    gap: 0.625rem;
}

.banner-card {
    flex: 1;
    background: rgba(255, 255, 255, 0.1);
    border: 0.0625rem solid rgba(255, 255, 255, 0.3);
    border-radius: 0.75rem;
    padding: 2rem 2.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    backdrop-filter: blur(0.9375rem);
    cursor: pointer;
    transition: all 0.2s;
}

.banner-card:hover {
    background: rgba(255, 255, 255, 0.15);
}

.banner-card__text {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
}

.banner-card__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.5rem;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.06rem;
    color: #FFFFFF;
}

.banner-card__desc {
    font-family: 'Pretendard', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1;
    letter-spacing: -0.04rem;
    color: #FFFFFF;
}

.banner-card__icon {
    width: 3.5rem;
    height: 3.5rem;
    border-radius: 62.4375rem;
    background: rgba(255, 255, 255, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.banner-card__icon img {
    width: 2rem;
    height: 2rem;
}

.banner-right {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.25rem;
}

.banner-thumbnail {
    width: 100%;
    height: 27.25rem;
    border-radius: 1.25rem;
    position: relative;
    overflow: hidden;
}

.banner-thumbnail--clickable {
    cursor: pointer;
}

.banner-thumbnail__image {
    width: 100%;
    height: 204.36%;
    object-fit: cover;
    object-position: center top;
    position: absolute;
    top: -1.5%;
    left: 0;
}

.banner-thumbnail__badge {
    position: absolute;
    right: 1.5rem;
    bottom: 1.5rem;
    padding: 0.3125rem 0.875rem;
    border-radius: 1.625rem;
    background: rgba(255, 255, 255, 0.5);
    border: 0.0625rem solid rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(0.25rem);
    font-family: 'Pretendard', sans-serif;
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.0325rem;
    color: #FFFFFF;
    z-index: 1;
}

.banner-pagination {
    display: flex;
    gap: 0.5rem;
    align-items: center;
}

.banner-pagination__dot {
    width: 1rem;
    height: 0.5rem;
    border-radius: 62.4375rem;
    background-color: #E8E8E8;
    transition: all 0.3s;
    cursor: pointer;
}

.banner-pagination__dot:hover:not(.banner-pagination__dot--active) {
    background-color: #C8C8C8;
}

.banner-pagination__dot--active {
    width: 4rem;
    background-color: #1144FF;
    cursor: default;
}

/* Archive Section */
.archive-section {
    padding: 5rem 0 5rem 0;
    background-color: #FFFFFF;
}

.archive-container {
    widows: 100%;
}

.archive-header {
    margin-bottom: 2.5rem;
}

.archive-header__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 3rem;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.12rem;
    color: #0F0F0F;
    margin-bottom: 1.25rem;
}

.archive-header__subtitle {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.05rem;
    color: #3A3A3A;
}

.archive-content {
    display: flex;
    justify-content: space-between;
    height: 28.4375rem;
    gap: 1.25rem;
}

.archive-nav {
    flex-shrink: 0;
    background-color: #FFFFFF;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding: 3.75rem 0;
}

.archive-nav__item {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    cursor: pointer;
    padding: 0.625rem 1.25rem;
    border: none;
    background: transparent;
    border-radius: 6.1875rem;
    transition: all 0.2s;
}

.archive-nav__item--active {
    background-color: #345EF8;
    padding: 0.625rem 1.25rem;
}

.archive-nav__item:hover:not(.archive-nav__item--active) {
    background-color: #F5F5F5;
}

.archive-nav__badge {
    width: 0.75rem;
    height: 0.25rem;
    background-color: #FFFFFF;
    border-radius: 0.125rem;
}

.archive-nav__dot {
    width: 0.3125rem;
    height: 0.3125rem;
    background-color: #CEE2FF;
    border-radius: 50%;
}

.archive-nav__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.125rem;
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: -0.045rem;
    color: #3A3A3A;
    flex: 1;
}

.archive-nav__item--active .archive-nav__title {
    color: #FFFFFF;
}

.archive-nav__icon {
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 6.1875rem;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
}

.archive-nav__icon--grey {
    background-color: #FAFAFC;
}

.archive-nav__icon img {
    width: 1.5rem;
    height: 1.5rem;
}

.archive-main {
    flex: 1;
}

.archive-main__content {
    background-color: #F7F8FB;
    border-radius: 1.875rem;
    padding: 2.5rem;
    display: flex;
    gap: 3.75rem;
    height: 100%;
}

.archive-intro {
    width: 17.1875rem;
    display: flex;
    flex-direction: column;
    padding: 2.5rem 0;
}

.archive-intro__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 2.25rem;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: -0.09rem;
    color: #000000;
    margin-bottom: 1.25rem;
}

.archive-intro__description {
    font-family: 'Pretendard', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.04rem;
    color: #000000;
    margin-bottom: 1.25rem;
}

.archive-intro__button {
    box-shadow: 0rem 1.25rem 1.875rem 0rem rgba(17, 68, 255, 0.3);
    align-self: flex-start;
}

.archive-cards {
    flex: 1;
    display: flex;
    gap: 1.25rem;
}

.archive-card {
    flex: 1;
    width: 21.875rem;
    border-radius: 1.25rem;
    overflow: hidden;
    background-color: #FFFFFF;
    cursor: pointer;
}

.archive-card__thumbnail {
    position: relative;
    height: 15rem;
    border-radius: 1.125rem;
    overflow: hidden;
}

.archive-card__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.archive-card__bookmark {
    position: absolute;
    top: 1.5rem;
    right: 1.5rem;
    width: 2.25rem;
    height: 2.25rem;
}

.archive-card__content {
    padding: 1.875rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.archive-card__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.06rem;
    color: #0F0F0F;
}

.archive-card__description {
    font-family: 'Pretendard', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.04rem;
    color: #000000;
}

/* Board Section */
.board-section {
    background-color: #FFFFFF;
}

.board-container {
    widows: 100%;
    display: flex;
    gap: 4rem;
    justify-content: center;
}

.board-box {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.board-box__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.board-box__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.08rem;
    color: #000000;
}

.board-box__tabs {
    display: inline-flex;
    gap: 0.5rem;
    padding: 0.625rem;
    background-color: #F7F8FB;
    border-radius: 6.1875rem;
}

.board-tab {
    min-width: 3.5rem;
    height: 2.5rem;
    padding: 0 1.5rem;
    border: none;
    background-color: #FFFFFF;
    font-family: 'Pretendard', sans-serif;
    font-size: 1.125rem;
    font-weight: 500;
    line-height: 1;
    letter-spacing: -0.045rem;
    color: #1E2124;
    cursor: pointer;
    border-radius: 6.1875rem;
    transition: all 0.2s;
    text-align: center;
    white-space: nowrap;
}

.board-tab--active {
    background-color: #1144FF;
    color: #FFFFFF;
    font-weight: 600;
}

.board-box__list {
    display: flex;
    flex-wrap: wrap;
    gap: 1.25rem;
}

.board-item {
    flex: 1;
    min-width: 0;
    padding: 1rem;
    border-radius: 0.75rem;
    border: 0.0625rem solid #1144FF;
    background-color: #FFFFFF;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    cursor: pointer;
}

.board-item__header {
    display: flex;
    align-items: center;
    height: 2.25rem;
    margin-bottom: 0.625rem;
}

.board-item__category {
    font-size: 1rem;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.04rem;
    color: #1E2124;
    text-align: center;
    display: flex;
    align-items: center;
    height: 2.25rem;
    border-bottom: 0.125rem solid #1144FF;
}

.board-item__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.04rem;
    color: #1E2124;
}

.board-item__date {
    font-family: 'Pretendard', sans-serif;
    font-size: 0.875rem;
    font-weight: 300;
    line-height: 1.2;
    letter-spacing: -0.035rem;
    color: #8A8A8A;
}

/* Support Section */
.support-section {
    padding: 5rem 0 5rem 0;
    background-color: #FFFFFF;
}

.support-container {
    widows: 100%;
}

.support-header {
    margin-bottom: 2.5rem;
}

.support-header__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 3rem;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.12rem;
    color: #0F0F0F;
    margin-bottom: 1.25rem;
}

.support-header__subtitle {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: -0.05rem;
    color: #3A3A3A;
}

.support-cards {
    display: flex;
    gap: 2.5rem;
}

.support-card {
    flex: 1;
    height: 6.5rem;
    border-radius: 1.25rem;
    background-color: #F1F1F1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.875rem 2.5rem;
}

.support-card__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 1.25rem;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: -0.05rem;
    color: #000000;
}

/* Final Banner Section */
.final-banner-section {
    padding: 2.5rem 0 5rem 0;
    background-color: #FFFFFF;
}

.final-banner {
    width: 100%;
    height: 26.5rem;
    position: relative;
    overflow: hidden;
}

.final-banner__background {
    position: absolute;
    inset: 0;
    pointer-events: none;
}


.final-banner__bg-image {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 50%;
}

.final-banner__overlay-container {
    position: absolute;
    inset: 0;
    overflow: hidden;
}

.final-banner__overlay-image {
    position: absolute;
    left: 40%;
    top: 0;
    width: auto;
    height: 100%;
    max-width: none;
}

.final-banner__dim {
    position: absolute;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.4);
}

.final-banner__content {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.25rem;
    height: 100%;
    padding: 7.5rem 45.8125rem;
}

.final-banner__title {
    font-family: 'Pretendard', sans-serif;
    font-size: 3.5rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.14rem;
    color: #FFFFFF;
    text-align: center;
    white-space: nowrap;
}

.final-banner__pagination {
    position: absolute;
    bottom: 1.5rem;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 0.5rem;
    z-index: 10;
}

.final-banner__dot {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: 50%;
    background-color: rgba(255, 255, 255, 0.4);
    cursor: pointer;
    transition: background-color 0.3s ease, transform 0.3s ease;
}

.final-banner__dot:hover {
    background-color: rgba(255, 255, 255, 0.7);
}

.final-banner__dot--active {
    background-color: #FFFFFF;
    transform: scale(1.2);
}

/* Mobile Responsive */
@media (max-width: 768px) {

    /* Hero Section */
    .hero-section {
        padding: 1rem 1rem 0;
    }

    .hero-container {
        flex-direction: column;
        height: auto;
        gap: 1.25rem;
    }

    .hero-main {
        width: 100%;
        min-height: 20rem;
        padding: 1.5rem;
        border-radius: 1.25rem;
    }

    .hero-main__content {
        gap: 1.25rem;
    }

    .hero-main__text {
        gap: 0.625rem;
    }

    .hero-main__title {
        font-size: 24px;
        line-height: 1.35;
        letter-spacing: -0.065rem;
    }

    .hero-main__description {
        font-size: 0.9375rem;
        line-height: 1.4;
        letter-spacing: -0.0375rem;
    }

    .hero-main__button {
        padding: 10px 20px 10px 27px !important;
        font-size: 16px !important;
        border-radius: 3.125rem !important;
    }

    .hero-cards {
        width: 100%;
        gap: 1.25rem;
    }

    .hero-card__pagination {
        display: none;
    }

    .hero-card--coupon .hero-card__content {
        padding: 1.25rem 1.5rem;
    }

    .hero-card__title {
        font-size: 20px;
        line-height: 1.4;
        letter-spacing: -0.04rem;
    }

    .hero-card__description {
        font-size: 15px;
        line-height: 1.3;
        letter-spacing: -0.0325rem;
    }

    .hero-card--youtube {
        height: auto;
    }

    .hero-card--youtube .hero-card__content {
        padding: 1.25rem 1.5rem;
        gap: 0.5rem;
    }

    .hero-card--youtube .hero-card__title {
        font-size: 1rem;
    }

    .hero-card--youtube .hero-card__description {
        font-size: 0.6875rem;
        line-height: 1.4;
        letter-spacing: -0.0275rem;
    }

    .hero-card--stats {
        height: auto;
    }

    .hero-card--stats .hero-card__content {
        padding: 1.25rem 1.5rem;
        gap: 1rem;
    }

    .hero-card--stats .hero-card__title {
        font-size: 1rem;
        line-height: 1.35;
        margin-bottom: 0.25rem;
    }

    .hero-card__date {
        font-size: 0.6875rem;
        letter-spacing: -0.0275rem;
    }

    .hero-card__number .number {
        font-size: 1.625rem;
        letter-spacing: -0.065rem;
    }

    .hero-card__number .unit {
        font-size: 0.9375rem;
        letter-spacing: -0.0375rem;
    }

    /* Intro Banner Section */
    .intro-banner {
        padding: 20px 1rem;
    }

    .intro-banner__content {
        height: auto;
        border-radius: 1.25rem;
        padding: 1.25rem;
    }

    .intro-banner__title {
        font-size: 1rem;
        line-height: 1;
        letter-spacing: -0.04rem;
    }

    .intro-banner__br {
        display: block;
    }

    .intro-banner__button {
        width: 36px;
        height: 36px;
    }

    .intro-banner__arrow {
        width: 8px;
        height: 16px;
    }

    /* Cards Section */
    .cards-section {
        padding: 0 1.25rem 1.25rem;
    }

    .cards-container {
        flex-direction: column;
        gap: 1.25rem;
        height: auto;
    }

    .card-large {
        width: 100%;
        aspect-ratio: 1 / 1;
        height: auto;
        padding: 1.5rem;
        border-radius: 1.25rem;
    }

    .card-large__tag {
        font-size: 1.25rem;
        line-height: 1;
        letter-spacing: -0.05rem;
    }

    .card-large__content {
        gap: 2.5rem;
    }

    .card-large__text {
        gap: 1rem;
    }

    .card-large__title {
        font-size: 2.25rem;
        line-height: 1.3;
        letter-spacing: -0.09rem;
    }

    .card-large__description {
        font-size: 0.9375rem;
        line-height: 1.5;
        letter-spacing: -0.0375rem;
    }

    .card-large__button {
        padding: 0.75rem 0.9375rem 0.75rem 1.125rem !important;
        font-size: 1rem !important;
    }

    .cards-right {
        width: 100%;
        gap: 1.25rem;
    }

    .card-medium {
        width: 100%;
        height: 15rem;
        padding: 1.25rem;
    }

    .card-medium__title {
        font-size: 1.25rem;
        line-height: 1;
        letter-spacing: -0.05rem;
    }

    .card-medium__description {
        font-size: 0.9375rem;
        line-height: 1.5;
        letter-spacing: -0.0375rem;
    }

    .card-medium__more {
        padding: 0.375rem 0.375rem 0.375rem 1rem !important;
        font-size: 0.9375rem !important;
    }

    .cards-bottom {
        flex-direction: row;
        gap: 1.25rem;
    }

    .card-small {
        flex: 1;
        width: auto;
        height: 11.875rem;
        padding: 1rem;
    }

    .card-small__more {
        padding: 0.125rem 0.25rem 0.125rem 0.5rem !important;
        font-size: 0.875rem !important;
    }

    .card-small__title {
        font-size: 1rem;
        line-height: 1;
        letter-spacing: -0.04rem;
    }

    .card-small__text {
        gap: 4px;
    }

    .card-small__description {
        font-size: 0.8125rem;
        line-height: 1.5;
        letter-spacing: -0.0325rem;
    }

    /* Review Section */
    .review-section {
        height: auto;
        margin-bottom: 2rem;
        padding: 18.5px 20px;
    }

    .review-content {
        position: relative;
        width: 100%;
        transform: none;
        gap: 0.875rem;
        padding-right: 9rem;
    }

    .review-subtitle {
        font-size: 15px;
        line-height: 1.5;
        letter-spacing: -0.0325rem;
    }

    .review-title {
        font-size: 20px;
        line-height: 1.35;
        letter-spacing: -0.055rem;
    }

    .review-button {
        font-size: 15px !important;
        padding: 7px 15px 7px 18px !important;
    }

    .review-illustration {
        display: none;
    }

    /* Consulting Section */
    .consulting-section {
        padding: 2.5rem 1.25rem;
    }

    .consulting-header {
        flex-direction: column;
        gap: 0;
        padding-top: 0;
    }

    .consulting-header__left {
        width: 100%;
        gap: 0.625rem;
    }

    .consulting-header__top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
    }

    .consulting-header__button--mobile {
        display: inline-flex !important;
        flex-wrap: nowrap !important;
        white-space: nowrap !important;
    }

    .consulting-header__button--desktop {
        display: none;
    }

    .consulting-header__title {
        font-size: 2rem;
        line-height: 1.3;
        letter-spacing: -0.08rem;
    }

    .consulting-header__subtitle {
        font-size: 1rem;
        line-height: 1.8;
        letter-spacing: -0.04rem;
    }

    .consulting-description {
        font-size: 1.25rem;
        line-height: 1.3;
        letter-spacing: -0.05rem;
        margin: 2.5rem 0;
    }

    .consulting-cards-wrapper {
        width: 100%;
    }

    .consulting-swiper {
        padding-bottom: 1rem;
    }

    .consulting-card {
        padding: 1rem;
        border: 1px solid #e5e8f2;
        gap: 1.25rem;
        box-shadow: none;
        box-sizing: border-box;
    }

    .consulting-card--elevated {
        margin-bottom: 0;
    }

    .consulting-card--low {
        margin-top: 0;
    }

    .consulting-card__thumbnail {
        height: 10rem;
        border-radius: 0.625rem;
    }

    .consulting-card__overlay {
        padding: 1.5rem;
    }

    .consulting-card__badge {
        font-size: 0.8125rem;
        line-height: 1;
        padding: 0.3125rem 0.625rem;
        border-radius: 0.5rem;
        align-self: flex-end;
    }

    .consulting-card__name {
        font-size: 1.5rem;
        line-height: 1;
        letter-spacing: -0.06rem;
    }

    .consulting-card__specialty {
        font-size: 1rem;
        line-height: 1;
        letter-spacing: -0.04rem;
    }

    .consulting-card__title {
        font-size: 1rem;
        line-height: 1;
        letter-spacing: -0.04rem;
    }

    .consulting-card__content {
        background-color: transparent;
        border-radius: 0;
    }

    .consulting-card__desc-box {
        background-color: transparent;
        padding: 0;
        border-radius: 0;
        min-height: 8rem;
    }

    .consulting-card__list {
        padding: 0;
        margin: 0;
    }

    .consulting-card__list li {
        font-size: 0.9375rem;
        line-height: 1.6;
        letter-spacing: -0.0375rem;
        padding-left: 1.40625rem;
    }

    .consulting-card__list li::before {
        left: 0.40625rem;
    }

    /* Package Section */
    .package-section {
        padding: 2.5rem 1.25rem;
    }

    .package-container {
        flex-direction: column;
        gap: 2.5rem;
    }

    .package-title {
        font-size: 2rem;
        line-height: 1.3;
        letter-spacing: -0.08rem;
    }

    .package-cards {
        flex-direction: row;
        gap: 1.25rem;
        padding-bottom: 0.4rem;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
    }

    .package-card {
        width: 21.1875rem;
        min-width: 21.1875rem;
        flex-shrink: 0;
        border-radius: 1.25rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
    }

    .package-card__header {
        padding: 1.5rem;
        gap: 1.25rem;
    }

    .package-card__badge {
        font-size: 0.8125rem;
        line-height: 1;
        padding: 0.3125rem 0.875rem;
        letter-spacing: -0.0325rem;
    }

    .package-card__title {
        font-size: 1.25rem;
        line-height: 1.3;
        letter-spacing: -0.05rem;
    }

    .package-card__thumbnail {
        height: 11.8125rem;
        border-radius: 1.125rem;
    }

    .package-card__overlay {
        border-radius: 1.125rem;
    }

    .package-card__like {
        top: 1rem;
        right: 1rem;
        width: 1.5rem;
        height: 1.5rem;
    }

    .package-card__like-icon {
        width: 1.5rem;
        height: 1.5rem;
    }

    .package-card__info {
        bottom: 1rem;
        left: 1rem;
    }

    .package-card__likes {
        font-size: 0.875rem;
    }

    /* Real Line Section */
    .realline-section {
        margin: 0;
        padding: 2.5rem 1.25rem;
    }

    .realline-container {
        flex-direction: column;
        gap: 2.5rem;
    }

    .realline-left {
        gap: 1.25rem;
    }

    .realline-icon {
        width: 4.375rem;
        height: 4.375rem;
        margin-bottom: 0.25rem;
    }

    .realline-title {
        font-size: 1.5rem;
        line-height: 1.3;
        letter-spacing: -0.06rem;
    }

    .realline-description {
        font-size: 0.875rem;
        line-height: 1.5;
        letter-spacing: -0.035rem;
    }

    .realline-button {
        font-size: 1rem !important;
        padding: 0.625rem 0.9375rem 0.625rem 1.125rem !important;
        gap: 0.5rem;
        border-radius: 99px;
    }

    .realline-right {
        width: 100%;
    }

    .realline-grid {
        gap: 0.625rem;
    }

    .realline-item {
        padding: 1.5rem 0.75rem;
        gap: 0.625rem;
        width: 100%;
        flex-shrink: 0;
    }

    .realline-item__logo {
        width: 3rem;
        height: 3rem;
    }

    .realline-item__name {
        font-size: 1rem;
        line-height: 1;
        letter-spacing: -0.04rem;
    }

    .realline-item__count {
        font-size: 0.8125rem;
        line-height: 1.3;
        letter-spacing: -0.0325rem;
    }

    /* Banner Section */
    .banner-section {
        padding: 2.5rem 1.25rem;
    }

    .banner-container {
        flex-direction: column;
        gap: 1.25rem;
    }

    .banner-left {
        width: 100%;
        height: auto;
        padding: 1.875rem;
        border-radius: 1.5rem;
    }


    .banner-left__content {
        padding: 0;
        gap: 1.25rem;
    }

    .banner-left__title {
        font-size: 2rem;
        line-height: 1;
        letter-spacing: -0.08rem;
    }

    .banner-left__description {
        font-size: 0.9375rem;
        line-height: 1.5;
        letter-spacing: -0.0375rem;
    }

    .banner-left__cards {
        gap: 0.625rem;
        flex-direction: column;
    }

    .banner-card {
        padding: 1.5rem;
        gap: 0.625rem;
        border-radius: 0.75rem;
    }

    .banner-card__title {
        font-size: 1.25rem;
        line-height: 1;
        letter-spacing: -0.05rem;
    }

    .banner-card__desc {
        font-size: 0.875rem;
        line-height: 1;
        letter-spacing: -0.035rem;
    }

    .banner-card__icon {
        width: 3.5rem;
        height: 3.5rem;
    }

    .banner-right {
        width: 100%;
    }

    .banner-thumbnail {
        height: 15rem;
        border-radius: 1.25rem;
        padding: 1.5rem;
    }

    .banner-pagination {
        gap: 0.5rem;
    }

    .banner-pagination__dot {
        height: 0.5rem;
        border-radius: 999px;
    }

    .banner-pagination__dot--active {
        width: 4rem;
    }

    .banner-pagination__dot--inactive {
        width: 1rem;
    }

    /* Archive Section */
    .archive-section {
        padding: 2.5rem 1.25rem;
    }

    .archive-header {
        gap: 0.625rem;
        margin-bottom: 1.25rem;
    }

    .archive-header__title {
        font-size: 1.5rem;
        line-height: 1.3;
        letter-spacing: -0.06rem;
    }

    .archive-header__subtitle {
        font-size: 0.9375rem;
        line-height: 1.5;
        letter-spacing: -0.0375rem;
    }

    .archive-content {
        flex-direction: column;
        gap: 0.5rem;
        height: auto;
    }

    .archive-nav {
        display: none;
    }

    .archive-main {
        width: 100%;
    }

    .archive-main__content{
        flex-direction: column;
        gap: 20px;
        padding: 24px;
    }

    .archive-intro {
        gap: 1.25rem;
        padding: 2.5rem 0;
    }

    .archive-intro__title {
        font-size: 2rem;
        line-height: 1.3;
        letter-spacing: -0.08rem;
        margin-bottom: 0;
    }

    .archive-intro__description {
        font-size: 1rem;
        line-height: 1.5;
        letter-spacing: -0.04rem;
        margin-bottom: 0;
    }

    .archive-intro__button {
        font-size: 1.25rem !important;
        padding: 0.625rem 0.9375rem 0.625rem 1.125rem !important;
    }

    .archive-cards {
        display: flex;
        flex-direction: row;
        gap: 1.25rem;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 0;
        width: 100%;
    }

    .archive-card {
        width: 19.375rem;
        min-width: 19.375rem;
        flex-shrink: 0;
        border-radius: 1.25rem;
    }

    .archive-card__thumbnail {
        height: 11.25rem;
        border-radius: 1.125rem;
        padding: 1.5rem;
    }

    .archive-card__content {
        padding: 1.5rem;
        gap: 0.625rem;
    }

    .archive-card__title {
        font-size: 1.125rem;
        line-height: 1.3;
        letter-spacing: -0.045rem;
    }

    .archive-card__description {
        font-size: 0.9375rem;
        line-height: 1.5;
        letter-spacing: -0.0375rem;
    }

    /* Board Section */
    .board-section {
        padding: 2.5rem 1.25rem;
    }

    .board-container {
        flex-direction: column;
        gap: 4rem;
    }

    .board-box {
        width: 100%;
    }

    .board-box__header {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 0;
        margin-bottom: 0;
    }

    .board-box__title {
        font-size: 2rem;
        line-height: 1.3;
        letter-spacing: -0.08rem;
    }

    .board-box__button {
        font-size: 0.875rem !important;
        padding: 0.375rem 0.625rem 0.375rem 0.75rem !important;
        gap: 0.25rem;
    }

    .board-box__tabs {
        gap: 8px;
        padding: 0.625rem;
        background-color: #F7F8FB;
        border-radius: 99px;
        margin-bottom: 0;
    }

    .board-tab {
        font-size: 1rem;
        line-height: 1;
        letter-spacing: -0.04rem;
        padding: 0 1rem;
        height: 2.5rem;
        min-width: 3.5rem;
        border-radius: 99px;
    }

    .board-list {
        display: flex;
        flex-wrap: wrap;
        gap: 1.25rem;
    }

    .board-item {
        gap: 0.625rem;
        padding: 1rem;
        flex: 1;
        min-width: calc(50% - 0.625rem);
        border: 1px solid #1144FF;
        border-radius: 0.75rem;
        background-color: #FFFFFF;
        box-shadow: 0 0.25rem 0.625rem 0 rgba(110, 131, 123, 0.3);
    }

    .board-item__header {
        gap: 1.25rem;
    }

    .board-item__category {
        font-size: 1rem;
        line-height: 1;
        letter-spacing: -0.04rem;
        padding: 0 0 0.625rem 0;
        border: none;
        border-bottom: 2px solid #1144FF;
    }

    .board-item__content {
        gap: 1.25rem;
    }

    .board-item__title {
        font-size: 1rem;
        line-height: 1.5;
        letter-spacing: -0.04rem;
    }

    .board-item__date {
        font-size: 0.875rem;
        line-height: 1.2;
        letter-spacing: -0.035rem;
    }

    /* Support Section */
    .support-section {
        padding: 2.5rem 1.25rem;
    }

    .support-header {
        margin-bottom: 1.25rem;
        gap: 0.625rem;
    }

    .support-header__title {
        font-size: 2rem;
        line-height: 1.3;
        letter-spacing: -0.08rem;
        margin-bottom: 0;
    }

    .support-header__subtitle {
        font-size: 1rem;
        line-height: 1.5;
        letter-spacing: -0.04rem;
    }

    .support-cards {
        flex-direction: column;
        gap: 0.625rem;
    }

    .support-card {
        height: auto;
        padding: 1.875rem 2.5rem;
        border-radius: 1.25rem;
        background-color: #F1F1F1;
    }

    .support-card__title {
        font-size: 1.25rem;
        line-height: 1.5;
        letter-spacing: -0.05rem;
    }

    .support-card__button {
        font-size: 1.25rem !important;
        padding: 0.625rem 0.9375rem 0.625rem 1.125rem !important;
        gap: 0.5rem;
    }

    /* Final Banner Section */
    .final-banner-section {
        padding: 40px 0 20px 0;
    }

    .final-banner {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: auto;
        min-height: 17rem;
        overflow: hidden;
    }

    .final-banner__content {
        padding: 2.75rem 1.5rem;
        gap: 20px;
    }

    .final-banner__title {
        font-size: 32px;
        line-height: 1.35;
        letter-spacing: -0.055rem;
        white-space: normal;
    }

    .final-banner__button {
        font-size: 16px !important;
        padding: 0.8125rem 1.5rem 0.875rem !important;
        letter-spacing: -0.04rem !important;
        border-radius: 3.125rem !important;
    }
}
</style>
