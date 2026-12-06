import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "@services/api";

interface State<T> {
  /** Request the data/error belong to ("url#version"). */
  key: string | null;
  data: T | null;
  error: string | null;
}

/**
 * GET a resource from the API, with loading/error state and a reload().
 * Pass `null` to wait (e.g. until the user is known).
 */
const useApi = <T>(url: string | null) => {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T>>({
    key: null,
    data: null,
    error: null,
  });
  const key = url === null ? null : `${url}#${version}`;

  useEffect(() => {
    if (url === null || key === null) {
      return;
    }
    let cancelled = false;
    api
      .get<T>(url)
      .then((res) => {
        if (!cancelled) setState({ key, data: res.data, error: null });
      })
      .catch((error) => {
        if (!cancelled)
          setState({ key, data: null, error: errorMessage(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [url, key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // While reloading, the previous data stays visible.
  const loading = key !== null && state.key !== key && state.data === null;

  return { data: state.data, error: state.error, loading, reload };
};

export default useApi;
