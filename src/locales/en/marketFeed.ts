import type { LocalizationDictionary } from '../types'

const marketFeed = {
  delayed: 'Delayed',
  sahmkDelayed: 'Sahmk · Delayed price snapshot',
  sahmkSnapshot: 'Sahmk · Price snapshot',
  liveRequirements:
    'US prices require a configured Alpaca IEX feed and provider permission. All signed-in users can access the demo feed.',
  saudiSource: 'Saudi prices are illustrative demo data, not live market prices.',
  iexSource:
    'Alpaca IEX prices cover one US exchange, not the consolidated market. Available to signed-in users when the provider permits.',
  snapshotError: 'The latest snapshot could not be loaded. Existing prices may be outdated.',
  streamUnavailable:
    'Live streaming is unavailable. Snapshot updates continue when available. Check provider permissions or connection limits, then retry.',
  connecting: 'Connecting',
  live: 'Live',
  snapshot: 'Snapshot',
  illustrative: 'Illustrative',
  stale: 'Stale',
  closed: 'Market closed',
  extended: 'Extended hours',
  reconnecting: 'Reconnecting',
  unavailable: 'Unavailable',
  unsupported: 'Unsupported',
  waiting: 'Awaiting price',
  priceAsOf: 'Price as of',
} as const satisfies LocalizationDictionary

export default marketFeed
