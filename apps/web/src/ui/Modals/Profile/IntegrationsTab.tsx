import { usePinterestIntegration } from "@/ui/Modals/hooks/usePinterestIntegration.ts";
import { Button } from "@/ui/components/Button/Button.tsx";
import styles from "@/ui/Modals/Profile/common/ProfileTab.module.css";

export function IntegrationsTab() {
    const { pinterestStatus, busy, connect, disconnect } = usePinterestIntegration();

    if (!pinterestStatus) {
        return <p className={styles.sub}>Загрузка...</p>;
    }

    return (
        <div className={styles.list}>
            <p className={styles.sub}>
                Подключите свой аккаунт Pinterest, чтобы видеть свои доски и пины в узлах графа.
            </p>
            {pinterestStatus.connected ? (
                <>
                    <div className={styles.statRow}>
                        <span>Pinterest</span>
                        <strong>{pinterestStatus.pinterestUsername ?? "Подключено"}</strong>
                    </div>
                    <Button variant="primary" onClick={() => void disconnect()} loading={busy}>
                        Отключить
                    </Button>
                </>
            ) : (
                <Button variant="primary" onClick={() => void connect()} loading={busy}>
                    Подключить Pinterest
                </Button>
            )}
        </div>
    );
}
