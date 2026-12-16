# My Music Link

Smart links pour artistes : une page personnalisable par sortie, qui redirige vers Spotify, Apple Music et Deezer, avec le **pixel Meta** et la **Conversions API (CAPI)** intégrés pour suivre les campagnes, et des statistiques par plateforme et par source.

Ce dépôt est la version autonome de My Music Link, extraite de My Music App (mymusicapp.fr). Il contient tout le nécessaire pour tourner seul : comptes, base de données, espace artiste, pages publiques.

## Fonctionnalités

- **Import automatique** : on colle un lien Spotify, Deezer ou Apple Music (ou un ISRC/UPC), le titre, la pochette et les liens des 3 plateformes sont retrouvés.
- **Éditeur avec aperçu en direct** (mobile / ordinateur) : thèmes prêts à l'emploi, fond (couleur, dégradé, pochette floutée, image importée avec retouches flou / verre / assombri / noir et blanc), style des cartes (contour, plein, verre, ombre, néon, minimal), disposition bento ou liste, coins, police.
- **Pochette importée** (recadrée en carré dans le navigateur) pour les playlists ou les sorties pas encore en ligne.
- **Autres liens** (billetterie, merch…) avec icône importée, jusqu'à 12 par smart link.
- **Pixel Meta + Conversions API** : même `event_id` des deux côtés pour que Meta dédoublonne. Rien n'est envoyé à Meta sans consentement (fenêtre cookies).
- **Statistiques** : ouvertures, clics, taux de clic, camemberts par plateforme et par source (pub Meta, Instagram, Facebook, TikTok, Google, sites externes, direct), courbe par jour, filtre 7 / 30 / 90 jours, remise à zéro par lien.
- **Domaine personnel par artiste** (ex. `artiste.fr/titre`), réservé à son seul compte.
- **Accès admin** au compte d'un artiste (voir plus bas).

## Stack

- **Next.js 16** (App Router) sur Vercel. L'espace artiste et les pages publiques sont une app **Hono** montée dans deux routes Next (`src/app/link/[[...path]]` et `src/app/l/[...path]`), rendue côté serveur en HTML (aucun build front, aucun framework CSS).
- **Turso / libSQL** (SQLite). `src/lib/sql.ts` expose une petite interface `prepare / bind / all / first / run / batch` (celle de Cloudflare D1, où le projet a démarré).
- Les images importées sont compressées dans le navigateur puis stockées en BLOB dans la base (`ml_media`), servies par `/l/media/<id>` avec un cache d'un an.
- Statistiques et envois CAPI faits après la réponse (`after()` de Next), pour que la redirection reste instantanée.

## Arborescence

```
migrations/                 schéma SQL, appliqué automatiquement au build (scripts/migrate.mjs)
src/proxy.ts                domaines personnels : artiste.fr/<titre> → /l/<titre>
src/lib/sql.ts              accès Turso
src/lib/accounts.ts         comptes (pseudo + mot de passe PBKDF2), sessions en cookie HttpOnly
src/app/compte/             page de connexion / inscription (React)
src/app/api/account/        login, signup, logout
src/link/app.ts             routeur Hono : toutes les routes /link/* et /l/*
src/link/resolver.ts        import d'une sortie (Spotify, Deezer, iTunes / Apple Music)
src/link/meta.ts            Conversions API (données hachées, consentement)
src/link/sources.ts         détection de la source (utm, fbclid, gclid, référent, navigateur intégré des apps)
src/link/theme.ts           thèmes et personnalisation (variables CSS)
src/link/custom-links.ts    autres liens
src/link/domains.ts         reconnaissance des domaines personnels
src/link/views/             pages HTML : espace artiste, statistiques, page publique
```

## Routes

