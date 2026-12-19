import { useEffect, useState } from "react";
import { fetchSuggestions } from "../api/posts";
import type { Suggestion } from "../types/post";

const DELAY_MS = 180;

/** Titles for the text typed so far. `paused` is for text that is still being converted by an IME. */
export function useSuggestions(text: string, paused: boolean) {
  const query = text.trim();
  const [result, setResult] = useState<{ query: string; items: Suggestion[] }>({ query: "", items: [] });

  useEffect(() => {
    if (!query || paused) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetchSuggestions(query, controller.signal)
        .then((items) => setResult({ query, items }))
        .catch(() => {
          // Suggestions are optional: pressing Enter still searches.
          if (!controller.signal.aborted) setResult({ query, items: [] });
        });
    }, DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, paused]);

  return query ? result.items : [];
}
