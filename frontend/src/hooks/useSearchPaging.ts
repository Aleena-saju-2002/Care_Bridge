import { useEffect, useState } from 'react';

const SEARCH_DELAY_MS = 400;

/**
 * Page number + search box state for every list page.
 * The search is "debounced": the list loads 400 ms after the user stops typing
 * (one API call instead of one per key), and a new search goes back to page 1.
 */
export function useSearchPaging() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, SEARCH_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [search]);

  return { page, setPage, search, setSearch, debouncedSearch };
}