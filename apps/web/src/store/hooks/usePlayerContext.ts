import { createContext, useContext } from "react";
import type { PlayerCtx } from "@/store/contexts/PlayerContext.tsx";

// The context object lives here, not next to PlayerProvider, so the provider
// file exports only components and keeps React Fast Refresh working.
export const PlayerContext = createContext<PlayerCtx>(null!);
export const usePlayerContext = () => useContext(PlayerContext);
