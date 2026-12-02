import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { VehicleForm } from "@/components/admin/vehicle-form";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Novo veículo",
  robots: { index: false, follow: false },
};

export default async function NewVehiclePage() {
  const user = await requireUser();

  return (
    <AdminShell user={user}>
      <h1 className="font-display text-3xl font-extrabold text-navy">Novo veículo</h1>
      <p className="mt-1 text-sm text-muted">
        Preencha os dados e salve. Depois do cadastro, você adiciona as fotos.
      </p>
      <div className="mt-8">
        <VehicleForm vehicle={null} />
      </div>
    </AdminShell>
  );
}