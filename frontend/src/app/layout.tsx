import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { FloatingAIAssistant } from '@/components/ai/FloatingAIAssistant';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SitePreferencesProvider } from '@/components/preferences/SitePreferencesProvider';

import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Practicuma Travel',
  description: 'Платформа туризма Кыргызстана: контент, туры, карта и бронирование в одном интерфейсе.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="bg-background font-body text-slate-700 antialiased transition-colors duration-300 dark:bg-slate-950 dark:text-slate-200">
        <SitePreferencesProvider>
          <AuthProvider>
            <Navbar />
            <div className="min-h-screen pt-20">{children}</div>
            <Footer />
            <FloatingAIAssistant />
          </AuthProvider>
        </SitePreferencesProvider>
      </body>
    </html>
  );
}
