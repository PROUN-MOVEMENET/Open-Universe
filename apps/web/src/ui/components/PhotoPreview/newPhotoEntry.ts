import type { EntityPhoto } from "@/schemas/entities/schemaHelpers.ts";

// A fresh gallery entry: included by default, undescribed. Every "add a photo"
// path (upload, media library, accepting a generated variant) goes through
// this so the shape stays in one place.
export function newPhotoEntry(ref: string): EntityPhoto {
    return { ref, include: true };
}
