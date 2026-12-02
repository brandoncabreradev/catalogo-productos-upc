import Link from "next/link";

export function ProductListBackLink({ href }: { href: string }) {
  return (
    <Link
      className="inline-grid size-11 shrink-0 place-items-center rounded-lg border border-slate-300 bg-white text-blue-900 transition-colors hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
      href={href}
      aria-label="Volver al listado de productos"
      title="Volver al listado de productos"
    >
      <svg
        aria-hidden="true"
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 12H5m7 7-7-7 7-7" />
      </svg>
    </Link>
  );
}
