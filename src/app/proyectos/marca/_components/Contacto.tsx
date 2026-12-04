"use client";

import { useEffect, useState, type FormEvent } from "react";
import { cielo, contacto } from "../_data/contenido";
import { EVENTO_INTERES } from "./Disponibilidad";
import { botonPrimario, contenedor, Marcador } from "./ui";

type Interes = "villa" | "lote" | "indeciso";
type Campos = { nombre: string; correo: string; telefono: string; interes: Interes; fecha: string; mensaje: string };
type Errores = Partial<Record<keyof Campos, string>>;

const vacio: Campos = { nombre: "", correo: "", telefono: "", interes: "indeciso", fecha: "", mensaje: "" };

function validar(c: Campos): Errores {
  const e: Errores = {};
  if (c.nombre.trim().length < 2) e.nombre = "Escribe tu nombre completo.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.correo.trim())) e.correo = "Escribe un correo válido, por ejemplo ana@correo.com.";
  if (c.telefono && !/^[+\d\s()-]{8,}$/.test(c.telefono)) e.telefono = "El teléfono debe tener al menos 8 dígitos.";
  if (c.fecha && c.fecha < hoy()) e.fecha = "Elige una fecha a partir de hoy.";
  return e;
}

// Fecha local en formato AAAA-MM-DD (toISOString usaría UTC y adelantaría el día por la noche).
function hoy() {
  return new Date().toLocaleDateString("en-CA");
}

const campoBase =
  "w-full border-b border-sal/30 bg-transparent py-3 text-lg outline-none transition-colors placeholder:text-sal/40 focus:border-maquilishuat";

