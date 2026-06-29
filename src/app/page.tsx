'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api, Candidate, Interviewer, ApiError } from '@/lib/api';
import { toUTCISOString } from '@/lib/date-utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import toast from 'react-hot-toast';
import { Menu, Plus, Sun, Moon, ShieldAlert } from 'lucide-react';

// Import our modular sub-components
import Sidebar from '@/components/dashboard/Sidebar';
import StatCards from '@/components/dashboard/StatCards';
import ScheduleForm from '@/components/dashboard/ScheduleForm';
import CalendarGrid from '@/components/dashboard/CalendarGrid';
import CandidatesPool from '@/components/dashboard/CandidatesPool';
import InterviewersPool from '@/components/dashboard/InterviewersPool';

export default function Dashboard() {
  // Local states
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedInterviewerId, setSelectedInterviewerId] = useState<string>('');
  const [conflictsPrevented, setConflictsPrevented] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'candidates' | 'interviewers'>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Applied' | 'Technical Round' | 'Offered'>('All');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  // Modal states
  const [isAddCandidateOpen, setIsAddCandidateOpen] = useState(false);
  const [isAddInterviewerOpen, setIsAddInterviewerOpen] = useState(false);
  const [isConflictOpen, setIsConflictOpen] = useState(false);
  const [conflictMessage, setConflictMessage] = useState('');
  const [conflictingCandidateName, setConflictingCandidateName] = useState('');

  // Form states
  const [candidateForm, setCandidateForm] = useState({ name: '', email: '' });
  const [interviewerForm, setInterviewerForm] = useState({ name: '', email: '' });
  const [scheduleForm, setScheduleForm] = useState({
    candidateId: '',
    interviewerId: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    funnelStatus: 'Applied' as 'Applied' | 'Technical Round' | 'Offered',
  });

  // Load initial settings (conflicts counter and theme)
  useEffect(() => {
    const count = localStorage.getItem('conflicts_prevented_count');
    if (count) {
      setConflictsPrevented(parseInt(count, 10));
    }
    
    const savedTheme = (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
    setTheme(savedTheme);
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    setMounted(true);
  }, []);

  // Theme Toggler
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const incrementConflicts = () => {
    const nextCount = conflictsPrevented + 1;
    setConflictsPrevented(nextCount);
    localStorage.setItem('conflicts_prevented_count', nextCount.toString());
  };

  // Queries
  const { data: candidates = [], refetch: refetchCandidates, isLoading: isLoadingCandidates } = useQuery<Candidate[]>({
    queryKey: ['candidates'],
    queryFn: api.getCandidates,
  });

  const { data: interviewers = [], refetch: refetchInterviewers, isLoading: isLoadingInterviewers } = useQuery<Interviewer[]>({
    queryKey: ['interviewers'],
    queryFn: api.getInterviewers,
  });

  // Auto-select first interviewer once loaded
  useEffect(() => {
    if (interviewers.length > 0 && !selectedInterviewerId) {
      setSelectedInterviewerId(interviewers[0]._id);
      setScheduleForm(prev => ({ ...prev, interviewerId: interviewers[0]._id }));
    }
  }, [interviewers, selectedInterviewerId]);

  // Mutations
  const createCandidateMutation = useMutation<Candidate, Error, { name: string; email: string }>({
    mutationFn: api.createCandidate,
    onSuccess: () => {
      refetchCandidates();
      setCandidateForm({ name: '', email: '' });
      setIsAddCandidateOpen(false);
      toast.success('Candidate registered successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message);
    }
  });

  const deleteCandidateMutation = useMutation<Candidate, Error, string>({
    mutationFn: api.deleteCandidate,
    onSuccess: () => {
      refetchCandidates();
      toast.success('Candidate deleted successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message);
    }
  });

  const createInterviewerMutation = useMutation<Interviewer, Error, { name: string; email: string }>({
    mutationFn: api.createInterviewer,
    onSuccess: (data) => {
      refetchInterviewers();
      if (!selectedInterviewerId) {
        setSelectedInterviewerId(data._id);
      }
      setInterviewerForm({ name: '', email: '' });
      setIsAddInterviewerOpen(false);
      toast.success('Technical Interviewer registered!');
    },
    onError: (err: Error) => {
      toast.error(err.message);
    }
  });

  const deleteInterviewerMutation = useMutation<Interviewer, Error, string>({
    mutationFn: api.deleteInterviewer,
    onSuccess: () => {
      refetchInterviewers();
      refetchCandidates(); // In case slots were removed from candidates list!
      toast.success('Interviewer deleted, and schedules cleared!');
    },
    onError: (err: Error) => {
      toast.error(err.message);
    }
  });

  const updateCandidateStatusMutation = useMutation<Candidate, Error, { id: string; status: string }>({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateCandidateStatus(id, status),
    onSuccess: (_, variables) => {
      refetchCandidates();
      toast.success(`Status updated to: ${variables.status}`);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    }
  });

  const scheduleInterviewMutation = useMutation<
    Candidate, 
    ApiError, 
    { candidateId: string; interviewerId: string; startTime: string; endTime: string; funnelStatus?: 'Applied' | 'Technical Round' | 'Offered' }
  >({
    mutationFn: api.scheduleInterview,
    onSuccess: () => {
      refetchCandidates();
      setScheduleForm({
        candidateId: '',
        interviewerId: selectedInterviewerId || '',
        startDate: '',
        startTime: '',
        endDate: '',
        endTime: '',
        funnelStatus: 'Applied',
      });
      toast.success('Interview scheduled successfully!');
    },
    onError: (err: ApiError) => {
      if (err.status === 409) {
        incrementConflicts();
        setConflictMessage(err.message);
        setConflictingCandidateName(err.conflictingCandidate || 'Another Candidate');
        setIsConflictOpen(true);
        toast.error('Scheduling Conflict: Double-booking blocked!');
      } else {
        toast.error(err.message);
      }
    }
  });

  const cancelInterviewMutation = useMutation<Candidate, Error, { candidateId: string; slotId: string }>({
    mutationFn: ({ candidateId, slotId }: { candidateId: string; slotId: string }) => 
      api.cancelInterview(candidateId, slotId),
    onSuccess: () => {
      refetchCandidates();
      toast.success('Interview slot canceled!');
    },
    onError: (err: Error) => {
      toast.error(err.message);
    }
  });

  const rescheduleInterviewMutation = useMutation<
    Candidate, 
    ApiError, 
    { candidateId: string; slotId: string; startTime: string; endTime: string }
  >({
    mutationFn: ({ candidateId, slotId, startTime, endTime }: { candidateId: string; slotId: string; startTime: string; endTime: string }) => 
      api.rescheduleInterview(candidateId, slotId, startTime, endTime),
    onSuccess: () => {
      refetchCandidates();
      toast.success('Interview rescheduled successfully!');
    },
    onError: (err: ApiError) => {
      if (err.status === 409) {
        incrementConflicts();
        setConflictMessage(err.message);
        setConflictingCandidateName(err.conflictingCandidate || 'Another Candidate');
        setIsConflictOpen(true);
        toast.error('Scheduling Conflict: Double-booking blocked!');
      } else {
        toast.error(err.message);
      }
      throw err;
    }
  });

  // Submission Handlers
  const handleCreateCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    createCandidateMutation.mutate(candidateForm);
  };

  const handleCreateInterviewer = (e: React.FormEvent) => {
    e.preventDefault();
    createInterviewerMutation.mutate(interviewerForm);
  };

  const handleScheduleInterview = (e: React.FormEvent) => {
    e.preventDefault();
    const { candidateId, interviewerId, startDate, startTime, endDate, endTime, funnelStatus } = scheduleForm;

    if (!candidateId || !interviewerId || !startDate || !startTime || !endDate || !endTime) {
      toast.error('Please fill out all fields');
      return;
    }

    const startISO = toUTCISOString(`${startDate}T${startTime}`);
    const endISO = toUTCISOString(`${endDate}T${endTime}`);

    scheduleInterviewMutation.mutate({
      candidateId,
      interviewerId,
      startTime: startISO,
      endTime: endISO,
      funnelStatus,
    });
  };

  // Funnel Stage Statistics
  const totalCandidates = candidates.length;
  const stageApplied = candidates.filter(c => c.status === 'Applied').length;
  const stageTechnical = candidates.filter(c => c.status === 'Technical Round').length;
  const stageOffered = candidates.filter(c => c.status === 'Offered').length;
  const activeInterviewsCount = candidates.reduce((acc, c) => acc + c.interviewSlots.length, 0);

  const isGlobalLoading = isLoadingCandidates || isLoadingInterviewers;

  // Hydration fallback
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground font-sans">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6366F1] mx-auto"></div>
          <p className="text-sm text-muted-foreground font-medium">Loading Indoui Scheduler...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-300 font-sans">
      
      {/* 1. Sidebar Panel */}
      <Sidebar 
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        candidatesCount={candidates.length}
        interviewersCount={interviewers.length}
      />

      {/* 2. Main Page Layout */}
      <div className="flex flex-1 flex-col md:pl-64">
        
        {/* Header Navigation */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/85 backdrop-blur-md sticky top-0 z-30 text-foreground px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {activeTab === 'dashboard' && 'Analytics Scheduler Dashboard'}
              {activeTab === 'candidates' && 'Candidates Pool'}
              {activeTab === 'interviewers' && 'Technical Interviewers'}
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Theme Toggle Toggle */}
            <Button
              onClick={toggleTheme}
              variant="outline"
              size="icon"
              className="border-border hover:bg-secondary text-foreground"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#F59E0B]" /> : <Moon className="h-4 w-4 text-[#6366F1]" />}
            </Button>

            <Button
              onClick={() => setIsAddCandidateOpen(true)}
              variant="outline"
              size="sm"
              className="border-border hover:bg-secondary text-foreground hidden sm:inline-flex"
            >
              <Plus className="mr-2 h-4 w-4 text-[#6366F1]" /> Add Candidate
            </Button>
            
            <Button
              onClick={() => setIsAddInterviewerOpen(true)}
              size="sm"
              className="bg-[#6366F1] text-white hover:bg-[#4F46E5] hidden sm:inline-flex"
            >
              <Plus className="mr-2 h-4 w-4" /> Add Interviewer
            </Button>
          </div>
        </header>

        {/* Dashboard Grid Workspace */}
        <main className="flex-1 p-6 space-y-6 max-w-7xl w-full mx-auto">
          
          {/* Top Stat Widget List */}
          <StatCards 
            totalCandidates={totalCandidates}
            interviewersCount={interviewers.length}
            activeInterviewsCount={activeInterviewsCount}
            conflictsPrevented={conflictsPrevented}
            isLoading={isGlobalLoading}
          />

          {/* Render Active View Panels */}
          {activeTab === 'dashboard' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-4">
                <ScheduleForm 
                  candidates={candidates}
                  interviewers={interviewers}
                  scheduleForm={scheduleForm}
                  setScheduleForm={setScheduleForm}
                  onSubmit={handleScheduleInterview}
                  isPending={scheduleInterviewMutation.isPending}
                  totalCandidates={totalCandidates}
                  stageApplied={stageApplied}
                  stageTechnical={stageTechnical}
                  stageOffered={stageOffered}
                  isLoading={isGlobalLoading}
                />
              </div>

              <div className="space-y-6 lg:col-span-8">
                <CalendarGrid 
                  interviewers={interviewers}
                  selectedInterviewerId={selectedInterviewerId}
                  setSelectedInterviewerId={setSelectedInterviewerId}
                  candidates={candidates}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  isLoading={isGlobalLoading}
                  onCancelInterview={(candidateId, slotId) => cancelInterviewMutation.mutate({ candidateId, slotId })}
                  onRescheduleInterview={async (candidateId, slotId, startTime, endTime) => {
                    await rescheduleInterviewMutation.mutateAsync({ candidateId, slotId, startTime, endTime });
                  }}
                  isRescheduling={rescheduleInterviewMutation.isPending}
                />
              </div>
            </div>
          )}

          {activeTab === 'candidates' && (
            <CandidatesPool 
              candidates={candidates}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onUpdateStatus={(id, status) => updateCandidateStatusMutation.mutate({ id, status })}
              onAddCandidateClick={() => setIsAddCandidateOpen(true)}
              onDeleteCandidate={(id) => deleteCandidateMutation.mutate(id)}
              isLoading={isGlobalLoading}
            />
          )}

          {activeTab === 'interviewers' && (
            <InterviewersPool 
              interviewers={interviewers}
              onAddInterviewerClick={() => setIsAddInterviewerOpen(true)}
              onDeleteInterviewer={(id) => deleteInterviewerMutation.mutate(id)}
              isLoading={isGlobalLoading}
            />
          )}

        </main>
      </div>

      {/* dialog modals */}
      
      {/* modal: register candidate */}
      <Dialog open={isAddCandidateOpen} onOpenChange={setIsAddCandidateOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-sm sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Candidate</DialogTitle>
            <DialogDescription className="text-muted-foreground text-xs">
              Register a new applicant to candidate funnel.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCandidate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="c-name" className="text-xs">Full Name</Label>
              <Input
                id="c-name"
                required
                placeholder="e.g. John Doe"
                value={candidateForm.name}
                onChange={(e) => setCandidateForm(prev => ({ ...prev, name: e.target.value }))}
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-email" className="text-xs">Email Address</Label>
              <Input
                id="c-email"
                type="email"
                required
                placeholder="e.g. john@example.com"
                value={candidateForm.email}
                onChange={(e) => setCandidateForm(prev => ({ ...prev, email: e.target.value }))}
                className="bg-background border-border text-foreground"
              />
            </div>
            <DialogFooter className="mt-6 flex flex-row items-center justify-end gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddCandidateOpen(false)}
                className="border-border hover:bg-secondary text-foreground"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-[#6366F1] hover:bg-[#4F46E5] text-white"
                disabled={createCandidateMutation.isPending}
              >
                {createCandidateMutation.isPending ? 'Saving...' : 'Add Candidate'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* modal: register interviewer */}
      <Dialog open={isAddInterviewerOpen} onOpenChange={setIsAddInterviewerOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-sm sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Technical Interviewer</DialogTitle>
            <DialogDescription className="text-muted-foreground text-xs">
              Add a recruitment panelist to schedule slots.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateInterviewer} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="i-name" className="text-xs">Full Name</Label>
              <Input
                id="i-name"
                required
                placeholder="e.g. Sarah Jenkins"
                value={interviewerForm.name}
                onChange={(e) => setInterviewerForm(prev => ({ ...prev, name: e.target.value }))}
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="i-email" className="text-xs">Email Address</Label>
              <Input
                id="i-email"
                type="email"
                required
                placeholder="e.g. sarah@company.com"
                value={interviewerForm.email}
                onChange={(e) => setInterviewerForm(prev => ({ ...prev, email: e.target.value }))}
                className="bg-background border-border text-foreground"
              />
            </div>
            <DialogFooter className="mt-6 flex flex-row items-center justify-end gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddInterviewerOpen(false)}
                className="border-border hover:bg-secondary text-foreground"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-[#6366F1] hover:bg-[#4F46E5] text-white"
                disabled={createInterviewerMutation.isPending}
              >
                {createInterviewerMutation.isPending ? 'Saving...' : 'Add Interviewer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* modal: overlap alert */}
      <Dialog open={isConflictOpen} onOpenChange={setIsConflictOpen}>
        <DialogContent className="bg-card border-[#EF4444]/30 text-foreground max-w-sm sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EF4444]/10 mb-4 animate-bounce">
              <ShieldAlert className="h-6 w-6 text-[#EF4444]" />
            </div>
            <DialogTitle className="text-center text-lg font-bold text-[#EF4444]">Double-Booking Prevented!</DialogTitle>
            <DialogDescription className="text-muted-foreground text-center text-xs mt-2 leading-relaxed">
              Our recruitment scheduler has blocked this booking due to an overlapping meeting on the interviewer's calendar.
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-4 rounded-lg bg-[#EF4444]/5 p-4 border border-[#EF4444]/10 space-y-2">
            <p className="text-xs text-muted-foreground">
              The interviewer already has a scheduled meeting at this time with:
            </p>
            <p className="text-sm font-bold text-foreground">
              {conflictingCandidateName}
            </p>
          </div>

          <DialogFooter className="mt-4">
            <Button 
              type="button" 
              onClick={() => setIsConflictOpen(false)}
              className="w-full bg-[#EF4444] text-white hover:bg-[#EF4444]/80 border-0"
            >
              Acknowledge and Resolve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
