import { Publicar } from "../../_vistas/Publicar";
import { SoloMaestra } from "../../_components/SoloMaestra";

// El panel depende de la sesión guardada en el navegador; no puede mostrarse al instante en el prerender.
export const instant = false;

export default function Page() {
  return (
    <SoloMaestra>
      <Publicar />
    </SoloMaestra>
  );
}
