export function Brand() {
  return (
    <span className="inline-flex items-center gap-3 font-semibold tracking-tight text-white">
      <span
        className="grid size-10 place-items-center rounded-xl bg-blue-600"
        aria-hidden="true"
      >
        <span className="barcode h-5 w-5" />
      </span>
      Catálogo UPC
    </span>
  );
}
