'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Users, UserCheck, Calendar, ShieldAlert } from 'lucide-react';

interface StatCardsProps {
  totalCandidates: number;
  interviewersCount: number;
  activeInterviewsCount: number;
  conflictsPrevented: number;
  isLoading: boolean;
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60 ${className}`} />;
}

export default function StatCards({
  totalCandidates,
  interviewersCount,
  activeInterviewsCount,
  conflictsPrevented,
  isLoading,
}: StatCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Total Candidates */}
      <Card className="bg-card border-border">
        <CardContent className="flex items-center gap-4 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20">
            <Users className="h-6 w-6 text-[#6366F1]" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">Total Candidates</p>
            {isLoading ? (
              <Skeleton className="h-7 w-12 mt-1" />
            ) : (
              <p className="text-2xl font-bold text-foreground">{totalCandidates}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Card 2: Interviewers Available */}
      <Card className="bg-card border-border">
        <CardContent className="flex items-center gap-4 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/20">
            <UserCheck className="h-6 w-6 text-[#22C55E]" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">Interviewers Available</p>
            {isLoading ? (
              <Skeleton className="h-7 w-12 mt-1" />
            ) : (
              <p className="text-2xl font-bold text-foreground">{interviewersCount}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Card 3: Booked Interviews */}
      <Card className="bg-card border-border">
        <CardContent className="flex items-center gap-4 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/20">
            <Calendar className="h-6 w-6 text-[#F59E0B]" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">Booked Interviews</p>
            {isLoading ? (
              <Skeleton className="h-7 w-12 mt-1" />
            ) : (
              <p className="text-2xl font-bold text-foreground">{activeInterviewsCount}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Card 4: Overlaps Blocked */}
      <Card className="bg-card border-border relative overflow-hidden group hover:border-[#EF4444]/40 transition-colors">
        <div className="absolute top-0 right-0 h-16 w-16 bg-[#EF4444]/5 rounded-bl-full border-b border-l border-[#EF4444]/10 transition-colors group-hover:bg-[#EF4444]/10" />
        <CardContent className="flex items-center gap-4 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/20 group-hover:scale-105 transition-transform">
            <ShieldAlert className="h-6 w-6 text-[#EF4444]" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">Overlaps Blocked</p>
            {isLoading ? (
              <Skeleton className="h-7 w-12 mt-1" />
            ) : (
              <p className="text-2xl font-bold text-[#EF4444]">{conflictsPrevented}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
