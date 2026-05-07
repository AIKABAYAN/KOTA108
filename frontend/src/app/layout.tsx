import type { Metadata } from "next";
import { Quicksand } from "next/font/google";
import "./globals.css";
import ThemeProviderWrapper from "@/components/providers/ThemeProviderWrapper";
import ReactQueryProvider from "@/components/providers/ReactQueryProvider";

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-quicksand",
});

export const metadata: Metadata = {
  title: "Naraswara - TTS Generator",
  description: "Text-to-Speech Generator using KoTA108",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme');
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const shouldBeDark = theme === 'dark' || (!theme && prefersDark);
                  if (shouldBeDark) {
                    document.documentElement.classList.add('dark');
                    console.log('Script: Dark mode initialized');
                  } else {
                    document.documentElement.classList.remove('dark');
                    console.log('Script: Light mode initialized');
                  }
                } catch (e) {
                  console.error('Theme script error:', e);
                }
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${quicksand.variable} font-sans antialiased bg-primary-lighter dark:bg-gray-900 transition-colors duration-300`}
      >
        <ReactQueryProvider>
          <ThemeProviderWrapper>{children}</ThemeProviderWrapper>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
