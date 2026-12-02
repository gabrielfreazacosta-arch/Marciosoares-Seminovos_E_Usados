"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/login/actions";
import { inputClass, labelClass } from "@/components/admin/form-styles";
import { Logo } from "@/components/logo";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <div className="grid min-h-screen place-items-center bg-surface px-5 py-12">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-white p-8 shadow-[0_24px_48px_-28px_rgba(18,57,90,0.4)]">
        <Logo />
        <h1 className="mt-8 font-display text-2xl font-extrabold text-navy">Entrar no painel</h1>
        <p className="mt-1 text-sm text-muted">Área restrita ao vendedor.</p>

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className={labelClass}>E-mail</label>
            <input id="email" name="email" type="email" autoComplete="username" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="password" className={labelClass}>Senha</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
          </div>

          {state.error ? (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
              {state.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-navy px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0e2d48] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}