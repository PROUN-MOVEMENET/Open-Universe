// EntityParams.tsx's ClothingParams
export const CLOTHING_SEASONS = ["FW26", "SS26", "FW25", "SS25"] as const;
export type ClothingSeason = (typeof CLOTHING_SEASONS)[number];
