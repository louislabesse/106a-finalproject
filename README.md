# Foundry Robotics × UC Berkeley — Project Workspace

Site entièrement en anglais, HTML/CSS/JavaScript, sans compilation ni dépendances à installer pour le site publié. Firebase est chargé depuis son CDN uniquement en mode cloud.

## 1. Tester sur ton PC (Windows)

Dézippe le dossier. Place tes photos dans `images/` (voir IMAGE-NAMES.txt). Double-clique sur `start-local.bat` si Python est déjà installé. Sinon, lance VS Code Live Server (utilise le port 8000 si tu veux tester Firebase), ou ouvre index.html pour une prévisualisation simple. Pour tester toutes les interactions, utilise un serveur HTTP local :

```powershell
cd chemin\vers\Foundry-Robotics-Project
py -m http.server 8000 --bind 127.0.0.1
```

Ouvre http://localhost:8000. Le mode démo conserve les tâches et descriptions dans localStorage et les fichiers dans IndexedDB. Les onglets du même navigateur et de la même origine se synchronisent. Les autres PC ne se synchronisent PAS tant que Firebase n'est pas activé. Effacer les données de navigation efface la démo. Les données démo ne sont pas migrées vers Firebase. Ne pas utiliser le mode démo pour de vrais fichiers confidentiels sur un ordinateur partagé. Pour arrêter le serveur local, Ctrl+C dans le terminal.

## 2. Publier sur GitHub Pages

Crée un dépôt GitHub, par exemple `foundry-robotics-project`. Envoie le CONTENU du dossier (index.html doit être à la racine). Dans Settings > Pages, choisis Deploy from a branch, main / (root), Save. Adresse habituelle : `https://TON-USERNAME.github.io/foundry-robotics-project/`. GitHub Pages public rend le code, textes et images statiques accessibles à tous, même si Firebase est protégé. Vérifie l'autorisation de Foundry Robotics avant toute publication. Pour un projet confidentiel, utilise un hébergement réellement privé (ne pas mettre le contenu statique sur Pages public). Les IP, numéros de série et identifiants internes des robots ne figurent pas dans ce site. Ne publie pas les PDF/README source de l'entreprise sans accord.

## 3. Connecter Firebase

