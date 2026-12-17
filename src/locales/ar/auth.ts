import type english from '../en/auth'
import type { TranslationShape } from '../types'

const auth = {
  signIn: 'تسجيل الدخول',
  signingIn: 'جارٍ تسجيل الدخول...',
  signInDescription: 'سجل الدخول لمتابعة الأسواق وإدارة قائمة المتابعة.',
  email: 'البريد الإلكتروني',
  password: 'كلمة المرور',
  showPassword: 'إظهار كلمة المرور',
  hidePassword: 'إخفاء كلمة المرور',
  loginHero: 'أسواقك، بوضوح.',
  loginHeroDescription: 'استكشف رؤى السوق وتابع الأسهم التي تهمك في مكان واحد.',
  invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  loginUnavailable: 'تعذر تسجيل الدخول. تحقق من اتصالك وحاول مجدداً.',
  sessionExpired: 'انتهت صلاحية جلستك. يرجى تسجيل الدخول مجدداً.',
  invalidSession: 'تعذرت قراءة الجلسة المحفوظة. يرجى تسجيل الدخول مجدداً.',
  sessionLoading: 'جارٍ التحقق من جلستك...',
  sessionUnavailable: 'تعذرت استعادة جلستك. تحقق من اتصالك وحاول مجدداً.',
  signOut: 'تسجيل الخروج',
  signOutError: 'تعذر تسجيل الخروج. تحقق من اتصالك وحاول مجدداً.',
  signOutUnconfirmed: 'تم تسجيل الخروج من هذا الجهاز، لكن تعذر تأكيد الطلب من الخادم.',
} as const satisfies TranslationShape<typeof english>

export default auth
