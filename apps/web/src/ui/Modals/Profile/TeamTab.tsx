import cn from "classnames";
import { useUserContext } from "@/store/hooks/useUserContext.ts";
import tabStyles from "@/ui/Modals/Profile/common/ProfileTab.module.css";
import styles from "@/ui/Modals/Profile/TeamTab.module.css";

function sideColor(side: string): string {
    if (side === "urvakan") return "var(--color-node-higgsfield)";
    if (side === "rambalkoshe") return "var(--color-node-util)";
    return "var(--color-node-scene)";
}

export function TeamTab() {
    const { team } = useUserContext();

    return (
        <div className={tabStyles.list}>
            {team.map((dev, i) => (
                <div key={i} className={styles.devItem}>
                    <div className={styles.devAvatar} style={{ background: sideColor(dev.side) }}>
                        {dev.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className={styles.devInfo}>
                        <div className={styles.devName}>{dev.name}</div>
                        <div className={styles.devChar}>
                            Персонаж: {dev.charName} · Роль: {dev.role}
                        </div>
                    </div>
                    <div className={cn(styles.devBadge, styles[dev.side])}>
                        {dev.side.toUpperCase()}
                    </div>
                </div>
            ))}
        </div>
    );
}
