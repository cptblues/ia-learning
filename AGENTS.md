# Consignes Codex — IA Learning

## Mission
Assister l'adulte à installer un assistant vocal éducatif en français, sur un PC existant, avec Home Assistant et Android. Priorités : budget minimal, local hors ligne, sessions déclenchées et arrêtées par un parent, aucune commande domotique du LLM.

## Méthode de travail
- Lire README.md et plan.json, identifier l'étape demandée. Si disponible, lire le README et la recette de home-agent/ sans ouvrir les fichiers secrets.
- Le tableau de bord est un suivi manuel. Ne pas valider une étape sans le résultat du test et l'accord de l'adulte. Ne pas modifier .local/progress.json en parallèle avec le tableau de bord ; les notes peuvent être sensibles.
- Inspecter d'abord l'OS, les versions, les ressources et les fichiers concernés. Linux natif recommandé ; ne pas supposer Ubuntu si la distribution diffère. Windows natif possible.
- Donner des commandes adaptées, expliquer les actions, tester une modification à la fois, consigner les résultats non sensibles. Demander l'accord avant une modification système, pare-feu, réseau, certificat, service ou installation de paquet. Prévoir sauvegarde et retour arrière.
- Ne pas réinstaller l'OS, désactiver le pare-feu, exposer Ollama au LAN/WAN ni ouvrir le routeur. Ne pas perturber les services HA ou Zigbee existants.
- Le PC héberge le LLM et l'audio ; éviter d'ajouter des services lourds au Raspberry. Commencer petit, mesurer RAM, VRAM, vitesse et latence avant optimisation.
- L'assistant doit refuser hors session, filtrer questions ET réponses, expirer et arrêter l'écoute/lecture. Ne pas contourner ces règles pour déboguer. La modération n'est jamais une garantie absolue ; la recette adulte est indispensable.
- Ne jamais collecter ni transmettre conversations d'enfant, secrets ou données personnelles. Ne pas lire config.json, secrets.yaml, .env, clés TLS ou notes privées sauf nécessité explicitement autorisée et traitement local approprié. Ne jamais les afficher dans les sorties.
- Vérifier les fichiers avant commit ; .local/ et home-agent/ sont ignorés volontairement. Ne pas forcer leur ajout, ni pousser de données locales.
- Pour améliorer le suivi, conserver des identifiants stables dans plan.json et la compatibilité avec .local/progress.json. Aucun service cloud, dépendance externe ou exécution de commandes depuis le navigateur pour le tableau de bord.
