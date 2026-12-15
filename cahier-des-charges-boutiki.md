# Cahier des charges : Boutiki (SaaS mini-boutique pour vendeurs tunisiens)

> Utilisation : donne ce fichier en entier à Claude Code, Cursor, Lovable ou Bolt avec la consigne : « Lis ce cahier des charges et génère tout le projet, fichier par fichier, sans rien omettre. »

---

## RÔLE

Tu es un développeur full-stack senior. Construis un SaaS complet et fonctionnel, prêt à déployer, en suivant ce cahier des charges. Ne me pose aucune question : si une information manque, fais le choix le plus simple et note-le dans le README.

---

## 1. PROJET

- **Nom de travail :** "Boutiki" (modifiable dans un seul fichier de config).
- **Concept :** plateforme SaaS qui permet aux vendeurs tunisiens d'Instagram/Facebook de créer une mini-boutique en ligne en 5 minutes, de recevoir les commandes sur WhatsApp et dans un tableau de bord. Paiement à la livraison uniquement.
- **Marché :** Tunisie.
- **Devise :** DT (TND), affichage à 2 décimales.
- **Langues :** français (par défaut) et arabe avec RTL complet. Sélecteur de langue dans l'interface.

---

## 2. STACK TECHNIQUE

- Next.js 14+ (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL, Auth email + mot de passe, Storage pour les images)
- next-intl pour FR/AR, avec direction RTL automatique en arabe
- Recharts pour les statistiques
- Déploiement sur Vercel
- Fournir un fichier `.env.example` et un README d'installation (Supabase, variables d'environnement, déploiement)
- Fournir le fichier SQL complet (tables, relations, index, politiques RLS) à exécuter dans Supabase

---

## 3. RÔLES

| Rôle | Description |
|---|---|
| Visiteur / client | Consulte une boutique et passe commande sans créer de compte |
| Vendeur | Crée et gère sa boutique |
| Admin (moi) | Gère tous les vendeurs |

---

## 4. PAGES PUBLIQUES

1. **Page d'accueil marketing :** titre accrocheur, explication en 3 étapes, avantages (paiement à la livraison, WhatsApp, arabe/français), tarifs, FAQ, bouton « Créer ma boutique gratuitement ».
2. **Page tarifs :**
   - Plan **Gratuit** : 10 produits max, 1 boutique.
   - Plan **Pro à 25 DT/mois** : produits illimités, statistiques complètes, codes promo, export des commandes, suppression du badge « Créé avec Boutiki ».
