import { useCallback, useSyncExternalStore } from "react";

/** `replaceState` fires no event, so every `useQueryParam` on the page is told here. */
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

/**
 * One value kept in the page's address, so a filter, tab or search survives a
 * refresh and can be shared as a link. Setting it replaces the current history
 * entry rather than adding one, so Back still leaves the page. `null` removes
 * the parameter; everything else in the address is left alone.
 *
 * It reads as `null` while rendering on the server and on the first client
 * render, so the markup matches. If your router has its own hook for search
 * parameters, use that instead.
 *
 * @example
 * ```tsx
 * const [type, setType] = useQueryParam("type");
 * ```
 */
export function useQueryParam(
  name: string,
): [value: string | null, setValue: (next: string | null) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );

  const setValue = useCallback(
    (next: string | null) => {
      const url = new URL(window.location.href);
      if (next === null) url.searchParams.delete(name);
      else url.searchParams.set(name, next);
      window.history.replaceState(window.history.state, "", url);
      listeners.forEach((listener) => listener());
    },
    [name],
  );

  return [value, setValue];
}
