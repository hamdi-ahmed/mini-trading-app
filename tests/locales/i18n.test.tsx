// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppButton } from '@/components/shared/AppButton'
import { LanguageProvider } from '@/locales/LanguageProvider'
import { useLanguage } from '@/locales/LanguageContext'
import { resources, translate } from '@/locales/i18n'
import type { LocalizationDictionary, TranslationKey } from '@/locales/types'

function messageKeys(dictionary: LocalizationDictionary, prefix = ''): string[] {
  return Object.entries(dictionary).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return typeof value === 'string' ? [path] : messageKeys(value, path)
  })
}

function LanguageExample() {
  const { t, toggleLanguage } = useLanguage()
  return (
    <div>
      <AppButton onClick={toggleLanguage}>{t('shared.switchLanguage')}</AppButton>
      <h1>{t('stocks.details.company')}</h1>
      <p>{t('stocks.catalog.fundsSearchCount', { visible: 2, total: 15 })}</p>
    </div>
  )
}

afterEach(cleanup)

describe('modular localization', () => {
  it('resolves every English and Arabic leaf through the same dot-separated key', () => {
    const englishKeys = messageKeys(resources.en).sort()
    expect(messageKeys(resources.ar).sort()).toEqual(englishKeys)
    for (const key of englishKeys) {
      expect(translate('en', key as TranslationKey).trim()).not.toBe('')
      expect(translate('ar', key as TranslationKey).trim()).not.toBe('')
    }
  })

  it('updates rendered domain messages, document language and RTL while retaining English digits', () => {
    render(
      <LanguageProvider>
        <LanguageExample />
      </LanguageProvider>,
    )
    expect(screen.getByRole('heading', { name: 'Company overview' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('heading', { name: resources.ar.stocks.details.company })).toBeTruthy()
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(screen.getByText(/2.*15/)).toBeTruthy()
    expect(document.title).toBe(resources.ar.shared.brand)
    fireEvent.click(screen.getByRole('button'))
    expect(document.documentElement.dir).toBe('ltr')
  })
})
