// ═══════════════════════════════════════════════════════════════
// Page — Portfolio /portfolio
// ═══════════════════════════════════════════════════════════════

'use client';

import React from 'react';
import { PortfolioView } from '@/components/portfolio/PortfolioView';

export default function PortfolioPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 gradient-text">Your Portfolio</h1>
      <PortfolioView />
    </div>
  );
}
