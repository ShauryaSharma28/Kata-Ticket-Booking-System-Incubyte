/** The search filters the API supports, in the order the UI shows them. */
export const FILTER_KEYS = ['name', 'venue', 'category', 'from', 'to', 'minPrice', 'maxPrice'] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type EventFilters = Partial<Record<FilterKey, string>>;

/**
 * Filters live in the URL (?category=sports&maxPrice=2000) so a filtered view
 * survives a refresh and can be shared. Blank values are dropped.
 */
export function filtersFromParams(params: URLSearchParams): EventFilters {
  const filters: EventFilters = {};
  for (const key of FILTER_KEYS) {
    const value = params.get(key)?.trim();
    if (value) filters[key] = value;
  }
  return filters;
}

export function hasFilters(filters: EventFilters): boolean {
  return Object.keys(filters).length > 0;
}

/** URL params for the given filters, omitting blanks. */
export function filtersToParams(filters: EventFilters): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = filters[key]?.trim();
    if (value) params.set(key, value);
  }
  return params;
}
