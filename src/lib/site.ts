export const SITE = {
  name: "Marcio Soares Seminovos e Usados",
  owner: "Marcio Soares",
  city: "Salvador, Bahia",
  cityShort: "Salvador · BA",
phoneDisplay: process.env.NEXT_PUBLIC_PHONE_DISPLAY ?? "",
whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
} as const;

/** E-mail público do Marcio. Deixe vazio ("") para esconder o e-mail do site inteiro. */
export const CONTACT_EMAIL: string = "";

export const DEFAULT_WHATSAPP_MESSAGE =
  "Olá, Marcio! Vim pelo seu site e gostaria de mais informações sobre os veículos.";

const DEFAULT_EMAIL_SUBJECT = "Contato pelo site Marcio Soares Seminovos e Usados";

/** Monta o link do WhatsApp com a mensagem codificada para URL. */
export function buildWhatsAppUrl(message: string = DEFAULT_WHATSAPP_MESSAGE): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_URL = buildWhatsAppUrl();

/** Monta o link mailto com assunto e mensagem codificados. Use só quando CONTACT_EMAIL estiver preenchido. */
export function buildMailtoUrl(
  subject: string = DEFAULT_EMAIL_SUBJECT,
  body: string = DEFAULT_WHATSAPP_MESSAGE,
): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export interface NavItem {
  href: string;
  label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Início" },
  { href: "/veiculos", label: "Veículos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/como-funciona", label: "Como funciona" },
  { href: "/#contato", label: "Contato" },
];

export const FOOTER_LINKS: readonly NavItem[] = [
  ...NAV_ITEMS,
  { href: "/privacidade", label: "Política de privacidade" },
];