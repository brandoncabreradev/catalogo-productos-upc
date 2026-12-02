"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { saveProduct } from "@/lib/actions";
import type { CategoryOption, Product } from "@/lib/catalog-types";
import type { readProductList } from "@/lib/product-list";
import { Notice } from "./notice";

export function ProductForm({
  categories,
  product,
  cancelHref,
  list,
}: {
  categories: CategoryOption[];
  product?: Product;
  cancelHref: string;
  list: ReturnType<typeof readProductList>;
}) {
  const [state, action, pending] = useActionState(
    saveProduct.bind(null, product ? String(product.id) : null, list),
    {},
  );
  const [upc, setUpc] = useState(product?.upcCode ?? "");
  const [description, setDescription] = useState(product?.upcDescription ?? "");
  const [category, setCategory] = useState(product?.categoryCode ?? "");
  const [subcategory, setSubcategory] = useState(
    product?.subCategoryCode ?? "",
  );
  const subcategories =
    categories.find((item) => item.code === category)?.subcategories ?? [];
  return (
    <form action={action} className="panel mt-6 max-w-3xl p-5 sm:p-8">
      <fieldset disabled={pending} className="grid gap-6 sm:grid-cols-2">
        <label className="field sm:col-span-2">
          Descripción
          <textarea
            name="upcDescription"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            rows={3}
          />
        </label>
        <label className="field">
          Código UPC
          <input
            name="upcCode"
            inputMode="numeric"
            pattern="[0-9]{12}"
            maxLength={12}
            minLength={12}
            required
            value={upc}
            onChange={(event) => setUpc(event.target.value)}
            aria-invalid={state.field === "upcCode" || undefined}
            aria-describedby="upc-hint"
          />
          <span id="upc-hint" className="text-sm font-normal text-slate-500">
            12 dígitos, incluidos los ceros iniciales.
          </span>
        </label>
        <div className="hidden sm:block" aria-hidden="true" />
        <label className="field">
          Categoría
          <select
            name="categoryCode"
            required
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setSubcategory("");
            }}
          >
            <option value="">Selecciona una categoría</option>
            {categories.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name ? `${item.name} (${item.code})` : item.code}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Subcategoría
          <select
            name="subCategoryCode"
            required
            disabled={!subcategories.length}
            value={subcategory}
            onChange={(event) => setSubcategory(event.target.value)}
          >
            <option value="">
              {category
                ? "Selecciona una subcategoría"
                : "Selecciona primero una categoría"}
            </option>
            {subcategories.map((item) => (
              <option key={item.code} value={item.code}>
                {item.code}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
      {state.message && (
        <div className="mt-5">
          <Notice>{state.message}</Notice>
        </div>
      )}
      <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
        <Link
          className="button secondary"
          href={cancelHref}
        >
          Cancelar
        </Link>
        <button className="button primary" disabled={pending}>
          {pending
            ? "Guardando…"
            : product
              ? "Guardar cambios"
              : "Crear producto"}
        </button>
      </div>
    </form>
  );
}
