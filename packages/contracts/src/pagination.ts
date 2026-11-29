import { z } from 'zod';

export const SortDirectionSchema = z.enum(['asc', 'desc']);
export type SortDirection = z.infer<typeof SortDirectionSchema>;

export const CursorPaginationQuerySchema = z.object({
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().min(1).optional(),
  sortDir: SortDirectionSchema.default('desc'),
  search: z.string().trim().optional(),
  status: z.string().trim().optional(),
  categoryId: z.string().trim().optional(),
  stockStatus: z.string().trim().optional(),
  dateFrom: z.string().trim().optional(),
  dateTo: z.string().trim().optional(),
  entityId: z.string().trim().optional(),
});

export type CursorPaginationQuery = z.infer<typeof CursorPaginationQuerySchema>;

export interface CursorPage<TItem> {
  items: TItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function createCursorPageSchema<TItemSchema extends z.ZodType>(itemSchema: TItemSchema) {
  return z.object({
    items: z.array(itemSchema),
    nextCursor: z.string().nullable(),
    hasMore: z.boolean(),
  });
}

/**
 * Slice a pre-sorted array of items using an opaque item ID cursor.
 * Ensures zero skipped or duplicated items across pages.
 */
export function paginateWithCursor<TItem extends { id: string }>(
  allItems: readonly TItem[],
  options: { cursor?: string; limit?: number },
): CursorPage<TItem> {
  const limit = Math.max(1, Math.min(100, options.limit ?? 20));
  let startIndex = 0;

  if (options.cursor) {
    const cursorIdx = allItems.findIndex((item) => item.id === options.cursor);
    if (cursorIdx === -1) {
      return { items: [], nextCursor: null, hasMore: false };
    }
    startIndex = cursorIdx + 1;
  }

  const slice = allItems.slice(startIndex, startIndex + limit);
  const hasMore = startIndex + limit < allItems.length;
  const lastItem = slice[slice.length - 1];
  const nextCursor = hasMore && lastItem ? lastItem.id : null;

  return {
    items: slice,
    nextCursor,
    hasMore,
  };
}
