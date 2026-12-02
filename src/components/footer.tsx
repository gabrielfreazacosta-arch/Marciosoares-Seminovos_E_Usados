import Link from "next/link";
import { Container } from "@/components/container";
import { MailIcon, MapPinIcon, WhatsAppIcon } from "@/components/icons";
import { LEGAL_LINKS, companyLines } from "@/lib/legal";
import { Logo } from "@/components/logo";
import { CONTACT_EMAIL, NAV_ITEMS, SITE, WHATSAPP_URL, buildMailtoUrl } from "@/lib/site";

const COMPANY_LABELS = ["Razão social", "CNPJ", "Endereço", "Atendimento"];
export function Footer() {
  const year = new Date().getFullYear();
  const companyInfo = companyLines().filter((line) => COMPANY_LABELS.includes(line.label));

  return (
    <footer className="border-t-2 border-dashed border-brand/70 bg-ink text-white">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              aria-label="Marcio Soares Seminovos e Usados, página inicial"
              className="inline-block rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <Logo variant="inverse" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              Revenda independente de veículos seminovos e usados em Salvador. Atendimento direto com {SITE.owner}.
            </p>
          </div>

          <nav aria-label="Rodapé">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/60">Navegação</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/90 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white/60">Contato</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/90">
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  {SITE.phoneDisplay}
                </a>
              </li>
              {CONTACT_EMAIL ? (
                <li>
                  <a
                    href={buildMailtoUrl()}
                    className="inline-flex items-center gap-2 break-all underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    <MailIcon className="h-4 w-4 shrink-0" />
                    {CONTACT_EMAIL}
                  </a>
                </li>
              ) : null}
              <li className="inline-flex items-center gap-2">
                <MapPinIcon className="h-4 w-4 shrink-0" />
                {SITE.city}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/60">
          {companyInfo.length > 0 ? (
            <p>
              {companyInfo.map((line, index) => (
                <span key={line.label}>
                  {index > 0 ? " · " : ""}
                  {line.label}: {line.value}
                </span>
              ))}
            </p>
          ) : null}
          <p className={companyInfo.length > 0 ? "mt-2" : ""}>
            {SITE.name} é uma revenda independente, sem vínculo com as montadoras ou marcas dos veículos anunciados.
          </p>
        </div>

        <nav aria-label="Informações legais" className="mt-5">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {LEGAL_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.name}. Todos os direitos reservados.
          </p>
          <Link href="/admin" className="underline-offset-4 transition-colors hover:text-white hover:underline">
            Área do vendedor
          </Link>
        </div>
      </Container>
    </footer>
  );
}