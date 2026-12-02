import { ProductForm } from "@/components/product-form";
import { ProductListBackLink } from "@/components/product-list-back-link";
import { catalog } from "@/lib/catalog";
import { productListHref, readProductList } from "@/lib/product-list";
import { requireSession } from "@/lib/session";

export default async function NewProduct({
  searchParams,
}: PageProps<"/productos/nuevo">) {
  const { token } = await requireSession(true);
  const [categories, params] = await Promise.all([
    catalog.options(token),
    searchParams,
  ]);
  const list = readProductList(params);
  const backHref = productListHref(list);
  return (
    <>
      <header className="flex items-center gap-3">
        <ProductListBackLink href={backHref} />
        <h1 className="page-title">Nuevo producto</h1>
      </header>
      <ProductForm categories={categories} cancelHref={backHref} list={list} />
    </>
  );
}
