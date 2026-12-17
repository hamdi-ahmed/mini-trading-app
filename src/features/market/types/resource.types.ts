import type { UseQueryResult } from '@tanstack/react-query'

export type QueryResource<T> = Pick<
  UseQueryResult<T>,
  'data' | 'isPending' | 'isError' | 'refetch'
> & { error?: unknown }
