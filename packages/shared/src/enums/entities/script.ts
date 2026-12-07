// EntityParams.tsx's ScriptParams
export const SCRIPT_TONES = ["драма", "комедия", "лирика", "хоррор", "документ"] as const;
export type ScriptTone = (typeof SCRIPT_TONES)[number];
