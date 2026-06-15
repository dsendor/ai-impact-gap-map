import type { Metadata } from "next";
import { Instrument_Serif, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { data } from "@/lib/data";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  weight: "400",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Gap Map Platform",
  description:
    "A multi-map, evidence-rated atlas of AI theories of change — where resources would create the most good.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${dmSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Nav maps={data.maps} />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border px-5 py-4 text-xs text-muted">
          <div className="mx-auto max-w-7xl">
            Gap Map Platform · {data.meta.tocCount} theories of change ·{" "}
            {data.meta.claimCount} causal claims · {data.meta.sourceCount} sources ·
            preview build {data.meta.exportedAt.slice(0, 10)} · all aggregate figures
            are ranges under AI-set weights pending review
          </div>
        </footer>
      </body>
    </html>
  );
}
