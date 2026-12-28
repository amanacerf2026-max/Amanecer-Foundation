import type { ReactNode } from 'react';
import { Shell, metaFor } from '@/components/Shell';
import { bn } from '@/content/bn';

export { viewport } from '@/components/Shell';
export const metadata = metaFor(bn, 'bn');

export default function Layout({ children }: { children: ReactNode }) {
  return <Shell lang="bn">{children}</Shell>;
}
