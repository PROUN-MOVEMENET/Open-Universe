import { useGraphContext } from "@/store/hooks/useGraphContext.ts";
import { usePlayerContext } from "@/store/hooks/usePlayerContext.ts";

// Skip back/forward between scene starts (honoring "Стыковка сцен"), moving
// the playhead and switching the editor to the scene it lands on, plus the
// timeline's current end — packed or full length.
export function useTimelineTransport() {
    const { scenes, setActiveSceneId } = useGraphContext();
    const {
        currentTime,
        setCurrentTime,
        collapseEmptySpace,
        uniqueStarts,
        packedStarts,
        totalPackedDuration,
        totalDuration,
    } = usePlayerContext();

    const maxTime = collapseEmptySpace ? totalPackedDuration : totalDuration;
    const timeOf = (start: number) => (collapseEmptySpace ? packedStarts[start] : start);

    const goToStart = (start: number) => {
        const sceneId = scenes.find((s) => s.start === start)?.id;
        if (sceneId) setActiveSceneId(sceneId);
        setCurrentTime(timeOf(start));
    };

    const jumpScene = (forward = true) => {
        if (forward) {
            const next = uniqueStarts.find((st) => timeOf(st) > currentTime);
            if (next !== undefined) goToStart(next);
            else setCurrentTime(maxTime);
        } else {
            // A second of slack, so "back" from just after a start goes to the
            // previous scene instead of re-hitting the current one.
            const prev = [...uniqueStarts].reverse().find((st) => timeOf(st) < currentTime - 1);
            if (prev !== undefined) goToStart(prev);
            else setCurrentTime(0);
        }
    };

    return { jumpScene, maxTime };
}
