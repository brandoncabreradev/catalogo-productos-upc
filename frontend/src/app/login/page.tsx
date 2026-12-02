import { Brand } from "@/components/brand";
import { LoginForm } from "@/components/login-form";
import { Notice } from "@/components/notice";

export default async function Login({ searchParams }: PageProps<"/login">) {
  const { sesion } = await searchParams;
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(360px,0.9fr)_1.1fr]">
      <aside className="login-panel flex flex-col justify-between gap-10 px-7 py-7 text-white sm:px-12 lg:px-16 lg:py-12">
        <Brand />
        <div className="hidden max-w-xl lg:block">
          <div
            className="barcode mb-10 h-20 w-32 text-blue-300"
            aria-hidden="true"
          />
          <p className="text-5xl font-semibold tracking-tight xl:text-6xl">
            Catálogo de productos
          </p>
        </div>
        <div className="hidden h-px bg-white/15 lg:block" aria-hidden="true" />
      </aside>
      <section className="mx-auto flex w-full max-w-md flex-col justify-center px-7 py-12 sm:px-8 lg:min-h-dvh">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Iniciar sesión
        </h1>
        <p className="mt-3 text-slate-600">
          Accede con tu cuenta para consultar el catálogo.
        </p>
        {sesion === "expirada" && (
          <div className="mt-6">
            <Notice>La sesión terminó. Inicia sesión nuevamente.</Notice>
          </div>
        )}
        <LoginForm />
      </section>
    </main>
  );
}
