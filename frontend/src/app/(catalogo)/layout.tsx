import Link from "next/link";
import { Brand } from "@/components/brand";
import { logout } from "@/lib/actions";
import { requireSession } from "@/lib/session";

export default async function CatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role } = await requireSession();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="flex flex-wrap items-center justify-between gap-4 bg-[#101f38] px-5 py-4 text-white md:sticky md:top-0 md:h-dvh md:flex-col md:items-stretch md:justify-start md:p-6">
        <Link href="/productos">
          <Brand />
        </Link>
        <nav aria-label="Catálogo" className="hidden md:mt-8 md:block">
          <Link
            className="block rounded-lg bg-white/10 px-4 py-3 text-sm font-medium text-blue-50 hover:bg-white/15"
            href="/productos"
          >
            Productos
          </Link>
        </nav>
        <div className="flex items-center gap-3 md:mt-auto md:block md:space-y-4 md:border-t md:border-white/15 md:pt-5">
          <span className="rounded-md bg-white/10 px-2.5 py-1.5 text-sm text-blue-100">
            {role === "ADMIN" ? "Administrador" : "Manager"}
          </span>
          <form action={logout}>
            <button className="cursor-pointer text-sm font-medium text-slate-200 hover:text-white hover:underline">
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <main
        id="contenido"
        className="min-w-0 px-5 py-7 sm:px-8 sm:py-10 lg:px-12"
      >
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
