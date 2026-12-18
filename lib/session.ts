import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { env } from "./env";
import { db } from "./db";

const MANAGER_COOKIE = "fp_mgr";
const ADMIN_COOKIE = "fp_adm";
const MANAGER_DAYS = 30;
const ADMIN_HOURS = 12;

type Claims = { sub: string; role: "manager" | "admin"; v: number };

const key = () => new TextEncoder().encode(env.sessionSecret());

async function sign(c: Claims, maxAgeSec: number) {
  return new SignJWT({ role: c.role, v: c.v })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(c.sub)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + maxAgeSec)
    .sign(key());
}

async function read(cookieName: string, role: Claims["role"]): Promise<Claims | null> {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.role !== role || typeof payload.sub !== "string") return null;
    return { sub: payload.sub, role, v: Number(payload.v) || 0 };
  } catch {
    return null;
  }
}

async function setCookie(name: string, value: string, maxAgeSec: number) {
  const jar = await cookies();
  jar.set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSec,
  });
}

// ---------- Managers ----------

export type Manager = { id: string; name: string; phone: string; session_version: number };

export async function startManagerSession(m: { id: string; session_version: number }) {
  const age = MANAGER_DAYS * 86400;
  await setCookie(MANAGER_COOKIE, await sign({ sub: m.id, role: "manager", v: m.session_version }, age), age);
}

/** The signed-in manager, or null. Checks the database so a password reset or block signs them out. */
export async function currentManager(): Promise<Manager | null> {
  const c = await read(MANAGER_COOKIE, "manager");
  if (!c) return null;
  const { data } = await db()
    .from("managers")
    .select("id,name,phone,session_version,disabled")
    .eq("id", c.sub)
    .maybeSingle();
  if (!data || data.disabled || data.session_version !== c.v) return null;
  return { id: data.id, name: data.name, phone: data.phone, session_version: data.session_version };
}

export async function requireManager(): Promise<Manager> {
  const m = await currentManager();
  if (!m) redirect("/owner/login");
  return m;
}

export async function endManagerSession() {
  (await cookies()).delete(MANAGER_COOKIE);
}

// ---------- Admin ----------

export async function startAdminSession() {
  const age = ADMIN_HOURS * 3600;
  await setCookie(ADMIN_COOKIE, await sign({ sub: "admin", role: "admin", v: 1 }, age), age);
}

export async function isAdmin(): Promise<boolean> {
  return (await read(ADMIN_COOKIE, "admin")) !== null;
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function endAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}
