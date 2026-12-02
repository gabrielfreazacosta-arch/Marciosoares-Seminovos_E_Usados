import type { AssistantEngine } from "@/lib/assistant/types";

/**
 * PONTO DE ENCAIXE DA IA REAL (Fase 9).
 * Hoje nenhum provedor está conectado: devolve null e o assistente usa o modo demonstração.
 *
 * Para conectar um provedor (por exemplo, o plano gratuito do Gemini, sujeito às regras vigentes), este arquivo deve:
 * 1. ler a chave de API só no servidor (process.env.AI_API_KEY), nunca em código do navegador;
 * 2. montar o contexto SÓ com dados autorizados: veículos publicados, via searchPublishedVehicles;
 * 3. aplicar limite de tokens, tempo máximo e limite diário de uso;
 * 4. devolver o mesmo formato AssistantReply (texto, veículos, atalhos e link do WhatsApp);
 * 5. nunca inventar estoque, preço, garantia, desconto, financiamento ou reserva.
 */
export function getProviderEngine(): AssistantEngine | null {
  return null;
}