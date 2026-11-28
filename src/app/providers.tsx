'use client';

import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { DemoProvider } from '@/data/demo-context';

export function Providers({ children }: { children: ReactNode }) {
  return <DemoProvider>{children}<Toaster position="top-right" richColors /></DemoProvider>;
}
