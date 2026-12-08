import { useState } from "react";
import type { TimelineScene } from "@/types.ts";

// Which camera is live among parallel scenes (same start, different tracks)
// and the "Автомонтаж" switch. Session-only for now: playback doesn't read
// it yet (see docs/frontend-todo.md), so there's nothing worth persisting.
// Untouched scenes (including newly added ones) count as camera-active.
export function useTimelineMontage(scenes: TimelineScene[]) {
    const [isAutoMontage, setIsAutoMontage] = useState<boolean>(false);
    const [activeCameras, setActiveCameras] = useState<Record<string, boolean>>({});

    const isCameraActive = (sceneId: string) => activeCameras[sceneId] ?? true;

    // Without auto-montage, turning a camera on turns off the other scenes
    // sharing its start — one live camera per moment.
    const toggleCamera = (sceneId: string) => {
        const target = scenes.find((s) => s.id === sceneId);
        if (!target) return;
        setActiveCameras((prev) => {
            const nextActive = !(prev[sceneId] ?? true);
            const next = { ...prev, [sceneId]: nextActive };
            if (!isAutoMontage && nextActive) {
                for (const s of scenes) {
                    if (s.start === target.start && s.id !== sceneId) next[s.id] = false;
                }
            }
            return next;
        });
    };

    const toggleAutoMontage = () => setIsAutoMontage((v) => !v);

    return { isAutoMontage, toggleAutoMontage, isCameraActive, toggleCamera };
}
