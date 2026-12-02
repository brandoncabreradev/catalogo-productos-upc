import Link from "next/link";
export default function Forbidden() {
  return (
    <section className="panel p-8">
      <h1 className="text-2xl font-semibold">Acceso restringido</h1>
      <p className="mt-2 text-slate-600">
        Tu cuenta no tiene permiso para realizar esta operación.
      </p>
      <Link className="button secondary mt-5" href="/productos">
        Volver a productos
      </Link>
    </section>
  );
}
