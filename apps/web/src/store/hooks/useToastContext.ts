import { createContext, useContext } from "react";
import type { ToastCtx } from "@/store/contexts/ToastContext.tsx";

// The context object lives here, not next to ToastProvider, so the provider
// file exports only components and keeps React Fast Refresh working.
export const ToastContext = createContext<ToastCtx>(null!);
export const useToastContext = () => useContext(ToastContext);
