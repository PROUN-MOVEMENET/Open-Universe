import { createContext, useContext } from "react";
import type { UserCtx } from "@/store/contexts/UserContext.tsx";

// The context object lives here, not next to UserProvider, so the provider
// file exports only components and keeps React Fast Refresh working.
export const UserContext = createContext<UserCtx>(null!);
export const useUserContext = () => useContext(UserContext);
