import { useSignupForm } from "@/ui/Modals/hooks/useSignupForm.ts";
import { ModalShell } from "@/ui/Modals/common/ModalShell.tsx";
import { AuthSwitchLink } from "@/ui/Modals/common/AuthSwitchLink.tsx";
import { TextField } from "@/ui/components/TextField/TextField.tsx";
import { Button } from "@/ui/components/Button/Button.tsx";

export function SignupModal({
    onClose,
    onSwitchToLogin,
}: {
    onClose: () => void;
    onSwitchToLogin: () => void;
}) {
    const form = useSignupForm(onClose);

    return (
        <ModalShell title="Регистрация">
            <TextField
                label="Имя пользователя"
                value={form.username}
                onChange={form.setUsername}
                placeholder="Введите имя пользователя..."
                autoFocus
            />
            <TextField
                label="Пароль"
                type="password"
                value={form.password}
                onChange={form.setPassword}
                placeholder="Придумайте пароль..."
            />
            <TextField
                label="Имя"
                value={form.firstName}
                onChange={form.setFirstName}
                placeholder="Ваше имя..."
            />
            <TextField
                label="Фамилия (необязательно)"
                value={form.lastName}
                onChange={form.setLastName}
                placeholder="Ваша фамилия..."
            />
            <br />
            <Button variant="primary" onClick={() => void form.submit()}>
                Зарегистрироваться
            </Button>
            <AuthSwitchLink onClick={onSwitchToLogin}>Уже есть аккаунт? Войти</AuthSwitchLink>
        </ModalShell>
    );
}
