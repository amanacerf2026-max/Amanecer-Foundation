import type { ReactNode } from 'react';
import { Shell, metaFor } from '@/components/Shell';
import { hi } from '@/content/hi';

export { viewport } from '@/components/Shell';
export const metadata = metaFor(hi, 'hi');

export default function Layout({ children }: { children: ReactNode }) {
  return <Shell lang="hi">{children}</Shell>;
}
