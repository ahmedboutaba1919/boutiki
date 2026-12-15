# Boutiki — SaaS Mini-Boutique pour Vendeurs Tunisiens 🇹🇳

Plateforme SaaS complète **mobile-first** permettant aux vendeurs tunisiens d'Instagram et Facebook de créer une mini-boutique en ligne en 5 minutes, de recevoir leurs commandes sur **WhatsApp** (`wa.me/216...`) et de les gérer dans un tableau de bord bilingue **Français / Arabe (RTL complet)**. Paiement à la livraison uniquement (COD), devise **DT (TND)** à 2 décimales.

---

## Fonctionnalités incluses

### 1. Pages publiques & Marketing
- **Page d'accueil (`/`)** : Hero mobile-first + aperçu smartphone, 3 étapes, avantages Tunisie (COD, WhatsApp, FR/AR, 24 gouvernorats), tarifs Gratuit vs Pro (25 DT/mois), FAQ interactive.
- **Page tarifs (`/pricing`)** & **Authentification** (`/login`, `/register`, `/forgot-password`, `/reset-password`).
- **Boutique publique (`/[slug-boutique]`)** :
  - Design **mobile-first** inspiré des applications natives : bannière + logo superposé, recherche, filtres/tri en bottom sheet, onglets catégories défilables, grille 2 colonnes sur mobile (3–4 sur desktop), boutons favoris & ajout rapide au panier, barre panier flottante + barre de navigation basse mobile.
  - **Page produit (`/[slug]/p/[productId]`)** : galerie jusqu'à 5 photos, variantes (taille/couleur avec ajustement prix), quantité, barre d'achat fixe sur mobile.
  - **Panier persistant (`localStorage`)** avec barre de progression livraison gratuite.
  - **Commande (`/[slug]/checkout`)** : progression 3 étapes, validation stricte téléphone tunisien (`+216`, 8 chiffres), liste des **24 gouvernorats tunisiens** avec calcul dynamique des frais, codes promo validés côté serveur, anti-spam (rate limit IP + téléphone), **recalcul strict des prix côté serveur**, redirection vers WhatsApp pré-rempli + page confirmation (`/[slug]/order/[orderId]`).
  - **SEO & Open Graph** dynamiques par boutique et par produit pour un aperçu propre lors du partage sur Instagram/WhatsApp.
  - Badge « Créé avec Boutiki » affiché uniquement sur le plan Gratuit.

### 2. Espace Vendeur (`/dashboard`)
- **Navigation adaptative** : barre latérale bleu nuit sur desktop + barre d'application mobile (Vue d'ensemble, Produits, Commandes, Plus).
- **Onboarding en 3 étapes (`/dashboard/onboarding`)** : nom + vérificateur de slug unique en direct, logo compressé + couleur de marque, numéro WhatsApp & réseaux sociaux.
- **Accueil (`/dashboard`)** : KPIs du jour / mois, graphique Recharts des ventes (7j / 30j), top produits, commandes récentes.
- **Produits (`/dashboard/products`)** : CRUD complet, activation/désactivation, stock optionnel, **compression d'images côté client (WebP)** jusqu'à 5 photos, catégories, variantes, limite 10 produits sur le plan Gratuit avec incitation d'upgrade.
- **Commandes (`/dashboard/orders`)** : filtres (statut, date, nom/téléphone), changement de statut en 1 clic (`Nouvelle`, `Confirmée`, `Expédiée`, `Livrée`, `Retournée`, `Annulée`), contact client sur WhatsApp, **bon de livraison imprimable / PDF (`/print`)**, **export CSV UTF-8 BOM (Pro)**.
- **Codes promo Pro (`/dashboard/promos`)** : % ou montant fixe DT, date d'expiration, nombre max d'utilisations.
- **Livraison (`/dashboard/delivery`)** : tarif fixe ou personnalisé par gouvernorat (24 gouvernorats), seuil de livraison gratuite.
- **Paramètres (`/dashboard/settings`)** : infos FR/AR, logo, bannière, couleur, réseaux sociaux, modèle de message WhatsApp personnalisable.
- **Abonnement (`/dashboard/subscription`)** : instructions de paiement hors ligne (Virement RIB, D17, Espèces) et envoi de demande à l'administrateur.

### 3. Espace Admin (`/admin`)
- Accès restreint à l'email défini dans `ADMIN_EMAIL` (`.env.local`).
- KPIs globaux : boutiques, commandes, vendeurs Pro, revenus mensuels estimés.
- Gestion des vendeurs : activer/désactiver une boutique, basculer un vendeur en Pro ou Gratuit avec date d'expiration.
- Validation en un clic des demandes d'upgrade Pro en attente.

