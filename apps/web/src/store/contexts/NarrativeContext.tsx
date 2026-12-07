import { useCallback, useEffect, useState } from "react";
import { useToastContext } from "@/store/hooks/useToastContext.ts";
import { readJSON, writeJSON } from "@/utils/browserStorage.ts";
import {
    sceneNarrativeSettingsDefaults,
    type SceneNarrativeSettings,
} from "@/schemas/narrative/sceneNarrativeSettings.schema.ts";
import { NarrativeContext } from "@/store/hooks/useNarrativeContext.ts";

export type { SceneNarrativeSettings };

const NARRATIVE_SETTINGS_KEY = "hv_narrative_settings";

export interface NarrativeCtx {
    narrativeSettings: Record<string, SceneNarrativeSettings>;
    getSceneNarrativeSettings: (sceneId: string) => SceneNarrativeSettings;
    updateNarrativeSettings: (sceneId: string, patch: Partial<SceneNarrativeSettings>) => void;
}

export function NarrativeProvider({ children }: { children: React.ReactNode }) {
    const { showToast } = useToastContext();

    // SSR-safe default (no localStorage access during render); the real
    // stored settings load in the mount effect below.
    const [narrativeSettings, setNarrativeSettings] = useState<
        Record<string, SceneNarrativeSettings>
    >({});

    useEffect(() => {
        // Syncing from localStorage, an external system unreadable at render
        // time on the server; this is the documented valid case for the rule.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setNarrativeSettings(
            readJSON(NARRATIVE_SETTINGS_KEY, {} as Record<string, SceneNarrativeSettings>),
        );
    }, []);

    const getSceneNarrativeSettings = useCallback(
        (sceneId: string) => ({ ...sceneNarrativeSettingsDefaults, ...narrativeSettings[sceneId] }),
        [narrativeSettings],
    );

    const updateNarrativeSettings = useCallback(
        (sceneId: string, patch: Partial<SceneNarrativeSettings>) => {
            const base = { ...sceneNarrativeSettingsDefaults, ...narrativeSettings[sceneId] };
            const updated = { ...narrativeSettings, [sceneId]: { ...base, ...patch } };
            writeJSON(NARRATIVE_SETTINGS_KEY, updated, () =>
                showToast("Не удалось сохранить настройки сцены (превышен лимит хранилища)"),
            );
            setNarrativeSettings(updated);
        },
        [narrativeSettings, showToast],
    );

    const ctx: NarrativeCtx = {
        narrativeSettings,
        getSceneNarrativeSettings,
        updateNarrativeSettings,
    };

    return <NarrativeContext.Provider value={ctx}>{children}</NarrativeContext.Provider>;
}
