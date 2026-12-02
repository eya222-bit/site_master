import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

type Role = 'CANDIDAT' | 'SCOLARITE' | 'COMMISSION' | 'ADMIN';
type ApplicationStatus =
  | 'SOUMIS'
  | 'VERIFIE'
  | 'A_CORRIGER'
  | 'REJETE'
  | 'ADMIS'
  | 'LISTE_ATTENTE'
  | 'CONFIRME'
  | 'INSCRIT'
  | 'DESISTE';

interface AppUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

interface MasterProgram {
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
}

interface DocumentAttachment {
  id: string;
  type: 'CIN' | 'RELEVES' | 'DIPLOME' | 'CV' | 'QUITTANCE';
  fileName: string;
  mimeType: string;
  sizeKb: number;
  uploadedAt: string;
}

interface CandidateApplication {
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

interface DatabaseState {
  campaignOpen: boolean;
  campaignName: string;
  campaignDeadline: string;
  users: AppUser[];
  masters: MasterProgram[];
  applications: CandidateApplication[];
}

interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    fullName: string;
    role: Role;
  };
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'master_db.json');
const TOKEN_SECRET =
  process.env.SESSION_SECRET || 'master-conception-dev-signing-secret-2026';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload: {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString(
    'base64url'
  );
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 12;
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyToken(token: string): {
  id: string;
  email: string;
  fullName: string;
  role: Role;
} | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', TOKEN_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');
    if (sig !== expectedSig) return null;
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (typeof decoded.exp === 'number' && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      id: decoded.id,
      email: decoded.email,
      fullName: decoded.fullName,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

function computeScore(app: CandidateApplication, master: MasterProgram): number {
  const avgS1S4 =
    (app.grades.s1 + app.grades.s2 + app.grades.s3 + app.grades.s4) / 4;
  const avgS5S6 = (app.grades.s5 + app.grades.s6) / 2;

  const mentionMap: Record<CandidateApplication['mention'], number> = {
    Passable: 0,
    'Assez Bien': 1,
    Bien: 2,
    'Très Bien': 3,
  };

  const baseScore =
    avgS1S4 * master.weights.s1s4 +
    avgS5S6 * master.weights.s5s6 +
    mentionMap[app.mention] * master.weights.mentionBonus -
    app.repeatCount * master.weights.repeatPenalty;

  const finalScore =
    app.interviewScore !== null
      ? baseScore * 0.75 + app.interviewScore * 0.25
      : baseScore;

  return Math.round(Math.max(0, finalScore) * 100) / 100;
}

function createInitialDb(): DatabaseState {
  const demoPass = hashPassword('Master2026!');
  const masters: MasterProgram[] = [
    {
      id: 'm-ia',
      code: 'MR-IA-01',
      title: 'Master Recherche en Intelligence Artificielle & Science des Données',
      department: 'Informatique',
      type: 'Recherche',
      capacity: 2,
      waitingListLimit: 3,
      prerequisites: 'Licence en Informatique, Mathématiques Appliquées ou diplôme équivalent',
      deadline: '2026-07-15',
      weights: { s1s4: 0.4, s5s6: 0.6, mentionBonus: 0.75, repeatPenalty: 1.0 },
      isOpen: true,
      published: false,
    },
    {
      id: 'm-gl',
      code: 'MP-GL-02',
      title: 'Master Professionnel en Génie Logiciel & Architectures Cloud',
      department: 'Informatique',
      type: 'Professionnel',
      capacity: 3,
      waitingListLimit: 4,
      prerequisites: 'Licence en Génie Logiciel, Sciences de l’Informatique ou Réseaux',
      deadline: '2026-07-15',
      weights: { s1s4: 0.35, s5s6: 0.65, mentionBonus: 0.6, repeatPenalty: 0.75 },
      isOpen: true,
      published: false,
    },
    {
      id: 'm-sec',
      code: 'MP-CS-03',
      title: 'Master Professionnel en Cybersécurité & Systèmes Distribués',
      department: 'Télécommunications & Réseaux',
      type: 'Professionnel',
      capacity: 2,
      waitingListLimit: 3,
      prerequisites: 'Licence en Réseaux, Systèmes Embarqués ou Informatique',
      deadline: '2026-07-20',
      weights: { s1s4: 0.4, s5s6: 0.6, mentionBonus: 0.5, repeatPenalty: 1.0 },
      isOpen: true,
      published: false,
    },
    {
      id: 'm-ro',
      code: 'MR-RO-04',
      title: 'Master Recherche en Mathématiques Appliquées & Optimisation',
      department: 'Mathématiques',
      type: 'Recherche',
      capacity: 2,
      waitingListLimit: 2,
      prerequisites: 'Licence en Mathématiques Fondamentales ou Appliquées',
      deadline: '2026-07-10',
      weights: { s1s4: 0.45, s5s6: 0.55, mentionBonus: 0.8, repeatPenalty: 1.2 },
      isOpen: true,
      published: false,
    },
  ];

  const users: AppUser[] = [
    {
      id: 'u-cand-1',
      email: 'eya.rmedi@etudiant-fst.utm.tn',
      fullName: 'Eya Rmedi',
      passwordHash: demoPass,
      role: 'CANDIDAT',
      createdAt: '2026-06-20T09:00:00Z',
    },
    {
      id: 'u-scol-1',
      email: 'scolarite@universite.tn',
      fullName: 'Sonia Ben Ali (Scolarité)',
      passwordHash: demoPass,
      role: 'SCOLARITE',
      createdAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'u-comm-1',
      email: 'commission@universite.tn',
      fullName: 'Pr. Karim Mansouri (Président Jury)',
      passwordHash: demoPass,
      role: 'COMMISSION',
      createdAt: '2026-06-01T08:00:00Z',
    },
    {
      id: 'u-admin-1',
      email: 'admin@universite.tn',
      fullName: 'Direction SI (Administrateur)',
      passwordHash: demoPass,
      role: 'ADMIN',
      createdAt: '2026-06-01T08:00:00Z',
    },
  ];

  const rawApps: CandidateApplication[] = [
    {
      id: 'app-101',
      referenceNumber: 'MST-2026-0101',
      candidateId: 'u-cand-1',
      candidateName: 'Eya Rmedi',
      candidateEmail: 'eya.rmedi@etudiant-fst.utm.tn',
      cin: '09845122',
      phone: '+216 54 321 100',
      originUniversity: 'Faculté des Sciences de Tunis (UTM)',
      diplomaTitle: 'Licence en Sciences de l’Informatique',
      graduationYear: 2026,
      mention: 'Très Bien',
      repeatCount: 0,
      grades: { s1: 15.2, s2: 15.8, s3: 16.1, s4: 16.4, s5: 16.9, s6: 17.2 },
      masterId: 'm-ia',
      masterTitle: masters[0].title,
      choiceOrder: 1,
      interviewScore: null,
      computedScore: null,
      rank: null,
      status: 'VERIFIE',
      staffComment: 'Relevés S1–S6 conformes aux originaux scannés.',
      documents: [
        {
          id: 'doc-1',
          type: 'CIN',
          fileName: 'cin_eya_rmedi.pdf',
          mimeType: 'application/pdf',
          sizeKb: 420,
          uploadedAt: '2026-06-22T10:15:00Z',
        },
        {
          id: 'doc-2',
          type: 'RELEVES',
          fileName: 'releves_notes_s1_s6.pdf',
          mimeType: 'application/pdf',
          sizeKb: 1480,
          uploadedAt: '2026-06-22T10:16:00Z',
        },
        {
          id: 'doc-3',
          type: 'DIPLOME',
          fileName: 'attestation_reussite_licence.pdf',
          mimeType: 'application/pdf',
          sizeKb: 690,
          uploadedAt: '2026-06-22T10:17:00Z',
        },
      ],
      submittedAt: '2026-06-22T10:18:00Z',
      updatedAt: '2026-06-24T14:20:00Z',
    },
    {
      id: 'app-102',
      referenceNumber: 'MST-2026-0102',
      candidateId: 'u-cand-2',
      candidateName: 'Yassine Trabelsi',
      candidateEmail: 'yassine.trabelsi@etudiant.tn',
      cin: '11223344',
      phone: '+216 22 456 789',
      originUniversity: 'ISI Ariana (UTM)',
      diplomaTitle: 'Licence en Génie Logiciel et Systèmes d’Information',
      graduationYear: 2026,
      mention: 'Bien',
      repeatCount: 0,
      grades: { s1: 14.1, s2: 14.5, s3: 14.8, s4: 15.0, s5: 15.6, s6: 16.0 },
      masterId: 'm-ia',
      masterTitle: masters[0].title,
      choiceOrder: 1,
      interviewScore: null,
      computedScore: null,
      rank: null,
      status: 'VERIFIE',
      staffComment: 'Dossier complet et vérifié.',
      documents: [
        {
          id: 'doc-4',
          type: 'RELEVES',
          fileName: 'releves_yassine.pdf',
          mimeType: 'application/pdf',
          sizeKb: 1120,
          uploadedAt: '2026-06-23T11:00:00Z',
        },
      ],
      submittedAt: '2026-06-23T11:05:00Z',
      updatedAt: '2026-06-24T16:10:00Z',
    },
    {
      id: 'app-103',
      referenceNumber: 'MST-2026-0103',
      candidateId: 'u-cand-3',
      candidateName: 'Meriem Gharbi',
      candidateEmail: 'meriem.gharbi@etudiant.tn',
      cin: '08765432',
      phone: '+216 98 112 233',
      originUniversity: 'Faculté des Sciences de Monastir',
      diplomaTitle: 'Licence en Informatique',
      graduationYear: 2025,
      mention: 'Assez Bien',
      repeatCount: 1,
      grades: { s1: 12.2, s2: 12.8, s3: 13.0, s4: 13.1, s5: 13.6, s6: 14.0 },
      masterId: 'm-ia',
      masterTitle: masters[0].title,
      choiceOrder: 1,
      interviewScore: null,
      computedScore: null,
      rank: null,
      status: 'VERIFIE',
      staffComment: 'Éligible sous réserve du quota.',
      documents: [
        {
          id: 'doc-5',
          type: 'RELEVES',
          fileName: 'releves_meriem.pdf',
          mimeType: 'application/pdf',
          sizeKb: 980,
          uploadedAt: '2026-06-25T09:10:00Z',
        },
      ],
      submittedAt: '2026-06-25T09:15:00Z',
      updatedAt: '2026-06-26T10:00:00Z',
    },
    {
      id: 'app-104',
      referenceNumber: 'MST-2026-0104',
      candidateId: 'u-cand-4',
      candidateName: 'Ahmed Khelifi',
      candidateEmail: 'ahmed.khelifi@etudiant.tn',
      cin: '14567890',
      phone: '+216 55 889 900',
      originUniversity: 'INSAT',
      diplomaTitle: 'Licence Appliquée en Informatique Industrielle',
      graduationYear: 2026,
      mention: 'Bien',
      repeatCount: 0,
      grades: { s1: 13.5, s2: 14.0, s3: 14.2, s4: 14.4, s5: 14.9, s6: 15.1 },
      masterId: 'm-gl',
      masterTitle: masters[1].title,
      choiceOrder: 1,
      interviewScore: null,
      computedScore: null,
      rank: null,
      status: 'SOUMIS',
      staffComment: '',
      documents: [
        {
          id: 'doc-6',
          type: 'RELEVES',
          fileName: 'releves_ahmed.pdf',
          mimeType: 'application/pdf',
          sizeKb: 1050,
          uploadedAt: '2026-06-27T14:40:00Z',
        },
      ],
      submittedAt: '2026-06-27T14:42:00Z',
      updatedAt: '2026-06-27T14:42:00Z',
    },
  ];

  // Pre-compute initial scores for verified apps
  for (const app of rawApps) {
    const m = masters.find((x) => x.id === app.masterId);
    if (m && app.status === 'VERIFIE') {
      app.computedScore = computeScore(app, m);
    }
  }

  return {
    campaignOpen: true,
    campaignName: 'Campagne Nationale d’Admission en Master 2026–2027',
    campaignDeadline: '2026-07-20',
    users,
    masters,
    applications: rawApps,
  };
}

function loadDb(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw) as DatabaseState;
  } catch {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

function saveDb(db: DatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function requireAuth(roles?: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentification requise.' });
      return;
    }
    const token = authHeader.slice(7);
    const user = verifyToken(token);
    if (!user) {
      res.status(401).json({ error: 'Session expirée ou invalide.' });
      return;
    }
    if (roles && !roles.includes(user.role)) {
      res.status(403).json({ error: 'Accès refusé pour ce rôle.' });
      return;
    }
    req.user = user;
    next();
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'UP', engine: 'Express REST (Spring Boot Contract)' });
  });

  // --- AUTH ---
  app.post('/api/auth/register', (req, res) => {
    const { email, fullName, password } = req.body ?? {};
    if (!email || !fullName || !password || String(password).length < 6) {
      res.status(400).json({
        error: 'Veuillez renseigner un nom complet, un e-mail valide et un mot de passe (6 car. min).',
      });
      return;
    }
    const db = loadDb();
    const normalizedEmail = String(email).trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'Un compte existe déjà avec cette adresse e-mail.' });
      return;
    }
    const newUser: AppUser = {
      id: `u-cand-${Date.now()}`,
      email: normalizedEmail,
      fullName: String(fullName).trim(),
      passwordHash: hashPassword(String(password)),
      role: 'CANDIDAT',
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDb(db);

    const token = signToken({
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
    });
    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: 'Identifiant et mot de passe requis.' });
      return;
    }
    const db = loadDb();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === String(email).trim().toLowerCase()
    );
    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      res.status(401).json({ error: 'Identifiants invalides.' });
      return;
    }
    const token = signToken({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    });
  });

  app.get('/api/auth/me', requireAuth(), (req: AuthRequest, res) => {
    res.json({ user: req.user });
  });

  // --- MASTERS CATALOG ---
  app.get('/api/masters', (_req, res) => {
    const db = loadDb();
    const countsByMaster: Record<string, number> = {};
    for (const a of db.applications) {
      countsByMaster[a.masterId] = (countsByMaster[a.masterId] || 0) + 1;
    }
    res.json({
      campaign: {
        name: db.campaignName,
        open: db.campaignOpen,
        deadline: db.campaignDeadline,
      },
      masters: db.masters.map((m) => ({
        ...m,
        applicantCount: countsByMaster[m.id] || 0,
      })),
    });
  });

  app.post('/api/masters', requireAuth(['ADMIN']), (req: AuthRequest, res) => {
    const body = req.body ?? {};
    if (!body.code || !body.title || !body.department) {
      res.status(400).json({ error: 'Code, intitulé et département sont obligatoires.' });
      return;
    }
    const db = loadDb();
    const created: MasterProgram = {
      id: `m-${Date.now()}`,
      code: String(body.code).trim().toUpperCase(),
      title: String(body.title).trim(),
      department: String(body.department).trim(),
      type: body.type === 'Professionnel' ? 'Professionnel' : 'Recherche',
      capacity: Math.max(1, Number(body.capacity) || 20),
      waitingListLimit: Math.max(1, Number(body.waitingListLimit) || 10),
      prerequisites: String(body.prerequisites || 'Licence dans la spécialité'),
      deadline: String(body.deadline || db.campaignDeadline),
      weights: {
        s1s4: Number(body.weights?.s1s4 ?? 0.4),
        s5s6: Number(body.weights?.s5s6 ?? 0.6),
        mentionBonus: Number(body.weights?.mentionBonus ?? 0.75),
        repeatPenalty: Number(body.weights?.repeatPenalty ?? 1.0),
      },
      isOpen: true,
      published: false,
    };
    db.masters.push(created);
    saveDb(db);
    res.status(201).json(created);
  });

  app.patch('/api/masters/:id/toggle', requireAuth(['ADMIN']), (req: AuthRequest, res) => {
    const db = loadDb();
    const master = db.masters.find((m) => m.id === req.params.id);
    if (!master) {
      res.status(404).json({ error: 'Master introuvable.' });
      return;
    }
    master.isOpen = !master.isOpen;
    saveDb(db);
    res.json(master);
  });

  app.patch('/api/campaign', requireAuth(['ADMIN']), (req: AuthRequest, res) => {
    const db = loadDb();
    if (typeof req.body?.open === 'boolean') db.campaignOpen = req.body.open;
    if (typeof req.body?.deadline === 'string') db.campaignDeadline = req.body.deadline;
    saveDb(db);
    res.json({
      name: db.campaignName,
      open: db.campaignOpen,
      deadline: db.campaignDeadline,
    });
  });

  // --- CANDIDATE APPLICATIONS ---
  app.get('/api/applications/mine', requireAuth(['CANDIDAT']), (req: AuthRequest, res) => {
    const db = loadDb();
    const items = db.applications.filter(
      (a) =>
        a.candidateId === req.user!.id ||
        a.candidateEmail.toLowerCase() === req.user!.email.toLowerCase()
    );
    res.json(items);
  });

  app.post('/api/applications', requireAuth(['CANDIDAT']), (req: AuthRequest, res) => {
    const db = loadDb();
    if (!db.campaignOpen) {
      res.status(400).json({ error: 'La campagne de candidature est actuellement clôturée.' });
      return;
    }

    const body = req.body ?? {};
    const master = db.masters.find((m) => m.id === body.masterId);
    if (!master || !master.isOpen) {
      res.status(400).json({ error: 'Le parcours de Master sélectionné n’est pas ouvert.' });
      return;
    }

    const duplicate = db.applications.find(
      (a) =>
        (a.candidateId === req.user!.id ||
          a.candidateEmail.toLowerCase() === req.user!.email.toLowerCase()) &&
        a.masterId === master.id &&
        a.status !== 'DESISTE'
    );
    if (duplicate) {
      res.status(409).json({
        error: 'Vous avez déjà déposé une candidature active pour ce Master.',
      });
      return;
    }

    const grades = body.grades ?? {};
    const numericGrades = {
      s1: Number(grades.s1),
      s2: Number(grades.s2),
      s3: Number(grades.s3),
      s4: Number(grades.s4),
      s5: Number(grades.s5),
      s6: Number(grades.s6),
    };
    const allValidGrades = Object.values(numericGrades).every(
      (g) => Number.isFinite(g) && g >= 0 && g <= 20
    );
    if (!allValidGrades) {
      res.status(400).json({ error: 'Toutes les moyennes S1–S6 doivent être comprises entre 0 et 20.' });
      return;
    }

    const docs: DocumentAttachment[] = Array.isArray(body.documents)
      ? body.documents.map((d: Partial<DocumentAttachment>, idx: number) => ({
          id: `doc-${Date.now()}-${idx}`,
          type: (d.type as DocumentAttachment['type']) || 'RELEVES',
          fileName: String(d.fileName || 'piece_justificative.pdf'),
          mimeType: String(d.mimeType || 'application/pdf'),
          sizeKb: Number(d.sizeKb || 350),
          uploadedAt: new Date().toISOString(),
        }))
      : [];

    if (docs.length === 0) {
      res.status(400).json({ error: 'Veuillez joindre au moins un document justificatif.' });
      return;
    }

    const now = new Date().toISOString();
    const nextSeq = db.applications.length + 101;
    const newApp: CandidateApplication = {
      id: `app-${Date.now()}`,
      referenceNumber: `MST-2026-0${nextSeq}`,
      candidateId: req.user!.id,
      candidateName: req.user!.fullName,
      candidateEmail: req.user!.email,
      cin: String(body.cin || '').trim(),
      phone: String(body.phone || '').trim(),
      originUniversity: String(body.originUniversity || '').trim(),
      diplomaTitle: String(body.diplomaTitle || '').trim(),
      graduationYear: Number(body.graduationYear) || 2026,
      mention: body.mention || 'Bien',
      repeatCount: Math.max(0, Number(body.repeatCount) || 0),
      grades: numericGrades,
      masterId: master.id,
      masterTitle: master.title,
      choiceOrder: Math.max(1, Number(body.choiceOrder) || 1),
      interviewScore: null,
      computedScore: null,
      rank: null,
      status: 'SOUMIS',
      staffComment: '',
      documents: docs,
      submittedAt: now,
      updatedAt: now,
    };

    db.applications.unshift(newApp);
    saveDb(db);
    res.status(201).json(newApp);
  });

  // Candidate rectification when status is A_CORRIGER
  app.patch(
    '/api/applications/:id/rectify',
    requireAuth(['CANDIDAT']),
    (req: AuthRequest, res) => {
      const db = loadDb();
      const item = db.applications.find(
        (a) => a.id === req.params.id && a.candidateEmail === req.user!.email
      );
      if (!item) {
        res.status(404).json({ error: 'Dossier introuvable.' });
        return;
      }
      if (item.status !== 'A_CORRIGER') {
        res.status(400).json({ error: 'Ce dossier n’est pas en attente de rectification.' });
        return;
      }
      if (req.body?.fileName) {
        item.documents.push({
          id: `doc-${Date.now()}`,
          type: 'RELEVES',
          fileName: String(req.body.fileName),
          mimeType: 'application/pdf',
          sizeKb: Number(req.body.sizeKb || 480),
          uploadedAt: new Date().toISOString(),
        });
      }
      item.status = 'SOUMIS';
      item.staffComment = 'Pièce rectificative déposée par le candidat.';
      item.updatedAt = new Date().toISOString();
      saveDb(db);
      res.json(item);
    }
  );

  // Candidate confirm admission
  app.post(
    '/api/applications/:id/confirm',
    requireAuth(['CANDIDAT']),
    (req: AuthRequest, res) => {
      const db = loadDb();
      const item = db.applications.find(
        (a) => a.id === req.params.id && a.candidateEmail === req.user!.email
      );
      if (!item) {
        res.status(404).json({ error: 'Dossier introuvable.' });
        return;
      }
      if (item.status !== 'ADMIS') {
        res.status(400).json({ error: 'Seul un candidat admis peut confirmer sa place.' });
        return;
      }
      item.documents.push({
        id: `doc-quit-${Date.now()}`,
        type: 'QUITTANCE',
        fileName: String(req.body?.receiptName || 'quittance_inscription_2026.pdf'),
        mimeType: 'application/pdf',
        sizeKb: 310,
        uploadedAt: new Date().toISOString(),
      });
      item.status = 'CONFIRME';
      item.staffComment = 'Place confirmée par le candidat avec quittance jointe.';
      item.updatedAt = new Date().toISOString();
      saveDb(db);
      res.json(item);
    }
  );

  // Candidate withdraw -> auto-promote first on waiting list
  app.post(
    '/api/applications/:id/withdraw',
    requireAuth(['CANDIDAT']),
    (req: AuthRequest, res) => {
      const db = loadDb();
      const item = db.applications.find(
        (a) => a.id === req.params.id && a.candidateEmail === req.user!.email
      );
      if (!item) {
        res.status(404).json({ error: 'Dossier introuvable.' });
        return;
      }
      const wasAdmitted = item.status === 'ADMIS' || item.status === 'CONFIRME';
      item.status = 'DESISTE';
      item.staffComment = 'Désistement volontaire du candidat.';
      item.updatedAt = new Date().toISOString();

      let promoted: CandidateApplication | null = null;
      if (wasAdmitted) {
        const waiting = db.applications
          .filter((a) => a.masterId === item.masterId && a.status === 'LISTE_ATTENTE')
          .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999));
        if (waiting.length > 0) {
          promoted = waiting[0];
          promoted.status = 'ADMIS';
          promoted.staffComment =
            'Promu automatiquement depuis la liste d’attente suite à un désistement.';
          promoted.updatedAt = new Date().toISOString();
        }
      }

      saveDb(db);
      res.json({ withdrawn: item, promoted });
    }
  );

  // --- SCOLARITE & COMMISSION & ADMIN ---
  app.get(
    '/api/applications',
    requireAuth(['SCOLARITE', 'COMMISSION', 'ADMIN']),
    (req: AuthRequest, res) => {
      const db = loadDb();
      const { masterId, status } = req.query;
      let list = db.applications;
      if (typeof masterId === 'string' && masterId !== 'all') {
        list = list.filter((a) => a.masterId === masterId);
      }
      if (typeof status === 'string' && status !== 'all') {
        list = list.filter((a) => a.status === status);
      }
      res.json(list);
    }
  );

  app.patch(
    '/api/applications/:id/verify',
    requireAuth(['SCOLARITE', 'ADMIN']),
    (req: AuthRequest, res) => {
      const db = loadDb();
      const item = db.applications.find((a) => a.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Dossier introuvable.' });
        return;
      }
      const { decision, comment } = req.body ?? {};
      const allowed: ApplicationStatus[] = ['VERIFIE', 'A_CORRIGER', 'REJETE', 'INSCRIT'];
      if (!allowed.includes(decision)) {
        res.status(400).json({ error: 'Décision invalide.' });
        return;
      }
      item.status = decision;
      item.staffComment = String(comment || '').trim();
      item.updatedAt = new Date().toISOString();

      if (decision === 'VERIFIE') {
        const master = db.masters.find((m) => m.id === item.masterId);
        if (master) {
          item.computedScore = computeScore(item, master);
        }
      }
      saveDb(db);
      res.json(item);
    }
  );

  app.patch(
    '/api/applications/:id/interview',
    requireAuth(['COMMISSION']),
    (req: AuthRequest, res) => {
      const db = loadDb();
      const item = db.applications.find((a) => a.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Dossier introuvable.' });
        return;
      }
      const score = Number(req.body?.interviewScore);
      if (!Number.isFinite(score) || score < 0 || score > 20) {
        res.status(400).json({ error: 'La note d’entretien doit être entre 0 et 20.' });
        return;
      }
      item.interviewScore = Math.round(score * 100) / 100;
      const master = db.masters.find((m) => m.id === item.masterId);
      if (master) {
        item.computedScore = computeScore(item, master);
      }
      item.updatedAt = new Date().toISOString();
      saveDb(db);
      res.json(item);
    }
  );

  app.post(
    '/api/commission/rank/:masterId',
    requireAuth(['COMMISSION']),
    (req: AuthRequest, res) => {
      const db = loadDb();
      const master = db.masters.find((m) => m.id === req.params.masterId);
      if (!master) {
        res.status(404).json({ error: 'Master introuvable.' });
        return;
      }
      const eligible = db.applications.filter(
        (a) =>
          a.masterId === master.id &&
          ['VERIFIE', 'ADMIS', 'LISTE_ATTENTE'].includes(a.status)
      );
      for (const appItem of eligible) {
        appItem.computedScore = computeScore(appItem, master);
      }
      eligible.sort((a, b) => (b.computedScore ?? 0) - (a.computedScore ?? 0));
      eligible.forEach((appItem, idx) => {
        appItem.rank = idx + 1;
        appItem.updatedAt = new Date().toISOString();
      });
      saveDb(db);
      res.json({ master, ranked: eligible });
    }
  );

  app.post(
    '/api/commission/deliberate/:masterId',
    requireAuth(['COMMISSION']),
    (req: AuthRequest, res) => {
      const db = loadDb();
      const master = db.masters.find((m) => m.id === req.params.masterId);
      if (!master) {
        res.status(404).json({ error: 'Master introuvable.' });
        return;
      }
      const eligible = db.applications.filter(
        (a) =>
          a.masterId === master.id &&
          ['VERIFIE', 'ADMIS', 'LISTE_ATTENTE'].includes(a.status)
      );
      for (const appItem of eligible) {
        appItem.computedScore = computeScore(appItem, master);
      }
      eligible.sort((a, b) => (b.computedScore ?? 0) - (a.computedScore ?? 0));

      eligible.forEach((appItem, idx) => {
        const rank = idx + 1;
        appItem.rank = rank;
        if (rank <= master.capacity) {
          appItem.status = 'ADMIS';
          appItem.staffComment = `Admis en Liste Principale (Rang ${rank}/${master.capacity}).`;
        } else if (rank <= master.capacity + master.waitingListLimit) {
          appItem.status = 'LISTE_ATTENTE';
          appItem.staffComment = `Classé en Liste d’Attente (Rang ${rank - master.capacity}).`;
        } else {
          appItem.status = 'REJETE';
          appItem.staffComment = 'Non retenu après délibération du jury.';
        }
        appItem.updatedAt = new Date().toISOString();
      });
      master.published = true;
      saveDb(db);
      res.json({ master, results: eligible });
    }
  );

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Master Portail server listening on http://localhost:${PORT}`);
  });
}

startServer();
