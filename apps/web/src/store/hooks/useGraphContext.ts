import { createContext, useContext } from "react";
import type { GraphCtx } from "@/store/contexts/GraphContext.tsx";

// The context object lives here, not next to GraphProvider, so the provider
// file exports only components and keeps React Fast Refresh working.
export const GraphContext = createContext<GraphCtx>(null!);
export const useGraphContext = () => useContext(GraphContext);
