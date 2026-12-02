import { ButtonLink } from "@/components/button-link";
import { WhatsAppIcon } from "@/components/icons";

type MobileContactBarProps = {
  price: string;
  whatsappUrl: string;
};

/** Barra de contato presa no rodapé da tela, só no celular, na página do carro. */
export function MobileContactBar({ price, whatsappUrl }: MobileContactBarProps) {
  return (
    <div className="sticky bottom-0 z-30 mt-8 border-t border-line bg-white/95 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">Preço</p>
          <p className="font-display text-xl font-extrabold text-navy">{price}</p>
        </div>
        <ButtonLink href={whatsappUrl} external variant="whatsapp">
          <WhatsAppIcon className="h-4 w-4" />
          Chamar no WhatsApp
        </ButtonLink>
      </div>
    </div>
  );
}