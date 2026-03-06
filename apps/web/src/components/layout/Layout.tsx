// ═══════════════════════════════════════════════════════════════
// Layout — App Shell
// ═══════════════════════════════════════════════════════════════

'use client';

import React from 'react';
import { Header } from './Header';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      {/* Ambient gradient orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] rounded-full animate-ambient"
          style={{ background: 'radial-gradient(circle, rgba(124,92,252,0.08) 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-[-200px] right-[-100px] w-[700px] h-[700px] rounded-full animate-ambient"
          style={{ background: 'radial-gradient(circle, rgba(92,239,214,0.05) 0%, transparent 70%)', animationDelay: '4s' }}
        />
        <div
          className="absolute top-[40%] right-[20%] w-[500px] h-[500px] rounded-full animate-ambient"
          style={{ background: 'radial-gradient(circle, rgba(109,159,255,0.06) 0%, transparent 70%)', animationDelay: '2s' }}
        />
      </div>

      <div className="relative z-10">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {children}
        </main>
        <footer className="border-t border-white/5 py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-white/30">
              <span>DCC Yield Aggregator v0.1.0</span>
              <div className="flex items-center gap-2">
                <span className="status-dot-live" />
                <span className="text-white/40">Operational</span>
              </div>
              <div className="flex space-x-4">
                <a href="https://github.com/dcc-aggregator" className="hover:text-white/60 transition-colors">
                  GitHub
                </a>
                <a href="/docs" className="hover:text-white/60 transition-colors">
                  Docs
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
