import styles from "@/ui/Modals/common/ModalShell.module.css";

// The overlay + sheet every modal here shares: a titled header (with a close
// button when `onClose` is given), an optional strip under it (`subheader`,
// e.g. the profile tabs) and the body.
export function ModalShell({
    title,
    onClose,
    subheader,
    children,
}: {
    title: string;
    onClose?: () => void;
    subheader?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className={styles.modal}>
            <div className={styles.sheet}>
                <div className={styles.sheetH}>
                    <h2>{title}</h2>
                    {onClose && (
                        <button className={styles.x} onClick={onClose}>
                            <i className="ti ti-x" />
                        </button>
                    )}
                </div>
                {subheader}
                <div className={styles.sheetBody}>{children}</div>
            </div>
        </div>
    );
}
