import { Bitacora } from "../../_vistas/Bitacora";

// El panel depende de la sesión guardada en el navegador; no puede mostrarse al instante en el prerender.
export const instant = false;

export default function Page() {
  return <Bitacora />;
}
