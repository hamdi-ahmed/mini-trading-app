export function optionalText(value: unknown): string | undefined {
  if (value == null || value === '') return undefined
  if (typeof value !== 'string') throw new Error('Invalid stock details text')
  return value
}

export function optionalNumber(value: unknown): number | undefined {
  if (value == null) return undefined
  if (typeof value !== 'number' || !Number.isFinite(value))
    throw new Error('Invalid stock details number')
  return value
}
