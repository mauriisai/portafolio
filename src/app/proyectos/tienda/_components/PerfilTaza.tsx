import type { Cafe } from "../_lib/catalogo";

const ATRIBUTOS = [
  ["acidez", "Acidez"],
  ["cuerpo", "Cuerpo"],
  ["dulzor", "Dulzor"],
] as const;

// Perfil de taza en escala de 1 a 5, con el valor escrito además de la barra.
export function PerfilTaza({ cafe, compacto = false }: { cafe: Cafe; compacto?: boolean }) {
  return (
    <dl className={compacto ? "grid gap-1.5" : "grid gap-3"}>
      {ATRIBUTOS.map(([k, nombre]) => (
        <div key={k} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-3 text-sm">
          <dt className="text-muted-foreground">{nombre}</dt>
          <dd className="flex gap-1" aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= cafe.perfil[k] ? "bg-hoja" : "bg-linea"}`} />
            ))}
          </dd>
          <dd className="text-right tabular-nums">{cafe.perfil[k]} de 5</dd>
        </div>
      ))}
    </dl>
  );
}