| Route | Rôle |
|---|---|
| `/compte` | connexion / inscription |
| `/link` | tableau de bord (page de présentation si non connecté) |
| `/link/new`, `/link/links/:id` | création / modification d'un smart link |
| `/link/import` | import automatique depuis un lien ou un ISRC/UPC |
| `/link/preview` | aperçu en direct de l'éditeur |
| `/link/stats` | statistiques (`?link=<id>&days=7\|30\|90`) |
| `/link/links/:id/reset-stats` | remise à zéro des statistiques d'un lien |
| `/link/settings` | pixel Meta, jeton CAPI, code de test |
| `/link/upload` | import d'image (fond, icône, pochette) |
| `/l/<titre>` | page publique du smart link |
| `/l/go/<titre>/<plateforme>` | redirection vers la plateforme + statistique + CAPI |
| `/l/t` | PageView CAPI (après consentement) |
| `/l/media/<id>` | images importées |

## Base de données

| Table | Contenu |
|---|---|
| `users`, `sessions` | comptes et sessions |
| `ml_links` | smart links (titre, artiste, pochette, thème, plateformes, autres liens en JSON) |
| `ml_events` | ouvertures et clics (plateforme, pays, source, appareil) |
| `ml_settings` | pixel Meta et jeton CAPI de chaque compte |
| `ml_media` | images importées |
| `ml_domains` | domaines personnels (domaine → compte) |

## Ce qui est envoyé à Meta

| Événement | Quand |
|---|---|
| `PageView` | ouverture du smart link |
| `Click_Spotify`, `Click_AppleMusic`, `Click_Deezer` | clic vers une plateforme |
| `Click_Custom` | clic sur un autre lien |

Pixel navigateur et Conversions API partagent le même `event_id`. Rien ne part avant le clic sur « Accepter » (cookie `mml_consent`, 6 mois). Les statistiques internes, anonymes, sont toujours comptées ; les robots (aperçus Facebook, WhatsApp…) sont exclus.

## Lancer en local

```bash
npm install
cp .env.example .env.local     # TURSO_DATABASE_URL=file:local.db suffit
npm run db:migrate
npm run dev                    # http://localhost:3000
```

Crée un compte sur `/compte`, puis ton premier smart link sur `/link`.

## Mettre en ligne (Vercel + Turso)

1. Crée une base sur turso.tech et récupère son URL et un jeton.
2. Importe ce dépôt dans Vercel et définis les variables de `.env.example` (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `APP_HOST`, et facultativement les clés Spotify).
3. Déploie : le build applique les migrations (`node scripts/migrate.mjs && next build`).
4. Ajoute ton domaine principal (celui de `APP_HOST`) dans Vercel → Domains.

## Domaine personnel d'un artiste

1. Ajoute le domaine au projet Vercel (`artiste.fr` et `www.artiste.fr`), et fais pointer son DNS vers Vercel (A `@` → `76.76.21.21`, CNAME `www` → `cname.vercel-dns.com`).
2. Attribue-le au compte de l'artiste :
   ```sql
   INSERT INTO ml_domains (host, user_id) VALUES ('artiste.fr', '<id du compte>');
   ```
3. `artiste.fr/<titre>` sert ses liens, `artiste.fr` redirige vers son dernier lien, tout le reste renvoie 404. Son tableau de bord affiche alors ses adresses en `artiste.fr/…`.

## Accès admin

Le code gère l'ouverture du compte d'un artiste par l'équipe : une session courte de 2 h (`startAdminSession` dans `src/lib/accounts.ts`), un cookie `mma_admin_as` (pseudo de l'artiste, affiche un bandeau « Mode admin ») et `mma_admin_return` (session de l'admin, rétablie par `/link/admin-exit`). Dans My Music App, c'est un back-office protégé par mot de passe qui pose ces cookies ; il n'est pas inclus ici, à reconstruire selon le besoin.

## Pistes

- Chiffrer les jetons CAPI en base
- TikTok Pixel + Events API
- Mot de passe oublié (il n'y a pas d'e-mail pour l'instant), comptes agence multi-artistes
- Nettoyer les images importées qui ne sont plus utilisées
- Back-office admin (liste des comptes, attribution des domaines personnels)
