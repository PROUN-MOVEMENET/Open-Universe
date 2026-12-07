// ── Graph wiring ────────────────────────────────────────────────────────────

export const PORT_TYPES = {
    IMAGE: "Image",
    VIDEO: "Video",
    AUDIO: "Audio",
    TEXT: "Text",
} as const;
export type PortType = (typeof PORT_TYPES)[keyof typeof PORT_TYPES];
