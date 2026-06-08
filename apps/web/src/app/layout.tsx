import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "RustForge — Run a thriving Rust Console server",
    template: "%s · RustForge",
  },
  description:
    "The Discord bot + web dashboard built for Rust Console Edition admins. One-click presets, drag-and-drop kits, VIP systems, analytics, and retention tools for low-pop community servers.",
  applicationName: "RustForge",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "RustForge" },
  keywords: [
    "Rust Console Edition",
    "Discord bot",
    "RCON",
    "server admin",
    "Rust presets",
    "kit builder",
    "low pop server",
  ],
  openGraph: {
    title: "RustForge",
    description:
      "Run a thriving Rust Console Edition server. Presets, kits, VIP, analytics & retention tools.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f0d0b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}

function ServiceWorkerRegister() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `if ('serviceWorker' in navigator) {
          window.addEventListener('load', function () {
            navigator.serviceWorker.register('/sw.js').catch(function () {});
          });
        }`,
      }}
    />
  );
}
