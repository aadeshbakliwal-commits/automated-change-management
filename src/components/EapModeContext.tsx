import { createContext, useContext, type ReactNode } from "react";

const EapModeContext = createContext(false);

export function EapModeProvider({
  children,
  enabled,
}: {
  children: ReactNode;
  enabled: boolean;
}) {
  return (
    <EapModeContext.Provider value={enabled}>
      {children}
    </EapModeContext.Provider>
  );
}

export function useEapMode(): boolean {
  return useContext(EapModeContext);
}
