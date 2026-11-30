'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowDownRight, GraduationCap, Users, Compass, Github, Orbit } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from '@/hooks/use-auth';
import { GoogleIcon } from '@/components/icons';


export default function Home() {
  const { user, signInWithGoogle, signInWithGitHub } = useAuth();

  const features = [
    {
      icon: <GraduationCap className="h-10 w-10 text-primary" />,
      title: 'Exclusive to Students',
      description: 'Sign up to join a verified community of college students from your campus and beyond.',
    },
    {
      icon: <Compass className="h-10 w-10 text-primary" />,
      title: 'Discover Nearby Peers',
      description: 'Find and connect with students who share your interests, major, or are just around the corner.',
    },
    {
      icon: <Users className="h-10 w-10 text-primary" />,
      title: 'Vibrant Campus Feed',
      description: 'Stay updated with a campus-specific feed for posts, events, and announcements. Share your moments!',
    },
  ];

  return (
    <div className="landing-page relative flex min-h-screen flex-col overflow-hidden">
      <div className="landing-noise pointer-events-none absolute inset-0" />
      <main className="relative z-10 flex-1">
        <section className="relative w-full px-4 pb-20 pt-16 md:px-8 md:pb-28 md:pt-24 lg:px-12 lg:pt-28">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-3xl">
              <div className="relative z-20 flex flex-col items-start justify-center space-y-7">
                <div className="landing-eyebrow">
                  <span className="landing-eyebrow-dot" />
                  <span>AlfaGids / 001</span>
                  <span className="ml-auto">Alfa-college community</span>
                </div>
                <h1 className="landing-title font-headline">
                  Find your <span>people.</span>
                </h1>
                <p className="max-w-lg text-base leading-7 text-white/65 md:text-lg">
                  A trusted place for Alfa-college students to find their people, share ideas, and take the next step in their careers.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  {user ? (
                      <Button asChild size="lg" className="landing-button landing-button-primary">
                        <Link href="/feed">Go to Feed</Link>
                      </Button>
                    ) : (
                      <Sheet>
                        <SheetTrigger asChild>
                          <Button size="lg" className="landing-button landing-button-primary">Join AlfaGids <ArrowDownRight className="ml-2 h-4 w-4" /></Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="rounded-t-lg data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-[100%] data-[state=open]:duration-500 ease-out">
                          <SheetHeader className="text-center">
                            <SheetTitle>Join AlfaGids</SheetTitle>
                            <SheetDescription>
                              Sign in or create an account to connect with your campus.
                            </SheetDescription>
                          </SheetHeader>
                          <div className="flex flex-col gap-4 p-4 items-center">
                            <Button onClick={signInWithGoogle} variant="outline" className="w-full max-w-xs">
                              <GoogleIcon className="mr-2 h-4 w-4" />
                              Sign in with Google
                            </Button>
                            <Button onClick={signInWithGitHub} className="w-full max-w-xs">
                              <Github className="mr-2 h-4 w-4" />
                              Sign in with GitHub
                            </Button>
                          </div>
                        </SheetContent>
                      </Sheet>
                  )}
                  <Button asChild size="lg" variant="outline" className="landing-button landing-button-ghost">
                    <Link href="/feed">Explore the feed <ArrowDownRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                </div>
                <div className="flex items-center gap-3 pt-7 text-[10px] uppercase tracking-[0.2em] text-white/40">
                  <Orbit className="h-4 w-4 text-violet-300" />
                  <span>Real people · shared learning · new opportunities</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="landing-features w-full py-20 md:py-28">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <h2 className="text-3xl font-bold tracking-tight font-headline sm:text-4xl">
                Features Built for Students
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Everything you need to feel more connected on campus.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {features.map((feature, index) => (
                <div key={index} className="flex flex-col items-center space-y-4 text-center">
                  <div className="rounded-full bg-background p-4 shadow-md">
                    {feature.icon}
                  </div>
                  <h3 className="text-2xl font-bold font-headline">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="container mx-auto flex items-center justify-between px-4 py-6 md:px-6">
          <p className="text-sm text-muted-foreground">&copy; 2026 AlfaGids · Alfa-college</p>
          <div className="flex items-center gap-4">
            <Link href="/contribute" className="text-sm hover:text-primary">
              Contribute
            </Link>
            <Link href="#" className="text-sm hover:text-primary">
              Privacy
            </Link>
            <Link href="#" className="text-sm hover:text-primary">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
