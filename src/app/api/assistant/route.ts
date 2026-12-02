import { respond } from "@/lib/assistant/engine";
import { sanitizeContext } from "@/lib/assistant/slots";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_MESSAGE_LENGTH = 300;
const MAX_BODY_LENGTH = 4000;
const NO_STORE = { "Cache-Control": "no-store" };

function fail(error: string, status: number): Response {
  return Response.json({ error }, { status, headers: NO_STORE });
}

export async function GET(): Promise<Response> {
  return Response.json(
    {
      ok: true,
      enabled: process.env.ASSISTANT_ENABLED !== "false",
      mode: process.env.AI_MODE === "provider" ? "provider" : "demo",
    },
    { headers: NO_STORE },
  );
}

export async function POST(request: Request): Promise<Response> {
  if (process.env.ASSISTANT_ENABLED === "false") return fail("O assistente está desativado.", 503);

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return fail("Origem não permitida.", 403);
    } catch {
      return fail("Origem não permitida.", 403);
    }
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkRateLimit(`assistant:min:${ip}`, 12, 60_000).allowed) {
    return fail("Muitas mensagens em pouco tempo. Aguarde um minuto e tente de novo.", 429);
  }
  if (!checkRateLimit(`assistant:day:${ip}`, 150, 24 * 60 * 60 * 1000).allowed) {
    return fail("Limite diário de mensagens atingido. Fale direto com o Marcio pelo WhatsApp.", 429);
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_LENGTH) return fail("Mensagem inválida.", 413);
    body = JSON.parse(raw);
  } catch {
    return fail("Mensagem inválida.", 400);
  }

  const record = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const message =
    typeof record.message === "string" ? record.message.replace(/[\u0000-\u001f\u007f]/g, " ").trim() : "";

  if (!message) return fail("Digite uma mensagem.", 400);
  if (message.length > MAX_MESSAGE_LENGTH) {
    return fail(`Mensagem muito longa (máximo de ${MAX_MESSAGE_LENGTH} caracteres).`, 400);
  }

  try {
    const reply = await respond({ message, context: sanitizeContext(record.context) });
    return Response.json(reply, { headers: NO_STORE });
  } catch (error) {
    console.error("Erro no assistente:", error);
    return fail("Não consegui responder agora. Tente de novo ou fale com o Marcio pelo WhatsApp.", 500);
  }
}