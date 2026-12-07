import { useCallback, useRef, useState } from "react";
import { ToastContext } from "@/store/hooks/useToastContext.ts";

export interface ToastCtx {
    toast: string | null;
    showToast: (msg: string) => void;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toast, setToast] = useState<string | null>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((msg: string) => {
        setToast(msg);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 3000);
    }, []);

    const ctx: ToastCtx = { toast, showToast };

    return <ToastContext.Provider value={ctx}>{children}</ToastContext.Provider>;
}
