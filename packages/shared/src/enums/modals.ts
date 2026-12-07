// Modal routing (ModalContext, Phase 8)
export const MODAL_TYPES = ["profile", "signup", "login"] as const;
export type ModalType = (typeof MODAL_TYPES)[number];
