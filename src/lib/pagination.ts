import { keepPreviousData, type QueryKey, useInfiniteQuery } from '@tanstack/react-query'

/**
 * One page of a cursor-paginated list. This is the contract the kit expects from list endpoints:
 *   GET /things?q=&cursor=&limit=  ->  { items, next_cursor, total }
 * `next_cursor` is null on the last page. `total` is the count across all pages, for "Showing 25 of 64".
 */
export interface Page<T> {
  items: T[]
  next_cursor: string | null
  total?: number
}

export interface CursorListOptions<T> {
  queryKey: QueryKey
  fetchPage: (cursor: string | null) => Promise<Page<T>>
  enabled?: boolean
}

/**
 * A "Show more" list over a cursor-paginated endpoint. While a new search or filter loads, the
 * previous results stay on screen instead of flashing a skeleton.
 */
export function useCursorList<T>({ queryKey, fetchPage, enabled }: CursorListOptions<T>) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.next_cursor,
    placeholderData: keepPreviousData,
    enabled,
  })
  const items = query.data?.pages.flatMap((p) => p.items) ?? []
  return {
    query,
    items,
    /** Count across every page, when the server sends it; otherwise the count loaded so far. */
    total: query.data?.pages[0]?.total ?? items.length,
    hasMore: query.hasNextPage,
    loadingMore: query.isFetchingNextPage,
    loadMore: () => query.fetchNextPage(),
  }
}

export type CursorList<T> = ReturnType<typeof useCursorList<T>>
