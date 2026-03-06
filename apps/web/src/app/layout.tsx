// ═══════════════════════════════════════════════════════════════
// Root Layout — Next.js App Router
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import type { Metadata } from 'next';
import { Layout } from '@/components/layout/Layout';
import { Providers } from './providers';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'DCC Yield Aggregator',
  description:
    'Automated yield vaults on DecentralChain — deposit once, earn optimized DeFi yield with battle-tested strategies.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#0a0a0f] text-white antialiased min-h-screen font-sans">
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  );
}
