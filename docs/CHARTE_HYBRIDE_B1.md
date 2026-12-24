# Fiches de révision hybrides • Projet de charte

## Quand intégrer un schéma

Un cours conserve une seule fiche de révision. Intégrer un visuel au passage qu’il explique si le lecteur doit situer une structure, comprendre un trajet, comparer des états ou distinguer plusieurs hypothèses. Préférer un tableau pour des critères comparables. Conserver un texte seul quand il suffit. Aucun quota de pages ou d’illustrations.

- Anatomie. Nommer les structures avec précision, indiquer le sens de la vue et vérifier chaque pointe de flèche. Distinguer visuellement un trajet physiologique d’un processus pathologique.
- Raisonnement clinique. Formuler une question centrale. Nommer les hypothèses, les éléments qui les distinguent et les limites de l’interprétation. Un schéma de révision ne doit pas se présenter comme un protocole de soins.
- Pharmacologie et physiologie. Légender les axes, les unités et les relations causales. Ne jamais reprendre les faits d’un modèle esthétique sans vérification indépendante.

## Ce que la fiche doit préserver

Appliquer la [non-régression pédagogique](PEDAGOGICAL_NON_REGRESSION_V149.md). Dans le dossier privé, rapprocher chaque priorité du cours, les exemples utiles, les nuances orales et les notions héritées de la fiche précédente. Noter la source, la page cible et le motif d’une correction. Distinguer les priorités explicites de celles déduites. Une notion seulement présente dans un QCM, un dessin ou une légende ne suffit pas.

Les informations nécessaires doivent rester accessibles dans le texte sélectionnable, y compris pour les vocaux. Garder les bandeaux violets, Lato, les marges, la pagination et les repères de la trame Communication. Garder les pièges QCM, la synthèse générale puis le lexique final. Ni capture de page entière, ni remplissage décoratif. Préserver les cours historiques, leurs fichiers et leurs accords.

## Contrôle des visuels

Le profil optatif `hybrid_v1` complète la [trame V3](PDF_TEMPLATE_CONTRACT_V3.md). Il concerne uniquement les fiches. Sans déclaration, toute image matricielle reste refusée. Les QCM et les cartes conservent leurs règles. Un dessin vectoriel reste soumis à la revue visuelle et pédagogique comme le texte.

Pour chaque image affichée, renseigner dans `templateConformance.artifacts.sheet.illustrations` le profil et l’inventaire ordonné. Chaque entrée indique la page à partir de 1, le SHA-256 des octets renvoyés par PyMuPDF `extract_image(xref)["image"]` et la légende sélectionnable, présente dans le corps de cette même page. Une image répétée nécessite une entrée par occurrence. Conserver séparément l’origine, les droits et les preuves de relecture en privé.

En préparation, un fichier JSON privé peut contenir uniquement ce fragment du reçu. Remplacer les exemples par les valeurs mesurées.

```json
{
  "illustrations": {
    "profile": "hybrid_v1",
    "figures": [
      {"page": 1, "sha256": "<64 caractères hexadécimaux>", "caption": "<légende du corps>"}
    ]
  }
}
```

```sh
python tools/pdf-template-v3.py fiche.pdf --role sheet --technical-only --review inventaire.json
python tests/pdf-hybrid-test.py
```

Le contrôle couvre l’inventaire, les empreintes, les cadres des images, les marges, les superpositions avec le texte et les légendes. Un cadre conforme ne garantit ni la visibilité réelle après rognage, ni la précision scientifique. Vérifier chaque page à 100 % et 200 %, les détails anatomiques, le contraste, les droits, la cohérence avec le cours et la présence du contenu essentiel dans le texte.

En publication, le reçu V3 lié au PDF final doit inclure, en plus des vérifications existantes, les contrôles `FIGURE_SOURCE_AND_RIGHTS`, `FIGURE_LABELS_AND_ACCURACY` et `ESSENTIAL_CONTENT_IN_TEXT` pour les fiches avec inventaire. Les renseigner uniquement après vérification. La phase technique ne délivre aucun accord. Toute modification du PDF impose une nouvelle revue des octets finaux. La publication sur Drive ou dans l’application et la fusion GitHub exigent un accord explicite.
