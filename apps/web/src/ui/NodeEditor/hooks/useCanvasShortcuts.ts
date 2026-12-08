import { useEffect, useRef } from "react";
import { useGraphContext } from "@/store/hooks/useGraphContext.ts";

// Ctrl/Cmd+C / V (copy-paste = duplicate the selected node), Ctrl/Cmd+Z
// (undo) and Ctrl/Cmd+Shift+Z (redo) on the canvas — ignored while typing in
// a form field, and while focus is in the timeline, which has its own history
// (useTimelineShortcuts, `data-undo-scope="timeline"`).
export function useCanvasShortcuts() {
    const { nodes, selectedNodeId, duplicateNode, undo, redo } = useGraphContext();
    const copiedIdRef = useRef<string | null>(null);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (!(e.ctrlKey || e.metaKey)) return;
            const active = document.activeElement as HTMLElement | null;
            const tag = active?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
            if (active?.closest('[data-undo-scope="timeline"]')) return;

            if (e.key === "c" || e.key === "C") {
                // output_scene is a singleton per scene, auto-created by the
                // app — it can't be duplicated, so it's never worth copying.
                const selected = nodes.find((n) => n.id === selectedNodeId);
                if (selected && selected.data.nodeType !== "output_scene") {
                    copiedIdRef.current = selectedNodeId;
                }
            } else if (e.key === "v" || e.key === "V") {
                const id = copiedIdRef.current;
                if (id && nodes.some((n) => n.id === id)) {
                    e.preventDefault();
                    duplicateNode(id);
                }
            } else if ((e.key === "z" || e.key === "Z") && !e.shiftKey) {
                e.preventDefault();
                undo();
            } else if ((e.key === "z" || e.key === "Z") && e.shiftKey) {
                e.preventDefault();
                redo();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selectedNodeId, nodes, duplicateNode, undo, redo]);
}
