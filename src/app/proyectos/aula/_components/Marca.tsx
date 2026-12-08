import { cn } from "@/lib/utils";
import { MARCA } from "../_lib/catalogo";

// Logotipo: un trazo de lápiz sobre la inicial.
export function Marca({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" className="fill-primary" />
        <path d="M8 21c3-1 5-6 8-6s2.5 5 5 5 3-3 3-3" fill="none" stroke="#f2b134" strokeWidth="3" strokeLinecap="round" />
        <path d="M11 10h10" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="titulo-tz text-2xl font-semibold tracking-tight">{MARCA}</span>
    </span>
  );
}
