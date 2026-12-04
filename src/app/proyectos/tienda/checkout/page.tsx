import { Checkout } from "../_components/Checkout";

// Depende del carrito guardado en el navegador; no puede mostrarse al instante en el prerender.
export const instant = false;

export default function Page() {
  return (
    <main className="mx-auto max-w-7xl px-5 pt-10 md:px-8">
      <Checkout />
    </main>
  );
}
