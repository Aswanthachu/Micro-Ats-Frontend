'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Candidate, Interviewer } from '@/lib/api';

interface ScheduleFormProps {
  candidates: Candidate[];
  interviewers: Interviewer[];
  scheduleForm: {
    candidateId: string;
    interviewerId: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    funnelStatus: 'Applied' | 'Technical Round' | 'Offered';
  };
  setScheduleForm: React.Dispatch<React.SetStateAction<{
    candidateId: string;
    interviewerId: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    funnelStatus: 'Applied' | 'Technical Round' | 'Offered';
  }>>;
  onSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
  
  // Funnel calculations
  totalCandidates: number;
  stageApplied: number;
  stageTechnical: number;
  stageOffered: number;
  isLoading: boolean;
}

export default function ScheduleForm({
  candidates,
  interviewers,
  scheduleForm,
  setScheduleForm,
  onSubmit,
  isPending,
  totalCandidates,
  stageApplied,
  stageTechnical,
  stageOffered,
  isLoading,
}: ScheduleFormProps) {
  const todayString = new Date().toLocaleDateString('en-CA');

  return (
    <div className="space-y-6">
      
      {/* Booking Form Card */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground">Assign Interview Slot</CardTitle>
          <CardDescription className="text-muted-foreground text-xs">Overlap collision checks are applied instantly in UTC.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            
            {/* Candidate Selection */}
            <div className="space-y-2">
              <Label htmlFor="candidate" className="text-xs text-foreground font-medium">Select Candidate</Label>
              <Select
                value={scheduleForm.candidateId}
                onValueChange={(val) => {
                  const selectedCand = candidates.find(c => c._id === val);
                  setScheduleForm(prev => ({ 
                    ...prev, 
                    candidateId: val || '',
                    funnelStatus: selectedCand ? selectedCand.status : prev.funnelStatus
                  }));
                }}
              >
                <SelectTrigger className="bg-background border-border text-foreground">
                  <SelectValue>
                    {candidates.find(c => c._id === scheduleForm.candidateId)?.name || "Choose a candidate"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-card border-border text-foreground">
                  {candidates.map(c => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name} ({c.status})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Funnel Status Selection */}
            <div className="space-y-2">
              <Label htmlFor="funnelStatus" className="text-xs text-foreground font-medium">Funnel Status</Label>
              <Select
                value={scheduleForm.funnelStatus || ''}
                onValueChange={(val) => setScheduleForm(prev => ({ ...prev, funnelStatus: val as 'Applied' | 'Technical Round' | 'Offered' }))}
              >
                <SelectTrigger className="bg-background border-border text-foreground">
                  <SelectValue>
                    {scheduleForm.funnelStatus || "Select funnel stage"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-card border-border text-foreground">
                  <SelectItem value="Applied">Applied</SelectItem>
                  <SelectItem value="Technical Round">Technical Round</SelectItem>
                  <SelectItem value="Offered">Offered</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Interviewer Selection */}
            <div className="space-y-2">
              <Label htmlFor="interviewer" className="text-xs text-foreground font-medium">Select Interviewer</Label>
              <Select
                value={scheduleForm.interviewerId}
                onValueChange={(val) => setScheduleForm(prev => ({ ...prev, interviewerId: val || '' }))}
              >
                <SelectTrigger className="bg-background border-border text-foreground">
                  <SelectValue>
                    {interviewers.find(i => i._id === scheduleForm.interviewerId)?.name || "Choose an interviewer"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-card border-border text-foreground">
                  {interviewers.map(i => (
                    <SelectItem key={i._id} value={i._id}>
                      {i.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Start Time block */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label className="text-xs text-foreground font-medium">Start Date</Label>
                <input
                  type="date"
                  min={todayString}
                  value={scheduleForm.startDate}
                  onClick={(e) => e.currentTarget.showPicker?.()}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, startDate: e.target.value }))}
                  className="flex h-8 w-full rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground outline-none focus-visible:border-[#6366F1] transition-colors cursor-pointer"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-foreground font-medium">Start Time</Label>
                <input
                  type="time"
                  value={scheduleForm.startTime}
                  onClick={(e) => e.currentTarget.showPicker?.()}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, startTime: e.target.value }))}
                  className="flex h-8 w-full rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground outline-none focus-visible:border-[#6366F1] transition-colors cursor-pointer"
                />
              </div>
            </div>

            {/* End Time block */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label className="text-xs text-foreground font-medium">End Date</Label>
                <input
                  type="date"
                  min={todayString}
                  value={scheduleForm.endDate}
                  onClick={(e) => e.currentTarget.showPicker?.()}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, endDate: e.target.value }))}
                  className="flex h-8 w-full rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground outline-none focus-visible:border-[#6366F1] transition-colors cursor-pointer"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-foreground font-medium">End Time</Label>
                <input
                  type="time"
                  value={scheduleForm.endTime}
                  onClick={(e) => e.currentTarget.showPicker?.()}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, endTime: e.target.value }))}
                  className="flex h-8 w-full rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground outline-none focus-visible:border-[#6366F1] transition-colors cursor-pointer"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#6366F1] hover:bg-[#4F46E5] text-white"
              disabled={isPending}
            >
              {isPending ? 'Scheduling...' : 'Schedule Interview'}
            </Button>

          </form>
        </CardContent>
      </Card>

      {/* Candidate Funnel Stages Card */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-foreground">Candidate Funnel Stages</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoading ? (
            <div className="flex items-end justify-around h-32 pt-2 border-b border-border">
              <div className="w-8 h-20 animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60" />
              <div className="w-8 h-12 animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60" />
              <div className="w-8 h-4 animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60" />
            </div>
          ) : (
            <div className="flex items-end justify-around h-32 pt-2 border-b border-border">
              {/* Bar 1: Applied */}
              <div className="flex flex-col items-center gap-2 w-16">
                <div 
                  className="w-8 bg-[#6366F1] rounded-t-md transition-all duration-500 shadow-lg shadow-[#6366F1]/20" 
                  style={{ height: totalCandidates > 0 ? `${(stageApplied / totalCandidates) * 100}px` : '4px' }}
                />
                <span className="text-xs font-semibold text-foreground">{stageApplied}</span>
              </div>
              
              {/* Bar 2: Technical */}
              <div className="flex flex-col items-center gap-2 w-16">
                <div 
                  className="w-8 bg-[#F59E0B] rounded-t-md transition-all duration-500 shadow-lg shadow-[#F59E0B]/20" 
                  style={{ height: totalCandidates > 0 ? `${(stageTechnical / totalCandidates) * 100}px` : '4px' }}
                />
                <span className="text-xs font-semibold text-foreground">{stageTechnical}</span>
              </div>

              {/* Bar 3: Offered */}
              <div className="flex flex-col items-center gap-2 w-16">
                <div 
                  className="w-8 bg-[#22C55E] rounded-t-md transition-all duration-500 shadow-lg shadow-[#22C55E]/20" 
                  style={{ height: totalCandidates > 0 ? `${(stageOffered / totalCandidates) * 100}px` : '4px' }}
                />
                <span className="text-xs font-semibold text-foreground">{stageOffered}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 text-center text-xs text-muted-foreground font-medium">
            <div>Applied</div>
            <div>Tech Round</div>
            <div>Offered</div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
