// core/api/higgsfield/server.ts's job-status poll result
export const HIGGSFIELD_JOB_STATUSES = [
    "queued",
    "in_progress",
    "completed",
    "failed",
    "nsfw",
] as const;
export type HiggsfieldJobStatus = (typeof HIGGSFIELD_JOB_STATUSES)[number];
