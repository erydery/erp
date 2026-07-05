# Simi — ERP

Monorepo organisé en deux applications indépendantes.

```
apps/
├── client/   → Frontend React + Vite + Tailwind/DaisyUI
└── server/   → API REST Express + Drizzle ORM + PostgreSQL
```

---

## Démarrage rapide

### Backend

```bash
cd apps/server
npm install
cp .env.example .env        # renseigner DATABASE_URL
npm run db:generate          # génère la migration SQL depuis le schéma
npm run db:migrate           # applique la migration sur Postgres
npm run dev                  # API sur http://localhost:4000
```

### Frontend

```bash
cd apps/client
npm install
cp .env.example .env         # VITE_API_URL=http://localhost:4000/api
npm run dev                  # App sur http://localhost:5173
```

---

## Structure client (`apps/client/src/`)

```
src/
├── components/     # LoginForm, ProtectedRoute
├── context/        # AuthContext (provider + état)
├── hooks/          # useAuth (consommation du context)
├── pages/          # LoginPage, DashboardPage
├── services/       # http.ts (client fetch), auth.service.ts (endpoints auth)
├── App.tsx         # RouterProvider
├── main.tsx        # Point d'entrée — monte AuthProvider + Toaster
└── router.tsx      # Déclaration des routes
```

## Structure serveur (`apps/server/src/`)

```
src/
├── db/
│   ├── client.ts   # Connexion Drizzle/PostgreSQL
│   └── schema.ts   # Tables users + sessions
├── lib/
│   ├── cookies.ts  # Set/clear cookie de session
│   ├── password.ts # Hash/verify Argon2id
│   └── session.ts  # Création, validation, invalidation de session
├── middleware/
│   └── auth.ts     # attachUser, requireAuth, requireRole
├── routes/
│   └── auth.routes.ts  # POST /register /login /logout — GET /me
├── app.ts          # Factory Express (CORS, middlewares, routes, error handler)
└── server.ts       # Point d'entrée — écoute sur PORT
```

---

## Endpoints API

| Méthode | Route               | Description                      |
|---------|---------------------|----------------------------------|
| POST    | /api/auth/register  | Créer un compte + session auto   |
| POST    | /api/auth/login     | Connexion                        |
| POST    | /api/auth/logout    | Déconnexion (invalide la session)|
| GET     | /api/auth/me        | Utilisateur courant (auth requis)|
| GET     | /api/health         | Santé de l'API                   |

---

## Choix de sécurité

- **Argon2id** pour le hachage des mots de passe (recommandation OWASP).
- **Token de session 32 octets** — seul son hash SHA-256 est stocké en base. Une fuite de `sessions` ne permet pas de rejouer une session active.
- **Cookie `httpOnly` + `secure` (prod) + `sameSite=lax`** — illisible en JS, bloqué cross-site.
- **Sliding expiration** — prolongée automatiquement si l'utilisateur est actif (seuil 7 j, TTL 14 j).
- **Message d'erreur unique** sur login (email inconnu = mauvais mdp) — anti-énumération de comptes.
- `CLIENT_URL` explicite + `credentials: true` dans CORS — obligatoire pour les cookies cross-origin.
