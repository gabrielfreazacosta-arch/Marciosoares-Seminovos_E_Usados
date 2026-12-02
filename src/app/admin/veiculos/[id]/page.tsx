import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { DeleteVehicleForm } from "@/components/admin/delete-vehicle-form";
import { ImageManager } from "@/components/admin/image-manager";
import { VehicleForm } from "@/components/admin/vehicle-form";
import { requireUser } from "@/lib/auth";
import { vehicleTitle } from "@/lib/format";
import { UUID_RE } from "@/lib/storage";
import { getVehicleById } from "@/lib/vehicles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editar veículo",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ novo?: string }>;
};

export default async function EditVehiclePage({ params, searchParams }: PageProps) {
  const user = await requireUser();
  const { id } = await params;
  const { novo } = await searchParams;

  if (!UUID_RE.test(id)) notFound();
  const vehicle = await getVehicleById(id);
  if (!vehicle) notFound();

  return (
    <AdminShell user={user}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold text-navy">{vehicleTitle(vehicle)}</h1>
        {vehicle.status === "published" ? (
          <Link href={`/veiculos/${vehicle.slug}`} className="text-sm font-semibold text-brand underline-offset-4 hover:underline">
            Ver no site
          </Link>
        ) : null}
      </div>

      {novo === "1" ? (
        <div role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {vehicle.status === "published" ? (
            <>
              Veículo cadastrado e publicado. Ele já aparece no site.{" "}
              <Link href={`/veiculos/${vehicle.slug}`} className="underline underline-offset-4">
                Ver no site
              </Link>
            </>
          ) : (
            "Veículo cadastrado como rascunho. Mude a situação para Publicado quando quiser mostrá-lo no site."
          )}
        </div>
      ) : null}

      <div className="mt-8 space-y-6">
        <VehicleForm vehicle={vehicle} />
        <ImageManager vehicleId={vehicle.id} images={vehicle.images} />
        <section className="rounded-2xl border border-line bg-white p-6 sm:p-7">
          <h2 className="font-display text-lg font-bold text-navy">Zona de risco</h2>
          <p className="mb-4 mt-1 text-sm text-muted">
            Para tirar do site sem perder os dados, use a situação Arquivado. Excluir apaga tudo de vez.
          </p>
          <DeleteVehicleForm vehicleId={vehicle.id} />
        </section>
      </div>
    </AdminShell>
  );
}