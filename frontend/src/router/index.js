import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ConsultingClass from '../views/consulting-class/ConsultingClass.vue'
import ConsultingDetail from '../views/consulting-class/ConsultingDetail.vue'
import ConsultingPayment from '../views/consulting-class/ConsultingPayment.vue'
import InstructorsListPage from '../views/consulting-class/InstructorsListPage.vue'
import Login from '../views/auth/Login.vue'
import Signup from '../views/auth/Signup.vue'
import SignupDetail from '../views/auth/SignupDetail.vue'
import AuthCallback from '../views/auth/AuthCallback.vue'
// Student MyPage Components
import StudentMyPageLayout from '../views/user/student/MyPageLayout.vue'
import StudentMyCourses from '../views/user/student/MyPageCourses.vue'
import StudentMyPageEdit from '../views/user/student/MyPageEdit.vue'
import StudentMyPageTickets from '../views/user/student/MyPageTickets.vue'
import StudentMyPageCoupons from '../views/user/student/MyPageCoupons.vue'
import StudentMyPagePayment from '../views/user/student/MyPagePayment.vue'
import StudentMyPageSchedule from '../views/user/student/MyPageSchedule.vue'

// Academy MyPage Components
import AcademyMyPageLayout from '../views/user/academy/MyPageLayout.vue'
import AcademyMyPageEdit from '../views/user/academy/MyPageEdit.vue'
import AcademyMyPageTickets from '../views/user/academy/MyPageTickets.vue'
import AcademyMyPageCoupons from '../views/user/academy/MyPageCoupons.vue'
import AcademyMyPageStudentManagement from '../views/user/academy/MyPageStudentManagement.vue'
import AcademyMyPagePayment from '../views/user/academy/MyPagePayment.vue'

// Instructor MyPage Components
import InstructorMyPageLayout from '../views/user/instructor/MyPageLayout.vue'
import InstructorMyPageEdit from '../views/user/instructor/MyPageEdit.vue'
import InstructorMyPageCourseList from '../views/user/instructor/MyPageCourseList.vue'
import InstructorMyPageSales from '../views/user/instructor/MyPageSales.vue'
import InstructorMyPageStudentManagement from '../views/user/instructor/MyPageStudentManagement.vue'
import InstructorMyPageSchedule from '../views/user/instructor/MyPageSchedule.vue'
import InstructorMyPageTickets from '../views/user/instructor/MyPageTickets.vue'
import InstructorMyPageCoupons from '../views/user/instructor/MyPageCoupons.vue'
import InstructorMyPagePayment from '../views/user/instructor/MyPagePayment.vue'


// Teacher MyPage Components
import TeacherMyPageLayout from '../views/user/teacher/MyPageLayout.vue'
import TeacherMyPageEdit from '../views/user/teacher/MyPageEdit.vue'
import TeacherMyPageTickets from '../views/user/teacher/MyPageTickets.vue'
import TeacherMyPageCoupons from '../views/user/teacher/MyPageCoupons.vue'
import TeacherMyPagePayment from '../views/user/teacher/MyPagePayment.vue'

import FAQ from '../views/support/FAQ.vue'
import Inquiry from '../views/support/Inquiry.vue'
import InquiryWrite from '../views/support/InquiryWrite.vue'
import Contact from '../views/support/Contact.vue'
import Terms from '../views/support/Terms.vue'
import Privacy from '../views/support/Privacy.vue'

import PastPapers from '../views/community/PastPapers.vue'
import PastPapers2 from '../views/community/PastPapers2.vue'
import FreeBoard from '../views/community/FreeBoard.vue'
import Notice from '../views/community/Notice.vue'
import SuccessStories from '../views/community/SuccessStories.vue'
import MyPosts from '../views/community/MyPosts.vue'
import BoardWrite from '../views/community/BoardWrite.vue'
import BoardView from '../views/community/BoardView.vue'

import MembershipOptions from '../views/payment/MembershipOptions.vue'
import PaymentForm from '../views/payment/PaymentForm.vue'
import PaymentSuccess from '../views/payment/PaymentSuccess.vue'
import PaymentFail from '../views/payment/PaymentFail.vue'
import PaymentComplete from '../views/payment/PaymentComplete.vue'

