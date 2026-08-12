import { useSyncExternalStore } from "react";
import { channelScoped } from "../../channelStorage";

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

const store = channelScoped<MetaEdits>(() => ({}));

const listeners = new Set<() => void>();

const emit = () => {
  store.write({ ...store.read() });
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => store.read();

export const setPlaybookCategory = (category: string) => {
  store.read().category = category;
  emit();
};

export const setPlaybookChangeType = (changeType: ChangeType) => {
  store.read().changeType = changeType;
  emit();
};

export const setPlaybookRisk = (riskLevel: RiskLevel) => {
  store.read().riskLevel = riskLevel;
  emit();
};

export const resetPlaybookMetaEdits = () => {
  store.write({});
  emit();
};

export const usePlaybookMetaEdits = () =>
  useSyncExternalStore(subscribe, getSnapshot);
