import { Reporte } from "../../../../_vistas/Reporte";

// El panel depende de la sesión guardada en el navegador; no puede mostrarse al instante en el prerender.
export const instant = false;

export default function Page() {
  return <Reporte />;
}
