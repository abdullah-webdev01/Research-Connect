import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import prisma from "./prisma";
import bcrypt from "bcryptjs";

export async function getSession() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("admin_session")?.value;

  if (!sessionId) {
    return null;
  }

  // In a real app, you'd verify the session in a sessions table
  // For simplicity, we'll just check if the cookie exists and is valid
  return sessionId;
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return { error: "Incorrect email or password. Please try again." };
  }

  if (user.role !== "ADMIN") {
    return { error: "Access denied. Admin privileges required." };
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return { error: "Incorrect email or password. Please try again." };
  }

  // Create session (in production, use a proper session store)
  const cookieStore = await cookies();
  cookieStore.set("admin_session", user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return { success: true, user };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  redirect("/admin/login");
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session },
    select: { id: true, email: true, role: true },
  });

  return user;
}

