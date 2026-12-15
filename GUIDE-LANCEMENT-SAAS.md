# Guide Complet de Mise en Ligne & d'Exploitation SaaS — Boutiki 🇹🇳

Ce guide vous accompagne pas à pas pour **héberger votre plateforme SaaS Boutiki en production**, connecter votre nom de domaine (`.tn` ou `.com`), sécuriser votre base de données multi-vendeurs et **commencer à encaisser vos abonnements Pro (25 DT / mois)**.

---

## 1. Architecture de Production Recommandée (Coût de démarrage : 0 € / 0 DT)

Pour démarrer immédiatement avec une fiabilité maximale et une latence ultra-faible depuis la Tunisie :
1. **Base de données, Authentification & Stockage d'images** : **Supabase** (Région recommandée : **Frankfurt `eu-central-1`** ou **Paris `eu-west-3`**).
2. **Hébergement Web & API Next.js** : **Vercel** (Déjà préconfiguré sur la région **Paris `cdg1`** dans [`vercel.json`](./vercel.json) pour ~25 ms de latence avec Tunis).
3. **Alternative VPS / Cloud dédié** : Un [`Dockerfile`](./Dockerfile) de production est également fourni si vous préférez héberger l'application sur un VPS (OVH, Hetzner, Coolify, Railway, DigitalOcean).

---

## 2. Étape 1 — Configurer Supabase (10 minutes)

