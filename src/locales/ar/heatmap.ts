import type english from '../en/heatmap'
import type { TranslationShape } from '../types'

const heatmap = {
  title: 'الخريطة الحرارية للسوق',
  description: 'استكشف تغيرات أسعار الأسهم المعروضة واضغط على السهم لعرض التفاصيل.',
  legend:
    'مربعات متساوية الحجم. الأخضر: ارتفاع · الأحمر: انخفاض · الرمادي: ثابت أو غير متاح. تبقى الأسعار مصنفة بحسب مصدرها.',
} as const satisfies TranslationShape<typeof english>

export default heatmap
