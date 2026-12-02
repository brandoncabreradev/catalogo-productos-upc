export const productPageSizes = [10, 25, 50] as const;
export const productListMessages = {
  creado: "Producto creado correctamente.",
  editado: "Cambios guardados correctamente.",
  eliminado: "Producto eliminado del catálogo.",
};

type SearchParams = Record<string, string | string[] | undefined>;

export function readProductList({ buscar, pagina, tamano }: SearchParams) {
  const page =
    typeof pagina === "string" && /^[0-9]+$/.test(pagina) ? Number(pagina) : 1;
  return {
    search:
      typeof buscar === "string"
        ? buscar.replaceAll("\0", "").trim().slice(0, 120)
        : "",
    page: page >= 1 && page <= 2147483647 ? page : 1,
    pageSize: productPageSizes.find((size) => String(size) === tamano) ?? 10,
  };
}

export function productListHref(
  { search, page, pageSize }: ReturnType<typeof readProductList>,
  path = "/productos",
  result?: keyof typeof productListMessages,
) {
  const params = new URLSearchParams();
  if (search) params.set("buscar", search);
  if (page !== 1) params.set("pagina", String(page));
  if (pageSize !== 10) params.set("tamano", String(pageSize));
  if (result) params.set("resultado", result);
  return params.size ? `${path}?${params}` : path;
}
