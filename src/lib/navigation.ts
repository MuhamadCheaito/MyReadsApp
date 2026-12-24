import { type Href, router, useLocalSearchParams } from 'expo-router';

/** Goes back, or to the parent screen when the app opened on a deep link. */
export function goBack(fallback: Href = '/home') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/**
 * Tab, segment and filter selections that other screens link to live in the route, so that a link
 * such as `/library?view=stats` works even while the tab is already mounted.
 */
export function useRouteState<T extends string>(key: string, initial: T) {
  const params = useLocalSearchParams<Record<string, string>>();
  const value = (params[key] || initial) as T;
  return [value, (next: T | '') => router.setParams({ [key]: next })] as const;
}

/** Alternate state requested by the state gallery: `loading`, `offline`, `empty`, `error`, `filled`. */
export const useVariant = () => useLocalSearchParams<{ v?: string }>().v;
