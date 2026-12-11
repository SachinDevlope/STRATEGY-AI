import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display",
  display: "swap",
});


export const metadata: Metadata = {
  title: "Strategy-AI — Free AI Resume Builder & Live AI Mock Interview",
  description:
    "Build ATS-friendly resumes, tailor them to any job description, and practice with a live AI mock interviewer that asks role-specific questions and follows up in real time.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${interTight.variable}`}
    >
      <head>
        {/* Root layout covers every page, so the custom-font warning doesn't apply.
            display=block is right for an icon font: it hides icon names shown
            as plain text while the font loads. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font, @next/next/google-font-display */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-background text-on-surface font-body-md antialiased min-h-screen flex flex-col relative overflow-x-hidden selection:bg-mint-line selection:text-ink"
      >
        {children}
      </body>
    </html>
  );
}
