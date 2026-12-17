import type english from '../en/marketFeed'
import type { TranslationShape } from '../types'

const marketFeed = {
  delayed: 'متأخر',
  sahmkDelayed: 'سهمك · لقطة سعر متأخرة',
  sahmkSnapshot: 'سهمك · لقطة سعر',
  liveRequirements:
    'تتطلب الأسعار الأمريكية تهيئة Alpaca IEX وتصريح مزود البيانات. التغذية التجريبية متاحة لجميع المستخدمين المسجلين.',
  saudiSource: 'الأسعار السعودية بيانات تجريبية توضيحية وليست أسعار سوق مباشرة.',
  iexSource:
    'أسعار Alpaca IEX تغطي بورصة أمريكية واحدة وليست السوق الموحدة. متاحة للمستخدم المسجل بحسب تصريح المزود.',
  snapshotError: 'تعذر تحميل أحدث لقطة للأسعار. قد تكون الأسعار المعروضة قديمة.',
  streamUnavailable:
    'البث المباشر غير متاح. تستمر تحديثات اللقطات السعرية عند توفرها. تحقق من تصاريح المزود أو حدود الاتصالات ثم أعد المحاولة.',
  connecting: 'جارٍ الاتصال',
  live: 'مباشر',
  snapshot: 'لقطة سعر',
  illustrative: 'توضيحي',
  stale: 'قديم',
  closed: 'السوق مغلق',
  extended: 'ساعات إضافية',
  reconnecting: 'جارٍ إعادة الاتصال',
  unavailable: 'غير متاح',
  unsupported: 'غير مدعوم',
  waiting: 'بانتظار السعر',
  priceAsOf: 'وقت السعر',
} as const satisfies TranslationShape<typeof english>

export default marketFeed
