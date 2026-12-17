import type english from '../en/shared'
import type { TranslationShape } from '../types'

const shared = {
  close: 'إغلاق',
  noData: 'لا توجد بيانات',
  brand: 'آفاق الأسواق',
  skipToContent: 'انتقل إلى المحتوى',
  mainNavigation: 'التنقل الرئيسي',
  quickActions: 'الإجراءات السريعة',
  dashboard: 'لوحة التحكم',
  portfolio: 'المحفظة',
  market: 'السوق',
  discover: 'اكتشف',
  trade: 'التداول',
  orders: 'الأوامر',
  alerts: 'التنبيهات',
  cash: 'النقد',
  watchlist: 'قائمة المتابعة',
  search: 'البحث عن الأسهم',
  notifications: 'الإشعارات',
  profile: 'الملف الشخصي',
  unavailable: 'غير متاح حالياً',
  navigationMenu: 'قائمة التنقل',
  switchLanguage: 'التبديل إلى الإنجليزية',
  languageLabel: 'English',
  comingSoon: 'قريباً',
  pageNotFound: 'الصفحة غير موجودة',
  pageNotFoundTitle: 'لم نتمكن من العثور على الصفحة',
  pageNotFoundDescription: 'قد يكون العنوان غير صحيح أو أن الصفحة قد انتقلت.',
  returnToMarket: 'العودة إلى السوق',
  retry: 'حاول مجدداً',
  viewFullscreen: 'عرض بملء الشاشة',
  exitFullscreen: 'إنهاء ملء الشاشة',
  pauseScrolling: 'إيقاف التمرير مؤقتًا: {label}',
  resumeScrolling: 'استئناف التمرير: {label}',
} as const satisfies TranslationShape<typeof english>

export default shared
