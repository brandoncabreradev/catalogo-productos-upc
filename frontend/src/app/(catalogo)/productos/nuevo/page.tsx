import Link from "next/link";
import { ProductForm } from "@/components/product-form";
import { catalog } from "@/lib/catalog";
import { requireSession } from "@/lib/session";

export default async function NewProduct() {
  const { token } = await requireSession(true);
  const categories = await catalog.options(token);
  return (
    <>
      <Link className="back-link" href="/productos">
        Productos
      </Link>
      <h1 className="page-title mt-3">Nuevo producto</h1>
      <ProductForm categories={categories} />
    </>
  );
}
