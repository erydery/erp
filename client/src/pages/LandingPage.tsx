import { Link } from 'react-router-dom';
import { ArrowRight, BarChart2, ShoppingCart, Package, Warehouse, Receipt, Users } from 'lucide-react';

const FEATURES = [
  { icon: <BarChart2 size={22} />, label: 'Statistiques', desc: 'Évolution du CA, top produits, top clients en temps réel.' },
  { icon: <ShoppingCart size={22} />, label: 'Point de vente', desc: 'Caisse rapide avec gestion du panier et des clients.' },
  { icon: <Package size={22} />, label: 'Commandes', desc: 'Suivi complet avec progression de statut visuelle.' },
  { icon: <Warehouse size={22} />, label: 'Inventaire', desc: 'Mouvements de stock, alertes rupture et stock faible.' },
  { icon: <Receipt size={22} />, label: 'Dépenses', desc: 'Catégorisation, filtres et résumé financier.' },
  { icon: <Users size={22} />, label: 'Clients', desc: 'Base clients complète avec historique de commandes.' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[oklch(0.12_0.018_42)] text-white font-sans overflow-x-hidden">

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col overflow-hidden">

        {/* Vidéo fond */}
        <video
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
          autoPlay loop muted playsInline preload="auto"
        >
          <source src="/hero.mp4" type="video/mp4" />
        </video>

        {/* Overlay gradient */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse 120% 80% at 50% 72%,
                color-mix(in oklab, oklch(0.73 0.16 34) 38%, transparent) 0%,
                transparent 52%),
              linear-gradient(180deg,
                oklch(0.10 0.02 42 / 0.55) 0%,
                transparent 36%,
                oklch(0.08 0.015 38 / 0.85) 100%)
            `
          }}
        />

        {/* Navbar */}
        <nav className="relative z-20 mx-auto w-full max-w-6xl px-5 py-5">
          <div className="flex items-center justify-between rounded-[1.75rem] px-5 py-3.5"
            style={{
              background: 'color-mix(in oklab, oklch(0.12 0.018 42) 52%, transparent)',
              border: '1px solid color-mix(in oklab, white 14%, transparent)',
              backdropFilter: 'blur(12px)',
            }}>
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-lg"
                style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}>
                S
              </div>
              <div>
                <p className="text-sm font-semibold leading-none">SIMI</p>
                <p className="text-[10px] opacity-50 uppercase tracking-widest mt-0.5">ERP System</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Link to="/login"
                className="px-4 py-2 text-sm font-medium rounded-full transition-colors hover:bg-white/10"
                style={{ border: '1px solid color-mix(in oklab, white 22%, transparent)' }}>
                Connexion
              </Link>
              <Link to="/register"
                className="px-5 py-2 text-sm font-semibold rounded-full text-white transition-all hover:opacity-90 hover:scale-[1.02]"
                style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}>
                Commencer
              </Link>
            </div>
          </div>
        </nav>

        {/* Copy */}
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-5 pb-24 pt-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-8"
            style={{
              background: 'color-mix(in oklab, oklch(0.73 0.16 34) 18%, transparent)',
              border: '1px solid color-mix(in oklab, oklch(0.73 0.16 34) 40%, transparent)',
              color: 'oklch(0.82 0.11 57)',
            }}>
            Gestion d'entreprise simplifiée
          </div>

          <h1 className="max-w-3xl text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.04] tracking-tight"
            style={{ textShadow: '0 10px 32px rgba(0,0,0,0.4)' }}>
            Pilotez votre
            <span className="block mt-1" style={{
              fontStyle: 'italic',
              fontWeight: 400,
              color: 'oklch(0.82 0.11 57)',
            }}>
              activité en un coup d'œil.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg sm:text-xl leading-relaxed font-medium"
            style={{ color: 'oklch(0.88 0.02 52)', textShadow: '0 2px 28px rgba(0,0,0,0.5)' }}>
            Ventes, stock, finances, clients — tout dans un seul tableau de bord.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-3 items-center">
            <Link to="/register"
              className="flex items-center gap-2 px-8 py-3.5 text-base font-semibold rounded-full text-white shadow-lg transition-all hover:scale-[1.02] hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}>
              Créer un compte <ArrowRight size={16} />
            </Link>
            <Link to="/login"
              className="flex items-center gap-2 px-8 py-3.5 text-base font-medium rounded-full transition-colors hover:bg-white/10"
              style={{ border: '1px solid color-mix(in oklab, white 22%, transparent)', color: 'oklch(0.88 0.02 52)' }}>
              Se connecter
            </Link>
          </div>
        </div>

        {/* Screenshot preview */}
        <div className="relative z-20 mx-auto w-full max-w-5xl px-5 pb-0 translate-y-12">
          <div className="rounded-2xl p-2.5"
            style={{
              border: '1px solid color-mix(in oklab, white 20%, transparent)',
              boxShadow: '0 44px 110px rgba(0,0,0,0.55), 0 0 72px color-mix(in oklab, oklch(0.73 0.16 34) 18%, transparent)',
              background: 'color-mix(in oklab, oklch(0.15 0.02 42) 80%, transparent)',
              backdropFilter: 'blur(24px)',
            }}>
            <div className="rounded-xl overflow-hidden"
              style={{ background: 'rgba(0,0,0,0.3)' }}>
              <img src="/demo.png" alt="Aperçu du dashboard SIMI"
                className="w-full h-auto block" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────────────── */}
      <section className="relative pt-36 pb-24 px-5">
        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(to right, color-mix(in oklab, white 6%, transparent) 1px, transparent 1px),
              linear-gradient(to bottom, color-mix(in oklab, white 6%, transparent) 1px, transparent 1px)
            `,
            backgroundSize: '44px 44px',
          }}
        />

        <div className="relative mx-auto max-w-6xl">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] mb-3"
              style={{ color: 'oklch(0.73 0.16 34)' }}>
              Fonctionnalités
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              Tout ce dont vous avez besoin,
              <span className="block mt-1 italic font-normal" style={{ color: 'oklch(0.82 0.11 57)' }}>
                rien de superflu.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(f => (
              <div key={f.label} className="group rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1"
                style={{
                  background: 'color-mix(in oklab, oklch(0.18 0.02 42) 80%, transparent)',
                  border: '1px solid color-mix(in oklab, white 10%, transparent)',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{
                    background: 'color-mix(in oklab, oklch(0.73 0.16 34) 14%, transparent)',
                    border: '1px solid color-mix(in oklab, oklch(0.73 0.16 34) 30%, transparent)',
                    color: 'oklch(0.82 0.11 57)',
                  }}>
                  {f.icon}
                </div>
                <p className="font-semibold text-base mb-2">{f.label}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'oklch(0.75 0.015 52)' }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA final ───────────────────────────────────────────────────── */}
      <section className="py-24 px-5">
        <div className="mx-auto max-w-2xl text-center rounded-3xl p-10"
          style={{
            background: `
              radial-gradient(circle at 50% 50%,
                color-mix(in oklab, oklch(0.73 0.16 34) 14%, transparent),
                transparent 60%),
              color-mix(in oklab, oklch(0.18 0.02 42) 80%, transparent)
            `,
            border: '1px solid color-mix(in oklab, oklch(0.73 0.16 34) 25%, transparent)',
          }}>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Prêt à démarrer ?</h2>
          <p className="text-base mb-8" style={{ color: 'oklch(0.75 0.015 52)' }}>
            Créez votre compte en moins d'une minute et accédez à l'ensemble des fonctionnalités.
          </p>
          <Link to="/register"
            className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-semibold rounded-full text-white transition-all hover:scale-[1.02] hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}>
            Créer un compte gratuitement <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="mx-5 mb-5 rounded-2xl px-8 py-8"
        style={{
          background: 'color-mix(in oklab, oklch(0.18 0.02 42) 80%, transparent)',
          border: '1px solid color-mix(in oklab, white 8%, transparent)',
        }}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white"
              style={{ background: 'linear-gradient(135deg, oklch(0.73 0.16 34), oklch(0.82 0.11 57))' }}>
              S
            </div>
            <p className="text-sm font-semibold">SIMI ERP</p>
          </div>
          <p className="text-xs" style={{ color: 'oklch(0.55 0.01 52)' }}>
            © {new Date().getFullYear()} SIMI · Tous droits réservés
          </p>
          <div className="flex gap-5 text-xs" style={{ color: 'oklch(0.65 0.01 52)' }}>
            <Link to="/login" className="hover:text-white transition-colors">Connexion</Link>
            <Link to="/register" className="hover:text-white transition-colors">Inscription</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
