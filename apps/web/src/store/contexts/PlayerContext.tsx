import { useCallback, useEffect, useMemo, useState } from "react";
import { useGraphContext } from "@/store/hooks/useGraphContext.ts";
import { useToastContext } from "@/store/hooks/useToastContext.ts";
import { findSceneAtTime, packStarts } from "@/core/timeline.ts";
import { readRaw, writeRaw } from "@/utils/browserStorage.ts";
import { PlayerContext } from "@/store/hooks/usePlayerContext.ts";

const SPEED_LIST = [0.5, 1.0, 1.5, 2.0];
const TIMELINE_DURATION_KEY = "hv_timeline_duration";
const DEFAULT_TOTAL_DURATION = 60; // 01:00 in seconds

function loadStoredTotalDuration(): number {
    const raw = readRaw(TIMELINE_DURATION_KEY);
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TOTAL_DURATION;
}

export interface PlayerCtx {
    // Film length in seconds — the timeline's ruler range and where playback
    // stops. Kept in localStorage until projects exist (see DECISIONS.md,
    // "Таймлайн владеет размещением сцен").
    totalDuration: number;
    setTotalDuration: (seconds: number) => void;

    currentTime: number;
    setCurrentTime: (t: number) => void;
    isPlaying: boolean;
    togglePlay: () => void;
    stopPlay: () => void;
    playSpeed: number;
    cycleSpeed: (forward?: boolean) => void;
    collapseEmptySpace: boolean;
    setCollapseEmptySpace: (v: boolean) => void;

    // Monitor audio, 0..100. Lives here rather than in the Timeline toolbar
    // that renders the slider, because the element that actually plays the
    // sound (the Montage Monitor) isn't a descendant of that toolbar.
    volume: number;
    setVolume: (v: number) => void;
    isMuted: boolean;
    setIsMuted: (v: boolean) => void;
    toggleMute: () => void;

    uniqueStarts: number[];
    packedStarts: Record<number, number>;
    totalPackedDuration: number;

    // Scene under the playhead right now (or null in a gap / no scenes).
    playingSceneId: string | null;
    // Seconds into that scene the playhead currently sits at (null when
    // playingSceneId is null).
    playingSceneRelativeTime: number | null;

    // When false (default), the node-editor canvas stays on whatever scene
    // is being edited during playback — only the Monitor advances. When
    // true, the editor also switches to each scene as the playhead crosses
    // it (deliberate navigation like scrubbing/skip always switches the
    // editor regardless of this flag).
    editorFollowsPlayback: boolean;
    setEditorFollowsPlayback: (v: boolean) => void;
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
    const { scenes, activeSceneId, setActiveSceneId } = useGraphContext();
    const { showToast } = useToastContext();

    const [totalDuration, setTotalDurationState] = useState<number>(DEFAULT_TOTAL_DURATION);
    // SSR-safe default above; the stored value is read once mounted.
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTotalDurationState(loadStoredTotalDuration());
    }, []);
    const setTotalDuration = useCallback(
        (seconds: number) => {
            const clamped = Math.max(1, Math.round(seconds));
            setTotalDurationState(clamped);
            writeRaw(TIMELINE_DURATION_KEY, String(clamped), () =>
                showToast("Не удалось сохранить длительность фильма (превышен лимит хранилища)"),
            );
        },
        [showToast],
    );

    const [currentTime, setCurrentTime] = useState<number>(0);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [playSpeed, setPlaySpeed] = useState<number>(1.0);
    const [collapseEmptySpace, setCollapseEmptySpace] = useState<boolean>(false);
    const [editorFollowsPlayback, setEditorFollowsPlayback] = useState<boolean>(false);
    const [volume, setVolume] = useState<number>(80); // 0 to 100
    const [isMuted, setIsMuted] = useState<boolean>(false);

    const { uniqueStarts, packedStarts, totalPackedDuration } = useMemo(
        () => packStarts(scenes),
        [scenes],
    );

    // Playback timer loop
    useEffect(() => {
        if (!isPlaying) return;

        let lastTime = performance.now();
        let frameId: number;

        const tick = (now: number) => {
            const delta = (now - lastTime) / 1000;
            lastTime = now;

            setCurrentTime((prevTime) => {
                const nextTime = prevTime + delta * playSpeed;
                const maxTime = collapseEmptySpace ? totalPackedDuration : totalDuration;
                if (nextTime >= maxTime) {
                    setIsPlaying(false);
                    return maxTime;
                }
                return nextTime;
            });

            frameId = requestAnimationFrame(tick);
        };

        frameId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frameId);
    }, [isPlaying, playSpeed, collapseEmptySpace, totalDuration, totalPackedDuration]);

    const toggleMute = useCallback(() => setIsMuted((m) => !m), []);

    const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);
    const stopPlay = useCallback(() => {
        setIsPlaying(false);
        setCurrentTime(0);
    }, []);

    const cycleSpeed = useCallback((forward = true) => {
        setPlaySpeed((speed) => {
            const idx = SPEED_LIST.indexOf(speed);
            let nextIdx = forward ? idx + 1 : idx - 1;
            if (nextIdx >= SPEED_LIST.length) nextIdx = 0;
            if (nextIdx < 0) nextIdx = SPEED_LIST.length - 1;
            return SPEED_LIST[nextIdx];
        });
    }, []);

    const playingScene = useMemo(
        () => findSceneAtTime(scenes, currentTime, collapseEmptySpace, packedStarts),
        [scenes, currentTime, collapseEmptySpace, packedStarts],
    );
    const playingSceneId = playingScene?.id ?? null;
    const playingSceneRelativeTime = playingScene
        ? currentTime - (collapseEmptySpace ? packedStarts[playingScene.start] : playingScene.start)
        : null;

    // Space toggles play/pause globally, unless the user is typing in a field.
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code !== "Space" || e.repeat) return;
            const tag = (document.activeElement as HTMLElement | null)?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
            e.preventDefault();
            togglePlay();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [togglePlay]);

    // Only auto-switch the editor's active scene while unlocked and actually
    // playing — scrubbing/jumping/scene-card clicks always switch it directly
    // regardless of this flag, so this effect is purely about passive autoplay.
    useEffect(() => {
        if (!editorFollowsPlayback || !isPlaying) return;
        if (playingSceneId && playingSceneId !== activeSceneId) {
            setActiveSceneId(playingSceneId);
        }
    }, [editorFollowsPlayback, isPlaying, playingSceneId, activeSceneId, setActiveSceneId]);

    const ctx: PlayerCtx = {
        totalDuration,
        setTotalDuration,
        currentTime,
        setCurrentTime,
        isPlaying,
        togglePlay,
        stopPlay,
        playSpeed,
        cycleSpeed,
        collapseEmptySpace,
        setCollapseEmptySpace,
        volume,
        setVolume,
        isMuted,
        setIsMuted,
        toggleMute,
        uniqueStarts,
        packedStarts,
        totalPackedDuration,
        playingSceneId,
        playingSceneRelativeTime,
        editorFollowsPlayback,
        setEditorFollowsPlayback,
    };

    return <PlayerContext.Provider value={ctx}>{children}</PlayerContext.Provider>;
}
