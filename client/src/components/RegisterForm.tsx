import { useState, type FormEvent } from 'react';
import { Mail, Lock, User, LoaderCircle, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

export function RegisterForm() {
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

  return (
    <div className="w-full max-w-md">
      {/* Logo/Brand */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-3xl shadow-lg mx-auto mb-4">
          S
        </div>
        <h1 className="text-2xl font-bold text-base-content">SIMI</h1>
        <p className="text-sm opacity-50 mt-1">Système de Gestion ERP</p>
      </div>

      <form onSubmit={handleSubmit} className="card bg-base-100 shadow-2xl border border-base-300 p-8 gap-6">
        <div className="text-center mb-2">
          <h2 className="text-xl font-semibold text-base-content">Créer un compte</h2>
          <p className="text-sm opacity-50 mt-1">Rejoignez-nous en quelques secondes</p>
        </div>

        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium text-base-content">Nom complet</span>
          </label>
          <label className="input input-bordered flex items-center gap-3 bg-base-200 border-base-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <User size={18} className="opacity-50" />
            <input
              type="text"
              className="grow bg-transparent border-none focus:outline-none text-base-content placeholder:text-base-content/40"
              placeholder="Jean Dupont"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              minLength={2}
              required
            />
          </label>
        </div>

        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium text-base-content">Email</span>
          </label>
          <label className="input input-bordered flex items-center gap-3 bg-base-200 border-base-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Mail size={18} className="opacity-50" />
            <input
              type="email"
              className="grow bg-transparent border-none focus:outline-none text-base-content placeholder:text-base-content/40"
              placeholder="email@exemple.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>
        </div>

        <div className="form-control">
          <label className="label">
            <span className="label-text font-medium text-base-content">Mot de passe</span>
            <span className="label-text-alt text-xs opacity-50">8 caractères min.</span>
          </label>
          <label className="input input-bordered flex items-center gap-3 bg-base-200 border-base-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Lock size={18} className="opacity-50" />
            <input
              type="password"
              className="grow bg-transparent border-none focus:outline-none text-base-content placeholder:text-base-content/40"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
        </div>

        <button type="submit" className="btn btn-primary w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? (
            <LoaderCircle className="animate-spin" size={18} />
          ) : (
            <>
              S'inscrire
              <ArrowRight size={18} />
            </>
          )}
        </button>

        <div className="divider text-xs opacity-50">ou continuer avec</div>

        <div className="flex gap-3">
          <button type="button" className="btn btn-outline flex-1 gap-2">
            <span className="text-base">G</span>
            Google
          </button>
          <button type="button" className="btn btn-outline flex-1 gap-2">
            <span className="text-base">M</span>
            Microsoft
          </button>
        </div>

        <p className="text-sm text-center opacity-70">
          Déjà un compte ?{' '}
          <Link to="/login" className="link link-primary font-medium">
            Se connecter
          </Link>
        </p>
      </form>
    </div>
  );
}
