// The 23 node types backing `data/nodes.ts`'s NODE_TEMPLATES keys. This array
// is the single source of truth — NODE_TEMPLATES is checked against it with
// `satisfies Record<NodeType, NodeTemplate>` rather than the other way
// around, so a typo/omission on either side fails `tsc`, not silently.
export const NODE_TYPES = [
    "pinterest_board",
    "higgsfield_soul",
    "higgsfield_camera",
    "higgsfield_speak",
    "gemini_text",
    "gemini_vision",
    "gemini_imagen",
    "gemini_veo",
    "gemini_nanobanana",
    "gemini_lyria",
    "output_scene",
    "text_prompt",
    "character",
    "location",
    "mise_en_scene",
    "building",
    "clothing",
    "artwork",
    "furniture",
    "music",
    "script",
    "storyboard",
    "transport",
] as const;
export type NodeType = (typeof NODE_TYPES)[number];

// core/graph.ts's SceneOutput.type
export const SCENE_OUTPUT_TYPES = ["video", "image"] as const;
export type SceneOutputType = (typeof SCENE_OUTPUT_TYPES)[number];
