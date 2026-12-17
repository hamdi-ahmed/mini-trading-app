import type english from '../en/watchlist'
import type { TranslationShape } from '../types'

const watchlist = {
  description: 'تابع الأسهم التي تهمك في مكان واحد.',
  comingSoon: 'قائمة المتابعة قريباً',
  pending: 'ستظهر الأسهم المحفوظة هنا بعد ربط الخادم.',
} as const satisfies TranslationShape<typeof english>

export default watchlist
