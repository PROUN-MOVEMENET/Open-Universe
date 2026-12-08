import styles from "@/ui/Modals/common/AuthSwitchLink.module.css";

// "Уже есть аккаунт? / Нет аккаунта?" under the signup and login forms.
export function AuthSwitchLink({ children, onClick }: { children: string; onClick: () => void }) {
    return (
        <button className={styles.switchLink} onClick={onClick}>
            {children}
        </button>
    );
}