// Formulario de solicitud de visita. El envío es simulado: no hay backend en esta demo.
export function Contacto() {
  const [campos, setCampos] = useState<Campos>(vacio);
  const [unidad, setUnidad] = useState<string | null>(null);
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<"editando" | "enviando" | "enviado">("editando");
  useEffect(() => {
    const alElegir = (e: Event) => {
      const codigo = (e as CustomEvent<string>).detail;
      setUnidad(codigo);
      setCampos((c) => ({ ...c, interes: codigo.startsWith("V") ? "villa" : "lote" }));
      setEstado("editando");
    };
    window.addEventListener(EVENTO_INTERES, alElegir);
    return () => window.removeEventListener(EVENTO_INTERES, alElegir);
  }, []);

  const actualizar = <K extends keyof Campos>(clave: K, valor: Campos[K]) => {
    setCampos((c) => ({ ...c, [clave]: valor }));
    if (errores[clave]) setErrores((e) => ({ ...e, [clave]: undefined }));
  };

  const enviar = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const encontrados = validar(campos);
    setErrores(encontrados);
    const primero = Object.keys(encontrados)[0];
    if (primero) {
      document.getElementById(`campo-${primero}`)?.focus();
      return;
    }
    setEstado("enviando");
    await new Promise((r) => setTimeout(r, 1200));
    setEstado("enviado");
  };

  const reiniciar = () => {
    setCampos(vacio);
    setUnidad(null);
    setEstado("editando");
  };

  const errorDe = (clave: keyof Campos) =>
    errores[clave] ? (
      <p id={`error-${clave}`} className="mt-2 text-sm text-maquilishuat">
        {errores[clave]}
      </p>
    ) : null;

  const ariaDe = (clave: keyof Campos) => ({
    id: `campo-${clave}`,
    "aria-invalid": Boolean(errores[clave]),
    "aria-describedby": errores[clave] ? `error-${clave}` : undefined,
  });

  return (
    <section
      id="contacto"
      data-sky={cielo.noche.sky}
      data-ink={cielo.noche.ink}
      className={`${contenedor} grid gap-16 py-28 md:grid-cols-12 md:py-40`}
    >
      <div className="md:col-span-5">
        <Marcador hora={contacto.hora} momento={contacto.momento} />
        <h2 className="mt-6 font-display text-[clamp(2.6rem,5vw,4.5rem)] font-light leading-[1.02] tracking-tight">
          {contacto.titulo}
        </h2>
        <p className="mt-8 max-w-md text-lg leading-relaxed">{contacto.texto}</p>
        <dl className="mt-12 space-y-5">
          {[
            ["Teléfono", contacto.telefono],
            ["Correo", contacto.correo],
            ["Oficina de ventas", contacto.direccion],
          ].map(([clave, valor]) => (
            <div key={clave}>
              <dt className="text-sm opacity-60">{clave}</dt>
              <dd className="mt-1 text-lg">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="md:col-span-6 md:col-start-7" aria-live="polite">
        {estado === "enviado" ? (
          <div className="border-t border-sal/25 pt-10">
            <h3 className="font-display text-4xl font-light">Solicitud enviada</h3>
            <p className="mt-5 max-w-md text-lg leading-relaxed">
              Gracias, {campos.nombre.trim().split(" ")[0]}. Un asesor te escribirá a {campos.correo} en menos de 24
              horas para confirmar tu visita{unidad ? ` y compartirte los planos de la unidad ${unidad}` : ""}.
            </p>
            <button type="button" onClick={reiniciar} className="mt-8 underline underline-offset-4">
              Enviar otra solicitud
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={enviar} className="grid gap-8">
            {unidad && (
              <p className="flex items-center gap-3 rounded-full bg-sal/10 py-2 pl-4 pr-2 text-sm md:self-start">
                Unidad seleccionada: <strong className="font-medium">{unidad}</strong>
                <button type="button" onClick={() => setUnidad(null)} className="rounded-full px-2 py-0.5 hover:bg-sal/15">
                  Quitar
                </button>
              </p>
            )}

            <div>
              <label htmlFor="campo-nombre" className="text-sm opacity-80">Nombre completo</label>
              <input {...ariaDe("nombre")} autoComplete="name" className={campoBase} value={campos.nombre} onChange={(e) => actualizar("nombre", e.target.value)} />
              {errorDe("nombre")}
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <label htmlFor="campo-correo" className="text-sm opacity-80">Correo</label>
                <input {...ariaDe("correo")} type="email" autoComplete="email" className={campoBase} value={campos.correo} onChange={(e) => actualizar("correo", e.target.value)} />
                {errorDe("correo")}
              </div>
              <div>
                <label htmlFor="campo-telefono" className="text-sm opacity-80">Teléfono (opcional)</label>
                <input {...ariaDe("telefono")} type="tel" autoComplete="tel" className={campoBase} value={campos.telefono} onChange={(e) => actualizar("telefono", e.target.value)} />
                {errorDe("telefono")}
              </div>
            </div>

            <fieldset>
              <legend className="text-sm opacity-80">Me interesa</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {([
                  ["villa", "Una villa"],
                  ["lote", "Un lote"],
                  ["indeciso", "Aún no lo sé"],
                ] as const).map(([valor, texto]) => (
                  <label
                    key={valor}
                    className={`cursor-pointer rounded-full border px-4 py-2 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-maquilishuat ${
                      campos.interes === valor ? "border-maquilishuat bg-maquilishuat text-basalto" : "border-sal/30 hover:border-sal/60"
                    }`}
                  >
                    <input type="radio" name="interes" value={valor} checked={campos.interes === valor} onChange={() => actualizar("interes", valor)} className="sr-only" />
                    {texto}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="campo-fecha" className="text-sm opacity-80">Fecha preferida de visita (opcional)</label>
              <input {...ariaDe("fecha")} type="date" onFocus={(e) => (e.currentTarget.min = hoy())} className={`${campoBase} [color-scheme:dark]`} value={campos.fecha} onChange={(e) => actualizar("fecha", e.target.value)} />
              {errorDe("fecha")}
            </div>

            <div>
              <label htmlFor="campo-mensaje" className="text-sm opacity-80">Mensaje (opcional)</label>
              <textarea {...ariaDe("mensaje")} rows={3} className={`${campoBase} resize-none`} value={campos.mensaje} onChange={(e) => actualizar("mensaje", e.target.value)} />
            </div>

            <button type="submit" disabled={estado === "enviando"} className={`${botonPrimario} md:self-start`}>
              {estado === "enviando" ? "Enviando solicitud…" : "Enviar solicitud"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
