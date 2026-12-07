import { createContext, useContext } from "react";
import type { NarrativeCtx } from "@/store/contexts/NarrativeContext.tsx";

// The context object lives here, not next to NarrativeProvider, so the provider
// file exports only components and keeps React Fast Refresh working.
export const NarrativeContext = createContext<NarrativeCtx>(null!);
export const useNarrativeContext = () => useContext(NarrativeContext);
