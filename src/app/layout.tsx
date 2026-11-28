import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { Providers } from './providers';
import '@/styles.css';

const display = Cormorant_Garamond({ subsets: ['latin', 'latin-ext'], variable: '--font-display' });
const sans = Manrope({ subsets: ['latin', 'latin-ext'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: { default: 'Çırağan Wedding & Events', template: '%s | Çırağan' },
  description: 'Çırağan Düğün Salonu — zarif kutlamalar, unutulmaz anlar.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="tr" className={`${display.variable} ${sans.variable}`}><body><Providers>{children}</Providers></body></html>;
}
