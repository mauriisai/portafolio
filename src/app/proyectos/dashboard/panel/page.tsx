import { Resumen } from "../_vistas/Resumen";

// El panel depende de la sesión guardada en el navegador; no puede mostrarse al instante en el prerender.
export const instant = false;

export default function Page() {
  return <Resumen />;
}