1. Créez un compte sur [supabase.com](https://supabase.com) et cliquez sur **New Project**.
   - **Name** : `Boutiki SaaS`
   - **Region** : `West EU (Paris)` ou `Central EU (Frankfurt)`
2. Une fois le projet prêt, ouvrez **SQL Editor** (menu gauche) → **New Query** :
   - Copiez-collez **tout le contenu** du fichier [`supabase/schema.sql`](./supabase/schema.sql) et cliquez sur **Run**.
   - Ce script crée automatiquement :
     - Les **11 tables** multi-vendeurs (`profiles`, `stores`, `categories`, `products`, `product_images`, `product_variants`, `promo_codes`, `delivery_zones`, `orders`, `order_items`, `upgrade_requests`).
     - L'isolation **Row-Level Security (RLS)** (chaque vendeur ne voit que sa boutique) + les triggers anti-escalade de privilèges.
     - Les 2 buckets de stockage d'images (`store-assets` et `product-images`).
3. Dans **Authentication → Providers → Email** :
   - Si vous souhaitez que les vendeurs tunisiens accèdent **immédiatement** à leur tableau de bord après inscription sans devoir valider un lien par email, désactivez **Confirm email** (recommandé pour maximiser votre taux de conversion Instagram/Facebook).
4. Dans **Project Settings → API**, récupérez vos 3 clés :
   - `Project URL` → correspond à `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → correspond à `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret` → correspond à `SUPABASE_SERVICE_ROLE_KEY` (**ne jamais partager**)

---

## 3. Étape 2 — Héberger sur Vercel & Configurer vos Variables (5 minutes)

1. Poussez votre projet sur un dépôt **GitHub** privé.
2. Connectez-vous sur [vercel.com/new](https://vercel.com/new) et importez votre dépôt GitHub.
3. Dans la section **Environment Variables** de Vercel, ajoutez les variables suivantes (remplacez par vos vraies coordonnées) :

```env
# 1. URL officielle de votre SaaS (ex: https://boutiki.tn ou https://votre-saas.vercel.app)
NEXT_PUBLIC_APP_URL=https://boutiki.tn

# 2. Clés Supabase (récupérées à l'Étape 1)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...

# 3. Votre adresse email personnelle Super-Admin (accès exclusif à /admin)
ADMIN_EMAIL=votre-email-admin@gmail.com

# 4. Vos coordonnées d'encaissement affichées aux vendeurs pour payer l'abonnement Pro (25 DT/mois)
NEXT_PUBLIC_PAYMENT_RIB=TN59 XXXX XXXX XXXX XXXX XXXX
NEXT_PUBLIC_PAYMENT_D17=+216 XX XXX XXX
NEXT_PUBLIC_PAYMENT_SUPPORT_WHATSAPP=216XXXXXXXX

# 5. Clé secrète de session (chaîne aléatoire de 32+ caractères)
LOCAL_SESSION_SECRET=boutiki-prod-secret-9f8e7d6c5b4a3210-tunisia
```

4. Cliquez sur **Deploy**. Votre plateforme SaaS est en ligne en moins de 2 minutes !
5. Retournez dans **Supabase → Authentication → URL Configuration** :
   - Mettez votre URL finale (`https://boutiki.tn` ou `https://votre-saas.vercel.app`) dans **Site URL**.
   - Ajoutez `https://boutiki.tn/**` dans **Redirect URLs**.

---

## 4. Étape 3 — Connecter votre Nom de Domaine (`.tn` ou `.com`)

1. Achetez votre nom de domaine (ex: chez TunHeberg, OVH, LWS, Namecheap ou Cloudflare).
2. Dans **Vercel → Project Settings → Domains**, tapez votre domaine (`boutiki.tn`) et cliquez sur **Add**.
3. Chez votre bureau d'enregistrement DNS, ajoutez les 2 entrées indiquées par Vercel :
   - Type **`A`** | Nom : `@` | Valeur : `76.76.21.21`
   - Type **`CNAME`** | Nom : `www` | Valeur : `cname.vercel-dns.com`
4. Le certificat HTTPS SSL est généré et renouvelé automatiquement par Vercel.

---

## 5. Étape 4 — Activer votre Compte Super-Administrateur (`/admin`)

1. Ouvrez votre site en ligne sur `/register`.
2. Créez un compte en utilisant **exactement la même adresse email** que celle définie dans `ADMIN_EMAIL` (ou connectez-vous via `/admin/login`).
3. Rendez-vous sur `https://votre-domaine.tn/admin`.
4. Depuis cet espace **Super-Admin**, vous visualisez en temps réel :
   - **Tous les vendeurs inscrits** (nom, email, lien de leur boutique, date de fin d'essai gratuit de 15 jours, nombre de produits et de commandes).
   - **Les demandes de passage au Plan Pro (25 DT/mois)** envoyées par les vendeurs avec leur mode de paiement (`D17`, `Virement RIB` ou `Espèces`) et leur référence de transaction.
   - **Vos revenus mensuels récurrents estimés (MRR en DT)**.

---

## 6. Comment Exploiter votre SaaS au Quotidien (Workflow Business)

### Cycle de vie d'un client vendeur :
1. **Acquisition (Essai Gratuit 15 jours)** :
   - Le vendeur voit votre publicité Instagram/TikTok/Facebook et s'inscrit gratuitement sur `/register`.
   - Il crée sa boutique en 3 minutes (`/nom-boutique`), ajoute jusqu'à 10 produits et partage son lien en bio Instagram.
   - Son tableau de bord affiche un **compte à rebours de 15 jours**.
2. **Conversion en Abonnement Pro (25 DT / mois)** :
   - Lorsqu'il veut dépasser 10 produits, créer des codes promo, exporter ses commandes en CSV, retirer le badge « Créé avec Boutiki » ou lorsque ses 15 jours arrivent à échéance, il clique sur **Passer au Pro** (`/dashboard/subscription`).
   - Il voit **votre numéro D17** et **votre RIB bancaire**, effectue le paiement de `25 DT`, puis soumet sa demande d'activation en 1 clic.
3. **Validation en 1 clic dans `/admin`** :
   - Vous vérifiez la réception des `25 DT` sur votre application D17 ou votre compte bancaire.
   - Vous ouvrez `/admin` → onglet **Demandes Pro** → vous cliquez sur **Approuver (Pro 30j)**.
   - La boutique du vendeur passe instantanément en **Plan Pro pendant 30 jours** !

---

## 7. Supervision & Santé de la Plateforme

- **Endpoint Healthcheck** : `GET /api/health` retourne l'état du serveur (`{"status":"ok","mode":"supabase-production"}`). Vous pouvez brancher [UptimeRobot](https://uptimerobot.com) (gratuit) sur `https://votre-domaine.tn/api/health` pour être alerté par email/Telegram si le site est indisponible.
- **Pages Légales incluses** :
  - Conditions Générales d'Utilisation : `/terms` (FR/AR)
  - Politique de Confidentialité : `/privacy` (FR/AR)
  *(Ces deux liens sont requis par Meta / Facebook Ads pour lancer vos campagnes publicitaires d'acquisition de vendeurs).*
