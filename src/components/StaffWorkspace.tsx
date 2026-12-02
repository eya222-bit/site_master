import { useEffect, useState, type FormEvent } from 'react';
import { Download } from 'lucide-react';
import { api } from '../services/api';
import {
  STATUS_META,
  type ApplicationStatus,
  type AuthUser,
  type CampaignInfo,
  type CandidateApplication,
  type MasterProgram,
} from '../types/portal';

export function StaffWorkspace({
  user,
  campaign,
  masters,
  onDataChanged,
}: {
  user: AuthUser;
  campaign: CampaignInfo | null;
  masters: MasterProgram[];
  onDataChanged: () => void;
}) {
  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [selectedMasterId, setSelectedMasterId] = useState<string>(
    masters[0]?.id || 'all'
  );
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [commentByApp, setCommentByApp] = useState<Record<string, string>>({});
  const [interviewByApp, setInterviewByApp] = useState<Record<string, string>>({});

  // Admin new Master form
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDept, setNewDept] = useState('Informatique');
  const [newType, setNewType] = useState<'Recherche' | 'Professionnel'>('Recherche');
  const [newCap, setNewCap] = useState(25);

  const loadApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const mFilter = user.role === 'COMMISSION' ? selectedMasterId : 'all';
      const items = await api.getAllApplications(mFilter, statusFilter);
      setApplications(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [selectedMasterId, statusFilter, user.role]);

  const handleVerify = async (
    appId: string,
    decision: Extract<ApplicationStatus, 'VERIFIE' | 'A_CORRIGER' | 'REJETE' | 'INSCRIT'>
  ) => {
    setError('');
    setMessage('');
    try {
      const comment =
        commentByApp[appId] ||
        (decision === 'VERIFIE'
          ? 'Dossier vérifié et conforme.'
          : decision === 'INSCRIT'
            ? 'Inscription administrative validée.'
            : decision === 'A_CORRIGER'
              ? 'Merci de fournir un relevé de notes lisible.'
              : 'Dossier non éligible.');
      await api.verifyApplication(appId, decision, comment);
      setMessage(`Dossier mis à jour (${decision}).`);
      await loadApplications();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la validation.');
    }
  };

  const handleInterviewSave = async (appId: string) => {
    const val = Number(interviewByApp[appId]);
    if (!Number.isFinite(val) || val < 0 || val > 20) {
      setError('Note d’entretien invalide (0 à 20).');
      return;
    }
    setError('');
    setMessage('');
    try {
      await api.setInterviewScore(appId, val);
      setMessage('Note d’entretien enregistrée et score recalculé.');
      await loadApplications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur d’enregistrement.');
    }
  };

  const handleRankMaster = async () => {
    if (selectedMasterId === 'all') return;
    setError('');
    setMessage('');
    try {
      const res = await api.rankMaster(selectedMasterId);
      setMessage(
        `Classement calculé pour ${res.ranked.length} candidat(s) éligible(s).`
      );
      await loadApplications();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du classement.');
    }
  };

  const handleDeliberate = async () => {
    if (selectedMasterId === 'all') return;
    setError('');
    setMessage('');
    try {
      const res = await api.deliberateMaster(selectedMasterId);
      setMessage(
        `Délibération publiée pour ${res.master.code} : ${res.results.length} dossier(s) statués.`
      );
      await loadApplications();
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la délibération.');
    }
  };

  const handleCreateMaster = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.createMaster({
        code: newCode,
        title: newTitle,
        department: newDept,
        type: newType,
        capacity: newCap,
        waitingListLimit: Math.ceil(newCap / 2),
        prerequisites: 'Licence dans la spécialité ou diplôme équivalent',
        weights: { s1s4: 0.4, s5s6: 0.6, mentionBonus: 0.75, repeatPenalty: 1.0 },
      });
      setNewCode('');
      setNewTitle('');
      setMessage('Nouveau parcours de Master ajouté au catalogue.');
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de créer le Master.');
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Reference',
      'Candidat',
      'Email',
      'Master',
      'Statut',
      'Score',
      'Rang',
    ].join(';');
    const rows = applications.map((a) =>
      [
        a.referenceNumber,
        a.candidateName,
        a.candidateEmail,
        a.masterTitle,
        a.status,
        a.computedScore ?? '',
        a.rank ?? '',
      ].join(';')
    );
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'candidatures_master_2026.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const activeMaster = masters.find((m) => m.id === selectedMasterId);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#E5E2DC] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="font-mono text-xs text-zinc-500">
            Console {user.role} · {user.email}
          </div>
          <h1 className="text-3xl font-semibold text-zinc-900">
            {user.role === 'SCOLARITE'
              ? 'Instruction & Validation Scolarité'
              : user.role === 'COMMISSION'
                ? 'Classement & Délibération Commission'
                : 'Administration & Paramétrage Campagne'}
          </h1>
          <p className="text-sm text-zinc-600">
            {user.role === 'SCOLARITE'
              ? 'Vérifiez la conformité des relevés, demandez des rectifications et validez les inscriptions finales.'
              : user.role === 'COMMISSION'
                ? 'Lancez le calcul automatique des scores, saisissez les notes d’entretien et publiez les listes.'
                : 'Pilotez l’ouverture de la campagne, configurez les Masters et exportez les données.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap shrink-0 self-start"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Exporter CSV</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {message}
        </div>
      )}

      {/* Commission Controls */}
      {user.role === 'COMMISSION' && (
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <label className="block font-mono text-xs text-zinc-500">
              Parcours de Master à délibérer
            </label>
            <select
              value={selectedMasterId}
              onChange={(e) => setSelectedMasterId(e.target.value)}
              className="h-10 w-full sm:w-96 rounded-lg border border-[#E5E2DC] bg-white px-3 text-sm font-medium"
            >
              {masters.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} — {m.title} (Quota : {m.capacity})
                </option>
              ))}
            </select>
            {activeMaster && (
              <div className="text-xs text-zinc-500 tabular-nums">
                Capacité principale : <strong>{activeMaster.capacity}</strong> · Liste
                d’attente max : <strong>{activeMaster.waitingListLimit}</strong> ·{' '}
                {activeMaster.published ? 'Résultats publiés' : 'En cours d’instruction'}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRankMaster}
              className="rounded-lg border border-[#1E3A8A] bg-white px-4 py-2 text-xs font-medium text-[#1E3A8A] hover:bg-[#EFF6FF] whitespace-nowrap shrink-0"
            >
              Calculer scores &amp; classer
            </button>
            <button
              type="button"
              onClick={handleDeliberate}
              className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
            >
              Délibérer &amp; publier listes
            </button>
          </div>
        </div>
      )}

      {/* Admin Master & Campaign Management */}
      {user.role === 'ADMIN' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-5">
            <div className="space-y-1 border-b border-[#ECE9E2] pb-4">
              <h2 className="font-sans text-lg font-semibold text-zinc-900">
                Statut de la campagne
              </h2>
              <p className="text-xs text-zinc-500">{campaign?.name}</p>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-sm">
                État actuel :{' '}
                <strong className={campaign?.open ? 'text-emerald-700' : 'text-red-700'}>
                  {campaign?.open ? 'Ouverte aux dépôts' : 'Clôturée'}
                </strong>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await api.updateCampaign({ open: !campaign?.open });
                  onDataChanged();
                }}
                className="rounded-lg border border-[#E5E2DC] px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
              >
                {campaign?.open ? 'Clôturer' : 'Rouvrir'}
              </button>
            </div>

            <div className="border-t border-[#ECE9E2] pt-4 space-y-2">
              <div className="text-xs font-medium text-zinc-700">
                Parcours configurés ({masters.length})
              </div>
              <div className="divide-y divide-[#ECE9E2] text-xs">
                {masters.map((m) => (
                  <div key={m.id} className="flex items-center justify-between py-2.5 gap-2">
                    <div className="min-w-0">
                      <div className="font-mono font-medium text-zinc-900">{m.code}</div>
                      <div className="truncate text-zinc-500">{m.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.toggleMaster(m.id);
                        onDataChanged();
                      }}
                      className="rounded border border-[#E5E2DC] px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 shrink-0"
                    >
                      {m.isOpen ? 'Fermer' : 'Ouvrir'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleCreateMaster}
            className="lg:col-span-7 rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-4"
          >
            <h2 className="font-sans text-lg font-semibold text-zinc-900">
              Ajouter un nouveau parcours de Master
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">Code</label>
                <input
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="Ex. MP-BD-05"
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Département
                </label>
                <input
                  required
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Intitulé officiel du Master
                </label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex. Master Professionnel en Ingénierie Big Data"
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">Type</label>
                <select
                  value={newType}
                  onChange={(e) =>
                    setNewType(e.target.value as 'Recherche' | 'Professionnel')
                  }
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] bg-white px-3 text-sm"
                >
                  <option value="Recherche">Recherche</option>
                  <option value="Professionnel">Professionnel</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-700">
                  Capacité d’accueil (places)
                </label>
                <input
                  type="number"
                  min={1}
                  value={newCap}
                  onChange={(e) => setNewCap(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm tabular-nums"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF]"
            >
              Créer le Master
            </button>
          </form>
        </div>
      )}

      {/* Filter Bar for Applications Table */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-zinc-900">
          Dossiers ({applications.length})
        </h2>
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white p-1">
          {(
            ['all', 'SOUMIS', 'VERIFIE', 'ADMIS', 'LISTE_ATTENTE', 'CONFIRME', 'INSCRIT'] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === st
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              {st === 'all' ? 'Tous' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Applications Data Grid */}
      <div className="overflow-hidden rounded-xl border border-[#E5E2DC] bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-500">Chargement...</div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            Aucun dossier pour les filtres sélectionnés.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E2DC] bg-[#FAF9F6] text-xs font-medium text-zinc-500">
                  <th className="px-4 py-3.5">Réf. &amp; Candidat</th>
                  <th className="px-4 py-3.5">Cursus &amp; Notes</th>
                  <th className="px-4 py-3.5">Statut</th>
                  <th className="px-4 py-3.5 text-right">Score / Rang</th>
                  <th className="px-4 py-3.5 text-right">Actions métier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE9E2]">
                {applications.map((app) => {
                  const meta = STATUS_META[app.status];
                  return (
                    <tr key={app.id} className="align-top hover:bg-[#FAF9F6]/60">
                      <td className="px-4 py-4 space-y-1">
                        <div className="font-mono text-xs font-medium text-[#1E3A8A] tabular-nums">
                          {app.referenceNumber}
                        </div>
                        <div className="font-medium text-zinc-900">{app.candidateName}</div>
                        <div className="text-xs text-zinc-500">{app.masterTitle}</div>
                      </td>

                      <td className="px-4 py-4 space-y-1 text-xs text-zinc-600">
                        <div className="font-medium text-zinc-800">{app.diplomaTitle}</div>
                        <div>
                          {app.originUniversity} · Mention {app.mention}
                        </div>
                        <div className="font-mono text-zinc-700 tabular-nums">
                          S1:{app.grades.s1} · S2:{app.grades.s2} · S3:{app.grades.s3} · S4:
                          {app.grades.s4} · S5:{app.grades.s5} · S6:{app.grades.s6}
                        </div>
                      </td>

                      <td className="px-4 py-4 space-y-1">
                        <div className={`text-xs font-semibold ${meta.colorClass}`}>
                          {meta.label}
                        </div>
                        {app.staffComment && (
                          <div className="text-xs text-zinc-500 max-w-xs">
                            {app.staffComment}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4 text-right font-mono tabular-nums">
                        <div className="font-semibold text-zinc-900">
                          {app.computedScore !== null ? app.computedScore.toFixed(2) : '—'}
                        </div>
                        <div className="text-xs text-zinc-500">
                          {app.rank !== null ? `Rang #${app.rank}` : 'Non classé'}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-right">
                        {user.role === 'SCOLARITE' && (
                          <div className="inline-flex flex-col items-end gap-2">
                            <input
                              type="text"
                              placeholder="Observation..."
                              value={commentByApp[app.id] ?? ''}
                              onChange={(e) =>
                                setCommentByApp((prev) => ({
                                  ...prev,
                                  [app.id]: e.target.value,
                                }))
                              }
                              className="h-8 w-48 rounded border border-[#E5E2DC] px-2 text-xs"
                            />
                            <div className="flex flex-wrap justify-end gap-1.5">
                              {app.status === 'CONFIRME' ? (
                                <button
                                  type="button"
                                  onClick={() => handleVerify(app.id, 'INSCRIT')}
                                  className="rounded bg-emerald-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-800"
                                >
                                  Valider inscription
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleVerify(app.id, 'VERIFIE')}
                                    className="rounded bg-[#1E3A8A] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#1E40AF]"
                                  >
                                    Vérifier
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleVerify(app.id, 'A_CORRIGER')}
                                    className="rounded border border-[#E5E2DC] px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-50"
                                  >
                                    Rectifier
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleVerify(app.id, 'REJETE')}
                                    className="rounded border border-[#E5E2DC] px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                                  >
                                    Rejeter
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}

                        {user.role === 'COMMISSION' && (
                          <div className="inline-flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.25"
                              min={0}
                              max={20}
                              placeholder={
                                app.interviewScore !== null
                                  ? String(app.interviewScore)
                                  : 'Oral /20'
                              }
                              value={interviewByApp[app.id] ?? ''}
                              onChange={(e) =>
                                setInterviewByApp((prev) => ({
                                  ...prev,
                                  [app.id]: e.target.value,
                                }))
                              }
                              className="h-8 w-24 rounded border border-[#E5E2DC] px-2 text-xs font-mono tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => handleInterviewSave(app.id)}
                              className="rounded border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-100"
                            >
                              Noter
                            </button>
                          </div>
                        )}

                        {user.role === 'ADMIN' && (
                          <span className="font-mono text-xs text-zinc-500">
                            {app.documents.length} pièce(s)
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