import DataSummaryViewAdmission from '../views/my-admission/DataSummaryViewAdmission.vue'
import StudentRecord from '../views/my-admission/StudentRecord.vue'
import GradeManagement from '../views/my-admission/GradeManagement.vue'
import GradeEdit from '../views/my-admission/GradeEdit.vue'
import AIReportHistory from '../views/my-admission/AIReportHistory.vue'
import RegularScoreInput from '../views/my-admission/RegularScoreInput.vue'
import RegularScoreView from '../views/my-admission/RegularScoreView.vue'
import Search from '../views/search/Search.vue'
import SearchResults from '../views/search/SearchResults.vue'

// Chat Components
import ChatPage from '../views/chat/ChatPage.vue'

import StudentRecordRegister from '../views/ai/early-admission/StudentRecordRegister.vue'
import TargetUniversitySelection from '../views/ai/early-admission/TargetUniversitySelection.vue'
import UniversityDrawer from '../views/ai/early-admission/UniversityDrawer.vue'

import ReportLayout from '../views/ai-analysis-report/ReportLayout.vue'
import AnalysisComplete from '../views/ai-analysis-report/AnalysisComplete.vue'
import IntegratedEvaluation from '../views/ai-analysis-report/Part1IntegratedEvaluation.vue'
import SubjectAnalysis from '../views/ai-analysis-report/Part2SubjectAnalysis.vue'
import RecordDiagnosis from '../views/ai-analysis-report/Part3RecordDiagnosis.vue'
import ClubActivityAnalysis from '../views/ai-analysis-report/Part3ClubActivityAnalysis.vue'
import CareerActivityAnalysis from '../views/ai-analysis-report/Part3CareerActivityAnalysis.vue'
import SubjectDetailAnalysis from '../views/ai-analysis-report/Part4SubjectDetailAnalysis.vue'
import BehavioralDiagnosis from '../views/ai-analysis-report/Part4BehavioralDiagnosis.vue'
import UniversityDetailAnalysis from '../views/ai-analysis-report/Part5UniversityDetailAnalysis.vue'
import PremiumReportPromo from '../views/ai-analysis-report/PremiumReportPromo.vue'

// PDF 전용 레이아웃
import PdfReportLayout from '../views/ai-analysis-report-pdf/PdfReportLayout.vue'

// Admin Components
import AdminLayout from '../views/admin/AdminLayout.vue'
import AdminLogin from '../views/admin/AdminLogin.vue'
import AdminDashboard from '../views/admin/AdminDashboard.vue'
import UserManagement from '../views/admin/UserManagement.vue'
import InstructorManagement from '../views/admin/InstructorManagement.vue'
import SettlementManagement from '../views/admin/SettlementManagement.vue'
import RefundManagement from '../views/admin/RefundManagement.vue'
import DisputeManagement from '../views/admin/DisputeManagement.vue'
import CouponManagement from '../views/admin/CouponManagement.vue'
import NotificationManagement from '../views/admin/NotificationManagement.vue'
import NoticeManagement from '../views/admin/NoticeManagement.vue'
import FaqManagement from '../views/admin/FaqManagement.vue'
import MembershipManagement from '../views/admin/MembershipManagement.vue'
import StatisticsDashboard from '../views/admin/StatisticsDashboard.vue'
import AuditLogs from '../views/admin/AuditLogs.vue'
import CommunityManagement from '../views/admin/CommunityManagement.vue'
import InquiryManagement from '../views/admin/InquiryManagement.vue'
import InterviewManagement from '../views/admin/InterviewManagement.vue'
import SiteSettingsManagement from '../views/admin/SiteSettingsManagement.vue'
import ClassManagement from '../views/admin/ClassManagement.vue'
import ClassCategoryManagement from '../views/admin/ClassCategoryManagement.vue'
import ConsultingRequestManagement from '../views/admin/ConsultingRequestManagement.vue'
import ConsultingOrderManagement from '../views/admin/ConsultingOrderManagement.vue'
import CutlineManagement from '../views/admin/CutlineManagement.vue'
import UniversityProfileManagement from '../views/admin/UniversityProfileManagement.vue'
import SuneungCutoffManagement from '../views/admin/SuneungCutoffManagement.vue'
import ScoreConversionManagement from '../views/admin/ScoreConversionManagement.vue'
import GradeReflectionManagement from '../views/admin/GradeReflectionManagement.vue'
import RecommendedSubjectsManagement from '../views/admin/RecommendedSubjectsManagement.vue'
import DepartmentProfileManagement from '../views/admin/DepartmentProfileManagement.vue'
import UniversityDataManagement from '../views/admin/UniversityDataManagement.vue'