---

## Installation pas à pas

### 1. Prérequis
- Node.js 20+ (testé avec Node 24)
- Un compte [Supabase](https://supabase.com) (gratuit pour démarrer)
- Un compte [Vercel](https://vercel.com) pour le déploiement

### 2. Installer les dépendances & lancer en local

```bash
npm install
cp .env.example .env.local
npm run dev
```

> **Mode Démonstration intégré :** Tant que vous n'avez pas renseigné vos clés Supabase dans `.env.local`, l'application démarre automatiquement en **Mode Démo** avec la boutique d'exemple **Artisanat Aschi** (`/artisanat-aschi`), 8 produits artisanaux tunisiens, le code promo `BIENVENUE10`, le tableau de bord vendeur (`/dashboard`) et l'administration (`/admin`).

---

## Configuration de Supabase

1. Créez un nouveau projet sur [app.supabase.com](https://app.supabase.com).
2. Allez dans **SQL Editor** → **New query** → copiez-collez l'intégralité du fichier [`supabase/schema.sql`](./supabase/schema.sql) et cliquez sur **Run**.
   - Cela crée les 11 tables (`profiles`, `stores`, `categories`, `products`, `product_images`, `product_variants`, `orders`, `order_items`, `promo_codes`, `delivery_zones`, `upgrade_requests`), tous les index, les fonctions RPC atomiques, les politiques **RLS** ainsi que les buckets Storage (`store-assets` et `product-images`).
3. Récupérez vos clés dans **Project Settings → API** et remplissez `.env.local` :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (clé secrète serveur uniquement)
   - `ADMIN_EMAIL` (votre adresse email administrateur)
4. Dans **Authentication → URL Configuration**, ajoutez votre URL locale (`http://localhost:3000`) et votre URL Vercel dans **Site URL** et **Redirect URLs** (`https://votre-domaine.vercel.app/reset-password`).
5. **Données de démonstration (optionnel)** :
   - Inscrivez un premier compte via `/register`.
   - Exécutez ensuite [`supabase/seed.sql`](./supabase/seed.sql) dans le SQL Editor de Supabase pour peupler la boutique exemple `artisanat-aschi` avec ses 8 produits, variantes, zones de livraison et commandes.

---

## Donner les droits Administrateur (`/admin`)

1. Définissez votre adresse email dans la variable d'environnement `ADMIN_EMAIL` (dans `.env.local` en local et dans Vercel en production) :
   ```env
   ADMIN_EMAIL=votre-email@domaine.tn
   ```
2. Créez un compte avec exactement cet email via `/register` puis connectez-vous sur `/login`.
3. Vous aurez automatiquement accès à `/admin` (le middleware et les routes API vérifient strictement `ADMIN_EMAIL` côté serveur).

---

## Changer le nom de la marque

Le nom **« Boutiki »**, la devise (`DT`, 2 décimales), le prix du plan Pro (`25 DT/mois`), les slugs réservés et les coordonnées de paiement (RIB / D17) sont centralisés dans un seul fichier :
- [`src/config/site.ts`](./src/config/site.ts)

---

## Déploiement sur Vercel

1. Poussez votre dépôt sur GitHub / GitLab.
2. Importez le projet sur [vercel.com/new](https://vercel.com/new).
3. Ajoutez toutes les variables d'environnement de `.env.example` dans **Project Settings → Environment Variables** (mettez `NEXT_PUBLIC_APP_URL=https://votre-domaine.vercel.app`).
4. Cliquez sur **Deploy**.

---

## Choix techniques & notes

- **i18n (`next-intl`) sans préfixe d'URL** : la langue (`fr` par défaut ou `ar` avec `dir="rtl"` automatique et police Google Font `Cairo`) est stockée dans le cookie `BOUTIKI_LOCALE`. Cela garde des liens boutiques courts et propres pour Instagram (`/artisanat-aschi` au lieu de `/fr/artisanat-aschi`) sans conflit de routage.
- **Sécurité des commandes** : la création de commande passe exclusivement par `POST /api/orders` qui valide avec `zod`, applique un rate-limiting IP + téléphone, recharge les prix produits/variantes/livraison/promo depuis la base de données et utilise la fonction SQL atomique `next_store_order_number`.
- **Compression d'images** : les images uploadées par les vendeurs sont redimensionnées et compressées en WebP côté navigateur via Canvas HTML5 avant l'envoi vers Supabase Storage.
