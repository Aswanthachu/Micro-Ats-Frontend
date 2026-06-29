'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Clock, Calendar, Mail, AlertTriangle, RefreshCw } from 'lucide-react';
import { Candidate, Interviewer, InterviewSlot } from '@/lib/api';
import { 
  formatToLocalTime, 
  formatToLocalInputDate, 
  formatToLocalInputTime,
  toUTCISOString
} from '@/lib/date-utils';

interface CalendarGridProps {
  interviewers: Interviewer[];
  selectedInterviewerId: string;
  setSelectedInterviewerId: (val: string) => void;
  candidates: Candidate[];
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  isLoading: boolean;
  onCancelInterview: (candidateId: string, slotId: string) => void;
  onRescheduleInterview: (candidateId: string, slotId: string, startTime: string, endTime: string) => Promise<void>;
  isRescheduling: boolean;
}

export default function CalendarGrid({
  interviewers,
  selectedInterviewerId,
  setSelectedInterviewerId,
  candidates,
  selectedDate,
  setSelectedDate,
  isLoading,
  onCancelInterview,
  onRescheduleInterview,
  isRescheduling,
}: CalendarGridProps) {
  
  // Modal states for Cancel / Reschedule
  const [cancelSlot, setCancelSlot] = useState<{ candidateId: string; slotId: string; candidateName: string } | null>(null);
  const [rescheduleSlot, setRescheduleSlot] = useState<{
    candidateId: string;
    slotId: string;
    candidateName: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
  } | null>(null);

  const [showCancelled, setShowCancelled] = useState<boolean>(false);
  const todayString = new Date().toLocaleDateString('en-CA');

  // Timeline list setup
  const nextSevenDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const getInterviewerSlotsForDay = (interviewerId: string, date: Date) => {
    const slots: { slot: InterviewSlot; candidateName: string; candidateEmail: string; candidateId: string; candidateStatus: string }[] = [];
    
    candidates.forEach(cand => {
      cand.interviewSlots.forEach(slot => {
        const iId = typeof slot.interviewerId === 'string' ? slot.interviewerId : slot.interviewerId._id;
        if (iId === interviewerId) {
          const slotStart = new Date(slot.startTime);
          if (
            slotStart.getFullYear() === date.getFullYear() &&
            slotStart.getMonth() === date.getMonth() &&
            slotStart.getDate() === date.getDate()
          ) {
            slots.push({
              slot,
              candidateName: cand.name,
              candidateEmail: cand.email,
              candidateId: cand._id,
              candidateStatus: cand.status
            });
          }
        }
      });
    });

    return slots.sort((a, b) => new Date(a.slot.startTime).getTime() - new Date(b.slot.startTime).getTime());
  };

  const handleCancelConfirm = () => {
    if (cancelSlot) {
      onCancelInterview(cancelSlot.candidateId, cancelSlot.slotId);
      setCancelSlot(null);
    }
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rescheduleSlot) {
      const { candidateId, slotId, startDate, startTime, endDate, endTime } = rescheduleSlot;
      const startISO = toUTCISOString(`${startDate}T${startTime}`);
      const endISO = toUTCISOString(`${endDate}T${endTime}`);
      
      try {
        await onRescheduleInterview(candidateId, slotId, startISO, endISO);
        setRescheduleSlot(null);
      } catch (err) {
        // Error toast triggered by hook, keep dialog open for adjustments
      }
    }
  };

  return (
    <>
      <Card className="bg-card border-border h-full flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-6 space-y-0">
          <div>
            <CardTitle className="text-lg font-semibold text-foreground">Interviewer Calendar Grid</CardTitle>
            <CardDescription className="text-muted-foreground text-xs mt-1">Select an interviewer to check bookings inside their local timezone.</CardDescription>
          </div>
          
          {/* Select Interviewer to check schedule */}
          <div className="w-56">
            <Select
              value={selectedInterviewerId}
              onValueChange={(val) => setSelectedInterviewerId(val || '')}
            >
              <SelectTrigger className="bg-background border-border text-foreground">
                <SelectValue>
                  {interviewers.find(i => i._id === selectedInterviewerId)?.name || "Select Interviewer"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-card border-border text-foreground">
                {interviewers.map(i => (
                  <SelectItem key={i._id} value={i._id}>{i.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-0 flex-1 flex flex-col bg-background/10">
          
          {/* Day selector tabs */}
          <div className="flex border-b border-border overflow-x-auto bg-muted/20 scrollbar-none">
            {nextSevenDays.map((day, idx) => {
              const isSelected = selectedDate.getDate() === day.getDate() && 
                                 selectedDate.getMonth() === day.getMonth();
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(day)}
                  className={`flex-1 min-w-[80px] py-4 px-3 flex flex-col items-center gap-1 border-b-2 text-center transition-colors ${isSelected ? 'border-[#6366F1] bg-card text-foreground font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                >
                  <span className="text-[10px] uppercase tracking-wider font-semibold">
                    {day.toLocaleDateString(undefined, { weekday: 'short' })}
                  </span>
                  <span className="text-lg font-bold">
                    {day.getDate()}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Timeline representation */}
          <div className="flex-1 p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-sm font-semibold text-foreground">
                Schedule for {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
              </h4>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showCancelled}
                    onChange={(e) => setShowCancelled(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-border bg-background accent-[#6366F1] cursor-pointer"
                  />
                  Show Cancelled
                </label>
                <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
                  <Clock className="h-3.5 w-3.5" /> local times
                </span>
              </div>
            </div>

            {/* Display scheduled slots */}
            {isLoading ? (
              <div className="space-y-4 py-2">
                <div className="h-20 w-full animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60" />
                <div className="h-20 w-full animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60" />
              </div>
            ) : selectedInterviewerId ? (
              (() => {
                let slotsToday = getInterviewerSlotsForDay(selectedInterviewerId, selectedDate);
                if (!showCancelled) {
                  slotsToday = slotsToday.filter(s => s.slot.status !== 'Cancelled');
                }
                
                if (slotsToday.length === 0) {
                  return (
                    <div className="flex flex-col items-center justify-center py-20 text-center rounded-lg border border-dashed border-border bg-muted/10">
                      <Calendar className="h-8 w-8 text-muted-foreground mb-2 opacity-40" />
                      <p className="text-sm font-semibold text-foreground">No Interviews Booked</p>
                      <p className="text-xs text-muted-foreground mt-1">Interviewer is free for this entire day.</p>
                    </div>
                  );
                }

                return (
                  <div className="relative border-l border-border ml-3 pl-6 space-y-6 py-2">
                    {slotsToday.map(({ slot, candidateName, candidateEmail, candidateId, candidateStatus }, idx) => {
                      const isCancelled = slot.status === 'Cancelled';
                      const currentFunnelStatus = slot.funnelStatus || candidateStatus;

                      return (
                        <div key={idx} className="relative animate-fade-in">
                          {/* Line Bullet */}
                          <div className={`absolute -left-[32px] top-1.5 h-3.5 w-3.5 rounded-full border-2 bg-background ${isCancelled ? 'border-zinc-400' : 'border-[#6366F1]'}`} />
                          
                          {/* Timeline Card */}
                          <div className={`rounded-lg bg-card border border-border p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:border-[#6366F1]/40 hover:shadow-sm transition-all duration-300 ${isCancelled ? 'opacity-65 border-dashed' : ''}`}>
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-sm font-bold text-foreground ${isCancelled ? 'line-through text-muted-foreground' : ''}`}>{candidateName}</span>
                                <Badge className={`text-[10px] font-semibold px-2 py-0.5 border ${
                                  currentFunnelStatus === 'Applied' 
                                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                                    : currentFunnelStatus === 'Technical Round'
                                    ? 'bg-[#6366F1]/10 text-[#6366F1] border-[#6366F1]/20'
                                    : 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20'
                                }`}>
                                  {currentFunnelStatus}
                                </Badge>
                                {isCancelled && (
                                  <Badge className="text-[10px] font-semibold px-2 py-0.5 border bg-red-500/10 text-red-500 border-red-500/20 animate-pulse">
                                    Cancelled
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                                <span className="flex items-center gap-1.5 text-foreground">
                                  <Clock className={`h-3.5 w-3.5 ${isCancelled ? 'text-zinc-400' : 'text-[#6366F1]'}`} />
                                  {formatToLocalTime(slot.startTime)} - {formatToLocalTime(slot.endTime)}
                                </span>
                              </div>
                              <a 
                                href={`mailto:${candidateEmail}`} 
                                className="text-xs text-muted-foreground hover:text-[#6366F1] hover:underline flex items-center gap-1.5 mt-1"
                              >
                                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                {candidateEmail}
                              </a>

                              {/* Action Options */}
                              <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border">
                                <button
                                  onClick={() => setRescheduleSlot({
                                    candidateId,
                                    slotId: slot._id || '',
                                    candidateName,
                                    startDate: formatToLocalInputDate(slot.startTime),
                                    startTime: formatToLocalInputTime(slot.startTime),
                                    endDate: formatToLocalInputDate(slot.endTime),
                                    endTime: formatToLocalInputTime(slot.endTime),
                                  })}
                                  className="text-[11px] font-semibold text-[#6366F1] hover:underline hover:text-[#4F46E5] flex items-center gap-1 bg-none border-none cursor-pointer"
                                >
                                  <RefreshCw className="h-3 w-3" /> Reschedule
                                </button>
                                {!isCancelled && (
                                  <button
                                    onClick={() => setCancelSlot({
                                      candidateId,
                                      slotId: slot._id || '',
                                      candidateName,
                                    })}
                                    className="text-[11px] font-semibold text-muted-foreground hover:underline hover:text-[#EF4444] bg-none border-none cursor-pointer"
                                  >
                                    Cancel Interview
                                  </button>
                                )}
                              </div>
                            </div>
                            
                            <div className="text-xs text-muted-foreground border-t md:border-t-0 border-border pt-2 md:pt-0 font-medium">
                              Candidate ID: <span className="font-mono text-foreground font-semibold">{candidateId.slice(-6)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            ) : (
              <div className="py-20 text-center text-sm text-muted-foreground">
                Select or create an interviewer to visualize schedules
              </div>
            )}
          </div>

        </CardContent>
      </Card>

      {/* Confirmation Dialog: Cancel Interview */}
      <Dialog open={cancelSlot !== null} onOpenChange={(open) => !open && setCancelSlot(null)}>
        <DialogContent className="bg-card border-[#EF4444]/30 text-foreground max-w-sm sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EF4444]/10 mb-4 animate-bounce">
              <AlertTriangle className="h-6 w-6 text-[#EF4444]" />
            </div>
            <DialogTitle className="text-center text-lg font-bold text-foreground">Cancel Interview Slot?</DialogTitle>
            <DialogDescription className="text-muted-foreground text-center text-xs mt-2 leading-relaxed">
              Are you sure you want to cancel the interview for **{cancelSlot?.candidateName}**? This slot will remain in records as Cancelled and will not count as double booking.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-row items-center justify-end gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setCancelSlot(null)}
              className="border-border hover:bg-secondary text-foreground flex-1 sm:flex-none"
            >
              Back
            </Button>
            <Button 
              type="button" 
              onClick={handleCancelConfirm}
              className="bg-[#EF4444] text-white hover:bg-[#EF4444]/80 border-0 flex-1 sm:flex-none"
            >
              Cancel Interview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog Form */}
      <Dialog open={rescheduleSlot !== null} onOpenChange={(open) => !open && setRescheduleSlot(null)}>
        <DialogContent className="bg-card border-border text-foreground max-w-sm sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reschedule Interview Slot</DialogTitle>
            <DialogDescription className="text-muted-foreground text-xs">
              Change date/time range for candidate **{rescheduleSlot?.candidateName}**. Rescheduling restores status to Scheduled.
            </DialogDescription>
          </DialogHeader>
          {rescheduleSlot && (
            <form onSubmit={handleRescheduleSubmit} className="space-y-4">
              
              {/* Start Date & Time */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">New Start Date</Label>
                  <input
                    type="date"
                    required
                    min={todayString}
                    value={rescheduleSlot.startDate}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    onChange={(e) => setRescheduleSlot(prev => prev ? ({ ...prev, startDate: e.target.value }) : null)}
                    className="flex h-8 w-full rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground outline-none focus-visible:border-[#6366F1] transition-colors cursor-pointer"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium">New Start Time</Label>
                  <input
                    type="time"
                    required
                    value={rescheduleSlot.startTime}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    onChange={(e) => setRescheduleSlot(prev => prev ? ({ ...prev, startTime: e.target.value }) : null)}
                    className="flex h-8 w-full rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground outline-none focus-visible:border-[#6366F1] transition-colors cursor-pointer"
                  />
                </div>
              </div>

              {/* End Date & Time */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label className="text-xs font-medium">New End Date</Label>
                  <input
                    type="date"
                    required
                    min={todayString}
                    value={rescheduleSlot.endDate}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    onChange={(e) => setRescheduleSlot(prev => prev ? ({ ...prev, endDate: e.target.value }) : null)}
                    className="flex h-8 w-full rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground outline-none focus-visible:border-[#6366F1] transition-colors cursor-pointer"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium">New End Time</Label>
                  <input
                    type="time"
                    required
                    value={rescheduleSlot.endTime}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    onChange={(e) => setRescheduleSlot(prev => prev ? ({ ...prev, endTime: e.target.value }) : null)}
                    className="flex h-8 w-full rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground outline-none focus-visible:border-[#6366F1] transition-colors cursor-pointer"
                  />
                </div>
              </div>

              <DialogFooter className="mt-6 flex flex-row items-center justify-end gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setRescheduleSlot(null)}
                  className="border-border hover:bg-secondary text-foreground flex-1 sm:flex-none"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-[#6366F1] hover:bg-[#4F46E5] text-white flex-1 sm:flex-none"
                  disabled={isRescheduling}
                >
                  {isRescheduling ? 'Saving...' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
