import { useSyncExternalStore } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// Holds the copilot's changes to the facts in a playbook's info strip.
// ─────────────────────────────────────────────────────────────────────────────

/** Closed sets, because each one drives how the value is coloured. */
export const CHANGE_TYPES = ["Standard", "Normal", "Emergency"] as const;
export const RISK_LEVELS = ["Low", "Medium", "High"] as const;

export type ChangeType = (typeof CHANGE_TYPES)[number];
export type RiskLevel = (typeof RISK_LEVELS)[number];

interface MetaEdits {
  category?: string;
  changeType?: ChangeType;
  riskLevel?: RiskLevel;
}

let state: MetaEdits = {};

const listeners = new Set<() => void>();

const emit = () => {
  state = { ...state };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => state;

export const setPlaybookCategory = (category: string) => {
  state.category = category;
  emit();
};

export const setPlaybookChangeType = (changeType: ChangeType) => {
  state.changeType = changeType;
  emit();
};

export const setPlaybookRisk = (riskLevel: RiskLevel) => {
  state.riskLevel = riskLevel;
  emit();
};

export const resetPlaybookMetaEdits = () => {
  state = {};
  emit();
};

export const usePlaybookMetaEdits = () =>
  useSyncExternalStore(subscribe, getSnapshot);
