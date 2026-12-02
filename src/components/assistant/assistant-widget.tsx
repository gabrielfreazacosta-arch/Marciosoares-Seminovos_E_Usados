"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { AssistantContext, AssistantReply, VehicleSuggestion } from "@/lib/assistant/types";

type ChatMessage = {
  id: number;
  role: "user" | "bot";
  text: string;
  vehicles?: VehicleSuggestion[];
  listHref?: string | null;
  handoffUrl?: string | null;
};

const EMPTY_CONTEXT: AssistantContext = {
  slots: {
    priceMax: null,
    transmission: "",
    category: "",
    fuel: "",
    yearMin: null,
    kmMax: null,
    query: "",
    color: "",
    sort: "",
  },
  turns: 0,
  offset: 0,
  shown: [],
};

const STARTER = ["Até R$ 40 mil", "Automáticos", "SUV", "Como funciona?", "Falar com o Marcio"];

const WELCOME =
  "Olá! Sou o assistente automático do site, em modo demonstração. Posso buscar carros pelo seu orçamento, câmbio ou tipo e explicar como funciona a compra. O que você procura?";

function statusMessage(status: number): string {
  if (status === 404) {
    return "O endereço do assistente não foi encontrado (erro 404). Confira se o arquivo route.ts está em src/app/api/assistant.";
  }
  if (status >= 500) return `O servidor teve um erro (${status}). Veja o terminal onde o npm run dev está rodando.`;
  return `Não consegui responder agora (erro ${status}).`;
}

