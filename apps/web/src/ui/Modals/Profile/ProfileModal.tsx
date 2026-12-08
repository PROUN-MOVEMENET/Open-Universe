import { useState } from "react";
import cn from "classnames";
import { ModalShell } from "@/ui/Modals/common/ModalShell.tsx";
import { PersonalDetailsTab } from "@/ui/Modals/Profile/PersonalDetailsTab.tsx";
import { TeamTab } from "@/ui/Modals/Profile/TeamTab.tsx";
import { IntegrationsTab } from "@/ui/Modals/Profile/IntegrationsTab.tsx";
import styles from "@/ui/Modals/Profile/ProfileModal.module.css";

const PROFILE_TABS = [
    { key: "personal", label: "Личные данные" },
    { key: "team", label: "Команда" },
    { key: "integrations", label: "Интеграции" },
] as const;
type ProfileTab = (typeof PROFILE_TABS)[number]["key"];

export function ProfileModal({ onClose }: { onClose: () => void }) {
    const [tab, setTab] = useState<ProfileTab>("personal");

    return (
        <ModalShell
            title="Профиль"
            onClose={onClose}
            subheader={
                <div className={styles.tabRow}>
                    {PROFILE_TABS.map((t) => (
                        <button
                            key={t.key}
                            className={cn(styles.tabBtn, tab === t.key && styles.tabBtnActive)}
                            onClick={() => setTab(t.key)}>
                            {t.label}
                        </button>
                    ))}
                </div>
            }>
            {tab === "personal" && <PersonalDetailsTab />}
            {tab === "team" && <TeamTab />}
            {tab === "integrations" && <IntegrationsTab />}
        </ModalShell>
    );
}
