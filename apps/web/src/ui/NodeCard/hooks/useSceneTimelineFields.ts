import { useGraphContext } from "@/store/hooks/useGraphContext.ts";
import { usePlayerContext } from "@/store/hooks/usePlayerContext.ts";
import { putBlob } from "@/core/mediaRef.ts";
import { resolvePlacement, type Placement } from "@/core/timeline.ts";
import type { TimelineTrack } from "@hayverse/shared";

// The output_scene panel's title / start / duration / track / cover fields.
// They aren't node params: they're the scene row's own columns, owned by the
// timeline (GraphContext's `updateScene`) — this hook only gives the panel a
// form-shaped view onto the active scene's entry. Placement edits go through
// the same no-overlap rule as dragging (core/timeline.ts's resolvePlacement):
// a value that would overlap a neighbour on the track is clamped to the
// nearest valid one, or ignored when there's none.
export function useSceneTimelineFields() {
    const { scenes, activeSceneId, updateScene } = useGraphContext();
    const { totalDuration } = usePlayerContext();
    const scene = scenes.find((s) => s.id === activeSceneId);

    const place = (patch: Partial<Placement>, anchor?: "start") => {
        if (!activeSceneId || !scene) return;
        const desired = {
            start: scene.start,
            duration: scene.duration,
            track: scene.track,
            ...patch,
        };
        const resolved = resolvePlacement(scenes, activeSceneId, desired, totalDuration, anchor);
        if (resolved) updateScene(activeSceneId, resolved, { coalesce: true });
    };

    const setTitle = (title: string) => activeSceneId && updateScene(activeSceneId, { title });
    const setStart = (start: number) => place({ start });
    // The start stays put; the end stops at the next clip or the film's end.
    const setDuration = (duration: number) => place({ duration }, "start");
    // Same start on the other track if it's free there, else the nearest free
    // slot that fits; no slot — the scene stays where it is.
    const setTrack = (track: TimelineTrack) => track !== scene?.track && place({ track });
    const setCoverRef = (coverRef: string) =>
        activeSceneId && updateScene(activeSceneId, { coverRef });

    const uploadCover = (file: File) => {
        putBlob(file).then(setCoverRef).catch(console.error);
    };

    return { scene, setTitle, setStart, setDuration, setTrack, setCoverRef, uploadCover };
}
