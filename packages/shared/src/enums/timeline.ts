// types.ts's TimelineScene.track (parallel-scene track, always 1 or 2)
export const TIMELINE_TRACKS = [1, 2] as const;
export type TimelineTrack = (typeof TIMELINE_TRACKS)[number];
