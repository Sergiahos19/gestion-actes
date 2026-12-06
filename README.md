# Gestion des actes administratifs

## Présentation

Gestion des actes administratifs est un projet qui facilite le dépôt et le suivi des demandes d'actes administratifs.

Il permet à un utilisateur de soumettre une demande à partir de son NPI, de choisir le type d'acte souhaité et de préciser le nombre de copies. Il peut ensuite retrouver ses demandes et consulter leur état d'avancement.

Trois types d'actes sont pris en charge : l'acte de naissance, le casier judiciaire et le certificat de résidence.

Un espace est également prévu pour l'agent chargé du traitement des demandes. Il peut consulter les demandes reçues, suivre leur traitement, les valider ou les rejeter en précisant le motif du rejet.

## Fonctionnalités

### Côté utilisateur

- Déposer une demande en renseignant son NPI.
- Choisir le type d'acte souhaité.
- Indiquer le nombre de copies demandé.
- Récupérer l'identifiant de sa demande après le dépôt.
- Consulter les demandes associées à son NPI.
- Filtrer les demandes selon leur statut.

### Côté agent

- Se connecter avec ses identifiants.
- Consulter les demandes enregistrées.
- Voir les détails de chaque demande.
- Passer une demande en cours de traitement.
- Valider ou rejeter une demande.
- Indiquer un motif en cas de rejet.

### Quelques règles de gestion

Le NPI doit comporter exactement 10 chiffres et le nombre de copies doit être compris entre 1 et 5.

Une demande peut avoir trois états successifs : déposée, en cours de traitement, puis validée ou rejetée. Une fois qu'elle est validée ou rejetée, elle ne peut plus être modifiée. Le rejet nécessite obligatoirement un motif.

Les données incorrectes et les opérations non autorisées sont refusées par le système.

## Technologies utilisées

Le projet utilise les technologies suivantes :

- Frontend : React, TypeScript, Vite et Tailwind CSS.
- Backend : Node.js, TypeScript et Express.js.
- Base de données : MySQL.

## Installation

Pour exécuter le projet, il faut avoir installé Node.js, npm et MySQL sur sa machine. XAMPP et phpMyAdmin peuvent être utilisés pour gérer la base de données.
Aussi faut-il noter que npm est directemrnt installer avec Node.js. Pour la DB, XAMPP fera l'affaire. L'installation de MySQL ou d'autres outils reste donc un choix personnel.

### Configuration de la base de données

Démarrez MySQL, ouvrez phpMyAdmin et créez une base de données nommée `gestion_actes`.

Importez ensuite le fichier `gestion_actes.sql` disponible dans le dossier `database`.

### Installation du backend

Depuis le dossier principal du projet, ouvrez un terminal et exécutez les commandes suivantes :

```bash
cd backend
npm install
```

Créez ensuite un fichier `.env` dans le dossier `backend` et renseignez les informations de connexion :

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=gestion_actes

AGENT_USERNAME=agent
AGENT_PASSWORD=choisir_un_mot_de_passe
```

Pensez à adapter ces informations à votre configuration MySQL et à choisir un mot de passe pour l'agent.

### Installation du frontend

Ouvrez un deuxième terminal, revenez à la racine du projet et installez les dépendances du frontend :

```bash
cd ..
cd frontend
npm install
```

## Lancement du projet

Pour démarrer le backend, placez-vous dans le dossier `backend` et lancez :

```bash
npm run dev
```

Le backend sera accessible sur `http://localhost:5000`.

Pour démarrer le frontend, ouvrez un autre terminal dans le dossier `frontend` et exécutez :

```bash
npm run dev
```

Vite affichera l'adresse locale à ouvrir dans le navigateur. Elle est généralement `http://localhost:5173`.

## Connexion de l'agent

Les identifiants de connexion sont définis dans le fichier `.env` du backend :

```env
AGENT_USERNAME=agent
AGENT_PASSWORD=choisir_un_mot_de_passe
```

La session de l'agent expire après 8 heures. Elle est également réinitialisée lorsque le backend est redémarré.

## Routes principales

Voici les principales routes utilisées dans le projet :

- `POST /api/demandes` : permet de déposer une nouvelle demande.
- `GET /api/demandes?npi=...` : permet de retrouver les demandes associées à un NPI.
- `POST /api/agent/login` : permet à l'agent de se connecter.
- `GET /api/agent/demandes` : permet à l'agent de consulter les demandes.
- `PATCH /api/agent/demandes/:id/statut` : permet de modifier le statut d'une demande.

