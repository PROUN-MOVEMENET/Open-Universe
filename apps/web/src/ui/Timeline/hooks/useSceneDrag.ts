import { useCallback, useEffect, useRef, useState } from "react";
import type { TimelineTrack } from "@hayverse/shared";
import type { TimelineScene } from "@/types.ts";
import { useGraphContext } from "@/store/hooks/useGraphContext.ts";
import { usePlayerContext } from "@/store/hooks/usePlayerContext.ts";
import {
    resolvePlacement,
    snapEdge,
    snapMove,
    snapPoints,
    type Placement,
} from "@/core/timeline.ts";

export type DragMode = "move" | "start" | "end"; // whole clip / left edge / right edge

const DRAG_THRESHOLD_PX = 4; // below this a press is a click (select + seek)
const SNAP_THRESHOLD_PX = 8;

interface ActiveDrag {
    sceneId: string;
    mode: DragMode;
    originX: number;
    originY: number;
    origin: Placement;
    moved: boolean;
}

// Dragging clips on the scene tracks: move (incl. to the other track) and
// resize by either edge. The clip previews locally while the pointer moves;
// releasing commits it with a single `updateScene` — one save, one undo step.
// Edges stick to the film start, the playhead and other clips' edges, and the
// result always obeys the no-overlap rule (core/timeline.ts's
// resolvePlacement): a clip butts up against its neighbour, and a track with
// no room for it is simply not entered. Off while "Стыковка сцен" is on —
// positions there are derived, not real.
export function useSceneDrag(scenes: TimelineScene[], enabled: boolean) {
    const { updateScene } = useGraphContext();
    const { totalDuration, currentTime } = usePlayerContext();
    const [preview, setPreview] = useState<{ sceneId: string; placement: Placement } | null>(null);

    const drag = useRef<ActiveDrag | null>(null);
    const previewRef = useRef<Placement | null>(null);
    const suppressClick = useRef(false);
    // Window listeners of the drag in progress; aborting removes them.
    const listeners = useRef<AbortController | null>(null);
    const trackRows = useRef<Partial<Record<TimelineTrack, HTMLDivElement | null>>>({});
    // Latest values for the window listeners, which outlive any one render.
    const latest = useRef({ scenes, totalDuration, currentTime, updateScene });
    useEffect(() => {
        latest.current = { scenes, totalDuration, currentTime, updateScene };
    });

    const registerTrackRow = useCallback(
        (track: TimelineTrack) => (el: HTMLDivElement | null) => {
            trackRows.current[track] = el;
        },
        [],
    );

    // Track under the pointer: the row containing it, else the nearer one.
    const trackAt = (clientY: number, fallback: TimelineTrack): TimelineTrack => {
        let best = fallback;
        let bestDist = Infinity;
        for (const track of [1, 2] as const) {
            const rect = trackRows.current[track]?.getBoundingClientRect();
            if (!rect) continue;
            const dist =
                clientY < rect.top
                    ? rect.top - clientY
                    : clientY > rect.bottom
                      ? clientY - rect.bottom
                      : 0;
            if (dist < bestDist) {
                best = track;
                bestDist = dist;
            }
        }
        return best;
    };

    const onPointerMove = useCallback((e: PointerEvent) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.originX;
        const dy = d.mode === "move" ? e.clientY - d.originY : 0;
        if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
        d.moved = true;

        const { scenes, totalDuration, currentTime } = latest.current;
        const width = trackRows.current[d.origin.track]?.getBoundingClientRect().width ?? 0;
        if (!width || totalDuration <= 0) return;
        const pxPerSec = width / totalDuration;
        const dt = dx / pxPerSec;
        const points = snapPoints(scenes, d.sceneId, currentTime);
        const threshold = SNAP_THRESHOLD_PX / pxPerSec;
        const { start, duration } = d.origin;
        const end = start + duration;

        let next: Placement | null;
        if (d.mode === "end") {
            const snappedEnd = snapEdge(end + dt, points, threshold);
            next = resolvePlacement(
                scenes,
                d.sceneId,
                { ...d.origin, duration: snappedEnd - start },
                totalDuration,
                "start",
            );
        } else if (d.mode === "start") {
            const snappedStart = snapEdge(start + dt, points, threshold);
            next = resolvePlacement(
                scenes,
                d.sceneId,
                { ...d.origin, start: snappedStart, duration: end - snappedStart },
                totalDuration,
                "end",
            );
        } else {
            const snappedStart = snapMove(start + dt, duration, points, threshold);
            const track = trackAt(e.clientY, d.origin.track);
            next =
                resolvePlacement(
                    scenes,
                    d.sceneId,
                    { start: snappedStart, duration, track },
                    totalDuration,
                ) ??
                // No room on that track — stay on the one it came from.
                resolvePlacement(
                    scenes,
                    d.sceneId,
                    { start: snappedStart, duration, track: d.origin.track },
                    totalDuration,
                );
        }
        if (!next) return;
        previewRef.current = next;
        setPreview({ sceneId: d.sceneId, placement: next });
    }, []);

    const onPointerUp = useCallback(() => {
        const d = drag.current;
        drag.current = null;
        listeners.current?.abort();
        listeners.current = null;
        if (d?.moved) {
            suppressClick.current = true;
            if (previewRef.current) latest.current.updateScene(d.sceneId, previewRef.current);
        }
        previewRef.current = null;
        setPreview(null);
    }, []);

    useEffect(() => () => listeners.current?.abort(), []);

    const startDrag = (e: React.PointerEvent, scene: TimelineScene, mode: DragMode) => {
        if (!enabled || e.button !== 0) return;
        e.stopPropagation();
        suppressClick.current = false;
        drag.current = {
            sceneId: scene.id,
            mode,
            originX: e.clientX,
            originY: e.clientY,
            origin: { start: scene.start, duration: scene.duration, track: scene.track },
            moved: false,
        };
        listeners.current?.abort();
        listeners.current = new AbortController();
        const { signal } = listeners.current;
        window.addEventListener("pointermove", onPointerMove, { signal });
        window.addEventListener("pointerup", onPointerUp, { signal });
    };

    // A click that ends a drag must not also select + seek.
    const consumeDragClick = () => {
        const was = suppressClick.current;
        suppressClick.current = false;
        return was;
    };

    // Scenes as shown — the dragged one at its preview placement.
    const displayScenes = preview
        ? scenes.map((s) => (s.id === preview.sceneId ? { ...s, ...preview.placement } : s))
        : scenes;

    return {
        displayScenes,
        draggingSceneId: preview?.sceneId ?? null,
        startDrag,
        consumeDragClick,
        registerTrackRow,
    };
}
