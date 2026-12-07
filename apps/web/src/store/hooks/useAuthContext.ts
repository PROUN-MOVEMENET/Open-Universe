import { createContext, useContext } from "react";
import type { AuthCtx } from "@/store/contexts/AuthContext.tsx";

// The context object lives here, not next to AuthProvider, so the provider
// file exports only components and keeps React Fast Refresh working.
export const AuthContext = createContext<AuthCtx>(null!);
export const useAuthContext = () => useContext(AuthContext);
