export interface ExistingStep {
  phase: string;
  title: string;
  actor: string;
  support: string;
  description: string;
  friction: string;
}

export interface CritiquePoint {
  id: string;
  axis: 'Opérationnel' | 'Fiabilité' | 'Transparence' | 'Sécurité';
  title: string;
  observation: string;
  impact: string;
  severity: 'Critique' | 'Majeur';
}

export interface SolutionModule {
  id: string;
  title: string;
  objective: string;
  capabilities: string[];
}

export interface ComparisonRow {
  criterion: string;
  before: string;
  after: string;
  gain: string;
}

export interface FunctionalReq {
  id: string;
  actor: 'Candidat' | 'Commission' | 'Scolarité' | 'Administrateur';
  module: string;
  title: string;
  description: string;
  priority: 'Haute' | 'Moyenne' | 'Normale';
}

export interface NonFunctionalReq {
  id: string;
  category: 'Sécurité' | 'Performance' | 'Ergonomie' | 'Fiabilité' | 'Maintenabilité';
  title: string;
  metric: string;
  description: string;
}

export interface UseCaseActor {
  id: string;
  name: string;
  role: string;
  side: 'left' | 'right';
  x: number;
  y: number;
}

export interface UseCaseNode {
  id: string;
  code: string;
  title: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  actors: string[];
  summary: string;
  preconditions: string[];
  nominalFlow: string[];
  alternativeFlow: string[];
  postconditions: string[];
}

export interface UseCaseRelation {
  from: string;
  to: string;
  type: 'include' | 'extend';
  label: string;
}

export interface SequenceParticipant {
  id: string;
  name: string;
  stereotype?: string;
  kind: 'actor' | 'boundary' | 'control' | 'entity';
}

export interface SequenceMessage {
  id: number;
  from: string;
  to: string;
  label: string;
  type: 'sync' | 'return' | 'async' | 'self';
  note: string;
  fragment?: {
    kind: 'alt' | 'opt' | 'loop';
    guard: string;
    spanMessages: number;
  };
}

export interface SequenceScenario {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  trigger: string;
  participants: SequenceParticipant[];
  messages: SequenceMessage[];
}

export const PROJECT_META = {
  title: 'Plateforme de Pré-inscription et Gestion des Candidatures en Master',
  subtitle: 'Dossier complet de conception logicielle et modélisation UML',
  scope: 'Cycle Master (M1 / M2) · Établissement Universitaire',
  methodology: 'Analyse du processus métier · Cahier des charges · Modélisation UML 2.5',
};

export const EXISTING_PROCESS: ExistingStep[] = [
  {
    phase: 'Étape 01',
    title: 'Publication des appels à candidature',
    actor: 'Administration / Départements',
    support: 'Affichage mural & PDF statiques sur le site facultaire',
    description:
      'Les conditions d’accès, capacités d’accueil et dates limites sont diffusées sous forme de circulaires PDF non structurées, parfois mises à jour tardivement.',
    friction: 'Informations dispersées, critères de pondération peu lisibles pour les candidats externes.',
  },
  {
    phase: 'Étape 02',
    title: 'Dépôt physique ou par messagerie électronique',
    actor: 'Candidat',
    support: 'Dossier papier ou envoi de pièces jointes par e-mail / Google Forms',
    description:
      'Le candidat rassemble relevés de notes, attestation de réussite, CIN et lettre de motivation, puis se déplace au guichet ou soumet un formulaire générique sans contrôle de cohérence.',
    friction: 'Files d’attente saturées, pièces illisibles ou manquantes détectées après clôture.',
  },
  {
    phase: 'Étape 03',
    title: 'Saisie manuelle et calcul des scores',
    actor: 'Service de Scolarité',
    support: 'Classeurs Excel hétérogènes',
    description:
      'Les agents recopient les moyennes des semestres (S1 à S6) et les mentions dans des feuilles de calcul locales afin d’appliquer la formule de classement de chaque Master.',
    friction: 'Risque élevé d’erreurs de frappe, formules dupliquées et absence d’historique des modifications.',
  },
  {
    phase: 'Étape 04',
    title: 'Délibération et gestion des listes',
    actor: 'Commission de Master',
    support: 'Réunions présentielles & PV papier',
    description:
      'La commission examine les classements provisoires, traite manuellement les cas d’équivalence puis arrête la liste principale et la liste d’attente.',
    friction: 'Délais de traitement longs (2 à 4 semaines) et gestion complexe des désistements en cascade.',
  },
  {
    phase: 'Étape 05',
    title: 'Inscription administrative définitive',
    actor: 'Candidat admis & Scolarité',
    support: 'Registre papier & reçu de paiement manuel',
    description:
      'Les étudiants retenus déposent les originaux au guichet dans un créneau court. Les places libérées obligent à rappeler manuellement les candidats en liste d’attente.',
    friction: 'Perte de places pédagogiques par manque de réactivité lors des repêchages.',
  },
];

