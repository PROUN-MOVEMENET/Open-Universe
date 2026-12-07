import { createContext, useContext } from "react";
import type { PresetLibraryCtx } from "@/store/contexts/PresetLibraryContext.tsx";

// The context object lives here, not next to PresetLibraryProvider, so the provider
// file exports only components and keeps React Fast Refresh working.
export const PresetLibraryContext = createContext<PresetLibraryCtx>(null!);
export const usePresetLibraryContext = () => useContext(PresetLibraryContext);
