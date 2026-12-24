import { useState } from 'react';

/** Local multi-select state: the chosen values and a toggle. */
export function useToggleSet<T>(initial: T[]) {
  const [values, setValues] = useState(initial);
  const toggle = (value: T) =>
    setValues((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  return [values, toggle, setValues] as const;
}
