"use client";
import { useActionState, useState } from "react";
import { login } from "@/lib/actions";
import { Notice } from "./notice";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  const [username, setUsername] = useState("");
  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="field">
        Usuario
        <input
          name="username"
          autoComplete="username"
          placeholder="usuario@prueba.local"
          required
          maxLength={254}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </label>
      <label className="field">
        Contraseña
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Ingresa tu contraseña"
          required
        />
      </label>
      {state.message && <Notice>{state.message}</Notice>}
      <button className="button primary w-full" disabled={pending}>
        {pending ? "Ingresando…" : "Iniciar sesión"}
      </button>
    </form>
  );
}
