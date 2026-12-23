import { designPurposeOrder, designVariants } from './variants';
import type { DesignFeeling, DesignGoal, DesignIntent, DesignMode, DesignPurpose, DesignVariant } from './types';

function variantsList(): DesignVariant[] {
  return Object.values(designVariants);
}

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use a vision theme with `VisionProvider` instead. */
export function getDesignVariant(mode: DesignMode): DesignVariant {
  return designVariants[mode];
}

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use the library components (Button, Card, Input, ...), which read the active vision's tokens. */
export function getDesignStyle(mode: DesignMode, purpose: DesignPurpose): string {
  return designVariants[mode].purposeStyles[purpose];
}

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use the library components, which read the active vision's tokens. */
export function getDesignStylesForMode(mode: DesignMode): Record<DesignPurpose, string> {
  return { ...designVariants[mode].purposeStyles };
}

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Pick a vision from `visionThemes` instead. */
export function resolveDesignMode(goal: DesignGoal, feeling: DesignFeeling): DesignMode | null {
  const variant = variantsList().find((item) => item.goal === goal && item.feeling === feeling);
  return variant?.mode ?? null;
}

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use the library components, which read the active vision's tokens. */
export function getDesignStyleByIntent(intent: DesignIntent): string {
  const mode = resolveDesignMode(intent.goal, intent.feeling);
  if (!mode) {
    return '';
  }

  return getDesignStyle(mode, intent.purpose);
}

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. There is no replacement; each purpose maps to a component. */
export function listDesignPurposes(): DesignPurpose[] {
  return [...designPurposeOrder];
}

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use `visionThemes`. */
export function listDesignVariants(): DesignVariant[] {
  return variantsList();
}
