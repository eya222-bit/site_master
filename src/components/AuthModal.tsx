import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { api, saveStoredSession } from '../services/api';
import type { AuthUser } from '../types/portal';

const DEMO_ACCOUNTS = [
  {
    label: 'Candidat (Eya Rmedi)',
    email: 'eya.rmedi@etudiant-fst.utm.tn',
    role: 'Candidat',
  },
  {
    label: 'Service Scolarité',
    email: 'scolarite@universite.tn',
    role: 'Scolarité',
  },
  {
    label: 'Commission Master',
    email: 'commission@universite.tn',
    role: 'Jury',
  },
  {
    label: 'Administrateur SI',
    email: 'admin@universite.tn',
    role: 'Admin',
  },
];

export function AuthModal({
  isOpen,
  onClose,
  onAuthenticated,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('eya.rmedi@etudiant-fst.utm.tn');
  const [password, setPassword] = useState('Master2026!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register(fullName, email, password);
      saveStoredSession(res.token, res.user);
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string) => {
    setError('');
    setLoading(true);
    try {
      const res = await api.login(demoEmail, 'Master2026!');
      saveStoredSession(res.token, res.user);
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E5E2DC] bg-white p-6 sm:p-7 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#ECE9E2] pb-4">
          <div className="space-y-1">
            <h2 id="auth-modal-title" className="text-2xl font-semibold text-zinc-900">
              {mode === 'login' ? 'Connexion au portail' : 'Créer un compte candidat'}
            </h2>
            <p className="text-sm text-zinc-500">
              Accès sécurisé par rôle (Candidat, Scolarité, Commission, Administrateur)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de connexion"
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === 'login' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
            }`}
          >
            Se connecter
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setEmail('');
              setPassword('');
              setError('');
            }}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === 'register' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
            }`}
          >
            Nouveau candidat
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-fullname" className="block text-xs font-medium text-zinc-700">
                Nom et prénom
              </label>
              <input
                id="auth-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex. Amine Ben Salah"
                className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-xs font-medium text-zinc-700">
              Adresse e-mail
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@etudiant.tn"
              className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-xs font-medium text-zinc-700">
              Mot de passe
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E5E2DC] px-3 text-sm focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#1E3A8A] py-2.5 text-sm font-medium text-white hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
          >
            {loading
              ? 'Traitement en cours...'
              : mode === 'login'
                ? 'Accéder à mon espace'
                : 'Créer mon compte candidat'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="space-y-2.5 border-t border-[#ECE9E2] pt-4">
            <div className="text-xs font-medium text-zinc-500">
              Accès rapide par rôle (environnement de démonstration) :
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickLogin(acc.email)}
                  className="rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-left text-xs hover:border-[#1E3A8A]/50 hover:bg-white transition-colors"
                >
                  <div className="font-semibold text-zinc-900">{acc.role}</div>
                  <div className="truncate text-zinc-500">{acc.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
