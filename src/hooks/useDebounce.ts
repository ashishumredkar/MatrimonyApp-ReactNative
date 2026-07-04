import { useEffect, useRef, useState } from 'react';

export function useDebounce<T>(value: T, ms: number): T {
  const [dv, setDv] = useState<T>(value);
  useEffect(() => { const h = setTimeout(() => setDv(value), ms); return () => clearTimeout(h); }, [value, ms]);
  return dv;
}

export function useDebouncedCallback<T extends (...args: never[]) => unknown>(cb: T, ms: number): (...args: Parameters<T>) => void {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cbRef = useRef(cb);
  cbRef.current = cb;
  return (...args: Parameters<T>) => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(() => cbRef.current(...args), ms);
  };
}
