"use client";

import { deleteVehicleAction } from "@/app/admin/actions";

export function DeleteVehicleForm({ vehicleId }: { vehicleId: string }) {
  return (
    <form
      action={deleteVehicleAction}
      onSubmit={(event) => {
        if (!window.confirm("Excluir este veículo e todas as fotos? Isso não pode ser desfeito.")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={vehicleId} />
      <button
        type="submit"
        className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
      >
        Excluir veículo
      </button>
    </form>
  );
}