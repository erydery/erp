import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, LoaderCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useClerk } from '@clerk/clerk-react';

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
    </svg>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const clerk        = useClerk();

  const [fullName,     setFullName]     = useState('');
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await register(fullName, email, password);
      toast.success('Compte créé avec succès');
      navigate('/app', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de l'inscription");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleOAuth(_strategy: 'oauth_google' | 'oauth_apple') {
    clerk.openSignUp({
      appearance: { variables: { colorPrimary: '#c2602a' } },
      afterSignInUrl: '/app',
      afterSignUpUrl: '/app',
    });
  }

  const inputStyle = {
    background: 'color-mix(in oklab, oklch(0.22 0.02 42) 80%, transparent)',
    border: '1px solid color-mix(in oklab, white 12%, transparent)',
  };

  const socialStyle = {
    background: 'color-mix(in oklab, oklch(0.24 0.02 42) 80%, transparent)',
    border: '1px solid color-mix(in oklab, white 11%, transparent)',
    color: 'oklch(0.88 0.01 52)',
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 overflow-hidden"
      style={{ background: 'oklch(0.10 0.018 42)' }}>

      {/* Grille */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: `
          linear-gradient(to right, color-mix(in oklab, white 4%, transparent) 1px, transparent 1px),
          linear-gradient(to bottom, color-mix(in oklab, white 4%, transparent) 1px, transparent 1px)
        `,
        backgroundSize: '44px 44px',
      }} />

      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `radial-gradient(ellipse 70% 50% at 50% 50%,
          color-mix(in oklab, oklch(0.73 0.16 34) 11%, transparent) 0%,
          transparent 62%)`,
      }} />

      {/* Retour */}
      <Link to="/"
        className="absolute top-6 left-6 flex items-center gap-2 text-sm transition-all hover:text-white z-10 group"
        style={{ color: 'oklch(0.50 0.01 52)' }}>
        <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
        Accueil
      </Link>

      {/* Card */}
      <div className="relative w-full max-w-sm z-10">
        <div className="rounded-2xl p-7" style={{
          background: 'color-mix(in oklab, oklch(0.15 0.02 42) 96%, transparent)',
          border: '1px solid color-mix(in oklab, white 9%, transparent)',
          boxShadow: '0 0 0 1px color-mix(in oklab, white 3%, transparent), 0 40px 90px rgba(0,0,0,0.65)',
          backdropFilter: 'blur(24px)',
        }}>

          {/* Logo */}
          <div className="flex flex-col items-center mb-6">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-white text-lg mb-3 shadow-lg"
              style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}>
              S
            </div>
            <h1 className="text-xl font-bold text-white">Créer un compte</h1>
            <p className="text-xs mt-1" style={{ color: 'oklch(0.50 0.01 52)' }}>
              Rejoignez SIMI et gérez votre activité
            </p>
          </div>

          {/* Boutons sociaux */}
          <div className="flex gap-2.5 mb-5">
            <button
              type="button"
              onClick={() => handleOAuth('oauth_google')}
              className="flex-1 flex items-center justify-center gap-2.5 py-2.5 rounded-xl text-sm font-medium transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]"
              style={socialStyle}
            >
              <GoogleIcon /> Google
            </button>
            <button
              type="button"
              onClick={() => handleOAuth('oauth_apple')}
              className="flex-1 flex items-center justify-center gap-2.5 py-2.5 rounded-xl text-sm font-medium transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]"
              style={socialStyle}
            >
              <AppleIcon /> Apple
            </button>
          </div>

          {/* Séparateur */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px" style={{ background: 'color-mix(in oklab, white 7%, transparent)' }} />
            <span className="text-[11px] font-medium" style={{ color: 'oklch(0.40 0.01 52)' }}>
              ou continuer avec un email
            </span>
            <div className="flex-1 h-px" style={{ background: 'color-mix(in oklab, white 7%, transparent)' }} />
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'oklch(0.60 0.01 52)' }}>
                Nom complet
              </label>
              <div className="flex items-center gap-2.5 px-3.5 rounded-xl" style={inputStyle}>
                <User size={14} style={{ color: 'oklch(0.45 0.01 52)' }} />
                <input
                  type="text"
                  className="flex-1 py-2.5 bg-transparent text-sm text-white placeholder:opacity-30 focus:outline-none"
                  placeholder="Jean Dupont"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  autoComplete="name"
                  minLength={2}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'oklch(0.60 0.01 52)' }}>
                Email
              </label>
              <div className="flex items-center gap-2.5 px-3.5 rounded-xl" style={inputStyle}>
                <Mail size={14} style={{ color: 'oklch(0.45 0.01 52)' }} />
                <input
                  type="email"
                  className="flex-1 py-2.5 bg-transparent text-sm text-white placeholder:opacity-30 focus:outline-none"
                  placeholder="email@exemple.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'oklch(0.60 0.01 52)' }}>
                Mot de passe
              </label>
              <div className="flex items-center gap-2.5 px-3.5 rounded-xl" style={inputStyle}>
                <Lock size={14} style={{ color: 'oklch(0.45 0.01 52)' }} />
                <input
                  type="password"
                  className="flex-1 py-2.5 bg-transparent text-sm text-white placeholder:opacity-30 focus:outline-none"
                  placeholder="8 caractères minimum"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 mt-1 rounded-xl font-semibold text-sm text-white transition-all hover:opacity-90 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}
            >
              {isSubmitting
                ? <><LoaderCircle size={14} className="animate-spin" /> Création...</>
                : 'Créer mon compte'
              }
            </button>
          </form>

          <p className="text-center text-xs mt-5" style={{ color: 'oklch(0.45 0.01 52)' }}>
            Déjà un compte ?{' '}
            <Link to="/login"
              className="font-semibold transition-colors hover:text-white"
              style={{ color: 'oklch(0.75 0.10 42)' }}>
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
