"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAvisos } from "../_lib/avisos";
import { useFolio } from "../_lib/store";
import type { Solicitud } from "../_lib/tipos";

type Props = { solicitud: Solicitud | null; onCerrar: () => void; onEliminada?: () => void };

export function ConfirmarEliminar({ solicitud, onCerrar, onEliminada }: Props) {
  const eliminar = useFolio((s) => s.eliminar);
  const avisar = useAvisos((s) => s.avisar);

  const confirmar = () => {
    if (!solicitud) return;
    eliminar(solicitud.id);
    avisar(`Solicitud ${solicitud.id} eliminada`);
    onCerrar();
    onEliminada?.();
  };

  return (
    <AlertDialog open={solicitud !== null} onOpenChange={(v) => !v && onCerrar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar {solicitud?.id}?</AlertDialogTitle>
          <AlertDialogDescription>
            Se borrará “{solicitud?.titulo}” con todo su historial. Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirmar}>
            Eliminar solicitud
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
