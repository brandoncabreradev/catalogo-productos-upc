import Link from "next/link";
import { ProductForm } from "@/components/product-form";
import { catalog } from "@/lib/catalog";
import { productListHref, readProductList } from "@/lib/product-list";
import { requireSession } from "@/lib/session";

export default async function EditProduct({
  params,
  searchParams,
}: PageProps<"/productos/[id]/editar">) {
  const { token } = await requireSession(true);
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const list = readProductList(query);
  const backHref = productListHref(list, `/productos/${id}`);
  const [product, categories] = await Promise.all([
    catalog.product(id, token),
    catalog.options(token),
  ]);
  return (
    <>
      <Link className="back-link" href={backHref}>
        Detalle del producto
      </Link>
      <h1 className="page-title mt-3">Editar producto</h1>
      <ProductForm
        categories={categories}
        product={product}
        cancelHref={backHref}
        list={list}
      />
    </>
  );
}
