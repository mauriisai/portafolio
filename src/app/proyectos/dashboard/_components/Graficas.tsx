"use client";

import { useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type FilaSemana = { semana: string; creadas: number; resueltas: number };
type FilaArea = { area: string; total: number };

const SERIES = [
  { clave: "creadas", nombre: "Creadas", color: "var(--serie-1)" },
  { clave: "resueltas", nombre: "Resueltas", color: "var(--serie-2)" },
] as const;

const ejeTexto = { fill: "var(--muted-foreground)", fontSize: 12 };

// Tarjeta común: título, alternancia gráfica/tabla (las cifras siempre son legibles sin pasar el puntero).
function Panel({ titulo, detalle, leyenda, grafica, tabla }: { titulo: string; detalle: string; leyenda?: ReactNode; grafica: ReactNode; tabla: ReactNode }) {
  const [verTabla, setVerTabla] = useState(false);
  return (
    <section className="rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{titulo}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{detalle}</p>
        </div>
        <button
          type="button"
          aria-pressed={verTabla}
          onClick={() => setVerTabla((v) => !v)}
          className="rounded-md border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
        >
          {verTabla ? "Ver gráfica" : "Ver tabla"}
        </button>
      </div>
      {!verTabla && leyenda}
      <div className="mt-4">{verTabla ? tabla : grafica}</div>
    </section>
  );
}

type Punto = { value?: unknown; name?: unknown; color?: string; dataKey?: unknown };

function Globo({ titulo, filas }: { titulo: string; filas: { nombre: string; valor: unknown; color: string }[] }) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="mb-1 text-xs text-muted-foreground">{titulo}</p>
      {filas.map((f) => (
        <p key={f.nombre} className="flex items-center gap-2">
          <span className="h-0.5 w-3 rounded" style={{ background: f.color }} aria-hidden />
          <strong className="tabular-nums">{String(f.valor)}</strong>
          <span className="text-muted-foreground">{f.nombre}</span>
        </p>
      ))}
    </div>
  );
}

export function GraficaSemanal({ datos }: { datos: FilaSemana[] }) {
  const ultimo = datos.length - 1;
  return (
    <Panel
      titulo="Creadas y resueltas por semana"
      detalle="Últimas 8 semanas"
      leyenda={
        <ul className="mt-3 flex gap-5 text-xs text-muted-foreground">
          {SERIES.map((s) => (
            <li key={s.clave} className="flex items-center gap-2">
              <span className="h-0.5 w-4 rounded" style={{ background: s.color }} aria-hidden />
              {s.nombre}
            </li>
          ))}
        </ul>
      }
      grafica={
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={datos} margin={{ top: 8, right: 72, bottom: 0, left: -16 }}>
              <CartesianGrid vertical={false} stroke="var(--grid)" />
              <XAxis dataKey="semana" tick={ejeTexto} tickLine={false} axisLine={{ stroke: "var(--eje)" }} />
              <YAxis allowDecimals={false} tick={ejeTexto} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ stroke: "var(--eje)" }}
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <Globo
                      titulo={`Semana del ${String(label)}`}
                      filas={(payload as readonly Punto[]).map((p) => ({
                        nombre: String(p.name),
                        valor: p.value,
                        color: p.color ?? "currentColor",
                      }))}
                    />
                  ) : null
                }
              />
              {SERIES.map((s) => (
                <Line
                  key={s.clave}
                  type="linear"
                  dataKey={s.clave}
                  name={s.nombre}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, stroke: "var(--card)", strokeWidth: 2 }}
                  isAnimationActive={false}
                >
                  {/* Etiqueta directa al final de cada línea */}
                  <LabelList
                    dataKey={s.clave}
                    content={({ x, y, value, index }) =>
                      index === ultimo ? (
                        <text x={Number(x) + 8} y={Number(y)} dy={4} fontSize={12} fill="var(--foreground)">
                          {`${String(value)} ${s.nombre.toLowerCase()}`}
                        </text>
                      ) : null
                    }
                  />
                </Line>
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      }
      tabla={
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-2 font-medium">Semana del</th>
              <th className="py-2 text-right font-medium">Creadas</th>
              <th className="py-2 text-right font-medium">Resueltas</th>
            </tr>
          </thead>
          <tbody>
            {datos.map((d) => (
              <tr key={d.semana} className="border-b last:border-0">
                <td className="py-2">{d.semana}</td>
                <td className="py-2 text-right tabular-nums">{d.creadas}</td>
                <td className="py-2 text-right tabular-nums">{d.resueltas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
}

export function GraficaAreas({ datos }: { datos: FilaArea[] }) {
  return (
    <Panel
      titulo="Solicitudes abiertas por área"
      detalle="Nuevas, en proceso y en espera"
      grafica={
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datos} layout="vertical" margin={{ top: 0, right: 32, bottom: 0, left: 8 }} barCategoryGap={10}>
              <XAxis type="number" hide allowDecimals={false} />
              <YAxis type="category" dataKey="area" tick={ejeTexto} tickLine={false} axisLine={{ stroke: "var(--eje)" }} width={72} />
              <Tooltip
                cursor={{ fill: "var(--muted)" }}
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <Globo
                      titulo={String((payload[0] as { payload?: FilaArea }).payload?.area)}
                      filas={[{ nombre: "abiertas", valor: payload[0].value, color: "var(--serie-1)" }]}
                    />
                  ) : null
                }
              />
              <Bar dataKey="total" fill="var(--serie-1)" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false}>
                {/* Etiqueta propia para que también se vea el 0 (la de Recharts lo omite en barras sin ancho) */}
                <LabelList
                  dataKey="total"
                  content={({ x, y, width, height, value }) => (
                    <text x={Number(x) + Number(width) + 6} y={Number(y) + Number(height) / 2} dy={4} fontSize={12} fill="var(--foreground)">
                      {String(value)}
                    </text>
                  )}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
      tabla={
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-2 font-medium">Área</th>
              <th className="py-2 text-right font-medium">Abiertas</th>
            </tr>
          </thead>
          <tbody>
            {datos.map((d) => (
              <tr key={d.area} className="border-b last:border-0">
                <td className="py-2">{d.area}</td>
                <td className="py-2 text-right tabular-nums">{d.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
}