export function AssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, role: "bot", text: WELCOME }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [context, setContext] = useState<AssistantContext>(EMPTY_CONTEXT);
  const [quick, setQuick] = useState<string[]>(STARTER);
  const [mode, setMode] = useState<"demo" | "provider">("demo");

  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    if (window.matchMedia("(max-width: 639px)").matches) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ top: list.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, loading, open]);

  async function send(raw: string) {
    const message = raw.trim();
    if (!message || loading) return;

    const userId = nextId.current++;
    setError("");
    setInput("");
    setQuick([]);
    setLoading(true);
    setMessages((current) => [...current, { id: userId, role: "user", text: message }]);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, context }),
      });
      const data = (await response.json().catch(() => null)) as (AssistantReply & { error?: string }) | null;

      if (!response.ok || !data || !data.text) {
        throw new Error(data?.error ?? statusMessage(response.status));
      }

      const botId = nextId.current++;
      setContext(data.context);
      setMode(data.mode);
      setMessages((current) => [
        ...current,
        {
          id: botId,
          role: "bot",
          text: data.text,
          vehicles: data.vehicles,
          listHref: data.listHref,
          handoffUrl: data.handoffUrl,
        },
      ]);
      setQuick(data.quickReplies);
    } catch (caught) {
      console.error("Assistente:", caught);
      setError(
        caught instanceof TypeError
          ? "Sem conexão com o servidor. Confira se o npm run dev está rodando."
          : caught instanceof Error
            ? caught.message
            : "Não consegui responder agora.",
      );
      setQuick(STARTER);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  if (pathname.startsWith("/admin")) return null;

  const onVehiclePage = /^\/veiculos\/[^/]+/.test(pathname);
  const launcherBottom = onVehiclePage
    ? "bottom-[calc(6rem_+_env(safe-area-inset-bottom,0px))] lg:bottom-6"
    : "bottom-[calc(5.5rem_+_env(safe-area-inset-bottom,0px))]";
  const lastBotId = [...messages].reverse().find((message) => message.role === "bot")?.id;

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir o assistente de vendas"
        aria-expanded={open}
        className={`fixed right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-navy text-white shadow-[0_10px_30px_-8px_rgba(18,57,90,0.6)] transition-[transform,opacity,visibility,background-color] duration-200 hover:bg-[#0e2d48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy active:scale-95 motion-reduce:transition-none sm:right-6 ${launcherBottom} ${
          open ? "invisible scale-75 opacity-0" : "visible scale-100 opacity-100"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
          <path d="M9 11.5h.01M12 11.5h.01M15 11.5h.01" />
        </svg>
      </button>

      <div
        role="dialog"
        aria-label="Assistente de vendas"
        aria-modal="false"
        className={`fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-3 z-[75] flex h-[min(36rem,calc(100svh_-_5rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-[0_24px_60px_-20px_rgba(18,57,90,0.45)] transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none sm:bottom-6 sm:left-auto sm:right-6 sm:w-[24rem] ${
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-4 scale-95 opacity-0"
        }`}
      >
        <div className="flex items-start justify-between gap-3 bg-navy px-4 py-3 text-white">
          <div>
            <p className="font-display text-base font-bold">Assistente de vendas</p>
            <p className="mt-1 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-amber-900">
              {mode === "demo" ? "Modo demonstração · respostas automáticas" : "Assistente com IA"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fechar o assistente"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div ref={listRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`assistant-msg flex flex-col gap-2 ${message.role === "user" ? "items-end" : "items-start"}`}
            >
              <p
                className={`max-w-[88%] whitespace-pre-line px-3.5 py-2.5 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "rounded-2xl rounded-br-sm bg-navy text-white"
                    : "rounded-2xl rounded-bl-sm bg-surface text-ink"
                }`}
              >
                {message.text}
              </p>

              {message.vehicles?.map((vehicle) => (
                <Link
                  key={vehicle.id}
                  href={vehicle.href}
                  onClick={() => setOpen(false)}
                  className="flex w-full gap-3 rounded-xl border border-line bg-white p-2 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                    {vehicle.imageUrl ? (
                      <Image src={vehicle.imageUrl} alt="" fill sizes="80px" className="object-cover" />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-navy">{vehicle.title}</span>
                    <span className="block text-xs text-muted">{vehicle.subtitle}</span>
                    <span className="block text-sm font-extrabold text-navy">{vehicle.price}</span>
                  </span>
                </Link>
              ))}

              {message.listHref ? (
                <Link
                  href={message.listHref}
                  onClick={() => setOpen(false)}
                  className="text-xs font-semibold text-brand underline-offset-4 hover:underline"
                >
                  Ver todos no catálogo
                </Link>
              ) : null}

              {message.id === lastBotId && message.handoffUrl ? (
                <a
                  href={message.handoffUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg bg-whatsapp px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-whatsapp-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
                >
                  Falar com o Marcio no WhatsApp
                </a>
              ) : null}
            </div>
          ))}

          {loading ? (
            <div role="status" aria-label="Assistente digitando" className="flex w-fit gap-1.5 rounded-2xl rounded-bl-sm bg-surface px-4 py-3.5">
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  style={{ animationDelay: `${delay}ms` }}
                  className="h-2 w-2 animate-bounce rounded-full bg-muted motion-reduce:animate-none"
                />
              ))}
            </div>
          ) : null}
        </div>

        {quick.length > 0 && !loading ? (
          <div className="flex flex-wrap gap-2 px-4 pb-2">
            {quick.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => void send(reply)}
                className="rounded-full border border-brand/30 bg-white px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand"
              >
                {reply}
              </button>
            ))}
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="px-4 pb-2 text-xs font-medium text-red-600">
            {error}
          </p>
        ) : null}

        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-line p-3">
          <label htmlFor="assistant-input" className="sr-only">
            Sua mensagem
          </label>
          <input
            ref={inputRef}
            id="assistant-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={300}
            autoComplete="off"
            placeholder="Digite sua mensagem"
            className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-2 focus:outline-brand/25"
          />
          <button
            type="submit"
            disabled={loading || input.trim() === ""}
            aria-label="Enviar mensagem"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-[#275f8c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>

               <p className="bg-surface px-4 py-2 text-[11px] leading-snug text-muted">
          Respostas automáticas com base no estoque publicado. Não digite dados pessoais sensíveis: este site não guarda
          as mensagens.{" "}
          <Link
            href="/privacidade"
            onClick={() => setOpen(false)}
            className="font-semibold text-brand underline underline-offset-2"
          >
            Política de privacidade
          </Link>
        </p>
      </div>
    </>
  );
}