import type { ReactNode } from 'react';
import { Shell, metaFor } from '@/components/Shell';
import { en } from '@/content/en';

export { viewport } from '@/components/Shell';
export const metadata = metaFor(en, 'en');

export default function Layout({ children }: { children: ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}