// Site Settings Pages
import CompanyInfo from '../views/admin/site-settings/CompanyInfo.vue'
import TermsSettings from '../views/admin/site-settings/TermsSettings.vue'
import PrivacySettings from '../views/admin/site-settings/PrivacySettings.vue'
import SocialLinks from '../views/admin/site-settings/SocialLinks.vue'
import HomepageSettings from '../views/admin/site-settings/HomepageSettings.vue'
import SearchKeywords from '../views/admin/site-settings/SearchKeywords.vue'
import ClassGuide from '../views/admin/site-settings/ClassGuide.vue'
import AdBannerManagement from '../views/admin/AdBannerManagement.vue'
import AboutPageManagement from '../views/admin/AboutPageManagement.vue'
import About from '../views/About.vue'

// Student Record Guide Components
import StudentRecordGuide from '../views/student-record-guide/StudentRecordGuide.vue'

// Admission Guide
import AdmissionGuide from '../views/admission/AdmissionGuide.vue'

// Dev Components (개발 환경에서만 사용)
import DevLogin from '../views/dev/DevLogin.vue'

// User Info Components
import StudentUserInfo from '../views/user-info/student.vue'
import AcademyUserInfo from '../views/user-info/academy.vue'
import InstructorUserInfo from '../views/user-info/instructor.vue'
import TeacherUserInfo from '../views/user-info/teacher.vue'

