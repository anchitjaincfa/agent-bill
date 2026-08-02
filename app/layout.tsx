import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Agent Bill",
    template: "%s | Agent Bill"
  },
  description: "A transparent, fictional insurance-comparison prototype that shows how explicit priorities change the ordering of sample offers.",
  applicationName: "Agent Bill",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true
    }
  }
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#07090d",
  width: "device-width",
  initialScale: 1
};

export default async function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  // Reading request headers opts the route into dynamic rendering, which is
  // required for Next.js to apply the per-request CSP nonce to framework scripts.
  await headers();

  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
