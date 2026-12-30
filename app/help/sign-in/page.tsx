import { renderGuide } from "@/lib/help";

export const metadata = { title: "Signing in for the first time | NLEC Room Bookings" };

export default function FirstSignInPage() {
  // Content is our own Markdown from content/help/, not user input.
  return <div dangerouslySetInnerHTML={{ __html: renderGuide("first-sign-in") }} />;
}
