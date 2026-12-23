/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use a vision id from `getVisionThemeIds()`. */
export type DesignMode = 'lab' | 'pop' | 'zen' | 'museum' | 'brutal' | 'immersive';

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use a vision theme. */
export type DesignGoal = 'competence' | 'joy' | 'peace' | 'permanence' | 'rebellion' | 'immersion';

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use a vision theme. */
export type DesignFeeling = 'precision' | 'euphoria' | 'serenity' | 'reverence' | 'defiance' | 'transcendence';

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Each purpose maps to a component. */
export type DesignPurpose =
  | 'theme-wrapper'
  | 'nav-container'
  | 'active-tab'
  | 'card'
  | 'label'
  | 'button-primary'
  | 'button-secondary'
  | 'button-icon'
  | 'input-field'
  | 'input-range'
  | 'status-indicator'
  | 'surface'
  | 'layout-container'
  | 'feature-container';

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use a vision theme. */
export interface DesignIntent {
  goal: DesignGoal;
  feeling: DesignFeeling;
  purpose: DesignPurpose;
}

/** @deprecated Since v3; removed in v4. See docs/V4_INTENT_REMOVAL.md. Use `VisionTheme`. */
export interface DesignVariant {
  mode: DesignMode;
  label: string;
  environment: string;
  source: 'emotional-systems' | 'design-research-1';
  goal: DesignGoal;
  feeling: DesignFeeling;
  purposeStyles: Record<DesignPurpose, string>;
}
