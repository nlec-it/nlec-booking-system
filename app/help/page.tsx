import { renderGuide } from "@/lib/help";

export const metadata = { title: "How to book a room | NLEC Room Bookings" };

export default function UserGuidePage() {
  // Content is our own Markdown from content/help/, not user input.
  return <div dangerouslySetInnerHTML={{ __html: renderGuide("user-guide") }} />;
}
