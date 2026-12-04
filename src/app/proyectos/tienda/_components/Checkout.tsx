"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { dinero, ENVIO_GRATIS_DESDE, ENVIOS, type Envio } from "../_lib/catalogo";
import { lineas, totales, useCarrito, useHidratado } from "../_lib/carrito";
import { Bolsa } from "./Bolsa";

const DEPARTAMENTOS = [
  "San Salvador", "La Libertad", "Santa Ana", "San Miguel", "Sonsonate", "Ahuachapán", "Chalatenango",
  "Cuscatlán", "La Paz", "Usulután", "La Unión", "Morazán", "San Vicente", "Cabañas",
];

type Datos = {
  nombre: string; correo: string; telefono: string; direccion: string; departamento: string;
  envio: Envio;
  titular: string; tarjeta: string; vence: string; cvc: string;
};
type Errores = Partial<Record<keyof Datos, string>>;

const PASOS = ["Datos de entrega", "Envío", "Pago"] as const;

// Algoritmo de Luhn: detecta números de tarjeta mal escritos antes de "cobrar".
function luhnValido(numero: string) {
  const d = numero.replace(/\D/g, "");
  if (d.length < 13 || d.length > 19) return false;
  let suma = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    suma += n;
  }
  return suma % 10 === 0;
}

const numeroPedido = () => `TR-${Math.floor(10000 + Math.random() * 89999)}`;

function venceValido(v: string) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!m) return false;
  const mes = Number(m[1]);
  const anio = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return false;
  const hoy = new Date();
  return anio > hoy.getFullYear() || (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1);
}

function validarPaso(paso: number, d: Datos): Errores {
  const e: Errores = {};
  if (paso === 0) {
    if (d.nombre.trim().length < 3) e.nombre = "Escribe tu nombre completo.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) e.correo = "Escribe un correo válido, por ejemplo ana@correo.com.";
    if (d.telefono.replace(/\D/g, "").length < 8) e.telefono = "El teléfono debe tener 8 dígitos.";
    if (d.direccion.trim().length < 8) e.direccion = "Incluye colonia, calle y número de casa.";
  }
  if (paso === 2) {
    if (d.titular.trim().length < 3) e.titular = "Escribe el nombre como aparece en la tarjeta.";
    if (!luhnValido(d.tarjeta)) e.tarjeta = "Revisa el número de la tarjeta.";
    if (!venceValido(d.vence)) e.vence = "Usa el formato MM/AA y una fecha futura.";
    if (!/^\d{3,4}$/.test(d.cvc)) e.cvc = "El código tiene 3 o 4 dígitos.";
  }
  return e;
}

const campo = "mt-1.5 w-full rounded-md border border-input bg-white px-3 py-2.5 outline-none focus-visible:border-hoja focus-visible:ring-3 focus-visible:ring-hoja/20 aria-invalid:border-destructive";