// Guide Components
import AIGuide from '../views/guide/Aiguide.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    // 개발용 빠른 로그인 페이지
    {
      path: '/dev/login',
      name: 'dev-login',
      component: DevLogin
    },
    {
      path: '/about',
      name: 'about',
      component: About
    },
    // {
    //   path: '/admission/guide',
    //   name: 'admission-guide',
    //   component: AdmissionGuide
    // },
    {
      path: '/search',
      name: 'search',
      component: Search
    },
    {
      path: '/search/results',
      name: 'search-results',
      component: SearchResults
    },
    {
      path: '/consulting',
      name: 'consulting',
      component: ConsultingClass
    },
    {
      path: '/consulting/:id',
      name: 'consulting-detail',
      component: ConsultingDetail
    },
    {
      path: '/consulting/:id/payment',
      name: 'consulting-payment',
      component: ConsultingPayment,
      meta: { requiresAuth: true }
    },
    {
      path: '/consulting/instructors',
      name: 'instructors-list',
      component: InstructorsListPage
    },
    {
      path: '/login',
      name: 'login',
      component: Login
    },
    {
      path: '/signup',
      name: 'signup',
      component: Signup
    },
    {
      path: '/signup/detail',
      name: 'signup-detail',
      component: SignupDetail
    },
    {
      path: '/auth/callback/:provider',
      name: 'auth-callback',
      component: AuthCallback
    },
    {
      path: '/support/faq',
      name: 'faq',
      component: FAQ
    },
    {
      path: '/support/inquiry',
      name: 'inquiry',
      component: Inquiry
    },
    {
      path: '/support/inquiry/write',
      name: 'inquiry-write',
      component: InquiryWrite,
      meta: { requiresAuth: true }
    },
    {
      path: '/support/terms',
      name: 'terms',
      component: Terms
    },
    {
      path: '/support/privacy',
      name: 'privacy',
      component: Privacy
    },
    {
      path: '/community/past-papers',
      name: 'past-papers',
      component: PastPapers
    },
    {
      path: '/community/past-papers-2',
      name: 'past-papers-2',
      component: PastPapers2
    },
    {
      path: '/community/notice',
      name: 'notice',
      component: Notice
    },
    // MyPage 공통 라우트 - 역할에 따라 자동 리다이렉트
    {
      path: '/mypage',
      name: 'mypage',
      meta: { requiresAuth: true },
      beforeEnter: (to, from, next) => {
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        const role = user.role?.toLowerCase()

        if (role === 'student') {
          next('/student/mypage')
        } else if (role === 'academy') {
          next('/academy/mypage')
        } else if (role === 'instructor') {
          next('/instructor/mypage')
        } else if (role === 'teacher') {
          next('/teacher/mypage')
        } else {
          next('/login')
        }
      }
    },
    // Student MyPage Routes
    {
      path: '/student/mypage',
      component: StudentMyPageLayout,
      meta: { requiresAuth: true, allowedRoles: ['student'] },
      children: [
        {
          path: '',
          redirect: '/student/mypage/courses'
        },
        {
          path: 'courses',
          name: 'student-mypage-courses',
          component: StudentMyCourses
        },
        {
          path: 'edit',
          name: 'student-mypage-edit',
          component: StudentMyPageEdit
        },
        {
          path: 'tickets',
          name: 'student-mypage-tickets',
          component: StudentMyPageTickets
        },
        {
          path: 'coupons',
          name: 'student-mypage-coupons',
          component: StudentMyPageCoupons
        },
        {
          path: 'payment',
          name: 'student-mypage-payment',
          component: StudentMyPagePayment
        },
        {
          path: 'schedule',
          name: 'student-mypage-schedule',
          component: StudentMyPageSchedule
        }
      ]
    },
    
    // Academy MyPage Routes
    {
      path: '/academy/mypage',
      component: AcademyMyPageLayout,
      meta: { requiresAuth: true, allowedRoles: ['academy'] },
      children: [
        {
          path: '',
          redirect: '/academy/mypage/edit'
        },
        {
          path: 'edit',
          name: 'academy-mypage-edit',
          component: AcademyMyPageEdit
        },
        {
          path: 'tickets',
          name: 'academy-mypage-tickets',
          component: AcademyMyPageTickets
        },
        {
          path: 'coupons',
          name: 'academy-mypage-coupons',
          component: AcademyMyPageCoupons
        },
        {
          path: 'students',
          name: 'academy-mypage-students',
          component: AcademyMyPageStudentManagement
        },
        {
          path: 'payment',
          name: 'academy-mypage-payment',
          component: AcademyMyPagePayment
        },
        {
          path: 'students/:studentId/records',
          name: 'academy-student-records',
          component: StudentRecord
        },
        {
          path: 'students/:studentId/reports',
          name: 'academy-student-reports',
          component: AIReportHistory
        }
      ]
    },

    // Instructor MyPage Routes
    {
      path: '/instructor/mypage',
      component: InstructorMyPageLayout,
      meta: { requiresAuth: true, allowedRoles: ['instructor'] },
      children: [
        {
          path: '',
          redirect: '/instructor/mypage/edit'
        },
        {
          path: 'edit',
          name: 'instructor-mypage-edit',
          component: InstructorMyPageEdit
        },
        {
          path: 'students',
          name: 'instructor-mypage-students',
          component: InstructorMyPageStudentManagement
        },
        {
          path: 'schedule',
          name: 'instructor-mypage-schedule',
          component: InstructorMyPageSchedule
        },
        {
          path: 'courses',
          name: 'instructor-mypage-courses',
          component: InstructorMyPageCourseList
        },
        {
          path: 'sales',
          name: 'instructor-mypage-sales',
          component: InstructorMyPageSales
        },
        {
          path: 'tickets',
          name: 'instructor-mypage-tickets',
          component: InstructorMyPageTickets
        },
        {
          path: 'coupons',
          name: 'instructor-mypage-coupons',
          component: InstructorMyPageCoupons
        },
        {
          path: 'payment',
          name: 'instructor-mypage-payment',
          component: InstructorMyPagePayment
        },
        {
          path: 'students/:studentId/records',
          name: 'instructor-student-records',
          component: StudentRecord
        },
        {
          path: 'students/:studentId/reports',
          name: 'instructor-student-reports',
          component: AIReportHistory
        }
      ]
    },

    // Teacher MyPage Routes
    {
      path: '/teacher/mypage',
      component: TeacherMyPageLayout,
      meta: { requiresAuth: true, allowedRoles: ['teacher'] },
      children: [
        {
          path: '',
          redirect: '/teacher/mypage/edit'
        },
        {
          path: 'edit',
          name: 'teacher-mypage-edit',
          component: TeacherMyPageEdit
        },
        {
          path: 'tickets',
          name: 'teacher-mypage-tickets',
          component: TeacherMyPageTickets
        },
        {
          path: 'coupons',
          name: 'teacher-mypage-coupons',
          component: TeacherMyPageCoupons
        },
        {
          path: 'payment',
          name: 'teacher-mypage-payment',
          component: TeacherMyPagePayment
        }
      ]
    },
    {
      path: '/community/free-board',
      name: 'FreeBoard',
      component: FreeBoard
    },
    {
      path: '/community/success-stories',
      name: 'SuccessStories',
      component: SuccessStories
    },
    {
      path: '/community/my-posts',
      name: 'MyPosts',
      component: MyPosts,
      meta: { requiresAuth: true }
    },
    {
      path: '/community/:boardSlug/write',
      name: 'board-write',
      component: BoardWrite,
      props: true,
      meta: { requiresAuth: true }
    },
    {
      path: '/community/:boardSlug/:id/edit',
      name: 'board-edit',
      component: BoardWrite,
      props: true,
      meta: { requiresAuth: true }
    },
    {
      path: '/community/:boardSlug/:id',
      name: 'board-view',
      component: BoardView,
      props: true
    },
    {
      path: '/payment/membership',
      name: 'membership-options',
      component: MembershipOptions
    },
    {
      path: '/payment/payment-form',
      name: 'payment-form',
      component: PaymentForm,
      meta: { requiresAuth: true }
    },
    {
      path: '/payment/success',
      name: 'payment-success',
      component: PaymentSuccess,
      meta: { requiresAuth: true }
    },
    {
      path: '/payment/fail',
      name: 'payment-fail',
      component: PaymentFail,
      meta: { requiresAuth: true }
    },
    {
      path: '/payment/complete',
      name: 'payment-complete',
      component: PaymentComplete,
      meta: { requiresAuth: true }
    },
    {
      path: '/my-admission/data-summary/admission',
      name: 'data-summary-admission',
      component: DataSummaryViewAdmission,
      meta: { requiresAuth: true }
    },
    {
      path: '/my-admission/student-record',
      name: 'student-record',
      component: StudentRecord,
      meta: { requiresAuth: true }
    },
    {
      path: '/ai/student-record-register',
      name: 'student-record-register',
      component: StudentRecordRegister,
      meta: { requiresAuth: true }
    },
    {
      path: '/ai/student-record-modify',
      name: 'student-record-modify',
      component: StudentRecordRegister,
      props: { mode: 'modify' },
      meta: { requiresAuth: true }
    },
    {
      path: '/ai/target-university-selection',
      name: 'target-university-selection',
      component: TargetUniversitySelection,
      meta: { requiresAuth: true }
    },
    {
      path: '/ai/university-drawer',
      name: 'early-admission-university-drawer',
      component: UniversityDrawer
    },
    {
      path: '/ai/prediction',
      name: 'ai-prediction',
      component: StudentRecordRegister,
      meta: { requiresAuth: true }
    },
    {
      path: '/ai/suneung-score',
      name: 'suneung-score',
      component: RegularScoreInput,
      meta: { requiresAuth: true }
    },
    {
      path: '/ai/grade-input',
      name: 'ai-grade-input',
      component: GradeEdit,
      meta: { requiresAuth: true }
    },
    {
      path: '/analysis-report/premium-promo',
      name: 'premium-report-promo',
      component: PremiumReportPromo
    },
    {
      path: '/analysis-report',
      component: ReportLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          redirect: '/analysis-report/intro'
        },
        {
          path: 'intro',
          name: 'analysis-report-intro',
          component: AnalysisComplete
        },
        {
          path: 'part1',
          name: 'analysis-report-part1',
          component: IntegratedEvaluation
        },
        {
          path: 'part2',
          name: 'analysis-report-part2',
          component: SubjectAnalysis
        },
        {
          path: 'part3',
          redirect: '/analysis-report/part3/autonomous-activity'
        },
        {
          path: 'part3/autonomous-activity',
          name: 'analysis-report-autonomous-activity',
          component: RecordDiagnosis
        },
        {
          path: 'part3/club-activity',
          name: 'analysis-report-club-activity',
          component: ClubActivityAnalysis
        },
        {
          path: 'part3/career-activity',
          name: 'analysis-report-career-activity',
          component: CareerActivityAnalysis
        },
        {
          path: 'part4',
          redirect: '/analysis-report/part4/subject-details'
        },
        {
          path: 'part4/subject-details',
          name: 'analysis-report-subject-details',
          component: SubjectDetailAnalysis
        },
        {
          path: 'part4/behavioral-diagnosis',
          name: 'analysis-report-behavioral-diagnosis',
          component: BehavioralDiagnosis
        },
        {
          path: 'part5',
          name: 'analysis-report-part5',
          component: UniversityDetailAnalysis
        }
      ]
    },
    // PDF 전용 라우트 (Puppeteer용)
    {
      path: '/analysis-report-pdf/:id',
      name: 'analysis-report-pdf',
      component: PdfReportLayout,
      meta: { requiresAuth: true }
    },
    {
      path: '/my-admission/grade-management',
      name: 'grade-management',
      component: GradeManagement,
      meta: { requiresAuth: true }
    },
    {
      path: '/my-admission/grade-edit',
      name: 'grade-edit',
      component: GradeEdit
    },
    {
      path: '/my-admission/ai-report-history',
      name: 'ai-report-history',
      component: AIReportHistory,
      meta: { requiresAuth: true }
    },

    // Chat Routes
    {
      path: '/chat',
      name: 'chat',
      component: ChatPage,
      meta: { requiresAuth: true }
    },
    {
      path: '/my-admission/regular-score-input',
      name: 'regular-score-input',
      component: RegularScoreInput
    },
    {
      path: '/my-admission/regular-score-view',
      name: 'regular-score-view',
      component: RegularScoreView
    },
    // Student Record Guide Routes
    {
      path: '/student-record-guide',
      name: 'student-record-guide',
      component: StudentRecordGuide
    },
    {
      path: '/guide/ai',
      name: 'ai-guide',
      component: AIGuide
    },
    // User Info Routes
    {
      path: '/user-info/student/:id?',
      name: 'user-info-student',
      component: StudentUserInfo
    },
    {
      path: '/user-info/academy/:id?',
      name: 'user-info-academy',
      component: AcademyUserInfo
    },
    {
      path: '/user-info/instructor/:id',
      name: 'user-info-instructor',
      component: InstructorUserInfo
    },
    {
      path: '/user-info/teacher/:id?',
      name: 'user-info-teacher',
      component: TeacherUserInfo
    },

    // Admin Login (outside layout)
    {
      path: '/admin/login',
      name: 'admin-login',
      component: AdminLogin,
      meta: { guestOnly: true }
    },
    // Admin Routes
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAdminAuth: true },
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: AdminDashboard
        },
        {
          path: 'notices',
          name: 'admin-notices',
          component: NoticeManagement
        },
        {
          path: 'faqs',
          name: 'admin-faqs',
          component: FaqManagement
        },
        {
          path: 'users',
          name: 'admin-users',
          component: UserManagement
        },
        {
          path: 'instructors',
          name: 'admin-instructors',
          component: InstructorManagement
        },
        {
          path: 'classes',
          name: 'admin-classes',
          component: ClassManagement
        },
        {
          path: 'class-categories',
          name: 'admin-class-categories',
          component: ClassCategoryManagement
        },
        {
          path: 'consulting-requests',
          name: 'admin-consulting-requests',
          component: ConsultingRequestManagement
        },
        {
          path: 'consulting-orders',
          name: 'admin-consulting-orders',
          component: ConsultingOrderManagement
        },
        {
          path: 'settlements',
          name: 'admin-settlements',
          component: SettlementManagement
        },
        {
          path: 'refunds',
          name: 'admin-refunds',
          component: RefundManagement
        },
        {
          path: 'disputes',
          name: 'admin-disputes',
          component: DisputeManagement
        },
        {
          path: 'coupons',
          name: 'admin-coupons',
          component: CouponManagement
        },
        {
          path: 'memberships',
          name: 'admin-memberships',
          component: MembershipManagement
        },
        {
          path: 'notifications',
          name: 'admin-notifications',
          component: NotificationManagement
        },
        {
          path: 'statistics',
          name: 'admin-statistics',
          component: StatisticsDashboard
        },
        {
          path: 'audit-logs',
          name: 'admin-audit-logs',
          component: AuditLogs
        },
        {
          path: 'community',
          name: 'admin-community',
          component: CommunityManagement
        },
        {
          path: 'inquiries',
          name: 'admin-inquiries',
          component: InquiryManagement
        },
        {
          path: 'interviews',
          name: 'admin-interviews',
          component: InterviewManagement
        },
        {
          path: 'site-settings',
          name: 'admin-site-settings',
          redirect: '/admin/site-settings/company'
        },
        {
          path: 'site-settings/company',
          name: 'admin-site-settings-company',
          component: CompanyInfo
        },
        {
          path: 'site-settings/terms',
          name: 'admin-site-settings-terms',
          component: TermsSettings
        },
        {
          path: 'site-settings/privacy',
          name: 'admin-site-settings-privacy',
          component: PrivacySettings
        },
        {
          path: 'site-settings/social',
          name: 'admin-site-settings-social',
          component: SocialLinks
        },
        {
          path: 'site-settings/homepage',
          name: 'admin-site-settings-homepage',
          component: HomepageSettings
        },
        {
          path: 'site-settings/keywords',
          name: 'admin-site-settings-keywords',
          component: SearchKeywords
        },
        {
          path: 'site-settings/class-guide',
          name: 'admin-site-settings-class-guide',
          component: ClassGuide
        },
        {
          path: 'ad-banners',
          name: 'admin-ad-banners',
          component: AdBannerManagement
        },
        {
          path: 'about-page',
          name: 'admin-about-page',
          component: AboutPageManagement
        },
        {
          path: 'cutlines',
          name: 'admin-cutlines',
          component: CutlineManagement
        },
        {
          path: 'university-profiles',
          name: 'admin-university-profiles',
          component: UniversityProfileManagement
        },
        {
          path: 'suneung-cutoffs',
          name: 'admin-suneung-cutoffs',
          component: SuneungCutoffManagement
        },
        {
          path: 'score-conversions',
          name: 'admin-score-conversions',
          component: ScoreConversionManagement
        },
        {
          path: 'grade-reflections',
          name: 'admin-grade-reflections',
          component: GradeReflectionManagement
        },
        {
          path: 'recommended-subjects',
          name: 'admin-recommended-subjects',
          component: RecommendedSubjectsManagement
        },
        {
          path: 'department-profiles',
          name: 'admin-department-profiles',
          component: DepartmentProfileManagement
        },
        {
          path: 'university-data',
          name: 'admin-university-data',
          component: UniversityDataManagement
        }
      ]
    },

  ],
})

