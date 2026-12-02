export type Role = 'CANDIDAT' | 'SCOLARITE' | 'COMMISSION' | 'ADMIN';

export type ApplicationStatus =
  | 'SOUMIS'
  | 'VERIFIE'
  | 'A_CORRIGER'
  | 'REJETE'
  | 'ADMIS'
  | 'LISTE_ATTENTE'
  | 'CONFIRME'
  | 'INSCRIT'
  | 'DESISTE';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface CampaignInfo {
  name: string;
  open: boolean;
  deadline: string;
}

export interface MasterProgram {
  id: string;
  code: string;
  title: string;
  department: string;
  type: 'Recherche' | 'Professionnel';
  capacity: number;
  waitingListLimit: number;
  prerequisites: string;
  deadline: string;
  weights: {
    s1s4: number;
    s5s6: number;
    mentionBonus: number;
    repeatPenalty: number;
  };
  isOpen: boolean;
  published: boolean;
  applicantCount?: number;
}

export interface DocumentAttachment {
  id: string;
  type: 'CIN' | 'RELEVES' | 'DIPLOME' | 'CV' | 'QUITTANCE';
  fileName: string;
  mimeType: string;
  sizeKb: number;
  uploadedAt: string;
}

export interface CandidateApplication {
  id: string;
  referenceNumber: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  cin: string;
  phone: string;
  originUniversity: string;
  diplomaTitle: string;
  graduationYear: number;
  mention: 'Passable' | 'Assez Bien' | 'Bien' | 'Très Bien';
  repeatCount: number;
  grades: {
    s1: number;
    s2: number;
    s3: number;
    s4: number;
    s5: number;
    s6: number;
  };
  masterId: string;
  masterTitle: string;
  choiceOrder: number;
  interviewScore: number | null;
  computedScore: number | null;
  rank: number | null;
  status: ApplicationStatus;
  staffComment: string;
  documents: DocumentAttachment[];
  submittedAt: string;
  updatedAt: string;
}

export const STATUS_META: Record<
  ApplicationStatus,
  { label: string; colorClass: string }
> = {
  SOUMIS: { label: 'Soumis · En attente de contrôle', colorClass: 'text-zinc-700' },
  VERIFIE: { label: 'Vérifié · Éligible au classement', colorClass: 'text-[#1E3A8A]' },
  A_CORRIGER: { label: 'À rectifier · Pièce demandée', colorClass: 'text-amber-700' },
  REJETE: { label: 'Non retenu', colorClass: 'text-red-700' },
  ADMIS: { label: 'Admis · Liste Principale', colorClass: 'text-emerald-700' },
  LISTE_ATTENTE: { label: 'Liste d’Attente', colorClass: 'text-amber-700' },
  CONFIRME: { label: 'Place confirmée · Quittance reçue', colorClass: 'text-[#1E3A8A]' },
  INSCRIT: { label: 'Inscription administrative validée', colorClass: 'text-emerald-800' },
  DESISTE: { label: 'Désistement enregistré', colorClass: 'text-zinc-500' },
};
