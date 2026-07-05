import { useState, type FormEvent } from 'react';
import { Mail, Lock, LoaderCircle, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

export function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Échec de la connexion');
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
          <h2 className="text-xl font-semibold text-base-content">Connexion</h2>
          <p className="text-sm opacity-50 mt-1">Accédez à votre tableau de bord</p>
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
            <Link to="/forgot-password" className="label-text-alt link link-primary text-xs">
              Mot de passe oublié ?
            </Link>
          </label>
          <label className="input input-bordered flex items-center gap-3 bg-base-200 border-base-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Lock size={18} className="opacity-50" />
            <input
              type="password"
              className="grow bg-transparent border-none focus:outline-none text-base-content placeholder:text-base-content/40"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
        </div>

        <button type="submit" className="btn btn-primary w-full gap-2" disabled={isSubmitting}>
          {isSubmitting ? (
            <LoaderCircle className="animate-spin" size={18} />
          ) : (
            <>
              Se connecter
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
          Pas encore de compte ?{' '}
          <Link to="/register" className="link link-primary font-medium">
            S'inscrire
          </Link>
        </p>
      </form>
    </div>
  );
}
