"use server";

import { redirect } from "next/navigation";
import { api, ApiError } from "./api";
import type { ActionState, Product, ProductInput } from "./catalog-types";
import { productListHref, readProductList } from "./product-list";
import { clearSession, requireSession, saveSession } from "./session";

export async function login(
  _previous: ActionState,
  form: FormData,
): Promise<ActionState> {
  const username = String(form.get("username") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!username || !password)
    return { message: "Ingresa tu usuario y contraseña." };
  try {
    const { accessToken } = await api<{ accessToken: string }>("/auth/login", {
      method: "POST",
      body: { username, password },
    });
    if (!(await saveSession(accessToken)))
      return { message: "El servidor devolvió una sesión inválida." };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401)
      return { message: "Usuario o contraseña incorrectos." };
    return {
      message:
        error instanceof ApiError && error.status !== 400
          ? error.message
          : "Revisa tu usuario y contraseña.",
    };
  }
  redirect("/productos");
}

export async function logout() {
  await clearSession();
  redirect("/login");
}

function productId(value: string): boolean {
  return (
    /^[0-9]+$/.test(value) && Number(value) > 0 && Number(value) <= 2147483647
  );
}

async function mutationError(error: unknown): Promise<ActionState> {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      await clearSession();
      redirect("/login?sesion=expirada");
    }
    if (error.status === 403) redirect("/sin-permiso");
    return {
      message: error.message,
      ...(error.status === 409 ? { field: "upcCode" as const } : {}),
    };
  }
  return { message: "No se pudo completar la operación." };
}

export async function saveProduct(
  id: string | null,
  _previous: ActionState,
  form: FormData,
): Promise<ActionState> {
  const { token } = await requireSession(true);
  if (id !== null && !productId(id))
    return { message: "El producto solicitado no es válido." };
  const input: ProductInput = {
    upcCode: String(form.get("upcCode") ?? ""),
    upcDescription: String(form.get("upcDescription") ?? "").trim(),
    categoryCode: String(form.get("categoryCode") ?? ""),
    subCategoryCode: String(form.get("subCategoryCode") ?? ""),
  };
  if (!/^[0-9]{12}$/.test(input.upcCode) || input.upcCode.length !== 12) {
    return {
      message: "El UPC debe contener exactamente 12 dígitos.",
      field: "upcCode",
    };
  }
  if (!input.upcDescription || !input.categoryCode || !input.subCategoryCode) {
    return {
      message: "Completa la descripción, la categoría y la subcategoría.",
    };
  }
  let product: Product;
  try {
    product = await api<Product>(
      id === null ? "/products" : `/products/${id}`,
      {
        token,
        body: input,
        method: id === null ? "POST" : "PUT",
      },
    );
  } catch (error) {
    return mutationError(error);
  }
  redirect(
    `/productos/${product.id}?resultado=${id === null ? "creado" : "editado"}`,
  );
}

export async function deleteProduct(
  id: string,
  list: ReturnType<typeof readProductList>,
): Promise<ActionState> {
  const { token } = await requireSession(true);
  if (!productId(id))
    return { message: "El producto solicitado no es válido." };
  try {
    await api<void>(`/products/${id}`, { token, method: "DELETE" });
  } catch (error) {
    return mutationError(error);
  }
  redirect(productListHref(list, "/productos", "eliminado"));
}
