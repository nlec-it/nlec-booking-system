import { getRole } from "@/lib/role";
import { redirect } from "next/navigation";
import AdminClient from "./AdminClient";

export default async function AdminPage() {
  if ((await getRole()) !== "admin") redirect("/");
  return <AdminClient />;
}
