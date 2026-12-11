# IA Learning — Home-Agent

Tableau de bord local pour installer, tester et maintenir un assistant éducatif vocal hors ligne. Le PC effectue les calculs ; Home Assistant contrôle les séances, Android fournit micro et haut-parleur.

## Démarrage (Python 3.10+)

Pour un nouveau clone :
```bash
git clone https://github.com/cptblues/ia-learning.git
cd ia-learning
python3 tracker.py
```

Sous Windows PowerShell, remplacer la dernière commande par `py -3 tracker.py`.
Si le dépôt est déjà cloné, ouvrir un terminal dans sa racine puis effectuer `git pull --ff-only` avant de lancer le script.

Ouvrir http://127.0.0.1:8765 si nécessaire. Aucun paquet Python, Node.js ou Docker n'est nécessaire pour le suivi. Ctrl+C arrête uniquement le tableau de bord. Utiliser une seule instance et un seul onglet de suivi.

## Importer Home-Agent V1

Le tableau de bord fonctionne seul. Pour installer l'assistant, récupérer l'archive Home-Agent_V1.zip et le manuel technique fournis dans la conversation du projet. Extraire le dossier `home-agent/` dans la racine du clone, sans écraser les fichiers du suivi. Le dossier est ignoré par Git pour protéger les futures configurations. Le manuel peut être conservé dans `.local/docs/`. Le tableau de bord détecte la présence de `home-agent/pc/app.py`.

## Travailler avec Codex

Ouvrir Codex dans la racine du clone. Lui demander de lire AGENTS.md et plan.json. Dans le tableau de bord, sélectionner l'étape et cliquer sur « Copier pour Codex ». Exécuter les commandes adaptées à l'environnement, vérifier les critères puis choisir le statut. Ajouter les mesures et anomalies non sensibles dans les notes locales.

Les statuts et notes sont sauvegardés dans `.local/progress.json`. Le tableau de bord ne lance pas de commandes ni de tests automatiquement. Ne pas modifier le fichier de suivi simultanément depuis Codex et le tableau de bord.

## Sécurité

Le dépôt est public au moment de la création : ne jamais publier de jeton, certificat privé, IP réelle, configuration personnelle, note d'installation ou conversation. Vérifier `git status` et les fichiers à committer. Ne pas donner à Codex des données d'enfant ni des secrets. Codex est un outil de maintenance adulte potentiellement connecté à Internet, indépendant du runtime éducatif hors ligne.

Linux natif est recommandé ; Windows est une alternative. Ne pas changer de distribution, réinstaller le PC, modifier Zigbee ou ouvrir des ports Internet pour suivre ce guide. La V1 vocale reste un prototype nécessitant les tests réels de sécurité, de pédagogie et de fonctionnement hors ligne avant usage enfant.
