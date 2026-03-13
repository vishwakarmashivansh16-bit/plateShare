import { useCallback, useState } from 'react';

export type AsyncState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
};

export function useAsync<T, A extends unknown[]>(
  fn: (...args: A) => Promise<T>,
  options?: { onSuccess?: (data: T) => void; onError?: (message: string) => void },
) {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    error: null,
    loading: false,
  });

  const run = useCallback(
    async (...args: A) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const data = await fn(...args);
        setState({ data, error: null, loading: false });
        options?.onSuccess?.(data);
        return data;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Something went wrong';
        setState((s) => ({ ...s, error: message, loading: false }));
        options?.onError?.(message);
        throw e;
      }
    },
    [fn, options],
  );

  return { ...state, run, setState };
}

