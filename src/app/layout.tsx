import type { Metadata, Viewport } from "next";
import { E_E_A_T_GlobalShieldFooter } from "@/components/EeatFooter";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "US 1099 Independent Contractor Invoice Engine | Local Ledger",
  description:
    "Client-side US contractor invoice builder with live SE tax holdback modeling, clipboard ledger export, and print-ready corporate invoices.",
  icons: {
    icon: [{ url: "/brand/logo-mark.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/logo-mark.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="flex min-h-full flex-col overflow-x-hidden bg-[#0b0f19] text-[#f1f5f9] antialiased">
        {children}
        <div className="no-print">
          <E_E_A_T_GlobalShieldFooter />
        </div>
      </body>
    </html>
  );
}
