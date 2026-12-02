import { notFound, redirect } from "next/navigation";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(
  path: string,
  {
    token,
    body,
    method = "GET",
  }: { token?: string; body?: object; method?: string } = {},
): Promise<T> {
  let response: Response;
  try {
    const base = process.env.API_BASE_URL ?? "http://localhost:3000";
    response = await fetch(`${base.replace(/\/+$/, "")}${path}`, {
      method,
      cache: "no-store",
      redirect: "error",
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      503,
      "No se pudo conectar con el servidor. Intenta nuevamente.",
    );
  }
  if (!response.ok) {
    const messages: Record<number, string> = {
      400: "Revisa los campos y la clasificación seleccionada.",
      401: "La sesión terminó. Inicia sesión nuevamente.",
      403: "Tu cuenta no tiene permiso para realizar esta operación.",
      404: "El registro solicitado ya no está disponible.",
      409: "Ya existe un producto con ese UPC.",
    };
    throw new ApiError(
      response.status,
      messages[response.status] ?? "No se pudo completar la operación.",
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function readCatalog<T>(path: string, token: string): Promise<T> {
  try {
    return await api<T>(path, { token });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) redirect("/login?sesion=expirada");
      if (error.status === 403) redirect("/sin-permiso");
      if (error.status === 404) notFound();
    }
    throw error;
  }
}
