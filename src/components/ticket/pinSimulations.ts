// Vision simulations the pinned app icon previews are read under. A marker
// that only works at full acuity, contrast, and colour isn't a marker.
export const PIN_SIMULATIONS = {
  none: "None",
  blur: "Blurred vision",
  contrast: "Low contrast",
  grayscale: "Grayscale",
} as const;

export type PinSimulation = keyof typeof PIN_SIMULATIONS;
