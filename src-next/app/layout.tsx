import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { SupabaseProvider } from '@/providers/supabase-provider';
import { ThemeProvider } from '@/components/theme-provider';

const geistSans = Inter({
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Next.js 15 Template',
  description: 'The official Titanom template for Next.js (15) projects',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <SupabaseProvider>
            {children}
          </SupabaseProvider>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
