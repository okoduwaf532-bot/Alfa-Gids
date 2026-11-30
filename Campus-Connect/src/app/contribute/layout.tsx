import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Contribute - AlfaGids',
    description: 'Help support and grow AlfaGids by contributing code or donating to cover server costs.',
};

export default function ContributeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
