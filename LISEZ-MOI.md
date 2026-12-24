# Siraj AI – mise en ligne (version 1)

Tous les fichiers sont au même niveau : tu peux les envoyer tous d’un coup depuis le téléphone.

**Règle d’or : ne mets jamais ta clé dans un fichier envoyé sur GitHub.**

## 1. GitHub
1. Décompresse le fichier zip.
2. Sur github.com, crée un dépôt `siraj-ai` (privé de préférence).
3. « uploading an existing file » → sélectionne **tous** les fichiers → « Commit changes ».

## 2. Render (Static Site)
1. New → **Static Site** → choisis le dépôt.
2. Build Command : `node build.mjs`
3. Publish Directory : `dist`
4. Create. Note l’adresse obtenue, par exemple `https://siraj-ai.onrender.com`.

## 3. Le relais qui protège ta clé (recommandé, gratuit)
1. Sur dash.cloudflare.com : Workers & Pages → Create → Worker « Hello World » → nom `siraj-relais` → Deploy.
2. « Edit code » → efface tout → colle le contenu de `relais-cloudflare.js` → Deploy.
3. Settings → Variables and Secrets :
   - `GEMINI_API_KEY` (type **Secret**) : ta clé
   - `ALLOWED_ORIGINS` (type Text) : l’adresse Render, sans `/` à la fin
4. Sur Render → Environment : ajoute `RELAY_URL` = l’adresse du Worker (`https://siraj-relais.….workers.dev`).
5. Manual Deploy → Deploy latest commit.

Les menus de Cloudflare et de Render changent parfois de nom, mais les réglages restent les mêmes.

**Sans relais** (moins sûr) : ajoute seulement `GEMINI_API_KEY` sur Render. La clé sera lisible dans le site, Google peut la désactiver, et un curieux peut voir le modèle utilisé.

## 4. Vérifier sur ton téléphone
- Pose une question. En cas d’échec, ouvre `ton-adresse/?diag` et repose-la : un code s’affiche.
  - `403` : adresse mal écrite dans `ALLOWED_ORIGINS`, ou clé refusée
  - `429` : quota de la clé atteint
  - `réseau` : adresse du relais fausse ou connexion coupée
- Parle avec le bouton vocal (Chrome sur Android est le plus fiable).
- Télécharge une sourate, passe en mode avion, puis écoute-la et fais glisser la barre. Si elle ne bouge pas, le serveur audio ne permet qu’une copie limitée (l’écoute marche, mais l’avance rapide non et la place comptée est plus grande) : dis-le-moi.
- Installe l’application (Paramètres → Installer).

## 5. Google Search Console
1. search.google.com/search-console → Ajouter une propriété → **Préfixe d’URL** → l’adresse Render.
2. Méthode « Balise HTML » : copie seulement la valeur de `content="…"`.
3. Sur Render, ajoute `GOOGLE_VERIFICATION` = cette valeur, redéploie, puis clique « Vérifier ».
4. Sitemaps → saisis `sitemap.xml`.
5. Inspection de l’URL → « Demander une indexation » pour l’accueil et les autres pages.
6. Sur bing.com/webmasters, « Importer depuis Search Console ».

Si le sitemap n’existe pas, ajoute la variable `SITE_URL` avec l’adresse du site et redéploie.

## Être bien référencé
- Personne ne peut garantir la première place. L’indexation prend de quelques jours à quelques semaines.
- D’autres applications s’appellent « Siraj » : vise « Siraj AI » et « IA musulmane en français ».
- Un nom de domaine à toi aide (puis mets à jour `SITE_URL` et `ALLOWED_ORIGINS`).
- Fais des liens vers le site : réseaux sociaux, page Facebook, amis, mosquées, annuaires.

## À savoir
- Chaque appareil a 20 réponses par jour en discussion et 20 dans le Cercle. Quelqu’un peut contourner cette limite en effaçant ses données.
- Le quota de ta clé est partagé par **tous** les visiteurs : surveille-le dans Google AI Studio.
- Les conditions de l’API Gemini réservent son usage aux 18 ans et plus (Siraj AI le demande avant la première question). Pour des visiteurs d’Europe, du Royaume-Uni ou de Suisse, elles exigent l’offre payante. Avec l’offre gratuite, Google peut relire les échanges.
- Fais vérifier les douas, la phonétique et les sens des mots par une personne qui maîtrise l’arabe.

## GitHub Pages (autre possibilité)
Activable dans Settings → Pages, sans construction : écris l’adresse du relais dans `config.js` (`RELAY_URL`). Le sitemap et les adresses de référencement ne sont alors pas créés.
