"use client";
import { useActionState, useId, useRef } from "react";
import { deleteProduct } from "@/lib/actions";
import type { readProductList } from "@/lib/product-list";
import { Notice } from "./notice";
import { ProductActionIcon, productActionClass } from "./product-action-icon";

export function DeleteProduct({
  id,
  description,
  list,
  iconOnly = false,
}: {
  id: number;
  description: string;
  list: ReturnType<typeof readProductList>;
  iconOnly?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const [state, action, pending] = useActionState(
    deleteProduct.bind(null, String(id), list),
    {},
  );
  return (
    <>
      <button
        type="button"
        className={
          iconOnly
            ? `${productActionClass} text-red-700 hover:bg-red-50 focus-visible:outline-red-700`
            : "button danger-outline"
        }
        aria-label={iconOnly ? "Eliminar producto" : undefined}
        title={iconOnly ? "Eliminar producto" : undefined}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {iconOnly ? <ProductActionIcon action="delete" /> : "Eliminar"}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={dialogTitle}
        className="panel m-auto w-[calc(100%-2rem)] max-w-lg p-6 backdrop:bg-slate-950/55"
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <h2 id={dialogTitle} className="text-xl font-semibold">
          Eliminar producto
        </h2>
        <p className="my-4 text-slate-600">
          ¿Quieres eliminar <strong>{description}</strong> del catálogo?
        </p>
        {state.message && <Notice>{state.message}</Notice>}
        <form className="mt-6 flex flex-wrap justify-end gap-3" action={action}>
          <button
            type="button"
            autoFocus
            className="button secondary"
            disabled={pending}
            onClick={() => dialog.current?.close()}
          >
            Cancelar
          </button>
          <button className="button danger" disabled={pending}>
            {pending ? "Eliminando…" : "Eliminar producto"}
          </button>
        </form>
      </dialog>
    </>
  );
}
