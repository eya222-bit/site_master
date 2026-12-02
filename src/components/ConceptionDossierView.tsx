import { Printer } from 'lucide-react';
import { AnalysisSection } from './AnalysisSection';
import { RequirementsSection } from './RequirementsSection';
import { UseCaseDiagram } from './UseCaseDiagram';
import { SequenceDiagram } from './SequenceDiagram';

const SPRING_BOOT_STRUCTURE = [
  {
    layer: 'Contrôleurs REST',
    files: 'AuthController.java · MasterController.java · CommissionController.java',
    role: 'Exposition des endpoints /api/*, validation des entrées et autorisations @PreAuthorize.',
  },
  {
    layer: 'Services Métier',
    files: 'ScoringService.java · ApplicationWorkflowService.java',
    role: 'Calcul pondéré des scores, classement déterministe, délibération et repêchage automatique.',
  },
  {
    layer: 'Persistance JPA',
    files: 'AppUser.java · MasterProgram.java · CandidateApplication.java + Repositories',
    role: 'Modèle relationnel Hibernate compatible H2 (dev) et PostgreSQL (production).',
  },
  {
    layer: 'Sécurité JWT / RBAC',
    files: 'SecurityConfig.java · JwtService.java · Role.java',
    role: 'Authentification stateless JWT, hachage BCrypt et contrôle d’accès par rôle.',
  },
];

export function ConceptionDossierView() {
  return (
    <div className="space-y-20">
      <div className="flex flex-col gap-4 border-b border-[#E5E2DC] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl space-y-3">
          <div className="font-mono text-xs text-zinc-500">
            Dossier d’Analyse · Architecture React + Spring Boot 3 · UML 2.5
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Conception logicielle &amp; Modélisation UML
          </h1>
          <p className="text-base leading-relaxed text-zinc-600">
            Spécification complète du système implémenté : étude et critique de
            l’existant, architecture cible React &amp; Spring Boot, exigences
            fonctionnelles et diagrammes UML interactifs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 whitespace-nowrap shrink-0 self-start"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Imprimer le dossier</span>
        </button>
      </div>

      {/* Architecture React + Spring Boot */}
      <section className="space-y-5">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            Architecture technique implémentée
          </p>
          <h2 className="text-2xl font-semibold text-zinc-900">
            Frontend React &amp; Backend Spring Boot 3 (/backend-springboot)
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {SPRING_BOOT_STRUCTURE.map((item) => (
            <div
              key={item.layer}
              className="rounded-xl border border-[#E5E2DC] bg-white p-5 space-y-2"
            >
              <div className="font-sans text-base font-semibold text-zinc-900">
                {item.layer}
              </div>
              <div className="font-mono text-xs text-[#1E3A8A] break-words">
                {item.files}
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed">{item.role}</p>
            </div>
          ))}
        </div>
      </section>

      <AnalysisSection />
      <RequirementsSection />
      <UseCaseDiagram />
      <SequenceDiagram />
    </div>
  );
}
