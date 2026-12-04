import { Confirmacion } from "../_components/Confirmacion";

// Lee el último pedido guardado en el navegador.
export const instant = false;

export default function Page() {
  return (
    <main className="px-5 md:px-8">
      <Confirmacion />
    </main>
  );
}
