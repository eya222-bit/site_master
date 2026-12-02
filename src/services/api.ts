import type {
  ApplicationStatus,
  AuthUser,
  CampaignInfo,
  CandidateApplication,
  DocumentAttachment,
  MasterProgram,
} from '../types/portal';

const TOKEN_STORAGE_KEY = 'master_portal_token';
const USER_STORAGE_KEY = 'master_portal_user';

export function getStoredSession(): { token: string | null; user: AuthUser | null } {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const rawUser = localStorage.getItem(USER_STORAGE_KEY);
    return {
      token,
      user: rawUser ? (JSON.parse(rawUser) as AuthUser) : null,
    };
  } catch {
    return { token: null, user: null };
  }
}

export function saveStoredSession(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { token } = getStoredSession();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Erreur serveur (${res.status})`);
  }
  return data as T;
}

export const api = {
  login(email: string, password: string) {
    return request<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register(fullName: string, email: string, password: string) {
    return request<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    });
  },

  getMasters() {
    return request<{ campaign: CampaignInfo; masters: MasterProgram[] }>('/api/masters');
  },

  createMaster(payload: {
    code: string;
    title: string;
    department: string;
    type: 'Recherche' | 'Professionnel';
    capacity: number;
    waitingListLimit: number;
    prerequisites: string;
    weights: { s1s4: number; s5s6: number; mentionBonus: number; repeatPenalty: number };
  }) {
    return request<MasterProgram>('/api/masters', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  toggleMaster(id: string) {
    return request<MasterProgram>(`/api/masters/${id}/toggle`, { method: 'PATCH' });
  },

  updateCampaign(payload: { open?: boolean; deadline?: string }) {
    return request<CampaignInfo>('/api/campaign', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getMyApplications() {
    return request<CandidateApplication[]>('/api/applications/mine');
  },

  submitApplication(payload: {
    cin: string;
    phone: string;
    originUniversity: string;
    diplomaTitle: string;
    graduationYear: number;
    mention: CandidateApplication['mention'];
    repeatCount: number;
    grades: CandidateApplication['grades'];
    masterId: string;
    choiceOrder: number;
    documents: Array<Pick<DocumentAttachment, 'type' | 'fileName' | 'mimeType' | 'sizeKb'>>;
  }) {
    return request<CandidateApplication>('/api/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  rectifyApplication(id: string, fileName: string, sizeKb: number) {
    return request<CandidateApplication>(`/api/applications/${id}/rectify`, {
      method: 'PATCH',
      body: JSON.stringify({ fileName, sizeKb }),
    });
  },

  confirmAdmission(id: string, receiptName: string) {
    return request<CandidateApplication>(`/api/applications/${id}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ receiptName }),
    });
  },

  withdrawApplication(id: string) {
    return request<{ withdrawn: CandidateApplication; promoted: CandidateApplication | null }>(
      `/api/applications/${id}/withdraw`,
      { method: 'POST' }
    );
  },

  getAllApplications(masterId = 'all', status = 'all') {
    const params = new URLSearchParams({ masterId, status });
    return request<CandidateApplication[]>(`/api/applications?${params.toString()}`);
  },

  verifyApplication(
    id: string,
    decision: Extract<ApplicationStatus, 'VERIFIE' | 'A_CORRIGER' | 'REJETE' | 'INSCRIT'>,
    comment: string
  ) {
    return request<CandidateApplication>(`/api/applications/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ decision, comment }),
    });
  },

  setInterviewScore(id: string, interviewScore: number) {
    return request<CandidateApplication>(`/api/applications/${id}/interview`, {
      method: 'PATCH',
      body: JSON.stringify({ interviewScore }),
    });
  },

  rankMaster(masterId: string) {
    return request<{ master: MasterProgram; ranked: CandidateApplication[] }>(
      `/api/commission/rank/${masterId}`,
      { method: 'POST' }
    );
  },

  deliberateMaster(masterId: string) {
    return request<{ master: MasterProgram; results: CandidateApplication[] }>(
      `/api/commission/deliberate/${masterId}`,
      { method: 'POST' }
    );
  },
};
