'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  Home,
  Menu,
  MessageSquare,
  Moon,
  PenLine,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  UserRound,
  Users,
  CircleHelp,
  X,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const navigation = [
  {
    label: 'Community',
    links: [
      { href: '/feed', label: 'Feed', icon: Home },
      { href: '/communities', label: 'Communities', icon: Users },
      { href: '/doubts', label: 'Ask a question', icon: CircleHelp },
    ],
  },
  {
    label: 'Network',
    links: [
      { href: '/friends', label: 'My network', icon: Users },
      { href: '/messages', label: 'Messages', icon: MessageSquare },
      { href: '/search', label: 'Search', icon: Search },
    ],
  },
  {
    label: 'Opportunities',
    links: [{ href: '/assignments', label: 'Assignments', icon: BriefcaseBusiness }],
  },
];

export default function AlfaGidsShell({ children }: { children: ReactNode }) {
  const { dbUser, signOut, requestNotificationPermission } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  const renderNavigation = (onNavigate?: () => void) => (
    <nav aria-label="Main navigation" className="space-y-6">
      {navigation.map((group) => (
        <section key={group.label}>
          <h2 className="mb-2 flex items-center justify-between px-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {group.label}
            <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
          </h2>
          <ul className="space-y-1">
            {group.links.map(({ href, label, icon: Icon }) => {
              const targetPath = href.split('?')[0];
              const active = pathname === targetPath;
              return (
                <li key={`${label}-${href}`}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )}
                  >
                    <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                    <span>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="border-t border-border pt-4">
        <Link
          href="/profile"
          onClick={onNavigate}
          aria-current={pathname.startsWith('/profile') ? 'page' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
            pathname.startsWith('/profile')
              ? 'bg-primary/10 text-primary'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground',
          )}
        >
          <UserRound aria-hidden="true" className="h-[18px] w-[18px]" />
          My profile
        </Link>
        <Link
          href="/settings"
          onClick={onNavigate}
          className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Settings aria-hidden="true" className="h-[18px] w-[18px]" />
          Settings
        </Link>
        {dbUser && (
          <Link
            href="/contribute"
            onClick={onNavigate}
            className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ShieldCheck aria-hidden="true" className="h-[18px] w-[18px]" />
            Help AlfaGids
          </Link>
        )}
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[18rem] flex-col border-r border-border bg-card px-4 py-5 lg:flex">
        <Link href="/feed" className="mb-8 flex items-center gap-3 px-1" aria-label="AlfaGids home">
          <Image
            src="/alfa-gids-logo.png"
            alt=""
            width={48}
            height={48}
            className="h-11 w-11 rounded-xl object-cover"
            priority
          />
          <span className="text-[1.4rem] font-bold tracking-tight">
            <span className="text-primary">Alfa</span>Gids
          </span>
        </Link>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">{renderNavigation()}</div>
        {dbUser && (
          <div className="mt-4 flex items-center gap-3 border-t border-border px-2 pt-4">
            <Avatar className="h-10 w-10">
              <AvatarImage src={dbUser.photoUrl} alt={dbUser.name} />
              <AvatarFallback>{dbUser.name?.slice(0, 1) || 'A'}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{dbUser.name}</p>
              <p className="truncate text-xs text-muted-foreground">{dbUser.major || 'Alfa-college'}</p>
            </div>
          </div>
        )}
      </aside>

      <header className="fixed inset-x-0 top-0 z-20 flex h-[4.75rem] items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur lg:left-[18rem] lg:px-7">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0 lg:hidden"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <form onSubmit={handleSearch} className="relative w-full max-w-[32rem]">
          <Search aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search students, communities, opportunities..."
            aria-label="Search AlfaGids"
            className="h-11 rounded-xl border-border bg-muted/50 pl-10"
          />
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Button
            asChild
            className="hidden rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90 sm:inline-flex"
          >
            <Link href="/feed">
              <PenLine className="mr-1.5 h-4 w-4" />
              New post
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl"
            aria-label="Enable notifications"
            onClick={requestNotificationPermission}
          >
            <Bell className="h-5 w-5" />
          </Button>
          {dbUser && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-10 gap-2 rounded-xl px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={dbUser.photoUrl} alt={dbUser.name} />
                    <AvatarFallback>{dbUser.name?.slice(0, 1) || 'A'}</AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-28 truncate text-sm font-semibold md:inline">
                    {dbUser.name}
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{dbUser.name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">My profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                  {theme === 'light' ? <Moon /> : <Sun />}
                  Toggle theme
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}>Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative flex h-full w-[min(19rem,88vw)] flex-col border-r border-border bg-card p-4 shadow-xl">
            <div className="mb-7 flex items-center justify-between">
              <Link href="/feed" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3">
                <Image src="/alfa-gids-logo.png" alt="" width={42} height={42} className="h-10 w-10 rounded-lg object-cover" />
                <span className="text-xl font-bold"><span className="text-primary">Alfa</span>Gids</span>
              </Link>
              <Button variant="ghost" size="icon" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavigation(() => setMobileMenuOpen(false))}</div>
          </aside>
        </div>
      )}

      <main className="min-h-screen px-4 pb-24 pt-[5.75rem] sm:px-6 lg:ml-[18rem] lg:px-8 lg:pb-10">
        {children}
      </main>
    </div>
  );
}
