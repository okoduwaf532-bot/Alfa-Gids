import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Search - AlfaGids',
    description: 'Search for students and communities on AlfaGids.',
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
