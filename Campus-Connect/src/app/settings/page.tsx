'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Moon, Pencil, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  const { dbUser } = useAuth();
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && theme === 'dark';

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <header>
        <p className="text-sm font-medium text-primary">Your account</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-2 text-muted-foreground">Manage your AlfaGids appearance and profile details.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how AlfaGids looks on this device.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {isDark ? <Moon aria-hidden="true" className="h-5 w-5 text-primary" /> : <Sun aria-hidden="true" className="h-5 w-5 text-primary" />}
            <div>
              <p className="font-medium">Theme</p>
              <p className="text-sm text-muted-foreground">{isDark ? 'Dark mode' : 'Light mode'}</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            disabled={!mounted}
            className="rounded-xl"
          >
            Switch to {isDark ? 'light' : 'dark'} mode
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile details</CardTitle>
          <CardDescription>Keep your study and contact information up to date.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">{dbUser?.name || 'AlfaGids member'}</p>
            <p className="text-sm text-muted-foreground">{dbUser?.email || 'No email address available'}</p>
          </div>
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/profile/edit">
              <Pencil className="mr-2 h-4 w-4" />
              Edit profile
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
