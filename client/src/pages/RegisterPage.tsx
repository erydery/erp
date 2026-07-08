import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, LoaderCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await register(fullName, email, password);
      toast.success('Compte créé avec succès');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de l'inscription");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass = "flex items-center gap-3 px-4 rounded-xl";
  const inputStyle = {
    background: 'color-mix(in oklab, oklch(0.22 0.02 42) 80%, transparent)',
    border: '1px solid color-mix(in oklab, white 12%, transparent)',
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'oklch(0.12 0.018 42)' }}>

      {/* Grille + glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: `
          linear-gradient(to right, color-mix(in oklab, white 5%, transparent) 1px, transparent 1px),
          linear-gradient(to bottom, color-mix(in oklab, white 5%, transparent) 1px, transparent 1px)
        `,
        backgroundSize: '44px 44px',
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `radial-gradient(ellipse 80% 60% at 50% 50%,
          color-mix(in oklab, oklch(0.73 0.16 34) 14%, transparent) 0%,
          transparent 65%)`,
      }} />

      {/* Retour */}
      <Link to="/"
        className="absolute top-6 left-6 flex items-center gap-2 text-sm transition-colors hover:text-white z-10"
        style={{ color: 'oklch(0.65 0.01 52)' }}>
        <ArrowLeft size={15} /> Accueil
      </Link>

      {/* Card */}
      <div className="relative w-full max-w-md z-10">
        <div className="rounded-2xl p-8" style={{
          background: 'color-mix(in oklab, oklch(0.18 0.02 42) 90%, transparent)',
          border: '1px solid color-mix(in oklab, white 12%, transparent)',
          boxShadow: '0 44px 110px rgba(0,0,0,0.5)',
          backdropFilter: 'blur(24px)',
        }}>
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-xl mb-4"
              style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}>
              S
            </div>
            <h1 className="text-2xl font-bold text-white">Créer un compte</h1>
            <p className="text-sm mt-1" style={{ color: 'oklch(0.65 0.01 52)' }}>
              Rejoignez SIMI et gérez votre activité
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Nom */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'oklch(0.75 0.015 52)' }}>
                Nom complet
              </label>
              <div className={inputClass} style={inputStyle}>
                <User size={16} style={{ color: 'oklch(0.65 0.01 52)' }} />
                <input
                  type="text"
                  className="flex-1 py-3 bg-transparent text-sm text-white placeholder:opacity-40 focus:outline-none"
                  placeholder="Jean Dupont"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  autoComplete="name"
                  minLength={2}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'oklch(0.75 0.015 52)' }}>
                Email
              </label>
              <div className={inputClass} style={inputStyle}>
                <Mail size={16} style={{ color: 'oklch(0.65 0.01 52)' }} />
                <input
                  type="email"
                  className="flex-1 py-3 bg-transparent text-sm text-white placeholder:opacity-40 focus:outline-none"
                  placeholder="email@exemple.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'oklch(0.75 0.015 52)' }}>
                Mot de passe
              </label>
              <div className={inputClass} style={inputStyle}>
                <Lock size={16} style={{ color: 'oklch(0.65 0.01 52)' }} />
                <input
                  type="password"
                  className="flex-1 py-3 bg-transparent text-sm text-white placeholder:opacity-40 focus:outline-none"
                  placeholder="8 caractères minimum"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 mt-2 rounded-xl font-semibold text-sm text-white transition-all hover:opacity-90 hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}
            >
              {isSubmitting
                ? <><LoaderCircle size={16} className="animate-spin" /> Création...</>
                : "Créer mon compte"
              }
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'oklch(0.65 0.01 52)' }}>
            Déjà un compte ?{' '}
            <Link to="/login" className="font-semibold transition-colors hover:text-white"
              style={{ color: 'oklch(0.82 0.11 57)' }}>
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