export const CRITIQUE_POINTS: CritiquePoint[] = [
  {
    id: 'CR-01',
    axis: 'Opérationnel',
    title: 'Engorgement administratif lors des pics de dépôt',
    observation:
      'La réception physique ou par formulaires non reliés mobilise plusieurs agents pendant des semaines pour trier, renommer et vérifier manuellement chaque dossier.',
    impact: 'Allongement des délais de traitement et saturation du service de scolarité.',
    severity: 'Critique',
  },
  {
    id: 'CR-02',
    axis: 'Fiabilité',
    title: 'Erreurs de saisie et calcul manuel des scores de mérite',
    observation:
      'La retranscription des notes depuis des relevés PDF vers Excel expose le processus à des erreurs d’inversion de chiffres, de coefficients ou de conversion de mentions.',
    impact: 'Risque de contestation des résultats, recours administratifs et perte de crédibilité.',
    severity: 'Critique',
  },
  {
    id: 'CR-03',
    axis: 'Transparence',
    title: 'Absence de suivi en temps réel pour le candidat',
    observation:
      'Une fois le dossier déposé, le candidat ne dispose d’aucun tableau de bord indiquant si son dossier est complet, en cours d’expertise ou retenu en liste d’attente.',
    impact: 'Afflux d’appels téléphoniques, de courriels redondants et de déplacements inutiles.',
    severity: 'Majeur',
  },
  {
    id: 'CR-04',
    axis: 'Opérationnel',
    title: 'Gestion rigide des désistements et repêchages',
    observation:
      'L’appel téléphonique ou l’affichage séquentiel des listes d’attente ralentit considérablement le remplacement des candidats qui se désistent.',
    impact: 'Retard de démarrage des cours de Master et sous-utilisation des capacités d’accueil.',
    severity: 'Majeur',
  },
  {
    id: 'CR-05',
    axis: 'Sécurité',
    title: 'Stockage dispersé et faible traçabilité des documents',
    observation:
      'Les pièces justificatives transitent par boîtes mail ou clés USB sans chiffrement systématique, sans contrôle d’accès granulaire ni journal d’audit.',
    impact: 'Exposition des données personnelles (RGPD / protection des données) et risque de perte de fichiers.',
    severity: 'Critique',
  },
];

export const SOLUTION_MODULES: SolutionModule[] = [
  {
    id: 'MOD-01',
    title: 'Portail Candidat Guidé & Multi-Vœux',
    objective: 'Dématérialiser 100 % du dépôt avec validation syntaxique et documentaire dès la saisie.',
    capabilities: [
      'Création de compte vérifié par e-mail et authentification sécurisée',
      'Formulaire progressif par étapes (État civil, Cursus universitaire, Notes S1–S6, Choix ordonnés de Masters)',
      'Dépôt structuré des justificatifs PDF/JPEG avec contrôle automatique de format et taille',
      'Génération immédiate d’un récépissé horodaté avec numéro unique de candidature',
    ],
  },
  {
    id: 'MOD-02',
    title: 'Moteur d’Éligibilité & Scoring Automatisé',
    objective: 'Éliminer les erreurs de calcul grâce à des formules paramétrables par parcours de Master.',
    capabilities: [
      'Paramétrage des règles de pondération par filière (moyennes, mentions, année d’obtention, pénalité redoublement)',
      'Filtrage automatique des dossiers selon les prérequis (type de licence / diplôme requis)',
      'Recalcul instantané et auditabilité complète du détail du score pour chaque candidat',
    ],
  },
  {
    id: 'MOD-03',
    title: 'Espace Commission & Délibération',
    objective: 'Outiller les jurys de sélection pour instruire, vérifier et classer rapidement les candidatures.',
    capabilities: [
      'Interface de contrôle des pièces justificatives avec statuts explicites (Conforme, À corriger, Rejeté avec motif)',
      'Saisie des notes d’entretien ou d’épreuve écrite le cas échéant',
      'Génération automatique des listes Principale et d’Attente selon le quota défini',
      'Export officiel des procès-verbaux (PV) de délibération signables en PDF',
    ],
  },
  {
    id: 'MOD-04',
    title: 'Suivi Temps Réel & Repêchage Automatisé',
    objective: 'Fluidifier la confirmation des admis et l’avancement de la liste d’attente.',
    capabilities: [
      'Tableau de bord candidat affichant la progression exacte du dossier',
      'Notifications automatiques par e-mail et tableau de bord à chaque changement de statut',
      'Confirmation en ligne sous délai imparti avec bascule automatique vers le rang suivant en cas d’expiration',
      'Édition du dossier d’inscription administrative finale et de l’attestation de pré-inscription',
    ],
  },
];

export const BEFORE_AFTER_COMPARISON: ComparisonRow[] = [
  {
    criterion: 'Dépôt des candidatures',
    before: 'Guichet physique ou e-mails non structurés',
    after: 'Portail web 24/7 avec formulaire guidé et récépissé instantané',
    gain: '−90 % d’affluence au guichet',
  },
  {
    criterion: 'Calcul du score de sélection',
    before: 'Saisie manuelle sur feuilles Excel locales',
    after: 'Calcul automatique selon la formule paramétrée du Master',
    gain: '0 erreur arithmétique',
  },
  {
    criterion: 'Suivi par le candidat',
    before: 'Attente aveugle jusqu’à l’affichage final',
    after: 'Statut en temps réel (Déposé, Vérifié, Présélectionné, Admis)',
    gain: 'Transparence intégrale',
  },
  {
    criterion: 'Gestion de la liste d’attente',
    before: 'Appels manuels et retards de plusieurs jours',
    after: 'Confirmation en ligne chronométrée et repêchage automatique',
    gain: '100 % des places pourvues à temps',
  },
  {
    criterion: 'Traçabilité & Archivage',
    before: 'Dossiers papier et fichiers dispersés',
    after: 'Archivage centralisé chiffré avec journal d’audit complet',
    gain: 'Conformité & sécurité',
  },
];

