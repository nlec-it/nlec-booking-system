import { getRole } from "@/lib/role";
import ClientWrapper from "./components/ClientWrapper";

export default async function Home() {
  const role = (await getRole()) ?? "viewer";
  return <ClientWrapper role={role} isAuthenticated={true} />;
}
