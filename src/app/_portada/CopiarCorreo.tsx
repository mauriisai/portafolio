"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopiarCorreo({ correo }: { correo: string }) {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    await navigator.clipboard.writeText(correo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={copiar}
      className="relative z-10 inline-flex items-center gap-2 rounded-full bg-[#141413] px-4 py-2 text-sm font-medium text-[#d9f99d] transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] motion-reduce:transition-none"
    >
      {copiado ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span aria-live="polite">{copiado ? "Copiado" : "Copiar correo"}</span>
    </button>
  );
}
