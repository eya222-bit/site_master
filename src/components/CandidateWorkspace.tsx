import { useEffect, useState, type ChangeEvent } from 'react';
import { Check, FileText, Printer, Upload } from 'lucide-react';
import { api } from '../services/api';
import {
  STATUS_META,
  type AuthUser,
  type CandidateApplication,
  type DocumentAttachment,
  type MasterProgram,
} from '../types/portal';

export function CandidateWorkspace({
  user,
  masters,
  preselectedMasterId,
  onApplicationChanged,
}: {
  user: AuthUser;
  masters: MasterProgram[];
  preselectedMasterId: string | null;
  onApplicationChanged: () => void;
}) {
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Form state
  const [showForm, setShowForm] = useState(Boolean(preselectedMasterId));
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cin, setCin] = useState('09845122');
  const [phone, setPhone] = useState('+216 54 321 100');
  const [originUniversity, setOriginUniversity] = useState('Faculté des Sciences de Tunis');
  const [diplomaTitle, setDiplomaTitle] = useState('Licence en Sciences de l’Informatique');
  const [graduationYear, setGraduationYear] = useState(2026);
  const [mention, setMention] = useState<CandidateApplication['mention']>('Bien');
  const [repeatCount, setRepeatCount] = useState(0);
  const [masterId, setMasterId] = useState(
    preselectedMasterId || masters.find((m) => m.isOpen)?.id || ''
  );
  const [choiceOrder, setChoiceOrder] = useState(1);
  const [grades, setGrades] = useState({
    s1: 14.0,
    s2: 14.5,
    s3: 15.0,
    s4: 15.2,
    s5: 15.8,
    s6: 16.2,
  });
  const [docs, setDocs] = useState<
    Array<Pick<DocumentAttachment, 'type' | 'fileName' | 'mimeType' | 'sizeKb'>>
  >([
    {
      type: 'RELEVES',
      fileName: 'releves_notes_s1_s6.pdf',
      mimeType: 'application/pdf',
      sizeKb: 1180,
    },
    {
      type: 'CIN',
      fileName: 'piece_identite.pdf',
      mimeType: 'application/pdf',
      sizeKb: 410,
    },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const loadMine = async () => {
    setLoading(true);
    setError('');
    try {
      const items = await api.getMyApplications();
      setApplications(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger vos candidatures.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMine();
  }, []);

  useEffect(() => {
    if (preselectedMasterId) {
      setMasterId(preselectedMasterId);
      setShowForm(true);
      setStep(1);
    }
  }, [preselectedMasterId]);

  const handleFileAdd = (
    e: ChangeEvent<HTMLInputElement>,
    docType: DocumentAttachment['type']
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocs((prev) => [
      ...prev.filter((d) => d.type !== docType),
      {
        type: docType,
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        sizeKb: Math.max(10, Math.round(file.size / 1024)),
      },
    ]);
  };

  const handleSubmitApplication = async () => {
    setSubmitting(true);
    setError('');
    setFeedback('');
    try {
      const created = await api.submitApplication({
        cin,
        phone,
        originUniversity,
        diplomaTitle,
        graduationYear,
        mention,
        repeatCount,
        grades,
        masterId,
        choiceOrder,
        documents: docs,
      });
      setApplications((prev) => [created, ...prev]);
      setShowForm(false);
      setStep(1);
      setFeedback(
        `Candidature enregistrée avec succès (Récépissé ${created.referenceNumber}).`
      );
      onApplicationChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du dépôt.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirm = async (appId: string) => {
    setError('');
    setFeedback('');
    try {
      const updated = await api.confirmAdmission(appId, 'quittance_droits_master_2026.pdf');
      setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      setFeedback('Confirmation enregistrée. Le service de scolarité procédera à la validation finale.');
      onApplicationChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de confirmation.');
    }
  };

  const handleWithdraw = async (appId: string) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.withdrawApplication(appId);
      setApplications((prev) => prev.map((a) => (a.id === appId ? res.withdrawn : a)));
      setFeedback(
        res.promoted
          ? `Désistement enregistré. Le candidat suivant (${res.promoted.candidateName}) a été promu automatiquement.`
          : 'Désistement enregistré.'
      );
      onApplicationChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du désistement.');
    }
  };

  const handleRectify = async (appId: string) => {
    setError('');
    setFeedback('');
    try {
      const updated = await api.rectifyApplication(appId, 'releve_rectifie_2026.pdf', 640);
      setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      setFeedback('Pièce rectificative déposée. Dossier renvoyé en contrôle.');
      onApplicationChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de rectification.');
    }
  };

  const avgLicense =
    Math.round(
      ((grades.s1 + grades.s2 + grades.s3 + grades.s4 + grades.s5 + grades.s6) / 6) * 100
    ) / 100;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#E5E2DC] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="font-mono text-xs text-zinc-500">
            Espace Candidat · {user.email}
          </div>
          <h1 className="text-3xl font-semibold text-zinc-900">
            Bonjour, {user.fullName}
          </h1>
          <p className="text-sm text-zinc-600">
            Déposez une nouvelle candidature en Master ou suivez l’avancement de vos dossiers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((s) => !s);
            setStep(1);
          }}
          className="rounded-lg bg-[#1E3A8A] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 self-start"
        >
          {showForm ? 'Fermer le formulaire' : 'Nouvelle candidature'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}

      {/* Multi-step Application Form */}
      {showForm && (
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE9E2] pb-4">
            <h2 className="font-sans text-lg font-semibold text-zinc-900">
              Dépôt d’une candidature en Master
            </h2>
            <div className="flex items-center gap-2 text-xs font-mono">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStep(n as 1 | 2 | 3)}
                  className={`rounded-md px-3 py-1.5 font-medium ${
                    step === n
                      ? 'bg-[#1E3A8A] text-white'
                      : 'bg-[#FAF9F6] text-zinc-600 border border-[#E5E2DC]'
                  }`}
                >
                  Étape {n}/3
                </button>
              ))}
            </div>
          </div>

          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Parcours de Master visé
                </label>
                <select
                  value={masterId}
                  onChange={(e) => setMasterId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] bg-white px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
                >
                  {masters
                    .filter((m) => m.isOpen)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} — {m.title}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Ordre de préférence (vœu)
                </label>
                <select
                  value={choiceOrder}
                  onChange={(e) => setChoiceOrder(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] bg-white px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
                >
                  <option value={1}>1er choix</option>
                  <option value={2}>2e choix</option>
                  <option value={3}>3e choix</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Numéro CIN / Passeport
                </label>
                <input
                  type="text"
                  value={cin}
                  onChange={(e) => setCin(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">Téléphone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Établissement d’origine
                </label>
                <input
                  type="text"
                  value={originUniversity}
                  onChange={(e) => setOriginUniversity(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Intitulé du diplôme (Licence / Maîtrise)
                </label>
                <input
                  type="text"
                  value={diplomaTitle}
                  onChange={(e) => setDiplomaTitle(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    Année d’obtention
                  </label>
                  <input
                    type="number"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(Number(e.target.value))}
                    className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">Mention</label>
                  <select
                    value={mention}
                    onChange={(e) =>
                      setMention(e.target.value as CandidateApplication['mention'])
                    }
                    className="h-10 w-full rounded-lg border border-[#E5E2DC] bg-white px-3 text-sm"
                  >
                    <option value="Passable">Passable</option>
                    <option value="Assez Bien">Assez Bien</option>
                    <option value="Bien">Bien</option>
                    <option value="Très Bien">Très Bien</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-700">
                    Nombre de redoublements
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={repeatCount}
                    onChange={(e) => setRepeatCount(Number(e.target.value))}
                    className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                {(['s1', 's2', 's3', 's4', 's5', 's6'] as const).map((sem) => (
                  <div key={sem} className="space-y-1.5">
                    <label className="block font-mono text-xs font-medium uppercase text-zinc-600">
                      Moy. {sem}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      max={20}
                      value={grades[sem]}
                      onChange={(e) =>
                        setGrades((g) => ({ ...g, [sem]: Number(e.target.value) }))
                      }
                      className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm font-mono tabular-nums"
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-[#ECE9E2] bg-[#FAF9F6] px-4 py-3 text-sm text-zinc-700">
                Moyenne générale indicative (S1–S6) :{' '}
                <strong className="font-mono text-zinc-900 tabular-nums">
                  {avgLicense.toFixed(2)} / 20
                </strong>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {(['RELEVES', 'CIN', 'DIPLOME', 'CV'] as const).map((docType) => {
                  const existing = docs.find((d) => d.type === docType);
                  return (
                    <div
                      key={docType}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E2DC] p-4"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-medium text-zinc-800">
                          {docType}
                        </div>
                        <div className="truncate text-xs text-zinc-500">
                          {existing
                            ? `${existing.fileName} (${existing.sizeKb} Ko)`
                            : 'Aucun fichier sélectionné'}
                        </div>
                      </div>
                      <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 shrink-0">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Choisir</span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="sr-only"
                          onChange={(e) => handleFileAdd(e, docType)}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-lg border border-[#ECE9E2] bg-[#FAF9F6] p-4 text-sm text-zinc-700 space-y-1">
                <div>
                  <strong className="text-zinc-900">Récapitulatif :</strong>{' '}
                  {masters.find((m) => m.id === masterId)?.title}
                </div>
                <div className="text-xs text-zinc-600 tabular-nums">
                  {originUniversity} · {diplomaTitle} ({graduationYear}) · Mention {mention} ·
                  Moyenne {avgLicense.toFixed(2)}/20 · {docs.length} pièce(s) jointe(s)
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#ECE9E2] pt-4">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
              className="rounded-lg border border-[#E5E2DC] px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
            >
              Précédent
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s))}
                className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF]"
              >
                Étape suivante
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitApplication}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{submitting ? 'Envoi...' : 'Soumettre définitivement'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Applications List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-900">
          Mes dossiers de candidature ({applications.length})
        </h2>

        {loading ? (
          <div className="h-40 animate-pulse rounded-xl border border-[#E5E2DC] bg-white" />
        ) : applications.length === 0 ? (
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-10 text-center space-y-3">
            <p className="text-sm text-zinc-600">
              Vous n’avez pas encore déposé de candidature pour cette campagne.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF]"
            >
              Déposer mon premier dossier
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => {
              const statusInfo = STATUS_META[app.status];
              return (
                <article
                  key={app.id}
                  className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                        <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                          {app.referenceNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Vœu n°{app.choiceOrder}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Déposé le {app.submittedAt.slice(0, 10)}
                        </span>
                      </div>
                      <h3 className="font-sans text-lg font-semibold text-zinc-900">
                        {app.masterTitle}
                      </h3>
                      <div className={`text-sm font-medium ${statusInfo.colorClass}`}>
                        Statut : {statusInfo.label}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
                      {app.computedScore !== null && (
                        <div className="text-right">
                          <div className="text-xs text-zinc-500">Score calculé</div>
                          <div className="font-mono font-semibold text-zinc-900">
                            {app.computedScore.toFixed(2)}
                          </div>
                        </div>
                      )}
                      {app.rank !== null && (
                        <div className="text-right">
                          <div className="text-xs text-zinc-500">Rang</div>
                          <div className="font-mono font-semibold text-[#1E3A8A]">
                            #{app.rank}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {app.staffComment && (
                    <div className="rounded-lg border border-[#ECE9E2] bg-[#FAF9F6] px-4 py-2.5 text-sm text-zinc-700">
                      <span className="font-medium text-zinc-900">Observation : </span>
                      {app.staffComment}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE9E2] pt-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                      {app.documents.map((doc) => (
                        <span key={doc.id} className="inline-flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-zinc-400" />
                          <span>{doc.fileName}</span>
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {app.status === 'A_CORRIGER' && (
                        <button
                          type="button"
                          onClick={() => handleRectify(app.id)}
                          className="rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-amber-800"
                        >
                          Déposer pièce rectificative
                        </button>
                      )}
                      {app.status === 'ADMIS' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleConfirm(app.id)}
                            className="rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF]"
                          >
                            Confirmer ma place (joindre quittance)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleWithdraw(app.id)}
                            className="rounded-lg border border-[#E5E2DC] px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                          >
                            Se désister
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Récépissé</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
