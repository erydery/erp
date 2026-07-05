import { useState, type FormEvent } from 'react';
import { Mail, Lock, LoaderCircle } from 'lucide-react';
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
    <form onSubmit={handleSubmit} className="card w-full max-w-sm bg-base-100 shadow-xl p-6 gap-4">
      <h2 className="text-xl font-semibold">Connexion à Simi</h2>

      <label className="input input-bordered flex items-center gap-2">
        <Mail size={18} className="opacity-60" />
        <input
          type="email"
          className="grow"
          placeholder="email@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </label>

      <label className="input input-bordered flex items-center gap-2">
        <Lock size={18} className="opacity-60" />
        <input
          type="password"
          className="grow"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>

      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        {isSubmitting ? <LoaderCircle className="animate-spin" size={18} /> : 'Se connecter'}
      </button>

      <p className="text-sm text-center opacity-70">
        Pas encore de compte ?{' '}
        <Link to="/register" className="link link-primary">
          S'inscrire
        </Link>
      </p>
    </form>
  );
}
