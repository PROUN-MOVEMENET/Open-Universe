import type { Edge, Node } from "@xyflow/react";
import type { Scene } from "@hayverse/api-client";
import type { NodeParams, SceneMeta, TimelineScene } from "@/types.ts";

type SceneGraph = { nodes: Node<NodeParams>[]; edges: Edge[] };

// ── Scene metadata ↔ scene row ─────────────────────────────────────────────

export function sceneMetaFromRow(scene: Scene): SceneMeta {
    return {
        title: scene.title,
        coverRef: scene.coverRef,
        start: scene.timelineStart,
        duration: scene.timelineDuration,
        track: scene.timelineTrack,
    };
}

export function sceneMetaToRow(patch: Partial<SceneMeta>) {
    return {
        ...(patch.title !== undefined && { title: patch.title }),
        ...(patch.coverRef !== undefined && { coverRef: patch.coverRef }),
        ...(patch.start !== undefined && { timelineStart: patch.start }),
        ...(patch.duration !== undefined && { timelineDuration: patch.duration }),
        ...(patch.track !== undefined && { timelineTrack: patch.track }),
    };
}

// Title, cover and timeline placement used to be params of the scene's
// output_scene node. Only the old frontend still writes them there, so when
// they're present they're the newest values: they win over the row, and get
// stripped from the graph. `migrated` tells the caller to persist both once.
// Removed together with the server-side cleanup in docs/backend-todo.md
// ("Убрать старые ключи таймлайна из графов сцен").
const LEGACY_PARAM_KEYS = ["title", "start", "duration", "track", "coverUrl"] as const;

export function loadSceneRow(scene: Scene): {
    meta: SceneMeta;
    graph: SceneGraph;
    migrated: boolean;
} {
    const graph = scene.graph as SceneGraph;
    const meta = sceneMetaFromRow(scene);
    const outNode = graph.nodes?.find((n) => n.data?.nodeType === "output_scene");
    const params = outNode?.data.params as Record<string, unknown> | undefined;
    if (!outNode || !params || !LEGACY_PARAM_KEYS.some((k) => k in params)) {
        return { meta, graph, migrated: false };
    }

    const legacyMeta: SceneMeta = {
        title: typeof params.title === "string" ? params.title : meta.title,
        coverRef: typeof params.coverUrl === "string" ? params.coverUrl || null : meta.coverRef,
        start: typeof params.start === "number" ? params.start : meta.start,
        duration:
            typeof params.duration === "number" && params.duration > 0
                ? params.duration
                : meta.duration,
        track: params.track === 2 ? 2 : params.track === 1 ? 1 : meta.track,
    };
    const strippedParams = { ...params };
    for (const k of LEGACY_PARAM_KEYS) delete strippedParams[k];
    const nodes = graph.nodes.map((n) =>
        n === outNode ? { ...n, data: { ...n.data, params: strippedParams } } : n,
    );
    return { meta: legacyMeta, graph: { ...graph, nodes }, migrated: true };
}

// ── Timeline derivations ───────────────────────────────────────────────────

// Sorted by start; `num` is a display label, not stored.
export function deriveTimelineScenes(metas: Record<string, SceneMeta>): TimelineScene[] {
    return Object.entries(metas)
        .map(([id, meta]) => ({ id, ...meta }))
        .sort((a, b) => a.start - b.start)
        .map((s, i) => ({ ...s, num: String(i + 1).padStart(2, "0") }));
}

// Where a new scene goes: right after the last scene on track 1 — not the
// global end across both tracks, so consecutive adds never overlap a scene
// sitting on track 2.
export function nextSceneStart(scenes: TimelineScene[]): number {
    const track1 = scenes.filter((s) => s.track === 1);
    return track1.length ? Math.max(...track1.map((s) => s.start + s.duration)) : 0;
}

// The track toggle snaps a scene's start to whatever scene is currently last
// on the target track — recreating the "parallel scene" pattern (two scenes
// sharing a start on different tracks). Undefined when the target track is
// empty, i.e. the start stays as it is.
export function startOnTrack(
    scenes: TimelineScene[],
    sceneId: string,
    track: number,
): number | undefined {
    const onTarget = scenes.filter((s) => s.track === track && s.id !== sceneId);
    if (!onTarget.length) return undefined;
    return Math.max(...onTarget.map((s) => s.start));
}

// "Стыковка сцен": scenes sharing a start form one slot as long as its
// longest scene; slots are laid end to end with the gaps between them removed.
export function packStarts(scenes: TimelineScene[]): {
    uniqueStarts: number[];
    packedStarts: Record<number, number>;
    totalPackedDuration: number;
} {
    const uniqueStarts = Array.from(new Set(scenes.map((s) => s.start))).sort((a, b) => a - b);
    const packedStarts: Record<number, number> = {};
    let packed = 0;
    for (const start of uniqueStarts) {
        packedStarts[start] = packed;
        packed += Math.max(...scenes.filter((s) => s.start === start).map((s) => s.duration), 0);
    }
    return { uniqueStarts, packedStarts, totalPackedDuration: packed };
}

// Finds whichever scene's [start, start+duration) window contains `time`,
// honoring the packed (collapsed-empty-space) start offsets when active.
export function findSceneAtTime(
    scenes: TimelineScene[],
    time: number,
    collapseEmptySpace: boolean,
    packedStarts: Record<number, number>,
): TimelineScene | undefined {
    return scenes.find((s) => {
        const start = collapseEmptySpace ? packedStarts[s.start] : s.start;
        return time >= start && time < start + s.duration;
    });
}
