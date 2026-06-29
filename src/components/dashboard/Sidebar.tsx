'use client';

import React from 'react';
import { Calendar, Users, UserCheck, X, ToggleLeft, Info } from 'lucide-react';
import { getLocalTimezone } from '@/lib/date-utils';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeTab: 'dashboard' | 'candidates' | 'interviewers';
  setActiveTab: (tab: 'dashboard' | 'candidates' | 'interviewers') => void;
  candidatesCount: number;
  interviewersCount: number;
}

export default function Sidebar({
  sidebarOpen,
  setSidebarOpen,
  activeTab,
  setActiveTab,
  candidatesCount,
  interviewersCount,
}: SidebarProps) {
  return (
    <>
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 md:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-sidebar text-sidebar-foreground transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between px-6 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6366F1] shadow-lg shadow-[#6366F1]/30">
              <ToggleLeft className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-semibold tracking-wide text-foreground">Micro-ATS</span>
          </div>
          <button 
            className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-4 py-6">
          <button
            onClick={() => { setActiveTab('dashboard'); setSidebarOpen(false); }}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-[#6366F1] text-white' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
          >
            <Calendar className="h-5 w-5" />
            Scheduler Grid
          </button>
          
          <button
            onClick={() => { setActiveTab('candidates'); setSidebarOpen(false); }}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'candidates' ? 'bg-[#6366F1] text-white' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
          >
            <Users className="h-5 w-5" />
            Candidates Pool ({candidatesCount})
          </button>
          
          <button
            onClick={() => { setActiveTab('interviewers'); setSidebarOpen(false); }}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'interviewers' ? 'bg-[#6366F1] text-white' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
          >
            <UserCheck className="h-5 w-5" />
            Interviewers Pool ({interviewersCount})
          </button>
        </nav>

        <div className="border-t border-border p-4 bg-muted/20">
          <div className="rounded-lg bg-secondary/50 p-4 border border-border">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#6366F1]">
              <Info className="h-4 w-4" />
              <span>Timezone Active</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Dynamically converted to browser local: <br />
              <span className="font-semibold text-foreground">{getLocalTimezone()}</span>
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
