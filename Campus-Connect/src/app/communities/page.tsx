'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, Users } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { getCircles, joinCircle, leaveCircle } from '@/lib/actions/circle.actions';
import type { ICircle } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Shimmer } from '@/components/common/Shimmer';

export default function CommunitiesPage() {
  const { dbUser, refreshDbUser } = useAuth();
  const { toast } = useToast();
  const [circles, setCircles] = useState<ICircle[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [pendingCircle, setPendingCircle] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getCircles()
      .then((items) => {
        if (active) setCircles(items);
      })
      .catch((error) => {
        console.error('Failed to load communities:', error);
        toast({ title: 'Could not load communities', description: 'Please try again.', variant: 'destructive' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [toast]);

  const filteredCircles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return circles;
    return circles.filter((circle) =>
      `${circle.name} ${circle.description}`.toLowerCase().includes(normalizedQuery),
    );
  }, [circles, query]);

  const handleMembership = async (circle: ICircle) => {
    if (!dbUser) return;
    setPendingCircle(circle.name);
    const isMember = dbUser.joinedCircles?.includes(circle.name);

    try {
      if (isMember) {
        await leaveCircle(dbUser.uid, circle.name);
      } else {
        await joinCircle(dbUser.uid, circle.name);
      }
      await refreshDbUser();
    } catch (error) {
      console.error(`Failed to update membership for c/${circle.name}:`, error);
      toast({
        title: 'Could not update membership',
        description: `Please try again to ${isMember ? 'leave' : 'join'} this community.`,
        variant: 'destructive',
      });
    } finally {
      setPendingCircle(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Learn together</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Communities</h1>
          <p className="mt-2 text-muted-foreground">Find students who share your interests and study program.</p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search communities"
            aria-label="Search communities"
            className="pl-9"
          />
        </div>
      </header>

      {loading ? (
        <div className="space-y-3">
          <Shimmer className="h-24 w-full rounded-xl" />
          <Shimmer className="h-24 w-full rounded-xl" />
          <Shimmer className="h-24 w-full rounded-xl" />
        </div>
      ) : filteredCircles.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredCircles.map((circle) => {
            const isMember = dbUser?.joinedCircles?.includes(circle.name) ?? false;
            return (
              <Card key={circle._id.toString()} className="rounded-2xl">
                <CardContent className="flex items-center justify-between gap-4 p-5">
                  <Link href={`/c/${circle.name}`} className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-semibold">c/{circle.name}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{circle.description}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Users aria-hidden="true" className="h-3.5 w-3.5" />
                      {circle.memberCount || 0} members
                    </span>
                  </Link>
                  {dbUser && (
                    <Button
                      variant={isMember ? 'outline' : 'default'}
                      disabled={pendingCircle === circle.name}
                      onClick={() => handleMembership(circle)}
                      className="shrink-0 rounded-xl"
                    >
                      {pendingCircle === circle.name && <Loader2 className="h-4 w-4 animate-spin" />}
                      {isMember ? 'Leave' : 'Join'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="rounded-2xl">
          <CardContent className="py-14 text-center text-muted-foreground">
            No communities match your search yet.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
