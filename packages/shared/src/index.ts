// Public surface of @hayverse/shared: closed-value domains shared by apps/web
// and apps/api, one file per domain under enums/.
//
// Default form is an `as const` array/object + a derived union type — no
// runtime footprint beyond the list itself, iterable, and directly usable by
// zod (`z.enum(LIST)`) and TypeORM (`enum: LIST`). A TS `enum` is allowed
// where it reads better and the values are never iterated or fed to a schema.

export * from "./enums/ports";
export * from "./enums/nodes";
export * from "./enums/timeline";
export * from "./enums/higgsfield";
export * from "./enums/photos";
export * from "./enums/entities/character";
export * from "./enums/entities/location";
export * from "./enums/entities/clothing";
export * from "./enums/entities/music";
export * from "./enums/entities/script";
export * from "./enums/narrative";
export * from "./enums/team";
export * from "./enums/modals";
export * from "./enums/auth";
export * from "./enums/media";
