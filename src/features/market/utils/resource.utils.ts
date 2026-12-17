import type { UseQueryResult } from '@tanstack/react-query'

export function resourceStatus<T>({
  data,
  isPending,
}: Pick<UseQueryResult<T>, 'data' | 'isPending'>) {
  return data !== undefined ? 'ready' : isPending ? 'loading' : 'error'
}
