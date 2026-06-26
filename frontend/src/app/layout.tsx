import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "RITUAL LENDING",
  description: "Single-asset RITUAL lending & borrowing on Ritual Chain",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          {/* Pixel grid scanline overlay */}
          <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03]"
            style={{
              backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
            }}
          />
          {children}
        </Providers>
      </body>
    </html>
  );
}
