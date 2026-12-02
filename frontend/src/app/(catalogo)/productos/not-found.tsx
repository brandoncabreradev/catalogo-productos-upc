import Link from "next/link";
export default function ProductNotFound() {
  return (
    <section className="panel p-8">
      <h1 className="text-2xl font-semibold">Producto no encontrado</h1>
      <p className="mt-2 text-slate-600">
        El producto solicitado ya no está disponible.
      </p>
      <Link className="button secondary mt-5" href="/productos">
        Volver a productos
      </Link>
    </section>
  );
}
