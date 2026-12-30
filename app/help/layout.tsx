import HelpShell from "./HelpShell";

export const metadata = { title: "Help | NLEC Room Bookings" };

// Public (no login needed, see proxy.ts) so people can read it before signing in.
// The admin guide is not here: it lives at /admin/help, for signed-in admins only.
export default function HelpLayout({ children }: { children: React.ReactNode }) {
  return (
    <HelpShell
      links={[
        { href: "/help/sign-in", label: "First sign-in" },
        { href: "/help", label: "Booking guide" },
        { href: "/", label: "Go to bookings", primary: true },
      ]}
    >
      {children}
    </HelpShell>
  );
}
