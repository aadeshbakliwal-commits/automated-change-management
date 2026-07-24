import {
  createContext,
  useContext,
  type ReactNode,
} from "react";

const VisionModeContext = createContext(false);

export function VisionModeProvider({
  children,
  enabled,
}: {
  children: ReactNode;
  enabled: boolean;
}) {
  return (
    <VisionModeContext.Provider value={enabled}>
      {children}
    </VisionModeContext.Provider>
  );
}

export function useVisionMode(): boolean {
  return useContext(VisionModeContext);
}
