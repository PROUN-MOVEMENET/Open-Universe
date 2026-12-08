import { useUserContext } from "@/store/hooks/useUserContext.ts";
import styles from "@/ui/Modals/Profile/common/ProfileTab.module.css";

export function PersonalDetailsTab() {
    const { currentUser } = useUserContext();

    if (!currentUser) {
        return <p className={styles.sub}>Вы не авторизованы.</p>;
    }

    return (
        <div className={styles.list}>
            <div className={styles.statRow}>
                <span>Имя пользователя</span>
                <strong>{currentUser.username}</strong>
            </div>
            <div className={styles.statRow}>
                <span>Имя</span>
                <strong>{currentUser.firstName}</strong>
            </div>
            {currentUser.lastName && (
                <div className={styles.statRow}>
                    <span>Фамилия</span>
                    <strong>{currentUser.lastName}</strong>
                </div>
            )}
            <div className={styles.statRow}>
                <span>Роль</span>
                <strong>{currentUser.role}</strong>
            </div>
        </div>
    );
}
