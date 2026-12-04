import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#141413] px-6 text-center text-[#ecebe6]">
      <p className="text-sm text-[#a3a29b]">Error 404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Esta página no existe</h1>
      <Link href="/" className="rounded-full bg-[#ecebe6] px-5 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#d9f99d]">
        Volver al portafolio
      </Link>
    </main>
  );
}