export const FUNCTIONAL_REQUIREMENTS: FunctionalReq[] = [
  {
    id: 'BF-01',
    actor: 'Candidat',
    module: 'Authentification',
    title: 'Inscription et gestion du compte candidat',
    description:
      'Le candidat doit pouvoir créer un compte personnel via son adresse e-mail (avec lien d’activation), se connecter et réinitialiser son mot de passe de manière sécurisée.',
    priority: 'Haute',
  },
  {
    id: 'BF-02',
    actor: 'Candidat',
    module: 'Catalogue',
    title: 'Consultation des offres de Master et critères',
    description:
      'Le visiteur ou candidat peut consulter la liste des Masters ouverts (Recherche, Professionnel), les prérequis académiques, la capacité d’accueil et le calendrier.',
    priority: 'Haute',
  },
  {
    id: 'BF-03',
    actor: 'Candidat',
    module: 'Candidature',
    title: 'Saisie du profil académique et formulation des vœux',
    description:
      'Le candidat renseigne ses informations personnelles, son parcours universitaire (diplôme, université, notes semestrielles) et sélectionne jusqu’à N choix de Master classés par ordre de préférence.',
    priority: 'Haute',
  },
  {
    id: 'BF-04',
    actor: 'Candidat',
    module: 'Documents',
    title: 'Téléversement et prévisualisation des pièces justificatives',
    description:
      'Le système permet d’importer les pièces requises (CIN, relevés de notes, diplôme, CV) au format PDF/JPG avec contrôle de taille et validation avant soumission définitive.',
    priority: 'Haute',
  },
  {
    id: 'BF-05',
    actor: 'Candidat',
    module: 'Candidature',
    title: 'Soumission définitive et téléchargement du récépissé',
    description:
      'Après vérification récapitulative, le candidat valide sa candidature. Le dossier devient verrouillé (hors demande de complément) et un récépissé PDF avec QR code/référence est généré.',
    priority: 'Haute',
  },
  {
    id: 'BF-06',
    actor: 'Candidat',
    module: 'Suivi',
    title: 'Suivi de l’état du dossier et correction sur demande',
    description:
      'Le candidat visualise en temps réel l’avancement de son dossier et peut déposer une pièce rectificative si la scolarité signale un document non conforme avant la date limite.',
    priority: 'Moyenne',
  },
  {
    id: 'BF-07',
    actor: 'Candidat',
    module: 'Admission',
    title: 'Confirmation de place ou désistement en ligne',
    description:
      'Le candidat admis en liste principale ou repêché doit confirmer son maintien dans le délai imparti et téléverser le justificatif de frais d’inscription, ou déclarer son désistement.',
    priority: 'Haute',
  },
  {
    id: 'BF-08',
    actor: 'Scolarité',
    module: 'Instruction',
    title: 'Vérification de conformité des pièces justificatives',
    description:
      'L’agent de scolarité consulte les dossiers soumis, compare les notes saisies aux relevés scannés, valide la conformité ou demande une rectification motivée.',
    priority: 'Haute',
  },
  {
    id: 'BF-09',
    actor: 'Commission',
    module: 'Sélection',
    title: 'Calcul automatisé du score et classement des candidats',
    description:
      'La commission lance le calcul du score selon la formule propre au Master, filtre les candidats éligibles et génère un classement provisoire trié par mérite décroissant.',
    priority: 'Haute',
  },
  {
    id: 'BF-10',
    actor: 'Commission',
    module: 'Sélection',
    title: 'Saisie des notes d’entretien / test écrit',
    description:
      'Pour les Masters prévoyant une seconde phase de sélection, la commission convoque les présélectionnés et saisit les notes d’entretien intégrées au score final.',
    priority: 'Moyenne',
  },
  {
    id: 'BF-11',
    actor: 'Commission',
    module: 'Délibération',
    title: 'Arrêt et publication des listes (Principale & Attente)',
    description:
      'La commission valide la liste des admis et la liste d’attente dans la limite des places ouvertes, génère le PV de délibération et déclenche la publication officielle.',
    priority: 'Haute',
  },
  {
    id: 'BF-12',
    actor: 'Scolarité',
    module: 'Inscription',
    title: 'Validation finale et édition des attestations',
    description:
      'Le service de scolarité contrôle les originaux/quittances des candidats ayant confirmé, valide l’inscription administrative définitive et libère automatiquement les places non confirmées.',
    priority: 'Haute',
  },
  {
    id: 'BF-13',
    actor: 'Administrateur',
    module: 'Paramétrage',
    title: 'Configuration des campagnes, filières et formules de score',
    description:
      'L’administrateur ouvre/clôture les sessions d’inscription, crée les parcours de Master, définit les quotas et configure les coefficients de calcul.',
    priority: 'Haute',
  },
  {
    id: 'BF-14',
    actor: 'Administrateur',
    module: 'Sécurité',
    title: 'Gestion des utilisateurs, rôles et journaux d’audit',
    description:
      'L’administrateur attribue les droits (Candidat, Membre Commission, Président Jury, Scolarité, Admin) et consulte les logs des actions sensibles.',
    priority: 'Moyenne',
  },
  {
    id: 'BF-15',
    actor: 'Scolarité',
    module: 'Pilotage',
    title: 'Tableaux de bord statistiques et exports réglementaires',
    description:
      'Génération de rapports consolidés (taux de remplissage, répartition par établissement d’origine, mentions) exportables aux formats CSV, Excel et PDF.',
    priority: 'Normale',
  },
];

