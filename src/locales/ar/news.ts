import type english from '../en/news'
import type { TranslationShape } from '../types'

const news = {
  title: 'أخبار السوق',
  description: 'أخبار توضيحية من بيانات الخادم التجريبية.',
  loading: 'جارٍ تحميل أخبار السوق...',
  empty: 'لا تتوفر أخبار لهذا السوق.',
  unavailable: 'أخبار السوق غير متاحة. حاول مجدداً.',
  back: 'العودة إلى السوق',
  illustration: 'رسم توضيحي للسوق · لا تتوفر صورة للخبر',
  imageUnavailable: 'تعذر تحميل صورة الخبر.',
  detailsLoading: 'جارٍ تحميل المقال...',
  detailsUnavailable: 'تعذر تحميل المقال.',
  article: {
    illustration: 'صورة توضيحية',
    imageUnavailable: 'الصورة غير متاحة',
    related: 'أخبار ذات صلة',
    facts: 'تفاصيل المقال',
    source: 'المصدر',
    published: 'تاريخ النشر',
    readTime: 'وقت القراءة',
    minutes: 'دقائق للقراءة',
    categories: {
      markets: 'الأسواق',
      earnings: 'الأرباح',
      economy: 'الاقتصاد',
      corporate: 'الشركات',
      analysis: 'التحليل',
      regulation: 'التنظيم',
    },
    sentiments: {
      positive: 'إيجابي',
      negative: 'سلبي',
      neutral: 'محايد',
    },
  },
} as const satisfies TranslationShape<typeof english>

export default news
