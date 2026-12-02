import Link from "next/link";

type PaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  visibleCount: number;
  href: (page: number) => string;
};

export function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  visibleCount,
  href,
}: PaginationProps) {
  const first = (page - 1) * pageSize + 1;
  const last = first + visibleCount - 1;
  const range = first === last ? first : `${first}–${last}`;
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  const pages = Array.from(
    { length: Math.min(3, totalPages) },
    (_, index) => start + index,
  );
  const controls = [
    { label: "Primera página", symbol: "«", target: 1, disabled: page === 1 },
    {
      label: "Página anterior",
      symbol: "‹",
      target: page - 1,
      disabled: page === 1,
    },
    {
      label: "Página siguiente",
      symbol: "›",
      target: page + 1,
      disabled: page === totalPages,
    },
    {
      label: "Última página",
      symbol: "»",
      target: totalPages,
      disabled: page === totalPages,
    },
  ];
  const controlClass =
    "grid min-h-9 min-w-9 place-items-center rounded border px-2";
  const linkClass = `${controlClass} border-slate-300 text-blue-800 hover:bg-blue-50`;

  function renderControl({
    label,
    symbol,
    target,
    disabled,
  }: (typeof controls)[number]) {
    return disabled ? (
      <button
        key={label}
        type="button"
        disabled
        aria-label={label}
        className={`${controlClass} border-slate-200 text-slate-400`}
      >
        {symbol}
      </button>
    ) : (
      <Link
        key={label}
        aria-label={label}
        href={href(target)}
        prefetch={false}
        className={linkClass}
      >
        {symbol}
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 text-sm sm:px-5">
      <p className="text-slate-600">
        {total
          ? `Mostrando ${range} de ${total} ${total === 1 ? "producto" : "productos"}`
          : "0 resultados"}
      </p>
      {totalPages > 1 && (
        <nav
          aria-label="Paginación"
          className="flex flex-wrap items-center gap-1"
        >
          {controls.slice(0, 2).map(renderControl)}
          {start > 1 && <span aria-hidden="true">…</span>}
          {pages.map((number) =>
            number === page ? (
              <span
                key={number}
                aria-current="page"
                aria-label={`Página ${number}`}
                className={`${controlClass} border-blue-800 bg-blue-800 text-white`}
              >
                {number}
              </span>
            ) : (
              <Link
                key={number}
                aria-label={`Página ${number}`}
                href={href(number)}
                prefetch={false}
                className={linkClass}
              >
                {number}
              </Link>
            ),
          )}
          {start + pages.length - 1 < totalPages && (
            <span aria-hidden="true">…</span>
          )}
          {controls.slice(2).map(renderControl)}
        </nav>
      )}
    </div>
  );
}
