import { redirect } from "next/navigation";
import { getRole } from "@/lib/role";
import { renderGuide } from "@/lib/help";
import HelpShell from "@/app/help/HelpShell";

export const metadata = { title: "Admin guide | NLEC Room Bookings" };

// Admins only. proxy.ts already requires a login for /admin/*; this also checks the
// role, so guests and viewers are sent back to the schedule.
// It reads the cookie, so it renders per request; next.config.ts adds content/help
// to this route's file trace so the Markdown is deployed with it.
export default async function AdminGuidePage() {
  if ((await getRole()) !== "admin") redirect("/");
  return (
    <HelpShell
      links={[
        { href: "/admin", label: "← Admin Panel" },
        { href: "/help", label: "Booking guide" },
        { href: "/", label: "Schedule", primary: true },
      ]}
    >
      {/* Content is our own Markdown from content/help/, not user input. */}
      <div dangerouslySetInnerHTML={{ __html: renderGuide("admin-guide") }} />
    </HelpShell>
  );
}