// Authentication Guard
router.beforeEach((to, from, next) => {
  const adminToken = localStorage.getItem('adminToken')
  const userToken = localStorage.getItem('accessToken')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  // 회원가입 완료 여부 체크 (role과 nickname 둘 다 있어야 완료)
  // 탈퇴 후 재가입 시 role은 있지만 nickname이 null인 경우가 있음
  const isRegistrationComplete = !!(user.role && user.nickname)

  // 어드민 인증이 필요한 페이지
  if (to.matched.some(record => record.meta.requiresAdminAuth)) {
    if (!adminToken) {
      next({
        name: 'admin-login',
        query: { redirect: to.fullPath }
      })
    } else {
      next()
    }
  }
  // 회원가입 상세 페이지는 토큰만 있으면 접근 가능 (회원가입 완료 전)
  else if (to.path === '/signup/detail') {
    if (!userToken) {
      next({ name: 'login' })
    } else if (isRegistrationComplete) {
      // 이미 회원가입 완료된 사용자는 홈으로
      next('/')
    } else {
      next()
    }
  }
  // 일반 사용자 인증이 필요한 페이지
  else if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!userToken) {
      next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
    } else if (!isRegistrationComplete) {
      // 회원가입 미완료 시 회원가입 상세 페이지로 강제 이동
      next('/signup/detail')
    } else {
      // 역할 기반 접근 제어
      const allowedRoles = to.matched.find(record => record.meta.allowedRoles)?.meta.allowedRoles
      if (allowedRoles) {
        const userRole = user.role?.toLowerCase()

        if (!allowedRoles.includes(userRole)) {
          // 권한 없음 → 본인 역할에 맞는 마이페이지로 리다이렉트
          next('/mypage')
          return
        }
      }
      next()
    }
  }
  // 로그인된 상태에서 로그인/회원가입 페이지 접근 시
  else if (to.path === '/login' || to.path === '/signup') {
    if (userToken && isRegistrationComplete) {
      next('/')
    } else if (userToken && !isRegistrationComplete) {
      next('/signup/detail')
    } else {
      next()
    }
  }
  // 이미 로그인한 경우 로그인 페이지 접근 방지
  else if (to.matched.some(record => record.meta.guestOnly)) {
    if (adminToken && to.path.startsWith('/admin')) {
      next({ name: 'admin-dashboard' })
    } else {
      next()
    }
  }
  else {
    next()
  }
})

export default router