export const NON_FUNCTIONAL_REQUIREMENTS: NonFunctionalReq[] = [
  {
    id: 'BNF-01',
    category: 'Sécurité',
    title: 'Contrôle d’accès strict par rôle (RBAC) & chiffrement',
    metric: 'TLS 1.3 · Hachage Argon2id / Bcrypt · JWT/Session HttpOnly',
    description:
      'Chaque utilisateur n’accède qu’aux données autorisées par son rôle. Les mots de passe sont hachés, les échanges chiffrés en HTTPS et les fichiers PDF stockés hors racine publique.',
  },
  {
    id: 'BNF-02',
    category: 'Sécurité',
    title: 'Protection contre les attaques courantes et intégrité des scores',
    metric: 'Conformité OWASP Top 10 · Journalisation immuable',
    description:
      'Protection contre XSS, CSRF, injections SQL et téléversement de fichiers malveillants (vérification MIME + signature). Toute modification manuelle d’une note ou d’un statut est tracée.',
  },
  {
    id: 'BNF-03',
    category: 'Performance',
    title: 'Tenue en charge lors des pics de clôture',
    metric: 'Temps de réponse < 1,5 s · ≥ 2 000 utilisateurs simultanés',
    description:
      'La plateforme doit supporter l’afflux des derniers jours de candidature sans dégradation notable, avec mise en cache du catalogue et traitement asynchrone des PDF/e-mails.',
  },
  {
    id: 'BNF-04',
    category: 'Ergonomie',
    title: 'Interface responsive, guidée et accessible',
    metric: 'Responsive Desktop & Mobile · Conformité WCAG 2.1 AA',
    description:
      'Parcours en étapes claires avec sauvegarde automatique des brouillons, messages d’erreur explicites en français et accessibilité clavier/lecteur d’écran.',
  },
  {
    id: 'BNF-05',
    category: 'Fiabilité',
    title: 'Haute disponibilité et sauvegardes automatisées',
    metric: 'Disponibilité ≥ 99,5 % · Sauvegarde quotidienne RPO < 24 h',
    description:
      'Pendant la campagne d’inscription, les données et pièces justificatives doivent être sauvegardées quotidiennement avec mécanisme de reprise après incident.',
  },
  {
    id: 'BNF-06',
    category: 'Maintenabilité',
    title: 'Architecture modulaire et paramétrable sans redéploiement',
    metric: 'Architecture 3-tiers / API REST · Règles configurables',
    description:
      'Les formules de calcul, dates limites et listes de pièces exigées doivent être modifiables depuis l’interface d’administration pour s’adapter aux campagnes annuelles.',
  },
];

export const USE_CASE_ACTORS: UseCaseActor[] = [
  {
    id: 'candidat',
    name: 'Candidat',
    role: 'Étudiant postulant à un ou plusieurs Masters',
    side: 'left',
    x: 80,
    y: 235,
  },
  {
    id: 'admin',
    name: 'Administrateur',
    role: 'Gestionnaire technique & paramétrage global',
    side: 'left',
    x: 80,
    y: 525,
  },
  {
    id: 'commission',
    name: 'Commission Master',
    role: 'Jury pédagogique chargé de la sélection',
    side: 'right',
    x: 920,
    y: 235,
  },
  {
    id: 'scolarite',
    name: 'Service Scolarité',
    role: 'Contrôle administratif et inscription finale',
    side: 'right',
    x: 920,
    y: 500,
  },
];

