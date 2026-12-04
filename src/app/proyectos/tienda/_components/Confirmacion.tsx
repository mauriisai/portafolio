"use client";

import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { dinero, ENVIOS } from "../_lib/catalogo";
import { useCarrito, useHidratado } from "../_lib/carrito";

export function Confirmacion() {
  const hidratado = useHidratado();
  const pedido = useCarrito((s) => s.ultimoPedido);

  if (!hidratado) return <p className="py-24 text-center text-muted-foreground">Cargando tu pedido…</p>;

  if (!pedido) {
    return (
      <div className="py-24 text-center">
        <h1 className="ancho text-3xl font-bold">Aún no tienes pedidos</h1>
        <Link href="/proyectos/tienda#cafes" className="mt-8 inline-block rounded-md bg-hoja px-6 py-3 font-medium text-white">
          Ver los cafés
        </Link>
      </div>
    );
  }

  const envio = ENVIOS.find((e) => e.id === pedido.metodoEnvio)!;

  return (
    <div className="mx-auto max-w-2xl py-10">
      <CircleCheck className="size-10 text-hoja" aria-hidden />
      <h1 className="ancho mt-4 text-4xl font-bold tracking-tight">Pedido confirmado</h1>
      <p className="mt-4 text-lg leading-relaxed">
        Gracias, {pedido.nombre.split(" ")[0]}. Tu pedido <strong>{pedido.numero}</strong> entra al tueste del próximo lunes. Te enviamos la
        confirmación a {pedido.correo}.
      </p>

      <div className="mt-10 rounded-md border">
        <ul className="divide-y">
          {pedido.items.map((i) => (
            <li key={`${i.slug}${i.tamano}${i.molienda}`} className="flex justify-between gap-4 px-5 py-4 text-sm">
              <span>
                <span className="font-medium">{i.nombre}</span>
                <span className="block text-muted-foreground">{i.cantidad} × {i.tamano.replace("g", " g")}, {i.molienda.toLowerCase()}</span>
              </span>
              <span className="tabular-nums">{dinero.format(i.precio)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t bg-papel px-5 py-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{dinero.format(pedido.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Envío {envio.nombre.toLowerCase()}</dt><dd className="tabular-nums">{pedido.envio === 0 ? "Gratis" : dinero.format(pedido.envio)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total pagado</dt><dd className="tabular-nums">{dinero.format(pedido.total)}</dd></div>
        </dl>
      </div>

      <dl className="mt-8 grid gap-6 text-sm sm:grid-cols-2">
        <div><dt className="text-muted-foreground">Entrega</dt><dd className="mt-1">{pedido.direccion}</dd><dd className="text-muted-foreground">{envio.detalle}</dd></div>
        <div><dt className="text-muted-foreground">Pago</dt><dd className="mt-1">Tarjeta terminada en {pedido.tarjeta}</dd></div>
      </dl>

      <Link href="/proyectos/tienda#cafes" className="mt-10 inline-block rounded-md bg-hoja px-6 py-3 font-medium text-white hover:bg-hoja/90">
        Seguir comprando
      </Link>
    </div>
  );
}
