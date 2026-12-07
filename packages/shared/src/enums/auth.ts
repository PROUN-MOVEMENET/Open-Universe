// Auth scaffold (AuthContext, Phase 9)

export const AUTH_STATUSES = ["anonymous", "authenticated"] as const;
export type AuthStatus = (typeof AUTH_STATUSES)[number];

// Placeholder access-control role — distinct from TeamRole (in-universe
// creative role like "Режиссер"). No real access-control exists yet; this is
// a provisional shape for the future backend-authenticated session.
export const AUTH_ROLES = ["member", "admin"] as const;
export type AuthRole = (typeof AUTH_ROLES)[number];
