"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, adminToken, isAdmin, passwordMatches } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { STATUSES, type LeadStatus } from "@/lib/lead-status";

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing a little
    redirect("/admin?error=1");
  }
  (await cookies()).set(ADMIN_COOKIE, adminToken()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: ADMIN_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}

export async function updateStatus(id: string, status: string) {
  if (!(await isAdmin())) return { ok: false };
  if (!STATUSES.includes(status as LeadStatus)) return { ok: false };
  const { count } = await db().lead.updateMany({ where: { id }, data: { status } });
  revalidatePath("/admin");
  return { ok: count === 1 };
}

export async function deleteLead(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  await db().lead.deleteMany({ where: { id: String(formData.get("id")) } });
  revalidatePath("/admin");
}
