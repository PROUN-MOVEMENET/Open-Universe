// Public names for apps/api's request/response shapes - thin aliases over the
// types openapi-typescript generates from apps/api's OpenAPI spec
// (openapi.json -> src/generated/schema.ts). Never hand-edit a shape here:
// change the DTO in apps/api, then regenerate (`bun run openapi:emit` in
// apps/api, `npm run generate -w packages/api-client`). CI fails if the
// committed snapshot or the generated file is stale.
import type { components } from "./generated/schema";

type Schemas = components["schemas"];

// Auth
export type AuthUserRole = Schemas["TeamRole"];
export type AuthUser = Schemas["AuthUserDto"];
export type SignupInput = Schemas["SignupDto"];
export type LoginInput = Schemas["LoginDto"];
export type AuthResponse = Schemas["AuthResponseDto"];
export type MeResponse = Schemas["MeResponseDto"];

// Pinterest
export type PinterestBoard = Schemas["PinterestBoardDto"];
export type PinterestPin = Schemas["PinterestPinDto"];
export type PinterestBoardsResponse = Schemas["PinterestBoardsResponseDto"];
export type PinterestPinsResponse = Schemas["PinterestPinsResponseDto"];
export type PinterestConnectionStatus = Schemas["PinterestConnectionStatusDto"];
export type PinterestAuthorizeResponse = Schemas["PinterestAuthorizeResponseDto"];

// Scenes
export type Scene = Schemas["SceneDto"];
export type CreateSceneInput = Schemas["CreateSceneDto"];
export type UpdateSceneInput = Schemas["UpdateSceneDto"];

// Media
export type MediaAssetKind = Schemas["MediaAssetKind"];
export type MediaAsset = Schemas["MediaAssetDto"];

// Presets
export type Preset = Schemas["PresetDto"];
// POST /presets upserts when `id` is set - see CreatePresetDto in apps/api.
export type UpsertPresetInput = Schemas["CreatePresetDto"];

// AI jobs
export type AiJobStatus = Schemas["AiJobStatus"];
export type AiJob = Schemas["AiJobDto"];
export type JobAcceptedResponse = Schemas["JobAcceptedResponseDto"];

// Gemini - `options` stays an untyped Record on the wire (same tradeoff as
// Preset.snapshot): callers own the concrete option fields per model.
export type GeminiModelInfo = Schemas["GeminiModelInfoDto"];
export type GeminiModelsResponse = Schemas["GeminiModelsResponseDto"];
export type GeminiTextResponse = Schemas["GeminiTextResponseDto"];
export type GenerateTextInput = Schemas["GenerateTextDto"];
export type GenerateVisionInput = Schemas["GenerateVisionDto"];
export type GenerateImagenInput = Schemas["GenerateImagenDto"];
export type GenerateImagenResult = Schemas["ImagenSuccessDto"] | Schemas["ImagenFilteredDto"];
export type GenerateVeoInput = Schemas["GenerateVeoDto"];
export type GenerateNanoBananaInput = Schemas["GenerateNanoBananaDto"];
export type NanoBananaResponse = Schemas["NanoBananaResponseDto"];
export type GenerateLyriaInput = Schemas["GenerateLyriaDto"];
export type LyriaResponse = Schemas["LyriaResponseDto"];
