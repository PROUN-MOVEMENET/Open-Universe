// apps/api's MediaAsset.kind (media_assets.kind Postgres enum) — whether the
// asset was uploaded by a user or produced by an AI generation.
export const MEDIA_ASSET_KINDS = ["uploaded", "generated"] as const;
export type MediaAssetKind = (typeof MEDIA_ASSET_KINDS)[number];
