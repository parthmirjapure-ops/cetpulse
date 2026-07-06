import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "CETPulse 2027 - MHT-CET Prep Tracker",
  description:
    "Track your MHT-CET 2027 preparation with study logs, spaced repetition (1, 3, 7, 21, 30, 45 days), mock test analytics, syllabus mastery, and phone detox focus.",
  manifest: "/manifest.json",
  keywords: [
    "MHT-CET",
    "2027",
    "preparation",
    "study tracker",
    "spaced repetition",
    "mock tests",
    "COEP",
    "VJTI",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0b0f19",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0b0f19] text-slate-100 antialiased min-h-screen">
        <AuthProvider>{children}</AuthProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(function(reg) {
                    console.log('PWA ServiceWorker registered');
                  }).catch(function(err) {
                    console.log('PWA ServiceWorker registration failed: ', err);
                  });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
