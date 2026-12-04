import type { Cafe } from "../_lib/catalogo";

// Bolsa de café dibujada con CSS: el color y la etiqueta cambian por producto.
// Usa container queries (cqw) para que el texto escale con el tamaño de la bolsa.
export function Bolsa({ cafe, className = "" }: { cafe: Cafe; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`Bolsa de ${cafe.nombre}`}
      className={`@container relative aspect-[3/4] w-full ${className}`}
      style={{ color: cafe.tinta }}
    >
      {/* Cierre dentado de la parte superior */}
      <div
        className="absolute inset-x-[6%] top-0 h-[7%] rounded-t-[3%]"
        style={{
          background: cafe.color,
          maskImage: "linear-gradient(45deg, transparent 33%, #000 33% 67%, transparent 67%), linear-gradient(-45deg, transparent 33%, #000 33% 67%, transparent 67%)",
          maskSize: "6% 100%",
          filter: "brightness(0.85)",
        }}
      />
      <div
        className="absolute inset-x-[6%] bottom-0 top-[6%] rounded-b-[4%] shadow-[inset_-12px_0_24px_rgba(0,0,0,0.18),inset_10px_0_18px_rgba(255,255,255,0.08)]"
        style={{ background: cafe.color }}
      >
        <span className="absolute right-[9%] top-[6%] size-[7%] rounded-full border-[0.6cqw] border-current opacity-40" aria-hidden />
        <div className="absolute inset-x-[12%] top-[20%] bottom-[12%] flex flex-col bg-white px-[7%] py-[8%] text-grafito">
          <p className="text-[5.2cqw] font-bold">Tierra Roja</p>
          <p className="ancho mt-[6%] text-[8.6cqw] font-semibold leading-[1.02] tracking-tight">{cafe.nombre}</p>
          <p className="mt-[4%] text-[4.4cqw] leading-snug opacity-70">{cafe.region}</p>
          <div className="mt-auto border-t border-grafito/20 pt-[5%] text-[4.2cqw] leading-snug">
            <p>Tueste {cafe.tueste.toLowerCase()}</p>
            <p className="opacity-70">{cafe.notas.join(", ")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
