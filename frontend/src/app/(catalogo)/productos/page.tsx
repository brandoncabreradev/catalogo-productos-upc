import Link from "next/link";
import { redirect } from "next/navigation";
import { DeleteProduct } from "@/components/delete-product";
import { Notice } from "@/components/notice";
import { Pagination } from "@/components/pagination";
import {
  ProductActionIcon,
  productActionClass,
} from "@/components/product-action-icon";
import { catalog, formatDate } from "@/lib/catalog";
import {
  productListHref,
  productListMessages,
  productPageSizes,
  readProductList,
} from "@/lib/product-list";
import { requireSession } from "@/lib/session";

export default async function Products({
  searchParams,
}: PageProps<"/productos">) {
  const { token, role } = await requireSession();
  const params = await searchParams;
  const list = readProductList(params);
  const { search: query, pageSize } = list;
  const {
    items: products,
    page,
    total,
    totalPages,
  } = await catalog.products(token, list);
  const { resultado } = params;
  const result =
    resultado === "creado" || resultado === "editado" || resultado === "eliminado"
      ? resultado
      : undefined;
  const canManage = role === "ADMIN";
  const actionClass = `${productActionClass} text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-blue-800`;
  if (page !== list.page) {
    redirect(
      productListHref({ ...list, page }, "/productos", result),
    );
  }
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Productos</h1>
          <p className="mt-2 text-slate-600">
            {role === "ADMIN"
              ? "Consulta y administra los productos del catálogo."
              : "Consulta los productos y sus datos de clasificación."}
          </p>
        </div>
        {canManage && (
          <Link
            className="button primary"
            href={productListHref(list, "/productos/nuevo")}
          >
            <span aria-hidden="true">+</span> Nuevo producto
          </Link>
        )}
      </header>
      {result && (
        <div className="mt-5">
          <Notice success>{productListMessages[result]}</Notice>
        </div>
      )}
      <section
        className="panel mt-7 overflow-hidden"
        aria-label="Listado de productos"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
          <form
            className="flex w-full max-w-lg items-center gap-2"
            action="/productos"
          >
            {pageSize !== 10 && (
              <input type="hidden" name="tamano" value={pageSize} />
            )}
            <input
              key={query}
              className="control min-w-0 flex-1"
              aria-label="Buscar por descripción, UPC o categoría"
              name="buscar"
              defaultValue={query}
              placeholder="Buscar por descripción, UPC o categoría"
              maxLength={120}
              type="search"
            />
            <button className="button secondary">Buscar</button>
            {query && (
              <Link
                className="text-sm font-medium text-blue-700 hover:underline"
                href={productListHref({ ...list, search: "", page: 1 })}
              >
                Limpiar
              </Link>
            )}
          </form>
          <form
            action="/productos"
            className="flex flex-wrap items-center gap-2 text-sm"
          >
            {query && <input type="hidden" name="buscar" value={query} />}
            <label htmlFor="page-size" className="font-medium text-slate-600">
              Por página
            </label>
            <select
              key={pageSize}
              id="page-size"
              name="tamano"
              defaultValue={pageSize}
              className="control w-auto!"
            >
              {productPageSizes.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
            <button className="button secondary">Aplicar</button>
          </form>
        </div>
        {products.length === 0 ? (
          <p className="border-t border-slate-200 p-7 text-slate-600">
            {query
              ? "No hay productos que coincidan con la búsqueda."
              : "El catálogo aún no tiene productos."}
          </p>
        ) : (
          <div
            className="overflow-x-auto"
            tabIndex={0}
            aria-label="Tabla de productos, desplazable en pantallas pequeñas"
            role="region"
          >
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead className="border-y border-slate-200 bg-slate-50 text-slate-700">
                <tr>
                  {[
                    "Descripción",
                    "UPC",
                    "Categoría",
                    "Subcategoría",
                    "Alta (UTC)",
                    "Modificación (UTC)",
                    "Acciones",
                  ].map((heading) => (
                    <th
                      scope="col"
                      key={heading}
                      className="px-4 py-3 font-semibold"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-blue-50/40">
                    <th scope="row" className="max-w-xs px-4 py-4 font-medium">
                      {product.upcDescription}
                    </th>
                    <td className="px-4 py-4 font-mono tabular-nums">
                      {product.upcCode}
                    </td>
                    <td className="px-4 py-4">
                      <span className="code">{product.categoryCode}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="code">{product.subCategoryCode}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                      <time dateTime={product.dateAdded}>
                        {formatDate(product.dateAdded)}
                      </time>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                      <time dateTime={product.updatedDate}>
                        {formatDate(product.updatedDate)}
                      </time>
                    </td>
                    <td className="w-px px-4 py-2">
                      <div className="flex items-center gap-1">
                        <Link
                          className={actionClass}
                          href={productListHref(
                            list,
                            `/productos/${product.id}`,
                          )}
                          prefetch={false}
                          aria-label="Ver producto"
                          title="Ver producto"
                        >
                          <ProductActionIcon action="view" />
                        </Link>
                        {canManage && (
                          <>
                            <Link
                              className={actionClass}
                              href={productListHref(
                                list,
                                `/productos/${product.id}/editar`,
                              )}
                              prefetch={false}
                              aria-label="Editar producto"
                              title="Editar producto"
                            >
                              <ProductActionIcon action="edit" />
                            </Link>
                            <DeleteProduct
                              id={product.id}
                              description={product.upcDescription}
                              list={list}
                              iconOnly
                            />
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          visibleCount={products.length}
          href={(target) => productListHref({ ...list, page: target })}
        />
      </section>
    </>
  );
}
