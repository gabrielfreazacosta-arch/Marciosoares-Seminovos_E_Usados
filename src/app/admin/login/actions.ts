"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DUMMY_HASH, createSession, verifyPassword } from "@/lib/auth";
import { query } from "@/lib/db";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";

export interface LoginState {
  error?: string;
}

export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 || password.length > 200) {
    return { error: "Informe e-mail e senha." };
  }

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = `${ip}:${email}`;
  const limit = checkRateLimit(key, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return { error: `Muitas tentativas. Tente de novo em ${Math.ceil(limit.retryAfterSeconds / 60)} minuto(s).` };
  }

  let userId: string | null = null;
  try {
    const rows = await query<{ id: string; password_hash: string }>(
      "SELECT id, password_hash FROM users WHERE email = $1 AND active",
      [email],
    );
    const user = rows[0];
    const valid = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
    if (user && valid) userId = user.id;
  } catch (error) {
    console.error("Erro no login:", error);
    return { error: "Não foi possível entrar agora. Tente novamente em instantes." };
  }

  if (!userId) return { error: "E-mail ou senha incorretos." };

  resetRateLimit(key);
  await createSession(userId);
  redirect("/admin");
}