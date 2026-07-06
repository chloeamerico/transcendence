# Politique de confidentialite

AI Match stocke uniquement les donnees necessaires pour fournir les comptes utilisateurs, la comparaison d'outils IA, les fonctionnalites d'apprentissage, les jeux, l'historique de chat et l'acces a l'API publique.

## Donnees collectees

L'application peut stocker :

- adresse email
- prenom et nom
- type d'authentification
- identifiant de session
- conversations avec l'IA
- outils IA personnels
- donnees liees aux jeux
- metadonnees de cle API

Les cles API sont stockees sous forme de hash. La cle API originale ne peut pas etre affichee de nouveau apres sa generation.

## Utilisation des donnees

Les donnees sont utilisees pour :

- authentifier les utilisateurs
- personnaliser l'application
- fournir des recommandations d'IA
- conserver le contenu cree par l'utilisateur
- securiser l'acces a l'API publique
- traiter les demandes d'export et de suppression GDPR

## Cookies et sessions

L'application utilise des cookies securises httpOnly pour les sessions connectees. Ces cookies servent a identifier l'utilisateur courant et a proteger les routes authentifiees.

## Cles API

Les cles API sont des identifiants personnels utilises pour acceder a l'API publique. Elles sont stockees sous forme de hash dans la base de donnees. Les exports contiennent uniquement les metadonnees des cles API, pas la cle originale ni son hash.

## Droits GDPR

Les utilisateurs peuvent demander :

- un export de leurs donnees personnelles au format JSON lisible
- la suppression de leur compte et de leurs donnees personnelles

Ces operations sensibles necessitent une confirmation par email avant leur execution par le backend.

## Emails de confirmation

En developpement local, les emails de confirmation sont envoyes via Mailpit. Cela permet a l'equipe et aux evaluateurs de consulter les emails de confirmation GDPR sans identifiants SMTP externes.

## Contact

Pour ce projet scolaire, contactez l'equipe AI Match via le depot du projet ou le canal de communication habituel de l'equipe.
