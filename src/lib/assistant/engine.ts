import { demoEngine } from "@/lib/assistant/demo-engine";
import { getProviderEngine } from "@/lib/assistant/provider";
import type { AssistantInput, AssistantReply } from "@/lib/assistant/types";

const PROVIDER_TIMEOUT_MS = 8000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Tempo esgotado")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Escolhe o motor. Se a IA real falhar ou não existir, o modo demonstração responde. */
export async function respond(input: AssistantInput): Promise<AssistantReply> {
  if (process.env.AI_MODE === "provider") {
    const provider = getProviderEngine();
    if (provider) {
      try {
        return await withTimeout(provider.reply(input), PROVIDER_TIMEOUT_MS);
      } catch (error) {
        console.error("Provedor de IA falhou; usando o modo demonstração:", error);
      }
    } else {
      console.warn("AI_MODE=provider, mas nenhum provedor está conectado. Usando o modo demonstração.");
    }
  }
  return demoEngine.reply(input);
}