'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Mail, Trash2, AlertTriangle } from 'lucide-react';
import { Interviewer } from '@/lib/api';

interface InterviewersPoolProps {
  interviewers: Interviewer[];
  onAddInterviewerClick: () => void;
  onDeleteInterviewer: (id: string) => void;
  isLoading: boolean;
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-zinc-200/60 dark:bg-zinc-800/60 ${className}`} />;
}

export default function InterviewersPool({
  interviewers,
  onAddInterviewerClick,
  onDeleteInterviewer,
  isLoading,
}: InterviewersPoolProps) {

  const [deleteInterviewerId, setDeleteInterviewerId] = useState<string | null>(null);

  const confirmDeleteInterviewer = interviewers.find(i => i._id === deleteInterviewerId);

  const handleDeleteConfirm = () => {
    if (deleteInterviewerId) {
      onDeleteInterviewer(deleteInterviewerId);
      setDeleteInterviewerId(null);
    }
  };

  return (
    <>
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-6 space-y-0">
          <div>
            <CardTitle className="text-lg font-semibold text-foreground">Technical Interviewers Panel</CardTitle>
            <CardDescription className="text-muted-foreground text-xs mt-1">Manage and register recruitment panel list.</CardDescription>
          </div>
          <Button 
            onClick={onAddInterviewerClick}
            className="bg-[#6366F1] hover:bg-[#4F46E5] text-white"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Interviewer
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="border-b border-border">
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-foreground pl-6">Name</TableHead>
                <TableHead className="text-foreground">Email</TableHead>
                <TableHead className="text-foreground">Registered On</TableHead>
                <TableHead className="text-foreground pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 2 }).map((_, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="pl-6"><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-36" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell className="pr-6 text-right"><Skeleton className="h-7 w-7 inline-block rounded-lg" /></TableCell>
                  </TableRow>
                ))
              ) : interviewers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground font-medium">No interviewers registered yet.</TableCell>
                </TableRow>
              ) : (
                interviewers.map((i) => (
                  <TableRow key={i._id} className="border-b border-border hover:bg-secondary/20 animate-fade-in">
                    <TableCell className="font-bold text-foreground pl-6">{i.name}</TableCell>
                    <TableCell>
                      <a 
                        href={`mailto:${i.email}`} 
                        className="text-muted-foreground hover:text-[#6366F1] hover:underline inline-flex items-center gap-1.5 font-medium"
                      >
                        <Mail className="h-3.5 w-3.5 text-muted-foreground/60" />
                        {i.email}
                      </a>
                    </TableCell>
                    <TableCell className="text-muted-foreground font-medium">{new Date(i.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button
                        onClick={() => setDeleteInterviewerId(i._id)}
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

      {/* Confirmation Dialog for Interviewer Deletion */}
      <Dialog open={deleteInterviewerId !== null} onOpenChange={(open) => !open && setDeleteInterviewerId(null)}>
        <DialogContent className="bg-card border-[#EF4444]/30 text-foreground max-w-sm sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EF4444]/10 mb-4 animate-bounce">
              <AlertTriangle className="h-6 w-6 text-[#EF4444]" />
            </div>
            <DialogTitle className="text-center text-lg font-bold text-foreground">Delete Interviewer?</DialogTitle>
            <DialogDescription className="text-muted-foreground text-center text-xs mt-2 leading-relaxed">
              Are you absolutely sure you want to delete **{confirmDeleteInterviewer?.name}**? This will permanently cancel all scheduled interview slots with this interviewer across all candidates.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex flex-row items-center justify-end gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setDeleteInterviewerId(null)}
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