export const USE_CASE_NODES: UseCaseNode[] = [
  {
    id: 'UC1',
    code: 'UC-01',
    title: 'S’authentifier / Créer un compte',
    x: 500,
    y: 88,
    rx: 118,
    ry: 25,
    actors: ['candidat', 'admin', 'commission', 'scolarite'],
    summary: 'Permet à tout acteur autorisé d’accéder à son espace sécurisé selon son rôle.',
    preconditions: ['L’utilisateur dispose d’une adresse e-mail valide et d’un navigateur web.'],
    nominalFlow: [
      'L’utilisateur saisit son identifiant et son mot de passe (ou demande la création d’un compte candidat).',
      'Le système vérifie les identifiants et l’état d’activation du compte.',
      'Le système ouvre la session et redirige vers le tableau de bord correspondant au rôle.',
    ],
    alternativeFlow: [
      'Identifiants incorrects : message d’erreur générique et limitation après 5 tentatives.',
      'Mot de passe oublié : envoi d’un jeton temporaire de réinitialisation par e-mail.',
    ],
    postconditions: ['Une session authentifiée est ouverte et tracée dans le journal de connexion.'],
  },
  {
    id: 'UC2',
    code: 'UC-02',
    title: 'Consulter les offres de Master',
    x: 335,
    y: 175,
    rx: 114,
    ry: 25,
    actors: ['candidat'],
    summary: 'Permet de parcourir les parcours ouverts, les conditions d’admission et les quotas.',
    preconditions: ['Une campagne de pré-inscription est configurée par l’administrateur.'],
    nominalFlow: [
      'Le candidat filtre les Masters par département, type (Recherche/Pro) ou mot-clé.',
      'Le système affiche les fiches détaillées : prérequis, capacités, pièces requises et calendrier.',
    ],
    alternativeFlow: ['Aucune campagne active : affichage des archives ou des dates d’ouverture à venir.'],
    postconditions: ['Le candidat identifie les parcours compatibles avec son diplôme.'],
  },
  {
    id: 'UC3',
    code: 'UC-03',
    title: 'Déposer une candidature',
    x: 335,
    y: 265,
    rx: 114,
    ry: 25,
    actors: ['candidat'],
    summary: 'Saisie du cursus, des notes, des choix de Master et dépôt des pièces justificatives.',
    preconditions: [
      'Le candidat est authentifié (UC-01).',
      'La période de dépôt de la campagne est ouverte.',
    ],
    nominalFlow: [
      'Le candidat remplit ses données personnelles et académiques (moyennes S1–S6, mention).',
      'Il sélectionne ses vœux de Master par ordre de priorité.',
      'Il téléverse les justificatifs obligatoires au format PDF/JPG.',
      'Le système vérifie la complétude, enregistre le dossier et délivre un récépissé horodaté.',
    ],
    alternativeFlow: [
      'Sauvegarde en brouillon : le candidat peut interrompre et reprendre avant la date limite.',
      'Pièce manquante ou format invalide : blocage de la soumission finale avec indication précise.',
    ],
    postconditions: ['Le dossier passe au statut « Soumis » et entre dans la file d’instruction.'],
  },
  {
    id: 'UC4',
    code: 'UC-04',
    title: 'Suivre l’état du dossier',
    x: 335,
    y: 355,
    rx: 114,
    ry: 25,
    actors: ['candidat'],
    summary: 'Consultation en temps réel de la progression (Vérifié, Présélectionné, Admis, Attente).',
    preconditions: ['Le candidat a soumis au moins un dossier de candidature.'],
    nominalFlow: [
      'Le candidat accède à son tableau de bord.',
      'Le système affiche le statut actuel de chaque vœu, les notifications reçues et les éventuels motifs.',
    ],
    alternativeFlow: [
      'Statut « Pièce à rectifier » : le candidat accède au module de mise à jour du document ciblé.',
    ],
    postconditions: ['Le candidat est informé de sa situation sans contacter le guichet.'],
  },
  {
    id: 'UC5',
    code: 'UC-05',
    title: 'Confirmer l’admission',
    x: 335,
    y: 450,
    rx: 114,
    ry: 25,
    actors: ['candidat'],
    summary: 'Action optionnelle (<<extend>> de UC-04) permettant au candidat admis de valider sa place.',
    preconditions: [
      'Le candidat figure sur la liste principale ou a été promu depuis la liste d’attente.',
      'Le délai de confirmation n’est pas expiré.',
    ],
    nominalFlow: [
      'Le candidat clique sur « Confirmer mon inscription » depuis son suivi (UC-04).',
      'Il téléverse le reçu de paiement des droits universitaires.',
      'Le système enregistre la confirmation et génère la fiche d’inscription administrative.',
    ],
    alternativeFlow: [
      'Désistement explicite ou expiration du délai : la place est automatiquement libérée pour la liste d’attente.',
    ],
    postconditions: ['La place pédagogique est réservée en attente de validation finale par la scolarité.'],
  },
  {
    id: 'UC6',
    code: 'UC-06',
    title: 'Vérifier pièces & éligibilité',
    x: 665,
    y: 175,
    rx: 114,
    ry: 25,
    actors: ['scolarite', 'commission'],
    summary: 'Contrôle administratif des justificatifs et conformité des notes saisies.',
    preconditions: ['Des dossiers sont au statut « Soumis ».'],
    nominalFlow: [
      'L’agent ouvre un dossier et compare les relevés scannés avec les moyennes déclarées.',
      'En cas de conformité, il marque le dossier « Vérifié / Éligible ».',
    ],
    alternativeFlow: [
      'Anomalie mineure : demande de complément envoyée au candidat par notification.',
      'Fausse déclaration ou hors-critère : dossier marqué « Non éligible » avec motif obligatoire.',
    ],
    postconditions: ['Seuls les dossiers vérifiés alimentent le moteur de classement.'],
  },
  {
    id: 'UC7',
    code: 'UC-07',
    title: 'Calculer scores & classer',
    x: 665,
    y: 270,
    rx: 114,
    ry: 25,
    actors: ['commission'],
    summary: 'Exécution de la formule de mérite du Master et génération du classement.',
    preconditions: ['Les dossiers éligibles ont été vérifiés (UC-06).'],
    nominalFlow: [
      'La commission sélectionne le Master et lance le calcul des scores.',
      'Le système applique la formule pondérée (moyennes, mentions, bonus/malus, note d’entretien).',
      'Le système produit le classement ordonné avec départage des ex-æquo.',
    ],
    alternativeFlow: ['Ajout d’une note d’entretien oral avant le calcul du classement définitif.'],
    postconditions: ['Un classement provisoire prêt pour la délibération est enregistré.'],
  },
  {
    id: 'UC8',
    code: 'UC-08',
    title: 'Délibérer & publier listes',
    x: 665,
    y: 365,
    rx: 114,
    ry: 25,
    actors: ['commission'],
    summary: 'Validation officielle de la liste principale et de la liste d’attente et publication.',
    preconditions: ['Le classement provisoire (UC-07) est généré.'],
    nominalFlow: [
      'La commission ajuste si besoin les seuils selon la capacité d’accueil.',
      'Elle valide la délibération et génère le procès-verbal (PV) officiel.',
      'Le système publie les résultats et notifie automatiquement les candidats concernés.',
    ],
    alternativeFlow: ['Report de publication : sauvegarde de la liste en mode « Brouillon Jury ».'],
    postconditions: ['Les statuts des candidats passent à « Admis », « Liste d’attente » ou « Non retenu ».'],
  },
  {
    id: 'UC9',
    code: 'UC-09',
    title: 'Valider inscription & quittance',
    x: 665,
    y: 465,
    rx: 114,
    ry: 25,
    actors: ['scolarite'],
    summary: 'Validation finale de l’inscription administrative et déclenchement des repêchages.',
    preconditions: ['Le candidat a confirmé sa place en ligne (UC-05).'],
    nominalFlow: [
      'La scolarité vérifie la quittance de paiement et les pièces originales.',
      'Elle valide l’inscription définitive et délivre l’attestation d’inscription.',
    ],
    alternativeFlow: [
      'Non-présentation ou quittance invalide : annulation de la confirmation et promotion du prochain rang en liste d’attente.',
    ],
    postconditions: ['L’étudiant est officiellement inscrit dans le Master pour l’année universitaire.'],
  },
  {
    id: 'UC10',
    code: 'UC-10',
    title: 'Paramétrer campagnes & quotas',
    x: 335,
    y: 545,
    rx: 114,
    ry: 25,
    actors: ['admin'],
    summary: 'Configuration des sessions, filières de Master, capacités et formules de calcul.',
    preconditions: ['L’utilisateur est authentifié avec le rôle Administrateur.'],
    nominalFlow: [
      'L’administrateur définit les dates d’ouverture/clôture de la campagne.',
      'Il crée ou met à jour les parcours de Master, leurs quotas et la formule de score.',
    ],
    alternativeFlow: ['Prolongation exceptionnelle d’une date limite de dépôt avec journalisation.'],
    postconditions: ['Le catalogue et les règles métier sont actifs sur le portail.'],
  },
  {
    id: 'UC11',
    code: 'UC-11',
    title: 'Gérer comptes, rôles & stats',
    x: 665,
    y: 560,
    rx: 114,
    ry: 25,
    actors: ['admin', 'scolarite'],
    summary: 'Administration des habilitations RBAC, consultation des journaux et exports statistiques.',
    preconditions: ['L’acteur dispose des droits Administrateur ou Scolarité.'],
    nominalFlow: [
      'L’acteur gère les comptes des membres de commission ou consulte les indicateurs par filière.',
      'Il exporte les tableaux statistiques et PV au format CSV ou PDF.',
    ],
    alternativeFlow: ['Suspension d’un compte compromis avec révocation immédiate de session.'],
    postconditions: ['Les droits sont mis à jour et les rapports archivés.'],
  },
];

