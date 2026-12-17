// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Instrument } from '@/features/market/types/market.types'
import { startMarketStream } from '@/features/market/services/market-stream'

class FakeSocket {
  static instances: FakeSocket[] = []
  onopen: (() => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onerror: (() => void) | null = null
  onclose: ((event: { code: number }) => void) | null = null
  send = vi.fn()
  close = vi.fn()
  constructor() {
    FakeSocket.instances.push(this)
  }
  message(value: unknown) {
    this.onmessage?.({ data: JSON.stringify(value) })
  }
}

const instruments: Instrument[] = [
  {
    id: 'alpaca:1',
    symbol: 'AAPL',
    name: 'Apple',
    market: 'US',
    currency: 'USD',
    exchange: 'NASDAQ',
    tradable: true,
  },
]
const flush = async () => {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

beforeEach(() => {
  FakeSocket.instances = []
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('market stream', () => {
  it('authenticates, subscribes, handles observations and closes on cleanup', async () => {
    const request = vi.fn().mockResolvedValue({ ticket: 'ticket' })
    const callbacks = { onConnection: vi.fn(), onMode: vi.fn(), onQuote: vi.fn() }
    const stop = startMarketStream(request, instruments, callbacks)
    await flush()
    const socket = FakeSocket.instances[0]
    expect(socket).toBeDefined()
    socket.onopen?.()
    expect(JSON.parse(socket.send.mock.calls[0][0])).toEqual({
      type: 'authenticate',
      ticket: 'ticket',
    })
    socket.message({ type: 'authenticated' })
    expect(JSON.parse(socket.send.mock.calls[1][0])).toEqual({
      type: 'subscriptions',
      subscriptions: [{ instrumentId: 'alpaca:1', priority: 'list' }],
    })
    socket.message({ type: 'subscription', instrumentId: 'alpaca:1', mode: 'streaming' })
    socket.message({
      type: 'quote',
      quote: {
        instrumentId: 'alpaca:1',
        provider: 'alpaca',
        feed: 'iex',
        session: 'open',
        receivedAt: '2026-01-02T15:00:00Z',
        price: { value: 100, asOf: '2026-01-02T15:00:00Z', sequence: 1 },
      },
    })
    expect(callbacks.onMode).toHaveBeenCalledWith('alpaca:1', 'streaming')
    expect(callbacks.onQuote).toHaveBeenCalledOnce()
    stop()
    expect(socket.close).toHaveBeenCalledOnce()
    await vi.advanceTimersByTimeAsync(20_000)
    expect(FakeSocket.instances).toHaveLength(1)
  })

  it('reconnects after a temporary disconnect and stops on a non-retryable error', async () => {
    const request = vi.fn().mockResolvedValue({ ticket: 'ticket' })
    const callbacks = { onConnection: vi.fn(), onMode: vi.fn(), onQuote: vi.fn() }
    const stop = startMarketStream(request, instruments, callbacks)
    await flush()
    FakeSocket.instances[0].onclose?.({ code: 1012 })
    expect(callbacks.onConnection).toHaveBeenLastCalledWith('reconnecting')
    await vi.advanceTimersByTimeAsync(1_000)
    await flush()
    expect(FakeSocket.instances).toHaveLength(2)
    FakeSocket.instances[1].message({ type: 'error', retryable: false })
    expect(callbacks.onConnection).toHaveBeenLastCalledWith('unavailable')
    await vi.advanceTimersByTimeAsync(30_000)
    expect(FakeSocket.instances).toHaveLength(2)
    stop()
  })

  it('subscribes with detail priority when requested', async () => {
    const request = vi.fn().mockResolvedValue({ ticket: 'ticket' })
    const stop = startMarketStream(
      request,
      instruments,
      { onConnection: vi.fn(), onMode: vi.fn(), onQuote: vi.fn() },
      'detail',
    )
    await flush()
    FakeSocket.instances[0].message({ type: 'authenticated' })
    expect(JSON.parse(FakeSocket.instances[0].send.mock.calls[0][0])).toEqual({
      type: 'subscriptions',
      subscriptions: [{ instrumentId: 'alpaca:1', priority: 'detail' }],
    })
    stop()
  })
})
