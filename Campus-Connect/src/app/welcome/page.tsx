'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function WelcomePage() {
  return (
    <div className="flex flex-1 items-start justify-center px-2 pt-5 sm:pt-8">
      <Card className="w-full max-w-3xl rounded-3xl border-border bg-card shadow-sm">
        <CardContent className="flex min-h-[17rem] flex-col items-center justify-center px-6 py-10 text-center sm:px-12">
          <Sparkles aria-hidden="true" className="mb-5 h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Welkom bij AlfaGids</h1>
          <p className="mt-3 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
            Vertel ons wie je bent, dan zetten we je profiel klaar.
          </p>
          <Button asChild size="lg" className="mt-7 min-w-32 rounded-xl font-semibold">
            <Link href="/profile/edit">Doorgaan</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
