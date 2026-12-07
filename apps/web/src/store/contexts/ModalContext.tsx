import { useCallback, useState } from "react";
import type { ModalType } from "@hayverse/shared";
import { ModalContext } from "@/store/hooks/useModalContext.ts";

export interface ModalCtx {
    modalType: ModalType | null;
    openModal: (type: ModalType) => void;
    closeModal: () => void;
}

export function ModalProvider({ children }: { children: React.ReactNode }) {
    const [modalType, setModalType] = useState<ModalType | null>(null);

    const openModal = useCallback((type: ModalType) => setModalType(type), []);
    const closeModal = useCallback(() => setModalType(null), []);

    const ctx: ModalCtx = { modalType, openModal, closeModal };

    return <ModalContext.Provider value={ctx}>{children}</ModalContext.Provider>;
}
