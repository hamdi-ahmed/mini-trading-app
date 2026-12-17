// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ResourceState } from '@/components/shared/ResourceState'
import { LanguageProvider } from '@/locales/LanguageProvider'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

it('blocks retry during a provider cooldown and enables an explicit retry when it expires', () => {
  vi.useFakeTimers()
  const retry = vi.fn()
  render(
    <LanguageProvider>
      <ResourceState
        loading={false}
        error
        hasData={false}
        loadingMessage="Loading"
        errorMessage="Provider rate limit reached"
        retryAt={Date.now() + 1_000}
        onRetry={retry}
      />
    </LanguageProvider>,
  )
  const button = screen.getByRole<HTMLButtonElement>('button')
  expect(button.disabled).toBe(true)
  fireEvent.click(button)
  expect(retry).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(1_000))
  expect(button.disabled).toBe(false)
  expect(retry).not.toHaveBeenCalled()
  fireEvent.click(button)
  expect(retry).toHaveBeenCalledTimes(1)
})
