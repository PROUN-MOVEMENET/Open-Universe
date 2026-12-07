// EntityParams.tsx's MusicParams
export const MUSIC_MOODS = ["элегия", "торжество", "тоска", "медитация", "танец"] as const;
export type MusicMood = (typeof MUSIC_MOODS)[number];