export function Checkout() {
  const router = useRouter();
  const hidratado = useHidratado();
  const items = useCarrito((s) => s.items);
  const confirmarPedido = useCarrito((s) => s.confirmarPedido);

  const [paso, setPaso] = useState(0);
  const [datos, setDatos] = useState<Datos>({
    nombre: "", correo: "", telefono: "", direccion: "", departamento: "San Salvador",
    envio: "estandar", titular: "", tarjeta: "", vence: "", cvc: "",
  });
  const [errores, setErrores] = useState<Errores>({});
  const [procesando, setProcesando] = useState(false);
  const [rechazo, setRechazo] = useState("");

  if (!hidratado) return <p className="py-24 text-center text-muted-foreground">Cargando tu carrito…</p>;

  if (items.length === 0) {
    return (
      <div className="py-24 text-center">
        <h1 className="ancho text-3xl font-bold">Tu carrito está vacío</h1>
        <p className="mt-3 text-muted-foreground">Agrega un café para continuar con el pago.</p>
        <Link href="/proyectos/tienda#cafes" className="mt-8 inline-block rounded-md bg-hoja px-6 py-3 font-medium text-white">
          Ver los cafés
        </Link>
      </div>
    );
  }

  const lista = lineas(items);
  const t = totales(items, datos.envio);

  const cambiar = <K extends keyof Datos>(k: K, v: Datos[K]) => {
    setDatos((d) => ({ ...d, [k]: v }));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
    setRechazo("");
  };

  const avanzar = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validarPaso(paso, datos);
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) {
      document.getElementById(`c-${primero}`)?.focus();
      return;
    }
    if (paso < 2) {
      setPaso(paso + 1);
      return;
    }
    setProcesando(true);
    await new Promise((r) => setTimeout(r, 1500));
    // Tarjeta de prueba que simula un rechazo del banco
    if (datos.tarjeta.replace(/\D/g, "").endsWith("0002")) {
      setProcesando(false);
      setRechazo("El banco rechazó la tarjeta. Prueba con otra tarjeta o revisa los datos.");
      return;
    }
    confirmarPedido({
      numero: numeroPedido(),
      fecha: new Date().toISOString(),
      items: lista.map((l) => ({ slug: l.slug, tamano: l.tamano, molienda: l.molienda, cantidad: l.cantidad, nombre: l.cafe.nombre, precio: l.total })),
      subtotal: t.subtotal,
      envio: t.envio,
      total: t.total,
      metodoEnvio: datos.envio,
      nombre: datos.nombre.trim(),
      correo: datos.correo.trim(),
      direccion: `${datos.direccion.trim()}, ${datos.departamento}`,
      tarjeta: datos.tarjeta.replace(/\D/g, "").slice(-4),
    });
    router.push("/proyectos/tienda/pedido");
  };

  const err = (k: keyof Datos) => (errores[k] ? <p id={`e-${k}`} className="mt-1 text-sm text-destructive">{errores[k]}</p> : null);
  const aria = (k: keyof Datos) => ({ id: `c-${k}`, "aria-invalid": Boolean(errores[k]), "aria-describedby": errores[k] ? `e-${k}` : undefined });
  const Campo = (k: keyof Datos, etiqueta: string, extra: Record<string, unknown> = {}, ancho = "") => (
    <div className={ancho}>
      <label htmlFor={`c-${k}`} className="text-sm font-medium">{etiqueta}</label>
      <input {...aria(k)} {...extra} className={campo} value={String(datos[k])} onChange={(e) => cambiar(k, e.target.value as never)} />
      {err(k)}
    </div>
  );

  let contenido: ReactNode;
  if (paso === 0) {
    contenido = (
      <div className="grid gap-5 sm:grid-cols-2">
        {Campo("nombre", "Nombre completo", { autoComplete: "name" }, "sm:col-span-2")}
        {Campo("correo", "Correo", { type: "email", autoComplete: "email" })}
        {Campo("telefono", "Teléfono", { type: "tel", autoComplete: "tel", placeholder: "7000 0000" })}
        {Campo("direccion", "Dirección", { autoComplete: "street-address" }, "sm:col-span-2")}
        <div className="sm:col-span-2">
          <label htmlFor="c-departamento" className="text-sm font-medium">Departamento</label>
          <select id="c-departamento" className={campo} value={datos.departamento} onChange={(e) => cambiar("departamento", e.target.value)}>
            {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>
    );
  } else if (paso === 1) {
    contenido = (
      <fieldset className="grid gap-3">
        <legend className="sr-only">Método de envío</legend>
        {ENVIOS.map((e) => {
          const gratis = e.id === "estandar" && t.subtotal >= ENVIO_GRATIS_DESDE;
          return (
            <label key={e.id} className={cn("flex cursor-pointer items-center gap-4 rounded-md border p-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-hoja", datos.envio === e.id ? "border-hoja bg-hoja/5" : "border-linea")}>
              <input type="radio" name="envio" checked={datos.envio === e.id} onChange={() => cambiar("envio", e.id)} className="size-4 accent-hoja" />
              <span className="flex-1">
                <span className="block font-medium">{e.nombre}</span>
                <span className="text-sm text-muted-foreground">{e.detalle}</span>
              </span>
              <span className="tabular-nums">{gratis ? "Gratis" : dinero.format(e.precio)}</span>
            </label>
          );
        })}
      </fieldset>
    );
  } else {
    contenido = (
      <div className="grid gap-5 sm:grid-cols-2">
        <p className="rounded-md bg-papel p-3 text-sm leading-relaxed sm:col-span-2">
          Pago simulado: no se cobra nada. Usa la tarjeta de prueba <strong className="tabular-nums">4242 4242 4242 4242</strong> con cualquier fecha futura y CVC.
          Para ver un rechazo, usa <strong className="tabular-nums">4000 0000 0000 0002</strong>.
        </p>
        {Campo("titular", "Nombre en la tarjeta", { autoComplete: "cc-name" }, "sm:col-span-2")}
        {Campo("tarjeta", "Número de tarjeta", { inputMode: "numeric", autoComplete: "cc-number", placeholder: "0000 0000 0000 0000" }, "sm:col-span-2")}
        {Campo("vence", "Vencimiento", { inputMode: "numeric", autoComplete: "cc-exp", placeholder: "MM/AA" })}
        {Campo("cvc", "CVC", { inputMode: "numeric", autoComplete: "cc-csc", placeholder: "123" })}
        {rechazo && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive sm:col-span-2">{rechazo}</p>}
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_24rem]">
      <div>
        <h1 className="ancho text-3xl font-bold tracking-tight md:text-4xl">Finalizar compra</h1>

        <ol className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Pasos del pago">
          {PASOS.map((nombre, i) => (
            <li key={nombre} aria-current={i === paso ? "step" : undefined}>
              <button
                type="button"
                disabled={i >= paso}
                onClick={() => setPaso(i)}
                className={cn("flex items-center gap-2", i === paso ? "font-semibold" : i < paso ? "text-hoja underline-offset-4 hover:underline" : "text-muted-foreground")}
              >
                <span className={cn("grid size-6 place-items-center rounded-full border text-xs", i < paso ? "border-hoja bg-hoja text-white" : i === paso ? "border-grafito" : "border-linea")}>
                  {i < paso ? <Check className="size-3.5" aria-hidden /> : i + 1}
                </span>
                {nombre}
              </button>
            </li>
          ))}
        </ol>

        <form noValidate onSubmit={avanzar} className="mt-8 max-w-xl">
          <h2 className="mb-5 text-lg font-semibold">{PASOS[paso]}</h2>
          {contenido}
          <div className="mt-8 flex items-center gap-4">
            <button type="submit" disabled={procesando} className="flex items-center gap-2 rounded-md bg-hoja px-6 py-3 font-medium text-white hover:bg-hoja/90 disabled:cursor-wait disabled:opacity-70">
              {paso === 2 && <Lock className="size-4" aria-hidden />}
              {paso < 2 ? "Continuar" : procesando ? "Procesando pago…" : `Pagar ${dinero.format(t.total)}`}
            </button>
            {paso > 0 && !procesando && (
              <button type="button" onClick={() => setPaso(paso - 1)} className="text-sm underline underline-offset-4">
                Volver
              </button>
            )}
          </div>
        </form>
      </div>

      <aside className="h-fit rounded-md bg-papel p-6 lg:sticky lg:top-24">
        <h2 className="font-semibold">Resumen del pedido</h2>
        <ul className="mt-4 divide-y divide-linea">
          {lista.map((l) => (
            <li key={`${l.slug}${l.tamano}${l.molienda}`} className="flex gap-3 py-3">
              <div className="w-10 shrink-0"><Bolsa cafe={l.cafe} /></div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium">{l.cafe.nombre}</p>
                <p className="text-muted-foreground">{l.cantidad} × {l.tamano.replace("g", " g")}, {l.molienda.toLowerCase()}</p>
              </div>
              <p className="text-sm tabular-nums">{dinero.format(l.total)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-linea pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{dinero.format(t.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Envío {paso === 0 ? "(estimado)" : ""}</dt><dd className="tabular-nums">{t.envio === 0 ? "Gratis" : dinero.format(t.envio)}</dd></div>
          <div className="flex justify-between border-t border-linea pt-3 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{dinero.format(t.total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
