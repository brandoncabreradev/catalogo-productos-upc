import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const cookieName = "catalogo_upc_session";

function claims(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || parts.some((part) => !part)) return null;
    const { role, exp } = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8"),
    ) as Record<string, unknown>;
    if (
      (role !== "ADMIN" && role !== "MANAGER") ||
      typeof exp !== "number" ||
      !Number.isSafeInteger(exp)
    )
      return null;
    return { role, exp } as const;
  } catch {
    return null;
  }
}

export async function requireSession(admin = false) {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) redirect("/login");
  const session = claims(token);
  if (!session || session.exp <= Date.now() / 1000)
    redirect("/login?sesion=expirada");
  // The API validates the JWT signature and authorizes every catalog request.
  if (admin && session.role !== "ADMIN") redirect("/sin-permiso");
  return { token, role: session.role };
}

export async function saveSession(token: string) {
  const session = claims(token);
  if (!session || session.exp <= Date.now() / 1000) return false;
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.exp * 1000),
  });
  return true;
}

export async function clearSession() {
  (await cookies()).delete(cookieName);
}
