// Root layout — FlareSwap
import type { Metadata } from 'next';
import { Exo_2, DM_Mono } from 'next/font/google';
import { Providers } from './providers';
import { Toaster } from 'react-hot-toast';
import { NavigationProgress } from '@/components/NavigationProgress';
import './globals.css';

const exo2 = Exo_2({
  subsets: ['latin'],
  variable: '--font-exo',
  weight: ['400', '600', '700', '800'],
});

const dmMono = DM_Mono({
  subsets: ['latin'],
  variable: '--font-dm-mono',
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: 'FlareSwap — DeFi Terminal',
  description: 'Trade tokens and NFTs on the most powerful on-chain DEX.',
  keywords: ['DeFi', 'DEX', 'NFT', 'Ethereum', 'AMM'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${exo2.variable} ${dmMono.variable}`}>
      <body>
        <Providers>
          <NavigationProgress />
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#141414',
                color: '#f5f5f5',
                border: '1px solid #2a2a2a',
                borderLeft: '3px solid #f97316',
                borderRadius: '4px',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '12px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#141414' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#141414' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
