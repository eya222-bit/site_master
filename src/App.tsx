import { useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { CandidateWorkspace } from './components/CandidateWorkspace';
import { ConceptionDossierView } from './components/ConceptionDossierView';
import { PortalCatalogue } from './components/PortalCatalogue';
import { StaffWorkspace } from './components/StaffWorkspace';
import { api, clearStoredSession, getStoredSession } from './services/api';
import type { AuthUser, CampaignInfo, MasterProgram } from './types/portal';

type ActiveView = 'catalogue' | 'candidat' | 'staff' | 'conception';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('catalogue');
  const [user, setUser] = useState<AuthUser | null>(() => getStoredSession().user);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingView, setPendingView] = useState<ActiveView | null>(null);
  const [preselectedMasterId, setPreselectedMasterId] = useState<string | null>(null);

  const [campaign, setCampaign] = useState<CampaignInfo | null>(null);
  const [masters, setMasters] = useState<MasterProgram[]>([]);
  const [loadingMasters, setLoadingMasters] = useState(true);

  const loadMasters = async () => {
    setLoadingMasters(true);
    try {
      const data = await api.getMasters();
      setCampaign(data.campaign);
      setMasters(data.masters);
    } catch {
      // Handled gracefully by empty state
    } finally {
      setLoadingMasters(false);
    }
  };

  useEffect(() => {
    loadMasters();
  }, []);

  const navigateTo = (view: ActiveView) => {
    if (view === 'candidat') {
      if (!user) {
        setPendingView('candidat');
        setAuthModalOpen(true);
        return;
      }
      if (user.role !== 'CANDIDAT') {
        setActiveView('staff');
        return;
      }
    }

    if (view === 'staff') {
      if (!user) {
        setPendingView('staff');
        setAuthModalOpen(true);
        return;
      }
      if (user.role === 'CANDIDAT') {
        setPendingView('staff');
        setAuthModalOpen(true);
        return;
      }
    }

    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyClick = (masterId: string) => {
    setPreselectedMasterId(masterId);
    if (!user || user.role !== 'CANDIDAT') {
      setPendingView('candidat');
      setAuthModalOpen(true);
      return;
    }
    setActiveView('candidat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthenticated = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
    if (authenticatedUser.role === 'CANDIDAT') {
      setActiveView(pendingView === 'conception' ? 'conception' : 'candidat');
    } else {
      setActiveView(pendingView === 'conception' ? 'conception' : 'staff');
    }
    setPendingView(null);
  };

  const handleLogout = () => {
    clearStoredSession();
    setUser(null);
    setPreselectedMasterId(null);
    if (activeView === 'candidat' || activeView === 'staff') {
      setActiveView('catalogue');
    }
  };

  const navLinkClass = (view: ActiveView) =>
    `transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
      activeView === view
        ? 'text-[#1E3A8A] border-b-2 border-[#1E3A8A] font-semibold'
        : 'text-zinc-600 hover:text-zinc-900'
    }`;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-40 border-b border-[#E5E2DC] bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <button
            type="button"
            onClick={() => navigateTo('catalogue')}
            className="font-display text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            MasterPortail
          </button>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium"
            aria-label="Navigation principale"
          >
            <button
              type="button"
              onClick={() => navigateTo('catalogue')}
              className={navLinkClass('catalogue')}
            >
              Offres Master
            </button>
            <button
              type="button"
              onClick={() => navigateTo('candidat')}
              className={navLinkClass('candidat')}
            >
              Espace Candidat
            </button>
            <button
              type="button"
              onClick={() => navigateTo('staff')}
              className={navLinkClass('staff')}
            >
              Scolarité &amp; Jury
            </button>
            <button
              type="button"
              onClick={() => navigateTo('conception')}
              className={navLinkClass('conception')}
            >
              Conception UML
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
              >
                Déconnexion
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPendingView(null);
                  setAuthModalOpen(true);
                }}
                className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
              >
                Connexion
              </button>
            )}
          </div>
        </div>

        {/* Mobile navigation strip */}
        <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[#ECE9E2] px-6 py-2.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => navigateTo('catalogue')}
            className={navLinkClass('catalogue')}
          >
            Offres Master
          </button>
          <button
            type="button"
            onClick={() => navigateTo('candidat')}
            className={navLinkClass('candidat')}
          >
            Espace Candidat
          </button>
          <button
            type="button"
            onClick={() => navigateTo('staff')}
            className={navLinkClass('staff')}
          >
            Scolarité &amp; Jury
          </button>
          <button
            type="button"
            onClick={() => navigateTo('conception')}
            className={navLinkClass('conception')}
          >
            Conception UML
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:py-12">
        {activeView === 'catalogue' && (
          <PortalCatalogue
            campaign={campaign}
            masters={masters}
            loading={loadingMasters}
            onApplyClick={handleApplyClick}
          />
        )}

        {activeView === 'candidat' && user && user.role === 'CANDIDAT' && (
          <CandidateWorkspace
            user={user}
            masters={masters}
            preselectedMasterId={preselectedMasterId}
            onApplicationChanged={loadMasters}
          />
        )}

        {activeView === 'staff' && user && user.role !== 'CANDIDAT' && (
          <StaffWorkspace
            user={user}
            campaign={campaign}
            masters={masters}
            onDataChanged={loadMasters}
          />
        )}

        {activeView === 'conception' && <ConceptionDossierView />}
      </main>

      <footer className="no-print border-t border-[#E5E2DC] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 sm:flex-row sm:items-center sm:justify-between text-xs text-zinc-500">
          <div>
            MasterPortail · Plateforme de Pré-inscription en Master (React + Spring Boot 3)
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('catalogue')}
              className="hover:text-zinc-900"
            >
              Offres Master
            </button>
            <button
              type="button"
              onClick={() => navigateTo('conception')}
              className="hover:text-zinc-900"
            >
              Dossier UML &amp; Architecture
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}
