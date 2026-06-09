"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { toPersianError } from "@/lib/api/errors";

export interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  errorCode: string | null;
  refetch: () => void;
}

/**
 * Generic client-side data hook around the BFF proxy. Handles loading / Persian
 * error / refetch and ignores out-of-order responses.
 */
export function useApiData<T>(fetcher: () => Promise<T>, deps: unknown[] = []): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const reqId = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fetcher, deps);

  useEffect(() => {
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    setErrorCode(null);
    run()
      .then((result) => {
        if (id === reqId.current) setData(result);
      })
      .catch((err: unknown) => {
        if (id !== reqId.current) return;
        setError(toPersianError(err));
        setErrorCode((err as { code?: string })?.code ?? "ERROR");
        setData(null);
      })
      .finally(() => {
        if (id === reqId.current) setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, tick]);

  const refetch = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, errorCode, refetch };
}