3. **Inscription / connexion / mot de passe oublié.**
4. **Boutique publique : `/[slug-boutique]`**
   - En-tête : logo, nom, description, liens Instagram / Facebook / WhatsApp.
   - Grille de produits : photo, nom, prix, filtre par catégorie, recherche.
   - Page produit : galerie (jusqu'à 5 photos), description, variantes (taille/couleur), quantité, bouton « Ajouter au panier ».
   - Panier (tiroir latéral) conservé dans le localStorage.
   - Page de commande : nom, téléphone tunisien (validation 8 chiffres, +216), gouvernorat (liste des 24), adresse, note optionnelle, code promo, récapitulatif avec frais de livraison.
   - Page de confirmation avec numéro de commande.
   - Au clic sur « Confirmer la commande » : enregistrer la commande en base, puis rediriger vers un lien WhatsApp pré-rempli (`wa.me/216XXXXXXXX?text=...`) vers le numéro du vendeur, avec le détail complet (numéro, produits, quantités, total, nom, adresse).
   - Badge « Créé avec Boutiki » en pied de page (plan gratuit).
   - Design **mobile-first** (la majorité des clients viennent d'Instagram sur téléphone).

---

## 5. ESPACE VENDEUR (`/dashboard`)

1. **Onboarding** : assistant en 3 étapes à la première connexion (nom de boutique + slug unique, logo + couleur principale, numéro WhatsApp).
2. **Accueil** : commandes du jour, chiffre d'affaires du mois, commandes en attente, produits les plus vendus, graphique des ventes sur 30 jours.
3. **Produits** : liste, ajout, modification, suppression, activer/désactiver, stock optionnel, upload de plusieurs photos avec compression côté client, catégories, variantes. Limite de 10 produits sur le plan gratuit avec message d'upgrade.
4. **Commandes** :
   - Tableau filtrable (statut, date, recherche par nom/téléphone).
   - Statuts : Nouvelle, Confirmée, Expédiée, Livrée, Retournée, Annulée.
   - Détail d'une commande avec changement de statut en un clic.
   - Bouton « Contacter le client sur WhatsApp ».
   - Impression d'un bon de livraison (PDF ou page imprimable).
   - Export CSV (Pro).
5. **Codes promo (Pro)** : code, type (% ou montant fixe), date d'expiration, nombre d'utilisations max.
6. **Livraison** : frais fixes ou par gouvernorat, seuil de livraison gratuite.
7. **Paramètres boutique** : infos, logo, bannière, couleur, réseaux sociaux, numéro WhatsApp, message WhatsApp personnalisable.
8. **Abonnement** : plan actuel, bouton « Passer au Pro » qui affiche les instructions de paiement (virement, D17, espèces) et envoie une demande à l'admin. Pas de paiement en ligne.

---

## 6. ESPACE ADMIN (`/admin`)

Accès restreint à mon email défini dans `.env`.

- Liste des vendeurs/boutiques (nom, email, plan, date d'inscription, nombre de commandes)
- Activer/désactiver une boutique
- Passer un vendeur en Pro ou Gratuit manuellement, avec date de fin d'abonnement
- Liste des demandes d'upgrade en attente
- Statistiques globales : nombre de boutiques, de commandes, vendeurs Pro, revenus mensuels estimés

---

## 7. BASE DE DONNÉES

Tables principales : `profiles`, `stores`, `categories`, `products`, `product_images`, `product_variants`, `orders`, `order_items`, `promo_codes`, `delivery_zones`, `upgrade_requests`.

- Chaque table est liée à un `store_id`, avec **RLS** : un vendeur ne voit que ses données.
- Les clients anonymes peuvent lire les boutiques/produits actifs et créer des commandes **uniquement via une route API serveur sécurisée**.
- Le prix des produits est **recalculé côté serveur** lors de la commande (ne jamais faire confiance au prix envoyé par le navigateur).
- Numéro de commande lisible et unique par boutique (ex : #1042).

---

## 8. EXIGENCES NON FONCTIONNELLES

- **Performance :** mobile-first, images optimisées avec `next/image`, chargement paresseux.
- **i18n :** interface 100 % traduite FR/AR, RTL correct en arabe (marges, icônes, alignements).
- **SEO :** titres et meta par boutique, Open Graph (aperçu propre au partage sur Instagram/WhatsApp).
- **Sécurité :** validation des entrées avec zod, anti-spam sur la commande (limite par téléphone/IP), slugs réservés interdits (admin, dashboard, api, login...).
- **UX :** accessibilité de base, états de chargement, messages d'erreur clairs, états vides explicatifs.
- **Design :** moderne, propre, couleurs douces, boutons larges, polices Cairo ou Tajawal (arabe) et Inter (français).

---

## 9. LIVRABLES

1. Le projet Next.js complet, avec toute l'arborescence de fichiers
2. Le fichier SQL Supabase complet (tables + RLS + buckets de stockage)
3. Des données de démonstration (une boutique exemple avec 8 produits)
4. `.env.example`
5. README en français : installation pas à pas, configuration de Supabase, déploiement sur Vercel, comment donner les droits admin

---

## 10. PÉRIMÈTRE : CE QU'IL NE FAUT PAS FAIRE

- Pas de paiement en ligne
- Pas d'application mobile
- Pas de multi-boutiques par vendeur
- Pas de domaines personnalisés dans cette première version

---

## CONSIGNE FINALE

Génère maintenant tout le code, fichier par fichier, sans rien omettre.

---

## Conseils d'utilisation

- **Claude Code ou Cursor** donnent un résultat plus propre sur Supabase et le RTL. Lovable et Bolt démarrent plus vite.
- Un seul prompt ne donne presque jamais un résultat parfait : prévois des corrections ensuite.
- Si l'outil sature, découpe en deux : d'abord les sections 4 et 5 (boutique et dashboard), puis la section 6 (admin).
- Teste avec une vraie boutique avant de chercher des clients.