1. Ouvre https://console.firebase.google.com/ et crée un projet. Analytics est facultatif. Ajoute une application Web (`</>`), et copie l'objet de configuration Web dans `firebase-config.js` à la place de `config`. Ne mets aucune clé de compte de service ou mot de passe dans le code. Les paramètres Web sont publics par conception; la protection repose sur Authentication et les règles.
2. Build > Authentication > Get started > Sign-in method : active Google, choisis l'adresse de support. Settings > Authorized domains : ajoute `TON-USERNAME.github.io` (sans https ni chemin) et `localhost` si tu testes localement. Utilise localhost plutôt que 127.0.0.1 pour la connexion Google.
3. Build > Firestore Database : crée la base `(default)` en mode production, région adaptée au projet. Onglet Rules : remplace tout par le contenu de `firestore.rules` et Publish. Les documents `tasks` et `updates` seront créés par le site lorsque nécessaire.
4. Dans Firestore > Data, crée la collection `members`. Pour chacun des comptes autorisés, crée un document dont l'ID est **l'adresse Google exacte** (email vérifié, généralement en minuscules). Champs de type String : `firstName` et `role`. Exemple : ID = l'adresse Google de Louis, `firstName = Louis`, `role = editor`. Fais de même pour Paul, Chaewon, Léo (accent compris). Pour Kourosh et Daniel, `role = viewer` (ou `editor` si tu le souhaites), `firstName` correspondant. N'invente pas les adresses. Seul l'administrateur via la console peut gérer les membres. Les superviseurs sont en lecture seule par défaut. Les utilisateurs entrent leur prénom lors du check; le site vérifie qu'il correspond à leur compte. Les règles Firestore vérifient aussi l'identité et les timestamps. Pour retirer un accès, supprime le document du membre.
5. Build > Storage : active Cloud Storage, crée le bucket. Firebase requiert le plan Blaze (facturation à l'usage); quotas gratuits possibles selon la région. Choisis une région compatible (p.ex. US-WEST1 si disponible et appropriée), active des alertes budgétaires (elles ne constituent PAS un plafond de dépenses). Dans Rules, colle `storage.rules` et Publish. Accepte l'autorisation de liaison à Firestore si demandée. Ne sélectionne pas des règles publiques. Les fichiers sont consultés par requêtes authentifiées (`getBlob`), sans créer de liens de téléchargement publics dans Firestore. Ne partage pas de liens publics Firebase générés manuellement.
6. Configure CORS pour la lecture authentifiée des blobs : dans `cors.json`, remplace `YOUR-GITHUB-USERNAME` par ton vrai username. Dans Google Cloud Shell, sélectionne le projet, importe ce fichier et exécute :

```bash
gcloud storage buckets update gs://NOM_DU_BUCKET --cors-file=cors.json
```

Le nom du bucket est indiqué dans `storageBucket` (souvent `PROJET.firebasestorage.app`). Adapte les origines si tu utilises un domaine personnalisé ou un autre port. Doc : https://cloud.google.com/storage/docs/using-cors

7. Passe `enabled: true` dans firebase-config.js, enregistre et republie ce fichier sur GitHub. Recharge le site. Si la connexion échoue, vérifie la console navigateur (F12), les règles et les domaines autorisés. En mode cloud, le site ne bascule jamais silencieusement en démo.

## 4. Vérifier la synchronisation

Ouvre le site dans deux navigateurs avec deux comptes autorisés. Coche `Create collaborative project website`, entre ton prénom puis Enter. La tâche doit apparaître sur l'autre ordinateur sans rechargement (Firestore onSnapshot). Recharge ensuite pour vérifier la persistance. Décoche pour tester la réouverture (prénom et heure de la dernière action). Publie un petit PNG avec description, puis vérifie le Logbook, Uploaded files, Preview et Download depuis l'autre ordinateur. Teste aussi un compte non autorisé et un viewer (aucune écriture). Ce test de bout en bout nécessite ton vrai projet Firebase et n'a pas été réalisé lors de la génération. Les timestamps cloud sont côté serveur, affichés en heure de Californie.

## 5. Modifier le projet

- `project-data.js` : membres, tâches, échéances, photos. Les dates après le 4 décembre sont provisoires (fin de planning au 18 décembre), pas une vraie deadline. Les statuts initiaux ne sont pas attribués à un individu quand son nom et son heure sont inconnus. Les dates marquées `approx` signifient « réalisé au plus tard à cette date ». Ne pas les confondre avec les timestamps des nouvelles actions.
- `index.html` : textes, navigation, sections.
- `style.css` : design responsive bleu marine / or.
- `script.js` : interactions, mode local.
- `firebase-backend.js` : connexion, écoute en temps réel, uploads et téléchargements.
- `firestore.rules` et `storage.rules` : autorisations côté cloud. Si tu ajoutes des identifiants de tâche / work package, mets également à jour `validTask` / `validUpdate` dans firestore.rules et republie les règles. Ne change pas les identifiants existants sans migration.
- `images/` : noms exacts dans IMAGE-NAMES.txt. Aucun logo officiel requis, pas de fausses photos.

Les publications sont immuables depuis le site (administrateur peut corriger/supprimer via la console et retirer les objets Storage associés). Les tâches gardent le dernier état et l'auteur/heure de la dernière action, pas un historique complet. Limites par publication : 5 fichiers, 50 MB chacun, PNG/JPEG/WebP/GIF, MP4/WebM/MOV, PDF. La lecture vidéo dépend des codecs du navigateur; MP4 H.264 est recommandé. Le téléchargement blob charge tout le fichier en mémoire. Les limites ne plafonnent pas les coûts cumulés. Les types MIME ne constituent pas une analyse antivirus; réserver l'accès à l'équipe et publier seulement des fichiers approuvés.

Sources projet : brief Foundry Robotics × EECS 106A du 23 octobre 2026, README du robot starter, informations de l'équipe (20 novembre / 1–4 décembre). Les tâches futures et la fin du planning sont des propositions. Le brief demande des méthodes classiques; la reconnaissance IA est une expérience rapportée, son acceptabilité dans le périmètre doit être confirmée. Aucun résultat quantitatif ni répartition individuelle des tâches n'a été inventé.

Documentation officielle : https://firebase.google.com/docs/web/setup ; https://firebase.google.com/docs/firestore/query-data/listen ; https://firebase.google.com/docs/storage/web/download-files ; https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024
