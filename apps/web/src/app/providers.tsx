// ═══════════════════════════════════════════════════════════════
// Providers — React Query + global state wrappers
// ═══════════════════════════════════════════════════════════════

'use client';

import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DepositModal } from '@/components/vault/DepositModal';
import { WithdrawModal } from '@/components/vault/WithdrawModal';
import { TransactionToast } from '@/components/common/TransactionToast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchInterval: 60_000,
      retry: 2,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <DepositModal />
      <WithdrawModal />
      <TransactionToast />
    </QueryClientProvider>
  );
}
