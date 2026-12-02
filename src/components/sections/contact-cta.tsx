import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/container";
import { MailIcon, MapPinIcon, WhatsAppIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { CONTACT_EMAIL, SITE, WHATSAPP_URL, buildMailtoUrl } from "@/lib/site";

export function ContactCta() {
  return (
    <section id="contato" aria-labelledby="contato-title" className="bg-white py-16 sm:py-20">
      <Container>
        <Reveal>
          <div className="grid items-center gap-8 rounded-[28px] bg-ink px-6 py-10 sm:px-10 md:grid-cols-2 md:gap-12 md:px-12 md:py-12">
            <div>
              <SectionHeading eyebrow="Contato" title="Está em Salvador?" id="contato-title" tone="dark" />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
                Entre em contato para combinar a visita e conhecer o veículo pessoalmente. Os horários e o local são
                combinados diretamente com o vendedor.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-white/90">
                <li className="flex items-center gap-2">
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  {SITE.phoneDisplay}
                </li>
                {CONTACT_EMAIL ? (
                  <li className="flex items-center gap-2">
                    <MailIcon className="h-4 w-4 shrink-0" />
                    <a href={buildMailtoUrl()} className="break-all underline-offset-4 hover:underline">
                      {CONTACT_EMAIL}
                    </a>
                  </li>
                ) : null}
                <li className="flex items-center gap-2">
                  <MapPinIcon className="h-4 w-4 shrink-0" />
                  {SITE.city}
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 md:px-4">
              <ButtonLink href={WHATSAPP_URL} external variant="whatsapp" className="w-full">
                <WhatsAppIcon className="h-4 w-4" />
                Chamar no WhatsApp
              </ButtonLink>
              <ButtonLink href="/veiculos" variant="dark" className="w-full">
                Ver veículos
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}