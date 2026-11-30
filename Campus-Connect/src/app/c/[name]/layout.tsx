import type { Metadata } from 'next';

type Props = {
  params: Promise<{ name: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params;
  return {
    title: `c/${name} - AlfaGids`,
  }
}

export default function CircleLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
