# Collecte anonyme IFSI ABC — contrat v2

La collecte utilise la table existante `public.analytics_events`, en insertion anonyme avec les contraintes existantes. Pas de migration, de changement de RLS ni de rétroécriture. La version d'application est celle du build en cours, contrairement au marqueur historique fixe 7.7. `metadata.schema = 2` signale la nouvelle instrumentation.

## Mesures

| Parcours public | Action observée |
| --- | --- |
| Accueil, catalogue, révision, navigation, favoris, paramètres, progression, calendrier, suivi | Ouverture de section visible (pas la durée) |
| Cours | Ouverture du cours canonique |
| QCM | Série réellement démarrée, reprise et écran de fin séparés; mode entraînement/examen |
| Fiches, supports, QCM et flashcards PDF, documents, infographies | Ouverture ou téléchargement demandé d'un lien du catalogue reconnu; Drive et GitHub séparés |
| Vocaux | Début effectif de lecture locale; ouverture externe et lecteur de secours séparés (pas de preuve d'écoute) |
| Flashcards et vocabulaire | Ouverture, début et fin de série si observables |
| Exercices interactifs et calculs | Ouverture; action explicite de démarrage et validation/fin des cas publics, sans note |
| Atlas | Ouverture générale ou atlas associé à un cours |

Ne pas assimiler les ouvertures de fichiers à leur lecture, les fins de QCM à la réussite, les sessions de navigateur à des individus, ni les ouvertures aux durées de travail. Un catalogue affiché n'est pas un cours travaillé. Les modules masqués conservent leurs flags; leur collecte n'est effective que lorsqu'ils sont accessibles.

## Attribution par UE

Source canonique : registre public et `IFSI_COURSE_CLASSIFICATION.courseCode`. Pour un QCM, seules les questions effectivement tirées déterminent les cours, UE et thèmes. Une série multi-UE n'est pas attribuée arbitrairement à un cours; compter une fois dans les totaux et distinguer les séries multi-UE. Les thèmes associés peuvent se recouper; la liste est plafonnée par le contrat de taille. Le rapport indique les inconnus et le nombre d'événements v2 par fenêtre, plutôt que de transformer une mesure indisponible en zéro usage.

## Confidentialité

Aucun score, réponse, texte de question, contenu ou cas privé, identifiant de fichier, URL, adresse ou identifiant persistant de personne n'est envoyé. Seuls les IDs de cours publics, UE, thèmes publics, nombre d'éléments et catégories autorisées sont utilisés. Les importations privées et les pathologies privées restent exclus. La collecte est limitée à l'origine de production, suspendue hors ligne ou si désactivée; pas de file d'attente. La session éphémère est générée en sessionStorage et effacée à la désactivation. L'envoi n'est pas garanti (bloqueur, cache ancien, réseau, etc.).

## Validation

`node tests/analytics-v2.mjs` vérifie le contrat, le classement, le comportement de la confidentialité et les actions. `python tests/analytics-v2-browser.py` vérifie sur Chromium les parcours réels PC et mobile; toutes les requêtes vers Supabase sont interceptées. La CI valide également les TNR existants; aucune donnée fictive n'est écrite dans la base.
