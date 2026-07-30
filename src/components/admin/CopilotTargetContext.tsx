import { createContext, useContext, type ReactNode } from "react";

export interface CopilotTarget {
  /** Survives re-renders so the chip keeps pointing at the same part. */
  id: string;
  /** Reads on the chip above the copilot input. */
  label: string;
  /** Names the part inside the copilot's reply, e.g. "the Title field". */
  scope: string;
  /**
   * The nearest named region the picked element sits in. Pointing at the text
   * inside a task should still route an edit to that task, so edits dispatch
   * on this while the chip shows the granular label.
   */
  scopeId?: string;
  /** The node the attached outline is drawn over. */
  element?: HTMLElement | null;
}

interface CopilotTargetValue {
  /** True while the admin is choosing a part of the page to attach. */
  isPicking: boolean;
  selectedTarget: CopilotTarget | null;
  pickTarget: (target: CopilotTarget) => void;
}

/**
 * Lets the copilot input attach a part of the page as context. The panel and
 * the page it points at sit in separate branches of the admin layout, so the
 * state lives above both in AdminNav and reaches the targets through here.
 */
const CopilotTargetContext = createContext<CopilotTargetValue>({
  isPicking: false,
  selectedTarget: null,
  pickTarget: () => {},
});

export function CopilotTargetProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: CopilotTargetValue;
}) {
  return (
    <CopilotTargetContext.Provider value={value}>
      {children}
    </CopilotTargetContext.Provider>
  );
}

export function useCopilotTarget(): CopilotTargetValue {
  return useContext(CopilotTargetContext);
}
