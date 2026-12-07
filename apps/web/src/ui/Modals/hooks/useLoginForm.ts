import { useState } from "react";
import { useUserContext } from "@/store/hooks/useUserContext.ts";
import { useToastContext } from "@/store/hooks/useToastContext.ts";

export function useLoginForm(onSuccess: () => void) {
    const { logIn } = useUserContext();
    const { showToast } = useToastContext();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const submit = async () => {
        const result = await logIn(username, password);
        if (!result.ok) {
            showToast(result.error);
            return;
        }
        onSuccess();
    };

    return { username, setUsername, password, setPassword, submit };
}
