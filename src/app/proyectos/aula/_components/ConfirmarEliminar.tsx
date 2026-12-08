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
import { useAula } from "../_lib/store";
import type { Publicacion } from "../_lib/tipos";

type Props = { publicacion: Publicacion | null; onCerrar: () => void; onEliminada?: () => void };

export function ConfirmarEliminar({ publicacion, onCerrar, onEliminada }: Props) {
  const eliminar = useAula((s) => s.eliminarPublicacion);
  const avisar = useAvisos((s) => s.avisar);

  const confirmar = () => {
    if (!publicacion) return;
    eliminar(publicacion.id);
    avisar("Publicación eliminada");
    onCerrar();
    onEliminada?.();
  };

  return (
    <AlertDialog open={publicacion !== null} onOpenChange={(v) => !v && onCerrar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar “{publicacion?.titulo}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Las familias dejarán de verla junto con sus fotos, reacciones y comentarios. Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirmar}>
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
