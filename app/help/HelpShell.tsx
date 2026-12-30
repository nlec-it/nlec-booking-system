import Link from "next/link";
import "./help.css";

const NAVY = "#003462";
const TEAL_DARK = "#088a97";

export type HelpLink = { href: string; label: string; primary?: boolean };

// Shared frame for the guides: the public /help pages and the admin-only /admin/help.
export default function HelpShell({ links, children }: { links: HelpLink[]; children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: "#f4f7f7", fontFamily: "var(--font-montserrat), sans-serif" }}>
      <header style={{ background: TEAL_DARK }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/" className="flex items-center gap-2 mr-auto">
            {/* eslint-disable-next-line @next/next/no-img-element -- same plain <img> as the rest of the app */}
            <img src="/nlec-logo-reverse.png" alt="NLEC" className="h-8 object-contain" />
            <span className="text-white text-sm font-semibold">Help</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-2 text-xs font-medium">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="px-3 py-1 rounded hover:opacity-80"
                style={l.primary ? { background: "#66c6bb", color: NAVY } : { background: "rgba(255,255,255,0.15)", color: "white" }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-10">
        <article className="help-content bg-white rounded-xl shadow-sm px-5 py-6 sm:px-10 sm:py-8">{children}</article>
      </main>
    </div>
  );
}
