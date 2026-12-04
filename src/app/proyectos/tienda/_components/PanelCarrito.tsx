"use client";

import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dinero, ENVIO_GRATIS_DESDE } from "../_lib/catalogo";
import { clave, lineas, totales, useCarrito } from "../_lib/carrito";
import { Bolsa } from "./Bolsa";

// Panel lateral del carrito; se abre al agregar un producto o desde el encabezado.
export function PanelCarrito() {
  const { items, panelAbierto, abrirPanel, cambiarCantidad, quitar } = useCarrito();
  const lista = lineas(items);
  const t = totales(items);

  return (
    <Dialog open={panelAbierto} onOpenChange={(v) => abrirPanel(v)}>
      <DialogContent
        showCloseButton={false}
        className="top-0 right-0 left-auto flex h-dvh max-h-dvh w-full max-w-md translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 sm:max-w-md data-open:slide-in-from-right data-open:zoom-in-100 data-closed:slide-out-to-right data-closed:zoom-out-100"
      >
        <div className="flex items-center justify-between border-b px-6 py-5">
          <DialogTitle className="ancho text-xl font-semibold">Tu carrito</DialogTitle>
          <button type="button" onClick={() => abrirPanel(false)} className="rounded p-1.5 hover:bg-muted" aria-label="Cerrar carrito">
            <X className="size-5" />
          </button>
        </div>
        <DialogDescription className="sr-only">Productos agregados y total del pedido</DialogDescription>

        {lista.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-lg font-medium">Tu carrito está vacío</p>
            <p className="text-muted-foreground">Elige un café para empezar tu pedido.</p>
            <button type="button" onClick={() => abrirPanel(false)} className="rounded-md bg-hoja px-5 py-2.5 font-medium text-white">
              Ver cafés
            </button>
          </div>
        ) : (
          <>
            <div className="border-b bg-papel px-6 py-3 text-sm">
              {t.faltaParaGratis > 0 ? (
                <>
                  Te faltan <strong>{dinero.format(t.faltaParaGratis)}</strong> para el envío estándar gratis.
                </>
              ) : (
                <strong>Tu pedido tiene envío estándar gratis.</strong>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-linea" aria-hidden>
                <div className="h-full bg-hoja transition-[width] duration-500" style={{ width: `${Math.min(100, (t.subtotal / ENVIO_GRATIS_DESDE) * 100)}%` }} />
              </div>
            </div>

            <ul className="flex-1 divide-y overflow-y-auto px-6">
              {lista.map((l) => {
                const k = clave(l);
                return (
                  <li key={k} className="flex gap-4 py-5">
                    <div className="w-16 shrink-0">
                      <Bolsa cafe={l.cafe} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-medium leading-snug">{l.cafe.nombre}</p>
                        <p className="tabular-nums">{dinero.format(l.total)}</p>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {l.tamano.replace("g", " g")}, {l.molienda.toLowerCase()}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center rounded-md border">
                          <button type="button" className="p-2 disabled:opacity-40" disabled={l.cantidad <= 1} onClick={() => cambiarCantidad(k, l.cantidad - 1)} aria-label="Quitar una unidad">
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{l.cantidad}</span>
                          <button type="button" className="p-2 disabled:opacity-40" disabled={l.cantidad >= 10} onClick={() => cambiarCantidad(k, l.cantidad + 1)} aria-label="Agregar una unidad">
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                        <button type="button" onClick={() => quitar(k)} className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
                          Quitar
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t px-6 py-5">
              <div className="flex justify-between text-lg font-semibold">
                <span>Subtotal</span>
                <span className="tabular-nums">{dinero.format(t.subtotal)}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">El envío se calcula en el siguiente paso.</p>
              <Link
                href="/proyectos/tienda/checkout"
                onClick={() => abrirPanel(false)}
                className="mt-4 flex w-full items-center justify-center rounded-md bg-hoja px-5 py-3 font-medium text-white hover:bg-hoja/90"
              >
                Continuar con el pago
              </Link>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
