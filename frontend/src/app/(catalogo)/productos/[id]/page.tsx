import Link from "next/link";
import { DeleteProduct } from "@/components/delete-product";
import { Notice } from "@/components/notice";
import { ProductListBackLink } from "@/components/product-list-back-link";
import { catalog, formatDate } from "@/lib/catalog";
import { productListHref, readProductList } from "@/lib/product-list";
import { requireSession } from "@/lib/session";

export default async function ProductDetail({
  params,
  searchParams,
}: PageProps<"/productos/[id]">) {
  const { token, role } = await requireSession();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const { resultado } = query;
  const list = readProductList(query);
  const product = await catalog.product(id, token);
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <ProductListBackLink href={productListHref(list)} />
          <h1 className="page-title min-w-0 max-w-3xl break-words">
            {product.upcDescription}
          </h1>
        </div>
        {role === "ADMIN" && (
          <div className="flex flex-wrap gap-3">
            <Link
              className="button primary"
              href={`/productos/${product.id}/editar`}
            >
              Editar
            </Link>
            <DeleteProduct
              id={product.id}
              description={product.upcDescription}
              list={list}
            />
          </div>
        )}
      </header>
      {(resultado === "creado" || resultado === "editado") && (
        <div className="mt-5">
          <Notice success>
            {resultado === "creado"
              ? "Producto creado correctamente."
              : "Cambios guardados correctamente."}
          </Notice>
        </div>
      )}
      <section className="panel mt-6 p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Clasificación</h2>
        <dl className="mt-5 grid gap-6 sm:grid-cols-3">
          <div>
            <dt>Código UPC</dt>
            <dd className="font-mono">{product.upcCode}</dd>
          </div>
          <div>
            <dt>Categoría</dt>
            <dd>{product.categoryCode}</dd>
          </div>
          <div>
            <dt>Subcategoría</dt>
            <dd>{product.subCategoryCode}</dd>
          </div>
        </dl>
      </section>
      <section className="panel mt-5 p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Auditoría</h2>
        <dl className="mt-5 grid gap-6 sm:grid-cols-2">
          <div>
            <dt>Alta (UTC)</dt>
            <dd>
              <time dateTime={product.dateAdded}>
                {formatDate(product.dateAdded)}
              </time>
            </dd>
          </div>
          <div>
            <dt>Modificación (UTC)</dt>
            <dd>
              <time dateTime={product.updatedDate}>
                {formatDate(product.updatedDate)}
              </time>
            </dd>
          </div>
          <div>
            <dt>Creado por</dt>
            <dd className="break-words">{product.addedBy}</dd>
          </div>
          <div>
            <dt>Modificado por</dt>
            <dd className="break-words">{product.modifiedBy}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}
