import { useState, type FormEvent } from 'react';
import { Mail, Lock, User, LoaderCircle } from 'lucide-react';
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
    <form onSubmit={handleSubmit} className="card w-full max-w-sm bg-base-100 shadow-xl p-6 gap-4">
      <h2 className="text-xl font-semibold">Créer un compte</h2>

      <label className="input input-bordered flex items-center gap-2">
        <User size={18} className="opacity-60" />
        <input
          type="text"
          className="grow"
          placeholder="Nom complet"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          autoComplete="name"
          minLength={2}
          required
        />
      </label>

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
          placeholder="Mot de passe (8 caractères min.)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>

      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        {isSubmitting ? <LoaderCircle className="animate-spin" size={18} /> : "S'inscrire"}
      </button>

      <p className="text-sm text-center opacity-70">
        Déjà un compte ?{' '}
        <Link to="/login" className="link link-primary">
          Se connecter
        </Link>
      </p>
    </form>
  );
}
