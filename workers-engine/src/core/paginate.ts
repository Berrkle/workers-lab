import type { Btn } from './keyboard';

export interface Page<T> {
  page: number;
  size: number;
  offset: number;
  rows: T[];
  hasMore: boolean;
}

/** Offset pagination over a D1 query: fetches size + 1 rows to know whether there is a next page. */
export async function paginate<T>(db: D1Database, sql: string, binds: unknown[], { page = 0, size = 10 } = {}): Promise<Page<T>> {
  const p = Math.max(0, Math.floor(page));
  const offset = p * size;
  const { results } = await db.prepare(`${sql} LIMIT ? OFFSET ?`).bind(...binds, size + 1, offset).all<T>();
  const hasMore = results.length > size;
  return { page: p, size, offset, rows: hasMore ? results.slice(0, size) : results, hasMore };
}

/** « / » buttons whose data is `<prefix><page>`. */
export function paginationKeyboard(prefix: string, { page, hasMore }: { page: number; hasMore: boolean }, labels = { prev: '«', next: '»' }): Btn[][] {
  const row: Btn[] = [];
  if (page > 0) row.push({ text: labels.prev, data: `${prefix}${page - 1}` });
  if (hasMore) row.push({ text: labels.next, data: `${prefix}${page + 1}` });
  return row.length ? [row] : [];
}
