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

// ── Placement rules ────────────────────────────────────────────────────────

export const MIN_CLIP_DURATION = 1; // seconds, same floor as the panel's duration field
const SNAP_STEP = 0.1; // seconds
const EPS = 1e-9;

export type Placement = Pick<SceneMeta, "start" | "duration" | "track">;

interface Interval {
    start: number;
    end: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

// Other clips on `track`, sorted by start — what `sceneId` must not overlap.
function neighbours(scenes: TimelineScene[], sceneId: string, track: number): Interval[] {
    return scenes
        .filter((s) => s.track === track && s.id !== sceneId)
        .map((s) => ({ start: s.start, end: s.start + s.duration }))
        .sort((a, b) => a.start - b.start);
}

// Clips on one track never overlap. Turns a *desired* placement into the
// nearest valid one, or `null` when there is no valid one (nothing changes):
//
// - no `anchor` (move, track change): duration is kept; the start is clamped
//   into the closest free gap on the track that fits the clip — so a clip
//   butts up against its neighbour instead of sitting on it, and lands in
//   another gap only when the desired spot is nearer to that one.
// - `anchor: "start"` (resizing the right edge) / `"end"` (resizing the left
//   edge): that edge stays put, the other stops at the neighbour, the film's
//   bounds (0…totalDuration) or the minimum duration.
//
// Parallel clips (same start, different tracks) are fine. Overlaps already
// saved by older scenes aren't repaired on load — any edit of such a clip
// just resolves it against the others.
export function resolvePlacement(
    scenes: TimelineScene[],
    sceneId: string,
    desired: Placement,
    totalDuration: number,
    anchor?: "start" | "end",
): Placement | null {
    const others = neighbours(scenes, sceneId, desired.track);
    const limit = Math.max(totalDuration, 0);
    const track = desired.track;

    if (anchor === "start") {
        const start = clamp(desired.start, 0, limit);
        const ceiling = Math.min(
            limit,
            ...others.filter((o) => o.start >= start - EPS).map((o) => o.start),
        );
        if (ceiling - start < MIN_CLIP_DURATION - EPS) return null;
        const end = clamp(start + desired.duration, start + MIN_CLIP_DURATION, ceiling);
        return { start, duration: end - start, track };
    }

    if (anchor === "end") {
        const end = clamp(desired.start + desired.duration, 0, limit);
        const floor = Math.max(0, ...others.filter((o) => o.end <= end + EPS).map((o) => o.end));
        if (end - floor < MIN_CLIP_DURATION - EPS) return null;
        const start = clamp(desired.start, floor, end - MIN_CLIP_DURATION);
        return { start, duration: end - start, track };
    }

    const duration = Math.max(desired.duration, MIN_CLIP_DURATION);
    const gaps: Interval[] = [];
    let cursor = 0;
    for (const o of others) {
        if (o.start > cursor) gaps.push({ start: cursor, end: Math.min(o.start, limit) });
        cursor = Math.max(cursor, o.end);
    }
    if (limit > cursor) gaps.push({ start: cursor, end: limit });

    let best: number | null = null;
    for (const gap of gaps) {
        if (gap.end - gap.start < duration - EPS) continue;
        const start = clamp(desired.start, gap.start, gap.end - duration);
        if (best === null || Math.abs(start - desired.start) < Math.abs(best - desired.start)) {
            best = start;
        }
    }
    return best === null ? null : { start: best, duration, track };
}

// ── Snapping ───────────────────────────────────────────────────────────────

// Times a dragged clip's edges stick to: the film start, the playhead and
// every other clip's edges (on both tracks — snapping to a parallel clip's
// start is how parallel scenes line up).
export function snapPoints(
    scenes: TimelineScene[],
    sceneId: string,
    currentTime: number,
): number[] {
    const points = [0, currentTime];
    for (const s of scenes) {
        if (s.id === sceneId) continue;
        points.push(s.start, s.start + s.duration);
    }
    return points;
}

const roundToStep = (t: number) => Math.round(t / SNAP_STEP) * SNAP_STEP;

function nearestPoint(time: number, points: number[], threshold: number): number | null {
    let best: number | null = null;
    let bestDist = threshold;
    for (const p of points) {
        const d = Math.abs(p - time);
        if (d <= bestDist) {
            best = p;
            bestDist = d;
        }
    }
    return best;
}

// A single edge: the nearest point within `threshold` seconds, else the time
// rounded to a tenth of a second.
export function snapEdge(time: number, points: number[], threshold: number): number {
    return nearestPoint(time, points, threshold) ?? roundToStep(time);
}

// A moved clip's start: either edge may stick to a point (whichever needs the
// smaller shift); with neither in range, the start is rounded.
export function snapMove(
    start: number,
    duration: number,
    points: number[],
    threshold: number,
): number {
    const byStart = nearestPoint(start, points, threshold);
    const byEndPoint = nearestPoint(start + duration, points, threshold);
    const byEnd = byEndPoint === null ? null : byEndPoint - duration;
    if (byStart === null && byEnd === null) return roundToStep(start);
    if (byStart === null) return byEnd as number;
    if (byEnd === null) return byStart;
    return Math.abs(byStart - start) <= Math.abs(byEnd - start) ? byStart : byEnd;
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
