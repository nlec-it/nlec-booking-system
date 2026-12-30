import Link from "next/link";
import "./help.css";

const NAVY = "#003462";
const TEAL_DARK = "#088a97";

export const metadata = { title: "Help | NLEC Room Bookings" };

// Public (no login needed, see proxy.ts) so people can read it before signing in.
export default function HelpLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: "#f4f7f7", fontFamily: "var(--font-montserrat), sans-serif" }}>
      <header style={{ background: TEAL_DARK }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/" className="flex items-center gap-2 mr-auto">
            {/* eslint-disable-next-line @next/next/no-img-element -- same plain <img> as the rest of the app */}
            <img src="/nlec-logo-reverse.png" alt="NLEC" className="h-8 object-contain" />
            <span className="text-white text-sm font-semibold">Help</span>
          </Link>
          <nav className="flex items-center gap-2 text-xs font-medium">
            <Link href="/help/sign-in" className="px-3 py-1 rounded text-white hover:opacity-80" style={{ background: "rgba(255,255,255,0.15)" }}>
              First sign-in
            </Link>
            <Link href="/help" className="px-3 py-1 rounded text-white hover:opacity-80" style={{ background: "rgba(255,255,255,0.15)" }}>
              Booking guide
            </Link>
            <Link href="/help/admin" className="px-3 py-1 rounded text-white hover:opacity-80" style={{ background: "rgba(255,255,255,0.15)" }}>
              Admin guide
            </Link>
            <Link href="/" className="px-3 py-1 rounded hover:opacity-80" style={{ background: "#66c6bb", color: NAVY }}>
              Go to bookings
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-10">
        <article className="help-content bg-white rounded-xl shadow-sm px-5 py-6 sm:px-10 sm:py-8">{children}</article>
      </main>
    </div>
  );
}
