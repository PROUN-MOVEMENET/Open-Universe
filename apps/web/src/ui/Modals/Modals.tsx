import { useModalContext } from "@/store/hooks/useModalContext.ts";
import { SignupModal } from "@/ui/Modals/Signup/SignupModal.tsx";
import { LoginModal } from "@/ui/Modals/Login/LoginModal.tsx";
import { ProfileModal } from "@/ui/Modals/Profile/ProfileModal.tsx";

export function Modals() {
    const { modalType, closeModal, openModal } = useModalContext();

    return (
        <>
            {modalType === "signup" && (
                <SignupModal onClose={closeModal} onSwitchToLogin={() => openModal("login")} />
            )}
            {modalType === "login" && (
                <LoginModal onClose={closeModal} onSwitchToSignup={() => openModal("signup")} />
            )}
            {modalType === "profile" && <ProfileModal onClose={closeModal} />}
        </>
    );
}
