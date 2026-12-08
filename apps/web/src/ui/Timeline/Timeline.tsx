import { useRef, useState } from "react";
import cn from "classnames";
import { useGraphContext } from "@/store/hooks/useGraphContext.ts";
import { usePlayerContext } from "@/store/hooks/usePlayerContext.ts";
import { formatTime } from "@/ui/Timeline/timelineUtils.ts";
import { SceneTrackView } from "@/ui/Timeline/SceneTrackView/SceneTrackView.tsx";
import { SynapsesCanvas } from "@/ui/Timeline/SynapsesCanvas/SynapsesCanvas.tsx";
import { SceneArcSettings } from "@/ui/Timeline/SceneArcSettings/SceneArcSettings.tsx";
import { DurationEditor } from "@/ui/Timeline/DurationEditor/DurationEditor.tsx";
import { Popover } from "@/ui/components/Popover/Popover.tsx";
import { useTimelineTransport } from "@/ui/Timeline/hooks/useTimelineTransport.ts";
import { useTimelineMontage } from "@/ui/Timeline/hooks/useTimelineMontage.ts";
import { useTimelineShortcuts } from "@/ui/Timeline/hooks/useTimelineShortcuts.ts";
import styles from "@/ui/Timeline/Timeline.module.css";

export function Timeline() {
    const {
        scenes,
        createScene,
        activeSceneId,
        showMontageMonitor,
        setShowMontageMonitor,
        showMiniMap,
        setShowMiniMap,
        showWorldMap,
        setShowWorldMap,
        undoTimeline,
        redoTimeline,
    } = useGraphContext();

    const {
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
        packedStarts,
        totalPackedDuration,
        editorFollowsPlayback,
        setEditorFollowsPlayback,
    } = usePlayerContext();

    // Tab State
    const [activeTab, setActiveTab] = useState<"scenes" | "synapses" | "settings">("scenes");

    const { jumpScene, maxTime } = useTimelineTransport();
    // Focus anywhere inside the timeline routes Ctrl+Z to its own history.
    const rootRef = useRef<HTMLDivElement>(null);
    useTimelineShortcuts(rootRef);
    const { isAutoMontage, toggleAutoMontage, isCameraActive, toggleCamera } =
        useTimelineMontage(scenes);

    const volumeIconClass =
        isMuted || volume === 0
            ? "ti ti-volume-off"
            : volume > 50
              ? "ti ti-volume"
              : "ti ti-volume-2";

    if (scenes.length === 0) {
        return (
            <div className={styles.timelineContainer}>
                <div className={styles.emptyState}>
                    <i className="ti ti-movie-off" />
                    <p>Сцен пока нет</p>
                    <button className={styles.tbBtn} onClick={createScene}>
                        <i className="ti ti-plus" />
                        <span>Добавить сцену</span>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            className={styles.timelineContainer}
            ref={rootRef}
            tabIndex={-1}
            data-undo-scope="timeline">
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <i className="ti ti-timeline" />
                    <span>Таймлайн фильма</span>

                    {/* Segmented Timeline Tabs */}
                    <div className={styles.tabHeaders}>
                        <button
                            className={cn(
                                styles.tabHeaderBtn,
                                activeTab === "scenes" && styles.tabHeaderBtnActive,
                            )}
                            onClick={() => setActiveTab("scenes")}>
                            <i className="ti ti-layout-grid" />
                            <span>Сцены</span>
                        </button>
                        <button
                            className={cn(
                                styles.tabHeaderBtn,
                                activeTab === "synapses" && styles.tabHeaderBtnActive,
                            )}
                            onClick={() => setActiveTab("synapses")}>
                            <i className="ti ti-circles" />
                            <span>Сеть судеб</span>
                        </button>
                        <button
                            className={cn(
                                styles.tabHeaderBtn,
                                activeTab === "settings" && styles.tabHeaderBtnActive,
                            )}
                            onClick={() => setActiveTab("settings")}>
                            <i className="ti ti-adjustments" />
                            <span>Scene Arc</span>
                        </button>
                    </div>

                    <button className={styles.tbBtn} onClick={createScene} title="Добавить сцену">
                        <i className="ti ti-plus" />
                    </button>
                </div>
                <div className={styles.headerRight}>
                    <span>{scenes.length} сцен</span>
                    <span>·</span>
                    <DurationEditor totalDuration={totalDuration} onChange={setTotalDuration} />
                </div>
            </div>

            {/* Main Tracks / Canvas Area depending on Active Tab */}
            <div className={styles.mainTimelineArea}>
                {activeTab === "scenes" && (
                    <SceneTrackView
                        scenes={scenes}
                        activeSceneId={activeSceneId}
                        currentTime={currentTime}
                        setCurrentTime={setCurrentTime}
                        collapseEmptySpace={collapseEmptySpace}
                        totalDuration={totalDuration}
                        totalPackedDuration={totalPackedDuration}
                        packedStarts={packedStarts}
                        isCameraActive={isCameraActive}
                        onToggleCamera={toggleCamera}
                    />
                )}

                {activeTab === "synapses" && (
                    <SynapsesCanvas
                        scenes={scenes}
                        activeSceneId={activeSceneId}
                        currentTime={currentTime}
                        setCurrentTime={setCurrentTime}
                        collapseEmptySpace={collapseEmptySpace}
                        totalDuration={totalDuration}
                        totalPackedDuration={totalPackedDuration}
                        packedStarts={packedStarts}
                    />
                )}

                {activeTab === "settings" && <SceneArcSettings />}
            </div>

            {/* Control panel buttons */}
            <div className={styles.controlsBar}>
                <div className={styles.btnGroup}>
                    <button
                        className={styles.tbBtn}
                        onClick={() => jumpScene(false)}
                        title="Предыдущая сцена">
                        <i className="ti ti-player-skip-back" />
                    </button>
                    <button
                        className={styles.tbBtn}
                        onClick={togglePlay}
                        title={isPlaying ? "Пауза" : "Играть"}>
                        <i className={cn(isPlaying ? "ti ti-player-pause" : "ti ti-player-play")} />
                    </button>
                    <button className={styles.tbBtn} onClick={stopPlay} title="Стоп">
                        <i className="ti ti-player-stop" />
                    </button>
                    <button
                        className={styles.tbBtn}
                        onClick={() => jumpScene(true)}
                        title="Следующая сцена">
                        <i className="ti ti-player-skip-forward" />
                    </button>
                </div>

                <div className={styles.btnGroup}>
                    <button
                        className={styles.tbBtn}
                        onClick={undoTimeline}
                        title="Отменить изменение таймлайна (Ctrl+Z)">
                        <i className="ti ti-arrow-back-up" />
                    </button>
                    <button
                        className={styles.tbBtn}
                        onClick={redoTimeline}
                        title="Повторить изменение таймлайна (Ctrl+Shift+Z)">
                        <i className="ti ti-arrow-forward-up" />
                    </button>
                </div>

                <div className={styles.btnGroup}>
                    <button
                        className={styles.tbBtn}
                        onClick={() => cycleSpeed(false)}
                        title="Замедлить">
                        <i className="ti ti-chevron-left" />
                    </button>
                    <span className={styles.tbBtn} title="Текущая скорость воспроизведения">
                        {playSpeed.toFixed(1)}x
                    </span>
                    <button
                        className={styles.tbBtn}
                        onClick={() => cycleSpeed(true)}
                        title="Ускорить">
                        <i className="ti ti-chevron-right" />
                    </button>
                </div>

                {/* Volume popover — click to open, matching every other Popover */}
                <Popover
                    side="top"
                    align="center"
                    gap={14}
                    arrow
                    trigger={({ toggle }) => (
                        <button
                            className={cn(
                                styles.tbBtn,
                                (isMuted || volume === 0) && styles.tbBtnActive,
                            )}
                            onClick={toggle}
                            title="Громкость">
                            <i className={volumeIconClass} />
                        </button>
                    )}>
                    {() => (
                        <div className={styles.volumePopover}>
                            <button
                                className={styles.tbBtn}
                                onClick={toggleMute}
                                title={isMuted ? "Включить звук" : "Выключить звук"}>
                                <i className={volumeIconClass} />
                            </button>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={isMuted ? 0 : volume}
                                onChange={(e) => {
                                    setVolume(Number(e.target.value));
                                    if (isMuted) setIsMuted(false);
                                }}
                                className={styles.volumeInput}
                            />
                        </div>
                    )}
                </Popover>

                <button
                    className={cn(styles.tbBtn, collapseEmptySpace && styles.tbBtnActive)}
                    onClick={() => setCollapseEmptySpace(!collapseEmptySpace)}
                    title="Смотреть подряд без пустых мест">
                    <i className="ti ti-arrows-minimize" />
                    <span>Стыковка сцен</span>
                </button>

                <button
                    className={cn(styles.tbBtn, isAutoMontage && styles.tbBtnActive)}
                    onClick={toggleAutoMontage}
                    title="Автоматический монтаж при параллельных сценах">
                    <i className="ti ti-git-fork" />
                    <span>Автомонтаж</span>
                </button>

                <span className={styles.divider} />

                <button
                    className={cn(styles.tbBtn, showMiniMap && styles.tbBtnActive)}
                    onClick={() => setShowMiniMap(!showMiniMap)}
                    aria-pressed={showMiniMap}
                    title={showMiniMap ? "Скрыть миникарту холста" : "Показать миникарту холста"}>
                    <i className="ti ti-map-2" />
                </button>

                <button
                    className={cn(styles.tbBtn, showWorldMap && styles.tbBtnActive)}
                    onClick={() => setShowWorldMap(!showWorldMap)}
                    aria-pressed={showWorldMap}
                    title={showWorldMap ? "Скрыть карту мира" : "Показать карту мира"}>
                    <i className="ti ti-world" />
                </button>

                <button
                    className={cn(styles.tbBtn, showMontageMonitor && styles.tbBtnActive)}
                    onClick={() => setShowMontageMonitor(!showMontageMonitor)}
                    title="Открыть Главный Экран Монтажа">
                    <i className="ti ti-device-tv" />
                </button>

                <button
                    className={cn(styles.tbBtn, editorFollowsPlayback && styles.tbBtnActive)}
                    onClick={() => setEditorFollowsPlayback(!editorFollowsPlayback)}
                    title={
                        editorFollowsPlayback
                            ? "Редактор следует за плейхедом во время воспроизведения"
                            : "Редактор закреплён на редактируемой сцене"
                    }>
                    <i className={cn(editorFollowsPlayback ? "ti ti-lock-open" : "ti ti-lock")} />
                </button>

                <span className={styles.spacer} />

                <div className={styles.timeDisplay}>
                    {formatTime(currentTime)} / {formatTime(maxTime)}
                </div>
            </div>
        </div>
    );
}
