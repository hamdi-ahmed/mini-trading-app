import type { LocalizationDictionary } from '../types'

const auth = {
  signIn: 'Sign in',
  signingIn: 'Signing in...',
  signInDescription: 'Sign in to follow the markets and manage your watchlist.',
  email: 'Email address',
  password: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  loginHero: 'Your markets, in focus.',
  loginHeroDescription: 'Explore market insights and keep the stocks you follow close at hand.',
  invalidCredentials: 'Email or password is incorrect.',
  loginUnavailable: 'Unable to sign in. Check your connection and try again.',
  sessionExpired: 'Your session has expired. Please sign in again.',
  invalidSession: 'Your saved session could not be read. Please sign in again.',
  sessionLoading: 'Checking your session...',
  sessionUnavailable: 'Unable to restore your session. Check your connection and try again.',
  signOut: 'Sign out',
  signOutError: 'Unable to sign out. Please check your connection and try again.',
  signOutUnconfirmed: 'Signed out on this device, but the backend could not confirm the request.',
} as const satisfies LocalizationDictionary

export default auth
