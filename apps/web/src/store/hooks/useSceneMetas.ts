import { useCallback, useRef, useState } from "react";
import type { SceneMeta } from "@/types.ts";
import { hayverseApiClient } from "@/core/api/hayverse/client.ts";
import { sceneMetaToRow } from "@/core/timeline.ts";

const SAVE_DEBOUNCE_MS = 400;

// Every scene's title, cover and timeline placement — the scene row's own
// columns, kept apart from its graph (see core/timeline.ts). Part of
// GraphContext's scene registry: GraphContext adds/removes entries as scenes
// are created/deleted, and exposes `updateScene` to the timeline and the
// output_scene panel. Edits apply locally at once; each scene's pending
// patch is merged and PATCHed after a short debounce, so a number field's
// steady stream of changes becomes one request.
export function useSceneMetas(
    initial: Record<string, SceneMeta>,
    showToast: (msg: string) => void,
) {
    const [sceneMetas, setSceneMetas] = useState<Record<string, SceneMeta>>(initial);
    const pending = useRef<Record<string, Partial<SceneMeta>>>({});
    const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    const cancelPending = useCallback((sceneId: string) => {
        clearTimeout(timers.current[sceneId]);
        delete timers.current[sceneId];
        delete pending.current[sceneId];
    }, []);

    const updateScene = useCallback(
        (sceneId: string, patch: Partial<SceneMeta>) => {
            setSceneMetas((prev) =>
                prev[sceneId] ? { ...prev, [sceneId]: { ...prev[sceneId], ...patch } } : prev,
            );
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
        [showToast, cancelPending],
    );

    const putSceneMeta = useCallback((sceneId: string, meta: SceneMeta) => {
        setSceneMetas((prev) => ({ ...prev, [sceneId]: meta }));
    }, []);

    const removeSceneMeta = useCallback(
        (sceneId: string) => {
            cancelPending(sceneId);
            setSceneMetas((prev) => {
                const next = { ...prev };
                delete next[sceneId];
                return next;
            });
        },
        [cancelPending],
    );

    return { sceneMetas, setSceneMetas, updateScene, putSceneMeta, removeSceneMeta };
}
