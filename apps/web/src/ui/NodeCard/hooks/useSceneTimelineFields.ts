import { useGraphContext } from "@/store/hooks/useGraphContext.ts";
import { putBlob } from "@/core/mediaRef.ts";
import { startOnTrack } from "@/core/timeline.ts";

// The output_scene panel's title / start / duration / track / cover fields.
// They aren't node params: they're the scene row's own columns, owned by the
// timeline (GraphContext's `updateScene`) — this hook only gives the panel a
// form-shaped view onto the active scene's entry.
export function useSceneTimelineFields() {
    const { scenes, activeSceneId, updateScene } = useGraphContext();
    const scene = scenes.find((s) => s.id === activeSceneId);

    const setTitle = (title: string) => activeSceneId && updateScene(activeSceneId, { title });
    const setStart = (start: number) => activeSceneId && updateScene(activeSceneId, { start });
    const setDuration = (duration: number) =>
        activeSceneId && updateScene(activeSceneId, { duration });
    const setCoverRef = (coverRef: string) =>
        activeSceneId && updateScene(activeSceneId, { coverRef });

    // Switching track snaps this scene's start to align with whatever scene is
    // currently last on the target track; if the target track is empty, start
    // is left untouched.
    const setTrack = (track: 1 | 2) => {
        if (!activeSceneId || !scene || track === scene.track) return;
        const start = startOnTrack(scenes, activeSceneId, track);
        updateScene(activeSceneId, start === undefined ? { track } : { track, start });
    };

    const uploadCover = (file: File) => {
        putBlob(file).then(setCoverRef).catch(console.error);
    };

    return { scene, setTitle, setStart, setDuration, setTrack, setCoverRef, uploadCover };
}
