/**
 * Parse and sanitize pagination parameters (B10).
 *
 * Raw query values used to flow straight into Prisma `skip`/`take`:
 * `limit=-5`, `page=-1` and `limit=abc` produced Prisma errors (500),
 * and `limit=1000000` was accepted without any ceiling. This helper
 * always returns safe integers: page >= 1, 1 <= limit <= MAX_LIMIT.
 * Non-numeric input falls back to the provided defaults.
 */
export const MAX_PAGE_LIMIT = 100;

export function parsePagination(query = {}, { defaultLimit = 20 } = {}) {
  let page = parseInt(query.page, 10);
  if (isNaN(page) || page < 1) page = 1;

  let limit = parseInt(query.limit, 10);
  if (isNaN(limit) || limit < 1) limit = defaultLimit;
  if (limit > MAX_PAGE_LIMIT) limit = MAX_PAGE_LIMIT;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit,
  };
}

export default parsePagination;
