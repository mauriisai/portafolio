"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck, ClipboardCheck, Eye, Heart, ImagePlus, MessageCircle, Video } from "lucide-react";
import { destinatarios, gruposDe } from "../_lib/acceso";
import { BASE, grupo, usuario } from "../_lib/catalogo";
import { clasesEntre, DIA, formatoDia, formatoHora, haceCuanto, idSesion, inicioDelDia, sumarDias, useAhora } from "../_lib/fechas";
import { useAula, useYo } from "../_lib/store";
import { MateriaChip, ModalidadTexto } from "../_components/insignias";

export function InicioMaestra() {
  const yo = useYo();
  const ahora = useAhora();
  const publicaciones = useAula((s) => s.publicaciones);
  const sesiones = useAula((s) => s.sesiones);
  if (!ahora) return null;

  const misGrupos = gruposDe(yo);
  const idsGrupos = new Set(misGrupos.map((g) => g.id));
  const mias = publicaciones.filter((p) => p.autorId === yo.id);
  const hace30 = new Date(ahora - 30 * DIA).toISOString();
  const recientes = mias.filter((p) => p.estado === "publicada" && p.fecha >= hace30);

  // Indicadores de los últimos 30 días.
  const esperadas = recientes.reduce((s, p) => s + destinatarios(p).length, 0);
  const vistas = recientes.reduce((s, p) => s + destinatarios(p).filter((id) => p.vistas[id]).length, 0);
  const reacciones = recientes.reduce((s, p) => s + Object.keys(p.reacciones).length, 0);
  const comentarios = recientes.reduce((s, p) => s + p.comentarios.filter((c) => c.autorId !== yo.id).length, 0);
  const sesionesMes = sesiones.filter((s) => idsGrupos.has(s.grupoId) && s.fecha >= hace30);

  const hoy = inicioDelDia(ahora);
  const clasesHoy = clasesEntre(misGrupos, hoy, sumarDias(hoy, 1));
  const proxima = clasesHoy.length === 0 ? clasesEntre(misGrupos, sumarDias(hoy, 1), sumarDias(hoy, 8))[0] : undefined;

  // Clases de la última semana registradas pero sin actividad compartida con las familias.
  const conPublicacion = new Set(mias.map((p) => p.sesionId));
  const pendientes = sesiones
    .filter((s) => idsGrupos.has(s.grupoId) && Date.parse(s.fecha) > ahora - 7 * DIA && !conPublicacion.has(s.id))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, 4);

  const ultimosComentarios = mias
    .flatMap((p) => p.comentarios.filter((c) => c.autorId !== yo.id).map((c) => ({ ...c, publicacion: p })))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, 4);

  const indicadores = [
    { icono: ImagePlus, valor: recientes.length, texto: "actividades compartidas", detalle: `${sesionesMes.length} clases impartidas` },
    { icono: Eye, valor: esperadas ? `${Math.round((vistas / esperadas) * 100)}%` : "—", texto: "de familias las vieron", detalle: `${vistas} de ${esperadas} vistas` },
    { icono: Heart, valor: reacciones, texto: "reacciones", detalle: "de las familias" },
    { icono: MessageCircle, valor: comentarios, texto: "comentarios", detalle: "de las familias" },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold capitalize text-muted-foreground">{formatoDia(ahora)}</p>
          <h1 className="titulo-tz mt-1 text-3xl font-semibold sm:text-4xl">Hola, {yo.nombre.split(" ")[0]}</h1>
        </div>
        <Link href={`${BASE}/panel/publicar`} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90">
          <ImagePlus className="size-4" aria-hidden />
          Publicar actividad
        </Link>
      </div>

      <section aria-labelledby="t-indicadores">
        <h2 id="t-indicadores" className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Últimos 30 días</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {indicadores.map(({ icono: Icono, valor, texto, detalle }) => (
            <div key={texto} className="rounded-2xl border bg-card p-5">
              <Icono className="size-5 text-primary" aria-hidden />
              <dd className="titulo-tz mt-3 text-3xl font-semibold tabular-nums">{valor}</dd>
              <dt className="mt-1 text-sm font-semibold">{texto}</dt>
              <p className="text-xs text-muted-foreground">{detalle}</p>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="t-hoy" className="rounded-2xl border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 id="t-hoy" className="titulo-tz text-xl font-semibold">Clases de hoy</h2>
            <Link href={`${BASE}/panel/clases`} className="text-sm font-semibold text-primary hover:underline">Ver semana</Link>
          </div>
          {clasesHoy.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Hoy no tienes clases.{" "}
              {proxima && <>La próxima es <strong className="text-foreground">{proxima.grupo.nombre}</strong>, el {formatoDia(proxima.inicio)} a las {formatoHora(proxima.inicio)}.</>}
            </p>
          ) : (
            <ul className="mt-4 divide-y">
              {clasesHoy.map(({ grupo: g, inicio }) => {
                const id = idSesion(g.id, inicio);
                const registrada = sesiones.some((s) => s.id === id);
                const publicada = conPublicacion.has(id);
                const enCurso = ahora >= inicio && ahora < inicio + g.minutos * 60_000;
                return (
                  <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                    <span className="w-16 text-sm font-bold tabular-nums">{formatoHora(inicio)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{g.nombre}</span>
                      <span className="flex flex-wrap items-center gap-2">
                        <MateriaChip materia={g.materia} />
                        <ModalidadTexto modalidad={g.modalidad} />
                        {enCurso && <span className="text-xs font-bold text-tz-coral">En curso</span>}
                      </span>
                    </span>
                    <span className="flex gap-2">
                      {g.modalidad === "En línea" && ahora < inicio + g.minutos * 60_000 && (
                        <a href="#" onClick={(e) => e.preventDefault()} className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold hover:bg-muted" title="Enlace simulado">
                          <Video className="size-3.5" aria-hidden />
                          Abrir sala
                        </a>
                      )}
                      <Link href={`${BASE}/panel/clases?clase=${g.id}.${inicio}`} className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold hover:bg-muted">
                        <ClipboardCheck className="size-3.5" aria-hidden />
                        {registrada ? "Asistencia ✓" : "Asistencia"}
                      </Link>
                      {!publicada && (
                        <Link href={`${BASE}/panel/publicar?grupo=${g.id}&sesion=${id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-accent/70">
                          <ImagePlus className="size-3.5" aria-hidden />
                          Publicar
                        </Link>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {pendientes.length > 0 && (
            <div className="mt-6 rounded-xl bg-tz-arte/60 p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-tz-arte-texto">
                <CalendarCheck className="size-4" aria-hidden />
                Clases recientes sin actividad compartida
              </h3>
              <ul className="mt-2 space-y-1.5">
                {pendientes.map((s) => {
                  const g = grupo(s.grupoId)!;
                  return (
                    <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span>
                        <strong>{g.nombre}</strong> · <span className="capitalize">{formatoDia(s.fecha)}</span>
                      </span>
                      <Link href={`${BASE}/panel/publicar?grupo=${g.id}&sesion=${s.id}`} className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                        Compartir <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="t-familias" className="rounded-2xl border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 id="t-familias" className="titulo-tz text-xl font-semibold">Lo que dicen las familias</h2>
            <Link href={`${BASE}/panel/bitacora`} className="text-sm font-semibold text-primary hover:underline">Bitácora</Link>
          </div>
          {ultimosComentarios.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Aún no hay comentarios.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {ultimosComentarios.map((c) => (
                <li key={c.id}>
                  <Link href={`${BASE}/panel/bitacora?publicacion=${c.publicacion.id}`} className="block rounded-xl p-2 -m-2 hover:bg-muted">
                    <p className="text-sm">“{c.texto}”</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {usuario(c.autorId)?.nombre} · en {c.publicacion.titulo} · {haceCuanto(c.fecha, ahora)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
