<template>
  <footer class="footer">
    <div class="footer__container">
      <div class="footer__top">
        <div class="footer__logo">
          <img src="@/assets/placeholder.svg" alt="Art Admission Platform" />
        </div>
        <div class="footer__social">
          <a v-if="socialLinks.instagram" :href="socialLinks.instagram" class="social-link" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
            <img src="@/assets/icons/icon-insta.svg" alt="Instagram" />
          </a>
          <a v-if="socialLinks.youtube" :href="socialLinks.youtube" class="social-link" aria-label="YouTube" target="_blank" rel="noopener noreferrer">
            <img src="@/assets/icons/icon-youtube.svg" alt="YouTube" />
          </a>
          <a v-if="socialLinks.blog" :href="socialLinks.blog" class="social-link" aria-label="Naver Blog" target="_blank" rel="noopener noreferrer">
            <img src="@/assets/icons/icon-blog.svg" alt="Naver Blog" />
          </a>
        </div>
      </div>

      <div class="footer__bottom">
        <div class="footer__content">
          <div class="footer__info">
            <p class="info-text">
              회사명 : {{ companyInfo.companyName }}<br />
              대표자명 : {{ companyInfo.ceoName }}<br />
              사업자등록번호 : {{ companyInfo.businessNumber }}<br />
              통신판매업신고번호 : {{ companyInfo.onlineBusinessNumber }}<br />
              주소 : {{ companyInfo.address }}<br />
              전화번호 : {{ companyInfo.phone }}<br />
              메일 : {{ companyInfo.email }}<br />
              <br />
              개인정보 보호책임자 : {{ companyInfo.privacyOfficer }}
            </p>
          </div>

          <div class="footer__terms">
            <p class="terms">
              <router-link to="/support/terms" class="terms-link">이용약관</router-link> |
              <router-link to="/support/privacy" class="terms-link">개인정보취급방침</router-link>
            </p>
            <p class="copyright">© {{ companyInfo.companyName }} All Rights Reserved.</p>
          </div>
        </div>

        <div class="footer__menu">
          <router-link to="/about" class="menu-link">회사소개</router-link>
          <router-link to="/community/notice" class="menu-link">공지사항</router-link>
          <router-link to="/support/terms" class="menu-link">이용약관</router-link>
          <router-link to="/support/terms#refund" class="menu-link" @click="scrollToRefund">환불정책</router-link>
          <router-link to="/support/faq" class="menu-link">자주하는 질문</router-link>
          <a href="#" class="menu-link" @click.prevent="openChannelTalk">1:1 문의</a>
          <a href="#" class="menu-link" @click.prevent="openChannelTalk">입점 문의</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/utils/api'

const companyInfo = ref({
  companyName: '',
  ceoName: '',
  businessNumber: '',
  onlineBusinessNumber: '',
  address: '',
  phone: '',
  email: '',
  privacyOfficer: ''
})

const socialLinks = ref({
  instagram: '',
  youtube: '',
  blog: ''
})

const scrollToRefund = () => {
  setTimeout(() => {
    const refundSection = document.getElementById('refund')
    if (refundSection) {
      refundSection.scrollIntoView({ behavior: 'smooth' })
    }
  }, 100)
}

const openChannelTalk = () => {
  if (window.ChannelIO) {
    window.ChannelIO('showMessenger')
  } else {
    alert('채널톡을 불러오는 중입니다. 잠시 후 다시 시도해주세요.')
  }
}

onMounted(async () => {
  try {
    const [companyRes, socialRes] = await Promise.all([
      api.get('/site-settings/company-info'),
      api.get('/site-settings/social-links')
    ])
    if (companyRes.data.success && companyRes.data.data) {
      companyInfo.value = { ...companyInfo.value, ...companyRes.data.data }
    }
    if (socialRes.data.success && socialRes.data.data) {
      socialLinks.value = { ...socialLinks.value, ...socialRes.data.data }
    }
  } catch (error) {
    // 기본값 사용
  }
})
</script>

<style scoped>
.footer {
  background-color: #FFFFFF;
  padding: 3.75rem 0;
  width: 100%;
  box-sizing: border-box;
}

.footer__container {
  max-width: 1728px;
  min-width: 1728px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  padding: 0;
} 

@media (min-width: 769px) and (max-width: 1600px) {
  .footer__container {
    min-width: 1828px;
  }
}

/* Top Section - Logo and SNS */
.footer__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.footer__logo img {
  width: 16rem;
  height: 2.75rem;
  display: block;
}

.footer__social {
  display: flex;
  gap: 1.25rem;
  align-items: center;
}

.social-link {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.2s;
}

.social-link img {
  width: 100%;
  height: 100%;
}

.social-link:hover {
  opacity: 0.7;
}

/* Bottom Section */
.footer__bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.footer__content {
  display: flex;
  gap: 10rem;
  align-items: flex-end;
}

.footer__info {
  flex-shrink: 0;
}

.info-text {
  font-family: 'Pretendard', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 2;
  color: #3A3A3A;
  white-space: pre-line;
}

.footer__terms {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
  width: 13.8125rem;
}

.terms,
.copyright {
  font-family: 'Noto Sans', 'Noto Sans KR', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.3;
  color: #3A3A3A;
}

.terms-link {
  color: #3A3A3A;
  text-decoration: none;
  transition: color 0.2s;
}

.terms-link:hover {
  color: #1144FF;
}

/* Right Menu */
.footer__menu {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
  align-items: flex-end;
}

.menu-link {
  font-family: 'Noto Sans', 'Noto Sans KR', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.3;
  color: #3A3A3A;
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.2s;
}

.menu-link:hover {
  color: #1144FF;
}

/* Mobile Responsive Styles */
@media (max-width: 768px) {
  .footer {
    padding: 40px 20px;
  }

  .footer__container {
    min-width: 100%;
    max-width: 100%;
    gap: 20px;
  }

  /* Top Section - Logo and SNS */
  .footer__top {
    flex-direction: column;
    gap: 20px;
  }

  .footer__logo img {
    width: 256px;
    height: 44px;
  }

  .footer__social {
    gap: 20px;
  }

  .social-link {
    width: 32px;
    height: 32px;
  }

  /* Bottom Section */
  .footer__bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }

  .footer__content {
    flex-direction: column;
    gap: 20px;
    width: 100%;
    align-items: flex-start;
  }

  .footer__info {
    width: 100%;
  }

  .info-text {
    font-size: 14px;
    line-height: 2;
    white-space: normal;
  }

  .footer__terms {
    width: 100%;
  }

  .terms,
  .copyright {
    font-size: 14px;
  }

  /* Right Menu - hidden on mobile per Figma design */
  .footer__menu {
    display: none;
  }
}
</style>