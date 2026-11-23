import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../utils/getErrorMessage';

interface FetchState<T> {
  key: string; // which request this result belongs to
  data: T | null;
  error: string;
}

/**
 * Loads data and gives back { data, loading, error, reload }.
 * `key` is a text made from the inputs (for example `${page}|${search}`):
 * when the key changes, the data is loaded again.
 *
 * "loading" is not a separate state: it is true while the saved result belongs
 * to an older key. So it can never get stuck on "Loading...".
 */
export function useFetch<T>(load: () => Promise<T>, key: string) {
  const [reloadCount, setReloadCount] = useState(0);
  const requestKey = `${key}#${reloadCount}`;
  const [state, setState] = useState<FetchState<T>>({ key: '', data: null, error: '' });

  // Always call the newest `load` function without re-running the effect on every render
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let active = true; // ignore the answer if the key changed before it arrived
    loadRef.current()
      .then((data) => {
        if (active) setState({ key: requestKey, data, error: '' });
      })
      .catch((error: unknown) => {
        if (active) setState((previous) => ({ key: requestKey, data: previous.data, error: getErrorMessage(error) }));
      });
    return () => {
      active = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return {
    data: state.data,
    loading: state.key !== requestKey,
    error: state.key === requestKey ? state.error : '',
    reload,
  };
}