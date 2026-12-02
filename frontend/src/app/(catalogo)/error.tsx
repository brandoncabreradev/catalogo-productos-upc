"use client";
export default function CatalogError({ reset }: { reset: () => void }) {
  return (
    <section className="panel p-6 sm:p-8" role="alert">
      <h1 className="text-2xl font-semibold">No se pudo cargar el catálogo</h1>
      <p className="mt-2 text-slate-600">
        Intenta nuevamente en unos instantes.
      </p>
      <button className="button secondary mt-5" onClick={reset}>
        Reintentar
      </button>
    </section>
  );
}
