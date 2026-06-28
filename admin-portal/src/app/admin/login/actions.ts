"use server";

import { login } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function loginAction(
  prevState: { error?: string } | null,
  formData: FormData | null
): Promise<{ error?: string } | null> {
  if (!formData) {
    return { error: "Form data is required" };
  }

  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "").trim();

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const result = await login(email, password);

  if (result.error) {
    return { error: result.error };
  }

  // Redirect throws an error that Next.js catches
  redirect("/admin");
}

