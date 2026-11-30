import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Communities - AlfaGids',
  description: 'Find and join learning communities across Alfa-college.',
};

export default function CommunitiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