export const USE_CASE_RELATIONS: UseCaseRelation[] = [
  { from: 'UC3', to: 'UC1', type: 'include', label: '<<include>>' },
  { from: 'UC5', to: 'UC4', type: 'extend', label: '<<extend>>' },
  { from: 'UC7', to: 'UC6', type: 'include', label: '<<include>>' },
  { from: 'UC8', to: 'UC7', type: 'include', label: '<<include>>' },
];

export const SEQUENCE_SCENARIOS: SequenceScenario[] = [
  {
    id: 'seq-depot',
    code: 'DS-01',
    title: 'Dépôt et soumission d’une candidature en Master',
    subtitle: 'Flux complet depuis l’authentification jusqu’à la génération du récépissé horodaté',
    trigger: 'Le candidat clique sur « Postuler à un Master » durant la période d’ouverture.',
    participants: [
      { id: 'cand', name: 'Candidat', kind: 'actor' },
      { id: 'ui', name: 'InterfaceCandidature', stereotype: 'boundary', kind: 'boundary' },
      { id: 'ctrl', name: 'ControleurCandidature', stereotype: 'control', kind: 'control' },
      { id: 'doc', name: 'ServiceDocuments', stereotype: 'control', kind: 'control' },
      { id: 'db', name: 'BaseDonnees', stereotype: 'entity', kind: 'entity' },
    ],
    messages: [
      {
        id: 1,
        from: 'cand',
        to: 'ui',
        label: '1 : accederFormulaire(idMaster)',
        type: 'sync',
        note: 'Le candidat sélectionne les Masters souhaités après authentification.',
      },
      {
        id: 2,
        from: 'ui',
        to: 'ctrl',
        label: '2 : verifierOuvertureEtEligibilite(idCandidat)',
        type: 'sync',
        note: 'Le contrôleur vérifie que la campagne est active et que le candidat n’a pas dépassé le quota de vœux.',
      },
      {
        id: 3,
        from: 'ctrl',
        to: 'db',
        label: '3 : getCampagneEtVoeux(idCandidat)',
        type: 'sync',
        note: 'Requête des dates limites et des brouillons existants en base.',
      },
      {
        id: 4,
        from: 'db',
        to: 'ctrl',
        label: '4 : donneesCampagne, brouillon',
        type: 'return',
        note: 'Retour des paramètres de la session et d’un éventuel brouillon.',
      },
      {
        id: 5,
        from: 'ctrl',
        to: 'ui',
        label: '5 : afficherEtapesFormulaire()',
        type: 'return',
        note: 'L’interface affiche le formulaire multi-étapes prérempli.',
      },
      {
        id: 6,
        from: 'cand',
        to: 'ui',
        label: '6 : saisirCursusNotesEtPieces(donnees, fichiersPDF)',
        type: 'sync',
        note: 'Le candidat renseigne ses moyennes S1–S6 et joint ses relevés et diplômes.',
      },
      {
        id: 7,
        from: 'ui',
        to: 'doc',
        label: '7 : validerEtStockerPieces(fichiersPDF)',
        type: 'sync',
        note: 'Contrôle du format MIME, de la taille maximale (5 Mo) et stockage sécurisé.',
        fragment: {
          kind: 'alt',
          guard: '[Pièces valides et dossier complet]',
          spanMessages: 4,
        },
      },
      {
        id: 8,
        from: 'doc',
        to: 'ui',
        label: '8 : referencesFichiersValides',
        type: 'return',
        note: 'Les identifiants chiffrés des pièces stockées sont retournés à l’interface.',
      },
      {
        id: 9,
        from: 'ui',
        to: 'ctrl',
        label: '9 : soumettreDossier(donnees, references)',
        type: 'sync',
        note: 'Le candidat confirme la soumission définitive de son dossier.',
      },
      {
        id: 10,
        from: 'ctrl',
        to: 'db',
        label: '10 : enregistrerCandidature(statut="SOUMIS")',
        type: 'sync',
        note: 'Persistance transactionnelle de la candidature et génération du numéro unique.',
      },
      {
        id: 11,
        from: 'db',
        to: 'ctrl',
        label: '11 : numeroDossier, horodatage',
        type: 'return',
        note: 'Confirmation d’écriture en base de données.',
      },
      {
        id: 12,
        from: 'ctrl',
        to: 'ui',
        label: '12 : genererRecepissePDF(numeroDossier)',
        type: 'return',
        note: 'Le système produit le récépissé téléchargeable et envoie un e-mail de confirmation.',
      },
    ],
  },
  {
    id: 'seq-selection',
    code: 'DS-02',
    title: 'Vérification, classement et délibération de la commission',
    subtitle: 'Calcul automatisé du score de mérite et publication de la liste principale et d’attente',
    trigger: 'La clôture des dépôts est atteinte ; la commission procède à la sélection.',
    participants: [
      { id: 'comm', name: 'Commission', kind: 'actor' },
      { id: 'ui', name: 'InterfaceJury', stereotype: 'boundary', kind: 'boundary' },
      { id: 'moteur', name: 'MoteurClassement', stereotype: 'control', kind: 'control' },
      { id: 'db', name: 'BaseDonnees', stereotype: 'entity', kind: 'entity' },
      { id: 'notif', name: 'ServiceNotification', stereotype: 'control', kind: 'control' },
    ],
    messages: [
      {
        id: 1,
        from: 'comm',
        to: 'ui',
        label: '1 : lancerCalculClassement(idMaster)',
        type: 'sync',
        note: 'Le président de la commission sélectionne un parcours de Master et déclenche le classement.',
      },
      {
        id: 2,
        from: 'ui',
        to: 'moteur',
        label: '2 : calculerScoresEtTrier(idMaster)',
        type: 'sync',
        note: 'Le moteur récupère la formule configurée pour ce Master.',
      },
      {
        id: 3,
        from: 'moteur',
        to: 'db',
        label: '3 : getDossiersVerifies(idMaster)',
        type: 'sync',
        note: 'Extraction exclusive des candidatures ayant passé le contrôle administratif (« VÉRIFIÉ »).',
      },
      {
        id: 4,
        from: 'db',
        to: 'moteur',
        label: '4 : listeDossiers, formuleScoring',
        type: 'return',
        note: 'Renvoi des notes, mentions et coefficients de pondération.',
      },
      {
        id: 5,
        from: 'moteur',
        to: 'moteur',
        label: '5 : appliquerFormuleEtDepartagerExAequo()',
        type: 'self',
        note: 'Calcul déterministe du score global, tri décroissant et affectation provisoire selon le quota.',
      },
      {
        id: 6,
        from: 'moteur',
        to: 'ui',
        label: '6 : afficherClassementProvisoire(liste)',
        type: 'return',
        note: 'Affichage du tableau classé avec distinction Liste Principale / Liste d’Attente.',
      },
      {
        id: 7,
        from: 'comm',
        to: 'ui',
        label: '7 : validerDeliberationEtPublier(idMaster)',
        type: 'sync',
        note: 'Après examen collégial, la commission approuve officiellement la délibération.',
      },
      {
        id: 8,
        from: 'ui',
        to: 'moteur',
        label: '8 : figerListesEtGenererPV(idMaster)',
        type: 'sync',
        note: 'Verrouillage des rangs et création du procès-verbal PDF archivé.',
      },
      {
        id: 9,
        from: 'moteur',
        to: 'db',
        label: '9 : majStatutsCandidatures("ADMIS" | "ATTENTE")',
        type: 'sync',
        note: 'Mise à jour atomique du statut de chaque dossier.',
      },
      {
        id: 10,
        from: 'moteur',
        to: 'notif',
        label: '10 : notifierResultats(listeCandidats)',
        type: 'async',
        note: 'Envoi asynchrone des e-mails personnalisés et mise à jour des tableaux de bord candidats.',
        fragment: {
          kind: 'loop',
          guard: '[Pour chaque candidat classé]',
          spanMessages: 1,
        },
      },
    ],
  },
  {
    id: 'seq-admission',
    code: 'DS-03',
    title: 'Confirmation d’admission et repêchage sur liste d’attente',
    subtitle: 'Traitement de la confirmation ou du désistement avec libération automatique de place',
    trigger: 'Les résultats sont publiés et la fenêtre de confirmation est ouverte.',
    participants: [
      { id: 'cand', name: 'Candidat Admis', kind: 'actor' },
      { id: 'ui', name: 'PortailAdmission', stereotype: 'boundary', kind: 'boundary' },
      { id: 'ctrl', name: 'ControleurAdmission', stereotype: 'control', kind: 'control' },
      { id: 'db', name: 'BaseDonnees', stereotype: 'entity', kind: 'entity' },
      { id: 'scol', name: 'ServiceScolarite', kind: 'actor' },
    ],
    messages: [
      {
        id: 1,
        from: 'cand',
        to: 'ui',
        label: '1 : consulterDecisionAdmission()',
        type: 'sync',
        note: 'Le candidat se connecte pour consulter son affectation et le compte à rebours.',
      },
      {
        id: 2,
        from: 'ui',
        to: 'ctrl',
        label: '2 : chargerStatutEtDelai(idCandidature)',
        type: 'sync',
        note: 'Vérification du rang et de la date limite de confirmation.',
      },
      {
        id: 3,
        from: 'ctrl',
        to: 'db',
        label: '3 : getDecision(idCandidature)',
        type: 'sync',
        note: 'Lecture de l’état courant en base.',
      },
      {
        id: 4,
        from: 'db',
        to: 'ctrl',
        label: '4 : statut="ADMIS", dateLimite',
        type: 'return',
        note: 'Confirmation que la fenêtre est toujours active.',
      },
      {
        id: 5,
        from: 'cand',
        to: 'ui',
        label: '5 : confirmerPlace(quittancePDF)',
        type: 'sync',
        note: 'Cas nominal : le candidat accepte sa place et dépose la quittance des droits.',
        fragment: {
          kind: 'alt',
          guard: '[Confirmation dans le délai] / [Sinon : Désistement ou Expiration]',
          spanMessages: 4,
        },
      },
      {
        id: 6,
        from: 'ui',
        to: 'ctrl',
        label: '6 : enregistrerConfirmation(idCandidature, quittance)',
        type: 'sync',
        note: 'Validation de la quittance et passage au statut « Pré-confirmé ».',
      },
      {
        id: 7,
        from: 'ctrl',
        to: 'db',
        label: '7 : majStatut("CONFIRME")',
        type: 'sync',
        note: 'La place pédagogique est réservée.',
      },
      {
        id: 8,
        from: 'scol',
        to: 'ctrl',
        label: '8 : validerInscriptionFinale(idCandidature)',
        type: 'sync',
        note: 'Après contrôle final, la scolarité délivre l’attestation officielle d’inscription.',
      },
      {
        id: 9,
        from: 'ctrl',
        to: 'db',
        label: '9 : libererPlaceEtPromouvoirSuivant(idMaster)',
        type: 'sync',
        note: 'En cas de désistement ou d’expiration, le 1er candidat en liste d’attente est automatiquement promu et notifié.',
      },
    ],
  },
];
