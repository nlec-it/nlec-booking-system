import { renderGuide } from "@/lib/help";

export const metadata = { title: "Admin guide | NLEC Room Bookings" };

// Public like the booking guide: it explains the admin screens but grants nothing,
// and new admins need it before their first sign-in.
export default function AdminGuidePage() {
  // Content is our own Markdown from content/help/, not user input.
  return <div dangerouslySetInnerHTML={{ __html: renderGuide("admin-guide") }} />;
}
