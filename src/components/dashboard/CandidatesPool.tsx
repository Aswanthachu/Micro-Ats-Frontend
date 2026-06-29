'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Mail, Trash2, AlertTriangle } from 'lucide-react';
import { Candidate } from '@/lib/api';
import { formatSlotRange } from '@/lib/date-utils';

interface CandidatesPoolProps {
  candidates: Candidate[];
  statusFilter: 'All' | 'Applied' | 'Technical Round' | 'Offered';
  setStatusFilter: (filter: 'All' | 'Applied' | 'Technical Round' | 'Offered') => void;
  onUpdateStatus: (id: string, status: string) => void;
  onAddCandidateClick: () => void;
  onDeleteCandidate: (id: string) => void;
  isLoading: boolean;
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60 ${className}`} />;
}

export default function CandidatesPool({
  candidates,
  statusFilter,
  setStatusFilter,
  onUpdateStatus,
  onAddCandidateClick,
  onDeleteCandidate,
  isLoading,
}: CandidatesPoolProps) {
  
  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(null);

  // Filter candidates list
  const filteredCandidates = candidates.filter(cand => 
    statusFilter === 'All' ? true : cand.status === statusFilter
  );

  const confirmDeleteCandidate = candidates.find(c => c._id === deleteCandidateId);

  const handleDeleteConfirm = () => {
    if (deleteCandidateId) {
      onDeleteCandidate(deleteCandidateId);
      setDeleteCandidateId(null);
    }
  };

  return (
    <>
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border pb-6 gap-4">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold text-foreground">All Candidates</CardTitle>
            <CardDescription className="text-muted-foreground text-xs mt-1">Manage status toggles and scheduled interview slots.</CardDescription>
          </div>
          
          {/* Funnel filters and Add button */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-border rounded-lg bg-background p-0.5">
              {(['All', 'Applied', 'Technical Round', 'Offered'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-md transition-colors ${statusFilter === filter ? 'bg-[#6366F1] text-white' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <Button 
              onClick={onAddCandidateClick}
              className="bg-[#6366F1] hover:bg-[#4F46E5] text-white sm:w-auto w-full"
            >
              <Plus className="mr-2 h-4 w-4" /> Add Candidate
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="border-b border-border">
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-foreground pl-6">Name</TableHead>
                <TableHead className="text-foreground">Email</TableHead>
                <TableHead className="text-foreground">Funnel Status</TableHead>
                <TableHead className="text-foreground">Interview Slots</TableHead>
                <TableHead className="text-foreground pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="pl-6"><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-7 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell className="pr-6 text-right"><Skeleton className="h-7 w-7 inline-block rounded-lg" /></TableCell>
                  </TableRow>
                ))
              ) : filteredCandidates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground font-medium">No candidates found in this funnel status.</TableCell>
                </TableRow>
              ) : (
                filteredCandidates.map((cand) => (
                  <TableRow key={cand._id} className="border-b border-border hover:bg-secondary/20 animate-fade-in">
                    <TableCell className="font-bold text-foreground pl-6">{cand.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      <a 
                        href={`mailto:${cand.email}`} 
                        className="text-muted-foreground hover:text-[#6366F1] hover:underline inline-flex items-center gap-1.5 font-medium"
                      >
                        <Mail className="h-3.5 w-3.5 text-muted-foreground/60" />
                        {cand.email}
                      </a>
                    </TableCell>
                    <TableCell>
                      <div className="w-40">
                        <Select
                          value={cand.status}
                          onValueChange={(val) => onUpdateStatus(cand._id, val || 'Applied')}
                        >
                          <SelectTrigger className="bg-background border-border text-foreground h-9">
                            <SelectValue>
                              {cand.status}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent className="bg-card border-border text-foreground">
                            <SelectItem value="Applied">Applied</SelectItem>
                            <SelectItem value="Technical Round">Technical Round</SelectItem>
                            <SelectItem value="Offered">Offered</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </TableCell>
                    <TableCell>
                      {cand.interviewSlots.filter(s => s.status !== 'Cancelled').length === 0 ? (
                        <span className="text-muted-foreground text-xs font-medium">No bookings</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {cand.interviewSlots
                            .filter(s => s.status !== 'Cancelled')
                            .map((slot, idx) => (
                              <Badge 
                                key={idx} 
                                variant="outline" 
                                className="border-border bg-background text-xs text-foreground px-2 py-0.5 font-semibold"
                              >
                                {formatSlotRange(slot.startTime, slot.endTime)}
                              </Badge>
                            ))}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button
                        onClick={() => setDeleteCandidateId(cand._id)}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-[#EF4444]/10 text-muted-foreground hover:text-[#EF4444] rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Confirmation Dialog for Candidate Deletion */}
      <Dialog open={deleteCandidateId !== null} onOpenChange={(open) => !open && setDeleteCandidateId(null)}>
        <DialogContent className="bg-card border-[#EF4444]/30 text-foreground max-w-sm sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EF4444]/10 mb-4 animate-bounce">
              <AlertTriangle className="h-6 w-6 text-[#EF4444]" />
            </div>
            <DialogTitle className="text-center text-lg font-bold text-foreground">Delete Candidate?</DialogTitle>
            <DialogDescription className="text-muted-foreground text-center text-xs mt-2 leading-relaxed">
              Are you absolutely sure you want to delete **{confirmDeleteCandidate?.name}**? This action is permanent and will cancel all scheduled interview slots for this candidate.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-row items-center justify-end gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setDeleteCandidateId(null)}
              className="border-border hover:bg-secondary text-foreground flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              onClick={handleDeleteConfirm}
              className="bg-[#EF4444] text-white hover:bg-[#EF4444]/80 border-0 flex-1 sm:flex-none"
            >
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
