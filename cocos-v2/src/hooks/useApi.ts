import { useState, useCallback } from 'react';
import { ApiError } from '../utils/api';

export type ApiState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T; fromServer: boolean }
  | { status: 'error'; message: string };

/**
 * Generic hook for any API call that returns { data, fromServer }.
 *
 * Usage:
 *   const { state, run } = useApi<ResultadoUnico>();
 *   await run(() => apiAnalisarUnico(param, value));
 */
export function useApi<T>() {
  const [state, setState] = useState<ApiState<T>>({ status: 'idle' });

  const run = useCallback(
    async (fn: () => Promise<{ data: T; fromServer: boolean }>) => {
      setState({ status: 'loading' });
      try {
        const result = await fn();
        setState({ status: 'success', data: result.data, fromServer: result.fromServer });
        return result;
      } catch (err: any) {
        const msg =
          err instanceof ApiError
            ? err.message
            : err?.message ?? 'Erro inesperado.';
        setState({ status: 'error', message: msg });
        return null;
      }
    },
    [],
  );

  const reset = useCallback(() => setState({ status: 'idle' }), []);

  return { state, run, reset };
}
