import { useEffect, type RefObject } from "react";
import { useGraphContext } from "@/store/hooks/useGraphContext.ts";

// Ctrl/Cmd+Z / Ctrl/Cmd+Shift+Z for the timeline's own history while focus is
// inside the timeline (`rootRef`, marked `data-undo-scope="timeline"` —
// useCanvasShortcuts skips that scope, so the canvas history is untouched).
// Typing in a field keeps the field's native undo.
export function useTimelineShortcuts(rootRef: RefObject<HTMLElement | null>) {
    const { undoTimeline, redoTimeline } = useGraphContext();

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (!(e.ctrlKey || e.metaKey) || (e.key !== "z" && e.key !== "Z")) return;
            const active = document.activeElement as HTMLElement | null;
            if (!active || !rootRef.current?.contains(active)) return;
            const tag = active.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
            e.preventDefault();
            if (e.shiftKey) redoTimeline();
            else undoTimeline();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [rootRef, undoTimeline, redoTimeline]);
}
