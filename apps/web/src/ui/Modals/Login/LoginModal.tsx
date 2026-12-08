import { useLoginForm } from "@/ui/Modals/hooks/useLoginForm.ts";
import { ModalShell } from "@/ui/Modals/common/ModalShell.tsx";
import { AuthSwitchLink } from "@/ui/Modals/common/AuthSwitchLink.tsx";
import { TextField } from "@/ui/components/TextField/TextField.tsx";
import { Button } from "@/ui/components/Button/Button.tsx";

export function LoginModal({
    onClose,
    onSwitchToSignup,
}: {
    onClose: () => void;
    onSwitchToSignup: () => void;
}) {
    const form = useLoginForm(onClose);

    return (
        <ModalShell title="Вход">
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
                placeholder="Введите пароль..."
            />
            <br />
            <Button variant="primary" onClick={() => void form.submit()}>
                Войти
            </Button>
            <AuthSwitchLink onClick={onSwitchToSignup}>
                Нет аккаунта? Зарегистрироваться
            </AuthSwitchLink>
        </ModalShell>
    );
}
