import type { ReactNode } from "react";
import AdminNavWrapper from "./AdminNavWrapper";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminNavWrapper>{children}</AdminNavWrapper>;
}





