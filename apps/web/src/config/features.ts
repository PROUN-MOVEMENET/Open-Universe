// Feature flags for work that is merged but not ready for prod — mainly PO
// features built with the `po-feature` skill (.agents/skills/po-feature/).
// A flagged feature is mounted only behind `isFeatureEnabled("<name>")`, so it
// stays invisible on prod and shows up on Vercel Preview, where
// NEXT_PUBLIC_FEATURES=* is set.
//
// Registry: one entry per flag, value = what it gates (for reviewers). Remove
// the entry and its `isFeatureEnabled` checks once the feature ships for real.
export const FEATURES = {} as const satisfies Record<string, string>;

export type FeatureName = keyof typeof FEATURES;

// NEXT_PUBLIC_FEATURES: comma-separated flag names, or `*` for all of them.
// Empty / unset (prod) — none. Read through a static reference: Next inlines
// only literal `process.env.NEXT_PUBLIC_X` (see core/api/env.ts). Baked in at
// build time — changing it needs a rebuild / dev-server restart.
const ENABLED = parseFeatures(process.env.NEXT_PUBLIC_FEATURES);

function parseFeatures(raw: string | undefined): "all" | ReadonlySet<string> {
    const names = (raw ?? "")
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean);
    return names.includes("*") ? "all" : new Set(names);
}

export function isFeatureEnabled(name: FeatureName): boolean {
    return ENABLED === "all" || ENABLED.has(name);
}
