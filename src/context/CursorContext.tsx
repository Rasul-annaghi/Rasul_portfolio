import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type CursorVariant = 'default' | 'interactive' | 'labeled';

interface CursorState {
  variant: CursorVariant;
  label: string;
  setCursor: (variant: CursorVariant, label?: string) => void;
  resetCursor: () => void;
}

const CursorContext = createContext<CursorState>({
  variant: 'default',
  label: '',
  setCursor: () => undefined,
  resetCursor: () => undefined,
});

export function CursorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ variant: CursorVariant; label: string }>({
    variant: 'default',
    label: '',
  });

  const value = useMemo<CursorState>(
    () => ({
      variant: state.variant,
      label: state.label,
      setCursor: (variant, label = '') => setState({ variant, label }),
      resetCursor: () => setState({ variant: 'default', label: '' }),
    }),
    [state]
  );

  return <CursorContext.Provider value={value}>{children}</CursorContext.Provider>;
}

export function useCursor(): CursorState {
  return useContext(CursorContext);
}
