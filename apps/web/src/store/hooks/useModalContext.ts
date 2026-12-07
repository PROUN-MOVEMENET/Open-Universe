import { createContext, useContext } from "react";
import type { ModalCtx } from "@/store/contexts/ModalContext.tsx";

// The context object lives here, not next to ModalProvider, so the provider
// file exports only components and keeps React Fast Refresh working.
export const ModalContext = createContext<ModalCtx>(null!);
export const useModalContext = () => useContext(ModalContext);
