// Team / identity (UserContext.tsx)

export const TEAM_SIDES = ["urvakan", "rambalkoshe", "moct"] as const;
export type TeamSide = (typeof TEAM_SIDES)[number];

export const TEAM_ROLES = ["Режиссер", "Разработчик", "Художник", "Стилист"] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];
