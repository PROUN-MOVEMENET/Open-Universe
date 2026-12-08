import { useCallback, useRef, useState } from "react";
import type { SceneMeta } from "@/types.ts";
import { hayverseApiClient } from "@/core/api/hayverse/client.ts";
import { sceneMetaToRow } from "@/core/timeline.ts";

const SAVE_DEBOUNCE_MS = 400;
const HISTORY_LIMIT = 50;
const COALESCE_IDLE_MS = 600; // same burst window as the canvas history (useGraphHistory)

// One undoable timeline edit: only the keys it changed, before and after.
interface HistoryEntry {
    sceneId: string;
    before: Partial<SceneMeta>;
    after: Partial<SceneMeta>;
}

export interface UpdateSceneOptions {
    // Fold a stream of edits to the same fields of the same scene (a number
    // field firing per keystroke) into one undo step while they keep coming.
    coalesce?: boolean;
}

// Every scene's title, cover and timeline placement — the scene row's own
// columns, kept apart from its graph (see core/timeline.ts). Part of
// GraphContext's scene registry: GraphContext adds/removes entries as scenes
// are created/deleted, and exposes `updateScene` to the timeline and the
// output_scene panel. Edits apply locally at once; each scene's pending
// patch is merged and PATCHed after a short debounce, so a number field's
// steady stream of changes becomes one request.
//
// Timeline undo/redo lives here too, separate from the canvas history: that
// one snapshots a single scene's nodes/edges, a timeline edit is about scenes
// as a whole. Plain refs like the canvas history — there's nothing to render
// off canUndo/canRedo. Creating/deleting a scene isn't undoable (it never was).
export function useSceneMetas(
    initial: Record<string, SceneMeta>,
    showToast: (msg: string) => void,
) {
    const [sceneMetas, setSceneMetasState] = useState<Record<string, SceneMeta>>(initial);
    // Source of truth for synchronous reads (undo's "before" values); the
    // state above mirrors it for rendering.
    const metasRef = useRef<Record<string, SceneMeta>>(initial);
    const pending = useRef<Record<string, Partial<SceneMeta>>>({});
    const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
    const past = useRef<HistoryEntry[]>([]);
    const future = useRef<HistoryEntry[]>([]);
    const lastBurst = useRef<{ key: string; at: number } | null>(null);

    const setSceneMetas = useCallback((next: Record<string, SceneMeta>) => {
        metasRef.current = next;
        setSceneMetasState(next);
    }, []);

    const cancelPending = useCallback((sceneId: string) => {
        clearTimeout(timers.current[sceneId]);
        delete timers.current[sceneId];
        delete pending.current[sceneId];
    }, []);

    // Writes a patch locally and queues its save — no history.
    const apply = useCallback(
        (sceneId: string, patch: Partial<SceneMeta>) => {
            const current = metasRef.current[sceneId];
            if (!current) return;
            setSceneMetas({ ...metasRef.current, [sceneId]: { ...current, ...patch } });
            pending.current[sceneId] = { ...pending.current[sceneId], ...patch };
            clearTimeout(timers.current[sceneId]);
            timers.current[sceneId] = setTimeout(() => {
                const merged = pending.current[sceneId];
                cancelPending(sceneId);
                hayverseApiClient.scenes
                    .update(sceneId, sceneMetaToRow(merged))
                    .catch(() => showToast("Не удалось сохранить сцену на сервере"));
            }, SAVE_DEBOUNCE_MS);
        },
        [setSceneMetas, cancelPending, showToast],
    );

    const updateScene = useCallback(
        (sceneId: string, patch: Partial<SceneMeta>, opts?: UpdateSceneOptions) => {
            const current = metasRef.current[sceneId];
            if (!current) return;
            const before: Record<string, unknown> = {};
            const after: Record<string, unknown> = {};
            for (const key of Object.keys(patch) as (keyof SceneMeta)[]) {
                if (patch[key] === current[key]) continue;
                before[key] = current[key];
                after[key] = patch[key];
            }
            const keys = Object.keys(after);
            if (!keys.length) return;
            apply(sceneId, after);

            const burstKey = `${sceneId}:${keys.sort().join(",")}`;
            const now = Date.now();
            const top = past.current[past.current.length - 1];
            const continuesBurst =
                opts?.coalesce &&
                top &&
                lastBurst.current?.key === burstKey &&
                now - lastBurst.current.at < COALESCE_IDLE_MS;
            if (continuesBurst) {
                top.after = { ...top.after, ...after };
            } else {
                past.current.push({ sceneId, before, after });
                if (past.current.length > HISTORY_LIMIT) past.current.shift();
            }
            future.current = [];
            lastBurst.current = opts?.coalesce ? { key: burstKey, at: now } : null;
        },
        [apply],
    );

    const step = useCallback(
        (
            from: React.RefObject<HistoryEntry[]>,
            to: React.RefObject<HistoryEntry[]>,
            undo: boolean,
        ) => {
            lastBurst.current = null;
            let entry = from.current.pop();
            // A scene deleted since is already purged (removeSceneMeta);
            // this guards against anything that slipped through.
            while (entry && !metasRef.current[entry.sceneId]) entry = from.current.pop();
            if (!entry) return;
            apply(entry.sceneId, undo ? entry.before : entry.after);
            to.current.push(entry);
        },
        [apply],
    );
    const undo = useCallback(() => step(past, future, true), [step]);
    const redo = useCallback(() => step(future, past, false), [step]);

    const putSceneMeta = useCallback(
        (sceneId: string, meta: SceneMeta) => {
            setSceneMetas({ ...metasRef.current, [sceneId]: meta });
        },
        [setSceneMetas],
    );

    const removeSceneMeta = useCallback(
        (sceneId: string) => {
            cancelPending(sceneId);
            past.current = past.current.filter((e) => e.sceneId !== sceneId);
            future.current = future.current.filter((e) => e.sceneId !== sceneId);
            const next = { ...metasRef.current };
            delete next[sceneId];
            setSceneMetas(next);
        },
        [cancelPending, setSceneMetas],
    );

    return {
        sceneMetas,
        setSceneMetas,
        updateScene,
        undo,
        redo,
        putSceneMeta,
        removeSceneMeta,
    };
}
