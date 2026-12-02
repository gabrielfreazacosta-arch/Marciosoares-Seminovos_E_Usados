import { CONTACT_EMAIL, SITE } from "@/lib/site";

export const LEGAL_UPDATED_AT = "28 de novembro de 2026";

export const REFUND_POLICY_TEXT: string = process.env.COMPANY_REFUND_TEXT ?? "";

export const LEGAL_LINKS = [
  { href: "/privacidade", label: "Política de privacidade" },
  { href: "/termos-de-uso", label: "Termos de uso" },
  { href: "/politica-de-cookies", label: "Política de cookies" },
  { href: "/politica-de-reembolso", label: "Reembolso e desistência" },
] as const;

function cnpjOrEmpty(raw: string): string {
  return raw.replace(/\D/g, "").length === 14 ? raw.trim() : "";
}

export function companyLines(): { label: string; value: string }[] {
  const lines = [
    { label: "Nome fantasia", value: SITE.name },
    { label: "Responsável", value: SITE.owner },
    { label: "Razão social", value: process.env.COMPANY_LEGAL_NAME ?? "" },
    { label: "CNPJ", value: cnpjOrEmpty(process.env.COMPANY_TAX_ID ?? "") },
    { label: "Endereço", value: process.env.COMPANY_ADDRESS ?? "" },
    { label: "Cidade", value: SITE.city },
    { label: "WhatsApp", value: SITE.phoneDisplay },
    { label: "E-mail", value: CONTACT_EMAIL },
    { label: "Atendimento", value: process.env.COMPANY_HOURS ?? "" },
  ];
  return lines.filter((line) => line.value.trim() !== "");
}