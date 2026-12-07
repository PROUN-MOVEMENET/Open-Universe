// Narrative settings (NarrativeContext.tsx's SceneNarrativeSettings)

export const CONFLICT_TYPES = ["physical", "psychological"] as const;
export type ConflictType = (typeof CONFLICT_TYPES)[number];

export const CONFLICT_TARGETS = ["man_vs_man", "man_vs_nature", "man_vs_society"] as const;
export type ConflictTarget = (typeof CONFLICT_TARGETS)[number];

export const STORY_PHASES = [
    { key: "exposition", label: "Экспозиция" },
    { key: "inciting", label: "Завязка" },
    { key: "rising", label: "Развитие" },
    { key: "climax", label: "Кульминация" },
    { key: "resolution", label: "Развязка" },
] as const;
export type StoryPhase = (typeof STORY_PHASES)[number]["key"];

export const PACING_VALUES = ["slow", "moderate", "fast", "action"] as const;
export type Pacing = (typeof PACING_VALUES)[number];

export const CURVE_TYPES = ["linear", "ease_in", "ease_out", "ease_in_out"] as const;
export type CurveType = (typeof CURVE_TYPES)[number];
