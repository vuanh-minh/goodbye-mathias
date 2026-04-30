# 送別 — Goodbye Mathias

Canvas collaboratif en temps réel pour dire au revoir à Mathias, notre Head of Design.
Tout le monde peut écrire des post-it, ajouter des photos, des messages calligraphiés et des GIFs sur un grand canvas façon Figma, en style kanji japonais.

## Ce que tu peux faire

- **Mur de souvenirs** : 24 photos de Mathias affichées par défaut au centre du canvas (non modifiables, partagées par tous)
- **Post-it colorés** (vermillon 朱, sakura 桜, matcha 抹茶, kinari 生成, ai 藍)
- **Texte libre** en grand, façon calligraphie
- **Photos** uploadées (style polaroid sur le canvas + carrousel en bas)
- **GIFs** depuis GIPHY
- **Pan / zoom** comme Figma (clic-drag pour déplacer, molette pour zoomer)
- **Synchronisation temps réel** : tout le monde voit les changements instantanément
- **Sceau hanko** automatique avec le prénom de l'auteur sur chaque élément

> Pour ajouter / retirer des photos par défaut, place tes fichiers dans `public/pictures/` et modifie la liste `FILENAMES` dans `src/lib/defaultPhotos.js`.

---

## Installation — étape par étape

### 1. Installer les dépendances

Ouvre le Terminal dans le dossier du projet et tape :

```bash
npm install
```

Cette commande télécharge React, Vite et Supabase. Ça prend 1 à 2 minutes.

### 2. Créer un projet Supabase (gratuit)

Supabase est le serveur qui stocke les messages et les photos.

1. Va sur **[supabase.com](https://supabase.com)** et crée un compte gratuit.
2. Clique sur **New project**.
3. Donne-lui un nom (`goodbye-mathias`), choisis un mot de passe (note-le quelque part).
4. Choisis la région **Europe (eu-west-1)** ou la plus proche.
5. Attends 2 minutes que le projet soit prêt.

### 3. Créer la table et le stockage dans Supabase

1. Dans ton projet Supabase, va dans **SQL Editor** (icône `</>` dans la barre de gauche).
2. Clique sur **New query**.
3. Ouvre le fichier `supabase-schema.sql` de ce projet, copie tout le contenu, colle-le dans l'éditeur Supabase.
4. Clique sur **Run** (en bas à droite).

Ensuite, pour les images :

5. Va dans **Storage** (icône cube dans la barre de gauche).
6. Clique sur **New bucket**.
7. Nom : `canvas-images`. **Coche "Public bucket"**. Clique **Save**.
8. Retourne dans **SQL Editor** et exécute la deuxième moitié de `supabase-schema.sql` (les policies storage), si ce n'est pas déjà fait.

### 4. Récupérer les clés Supabase

1. Dans Supabase, va dans **Project Settings** (engrenage en bas à gauche) > **API**.
2. Copie **Project URL** et **anon public key**.

### 5. Récupérer une clé GIPHY (gratuite)

1. Va sur **[developers.giphy.com](https://developers.giphy.com/)** et crée un compte.
2. Clique **Create an App** > **API** > donne un nom (`goodbye-mathias`).
3. Copie la **API Key**.

### 6. Configurer le fichier `.env`

À la racine du projet, crée un fichier nommé `.env` (en copiant `.env.example`) :

```bash
cp .env.example .env
```

Ouvre `.env` dans VS Code et remplis avec tes clés :

```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_GIPHY_API_KEY=xxxxxxxxxxxx
```

### 7. Lancer l'app

```bash
npm run dev
```

L'app s'ouvre automatiquement sur **http://localhost:5173**.

### 8. Partager avec l'équipe

Pour que tout le monde puisse contribuer en temps réel, il faut déployer l'app.
Le plus simple : **[Vercel](https://vercel.com)** (gratuit) ou **[Netlify](https://netlify.com)** (gratuit).

1. Pousse le projet sur GitHub.
2. Connecte le repo à Vercel.
3. Dans Vercel > Settings > Environment Variables, ajoute les 3 variables `VITE_*` du fichier `.env`.
4. Déploie. Tu obtiens une URL `goodbye-mathias.vercel.app` à partager.

---

## Commandes utiles

```bash
npm run dev      # Lance l'app en mode développement (hot reload)
npm run build    # Compile pour la production (dossier dist/)
npm run preview  # Prévisualise la version production
```

---

## Architecture

```
src/
  App.jsx                      # Page principale, orchestre tout
  main.jsx                     # Point d'entrée React
  styles.css                   # Toute la mise en forme (style kanji)
  lib/
    supabase.js                # Client Supabase (connexion serveur)
    giphy.js                   # Recherche de GIFs
  hooks/
    useCanvas.js               # Logique temps réel (charge, ajoute, modifie, supprime)
  components/
    Canvas.jsx                 # Canvas infini avec pan/zoom
    CanvasItem.jsx             # Un élément (post-it / texte / image / GIF) draggable
    Toolbar.jsx                # Barre d'outils (ajout post-it, photo, GIF…)
    GiphyModal.jsx             # Modale de recherche GIPHY
    NameGate.jsx               # Écran d'accueil (demande le pseudo)
    PhotoCarousel.jsx          # Carrousel des photos uploadées
```

---

## Notes design

- **Palette** : couleurs traditionnelles japonaises (朱 vermillon, 墨 encre noire, 金 or, 和紙 papier washi).
- **Typographie** : *Shippori Mincho* pour les kanji et le titre, *Yuji Mai* pour la calligraphie.
- **Hanko** : chaque contribution est signée avec un petit sceau rouge en bas à droite.
- **Texture** : motif de points subtil rappelant le grain du papier washi.

---

## Sécurité

Le canvas est ouvert au public (pas d'authentification, pas de mots de passe).
Tout le monde avec le lien peut écrire et modifier le canvas — c'est voulu pour la simplicité.

Si tu veux limiter l'accès, deux options simples :
- **Vercel password protection** (plan Pro) : protège l'URL avec un mot de passe.
- **Garder l'URL secrète** et la partager uniquement à l'équipe sur Slack/email.

Pour aller plus loin (auth Magic Link, restriction par domaine email), il faudra modifier le code — demande-moi.
