import Link from "next/link";
import { ProductForm } from "@/components/product-form";
import { catalog } from "@/lib/catalog";
import { requireSession } from "@/lib/session";

export default async function EditProduct({
  params,
}: PageProps<"/productos/[id]/editar">) {
  const { token } = await requireSession(true);
  const { id } = await params;
  const [product, categories] = await Promise.all([
    catalog.product(id, token),
    catalog.options(token),
  ]);
  return (
    <>
      <Link className="back-link" href={`/productos/${product.id}`}>
        Detalle del producto
      </Link>
      <h1 className="page-title mt-3">Editar producto</h1>
      <ProductForm categories={categories} product={product} />
    </>
  );
}
