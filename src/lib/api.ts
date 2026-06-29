const BASE_URL = process.env.NEXT_PUBLIC_API_URL

export interface Interviewer {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface InterviewSlot {
  _id?: string;
  interviewerId: Interviewer | string;
  startTime: string; // ISO String
  endTime: string; // ISO String
  status?: 'Scheduled' | 'Cancelled';
  funnelStatus?: 'Applied' | 'Technical Round' | 'Offered';
}

export interface Candidate {
  _id: string;
  name: string;
  email: string;
  status: 'Applied' | 'Technical Round' | 'Offered';
  interviewSlots: InterviewSlot[];
  createdAt: string;
  updatedAt: string;
}

export class ApiError extends Error {
  status: number;
  conflictingCandidate?: string;

  constructor(message: string, status: number, conflictingCandidate?: string) {
    super(message);
    this.status = status;
    this.conflictingCandidate = conflictingCandidate;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = json.error || 'Something went wrong';
    throw new ApiError(errorMsg, response.status, json.conflictingCandidate);
  }

  return json.data;
}

export const api = {
  getCandidates: () => request<Candidate[]>('/api/candidate'),
  
  createCandidate: (data: { name: string; email: string }) =>
    request<Candidate>('/api/candidate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateCandidateStatus: (id: string, status: string) =>
    request<Candidate>(`/api/candidate/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),

  getInterviewers: () => request<Interviewer[]>('/api/interviewer'),

  createInterviewer: (data: { name: string; email: string }) =>
    request<Interviewer>('/api/interviewer', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  scheduleInterview: (data: {
    candidateId: string;
    interviewerId: string;
    startTime: string; // ISO string
    endTime: string; // ISO string
    funnelStatus?: 'Applied' | 'Technical Round' | 'Offered';
  }) =>
    request<Candidate>('/api/schedule', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteCandidate: (id: string) =>
    request<Candidate>(`/api/candidate/${id}`, {
      method: 'DELETE',
    }),

  deleteInterviewer: (id: string) =>
    request<Interviewer>(`/api/interviewer/${id}`, {
      method: 'DELETE',
    }),

  cancelInterview: (candidateId: string, slotId: string) =>
    request<Candidate>(`/api/schedule/${candidateId}/${slotId}`, {
      method: 'DELETE',
    }),

  rescheduleInterview: (candidateId: string, slotId: string, startTime: string, endTime: string) =>
    request<Candidate>(`/api/schedule/${candidateId}/${slotId}`, {
      method: 'PUT',
      body: JSON.stringify({ startTime, endTime }),
    }),
};
