# 🦷 Cabinet Dr Selma Bennis – Site Web Officiel

Site web professionnel complet pour le cabinet dentaire **Dr Selma Bennis** à Casablanca.

---

## ✨ Fonctionnalités

### Frontend (6 pages)
| Page | Description |
|------|-------------|
| `index.html` | Accueil avec hero, services, témoignages |
| `about.html` | Présentation du Dr Bennis, diplômes, valeurs |
| `services.html` | 6 services détaillés avec caractéristiques |
| `gallery.html` | Galerie du cabinet avec filtre |
| `appointment.html` | Formulaire de prise de rendez-vous |
| `contact.html` | Coordonnées, horaires, formulaire de contact |
| `admin.html` | Panneau d'administration |

### Backend (Node.js + Express)
- `POST /appointments` — Créer un rendez-vous
- `GET /appointments` — Lister les rendez-vous (admin)
- `DELETE /appointments/:id` — Supprimer un rendez-vous
- `PATCH /appointments/:id/status` — Mettre à jour le statut
- `POST /contact` — Envoyer un message
- `GET /contact` — Lister les messages (admin)
- `DELETE /contact/:id` — Supprimer un message
- `GET /health` — Health check

### Base de données (PostgreSQL)
- Table `appointments` (id, name, phone, email, date, service, message, status, created_at)
- Table `messages` (id, name, phone, email, subject, message, created_at)
- Données de test pré-chargées

---

## 🚀 Démarrage rapide avec Docker

### Prérequis
- [Docker](https://docs.docker.com/get-docker/) ≥ 24
- [Docker Compose](https://docs.docker.com/compose/) ≥ 2.20

### Lancement en une commande

```bash
git clone <your-repo-url>
cd dental-clinic
docker compose up --build
```

Accédez au site sur **http://localhost:8181**  
Panneau admin : **http://localhost:8181/admin.html**

---

## 🛠️ Installation manuelle (développement)

### Backend

```bash
cd backend
cp .env.example .env         # Configurez vos variables
npm install
npm run dev                  # Démarre avec nodemon sur :3001
```

### Frontend

```bash
cd frontend
# Ouvrir index.html dans votre navigateur
# Ou utiliser un serveur local :
npx serve . -p 8080
```

### Base de données PostgreSQL

```bash
# Lancer un conteneur PostgreSQL local
docker run -d \
  --name dental-postgres \
  -e POSTGRES_DB=dental_clinic \
  -e POSTGRES_USER=dental_user \
  -e POSTGRES_PASSWORD=SecureDentalPass2025! \
  -p 5432:5432 \
  postgres:16-alpine
```

---

## 🐳 Docker – Détail des services

| Service | Image | Port interne | Port hôte |
|---------|-------|:---:|:---:|
| `frontend` | nginx:alpine | 80 | 8080 |
| `backend` | node:20-alpine | 3001 | — |
| `postgres` | postgres:16-alpine | 5432 | — |

Les services communiquent via le réseau Docker `dental_clinic_network`.  
Le frontend proxifie `/api/*` vers le backend via nginx.

---

## 🔐 Sécurité

- **Helmet.js** — En-têtes HTTP sécurisés
- **CORS** — Origines autorisées configurables
- **Rate limiting** — 200 req/15min globalement, 10 soumissions/heure pour les formulaires
- **Validation** — `express-validator` sur tous les inputs
- **Utilisateur non-root** dans le conteneur Node.js
- **Limite de taille** des requêtes JSON à 10 Ko

---

## ⚙️ Variables d'environnement

Copiez `.env.example` en `.env` dans `/backend` :

| Variable | Description | Défaut |
|----------|-------------|--------|
| `PORT` | Port du serveur backend | `3001` |
| `NODE_ENV` | Environnement | `production` |
| `DB_HOST` | Hôte PostgreSQL | `postgres` |
| `DB_PORT` | Port PostgreSQL | `5432` |
| `DB_NAME` | Nom de la base | `dental_clinic` |
| `DB_USER` | Utilisateur DB | `dental_user` |
| `DB_PASSWORD` | Mot de passe DB | — |
| `CORS_ORIGIN` | Origines CORS autorisées | `http://localhost:8080` |

---

## 📁 Structure du projet

```
dental-clinic/
├── docker-compose.yml        # Orchestration des services
├── .env                      # Variables d'environnement (docker-compose)
├── .gitignore
├── README.md
│
├── db/
│   └── init.sql              # Schéma + données initiales PostgreSQL
│
├── frontend/                 # Site statique (HTML/CSS/JS)
│   ├── Dockerfile
│   ├── nginx.conf            # Config nginx (proxy + static files)
│   ├── index.html            # Page d'accueil
│   ├── about.html            # À propos
│   ├── services.html         # Services
│   ├── gallery.html          # Galerie
│   ├── appointment.html      # Prise de rendez-vous
│   ├── contact.html          # Contact
│   ├── admin.html            # Panneau admin
│   ├── css/
│   │   └── style.css         # Feuille de styles principale
│   └── js/
│       └── main.js           # JavaScript principal
│
└── backend/                  # API REST (Node.js + Express)
    ├── Dockerfile
    ├── package.json
    ├── .env.example
    ├── server.js             # Point d'entrée
    ├── config/
    │   └── database.js       # Connexion + init PostgreSQL
    └── routes/
        ├── appointments.js   # Routes /appointments
        └── contact.js        # Routes /contact
```

---

## 🎨 Design

- **Couleurs** : Bleu pétrole (`#0d4f6b`) + Blanc (`#ffffff`) + Or accent (`#c8a96e`)
- **Polices** : Cormorant Garamond (titres) + DM Sans (corps)
- **Responsive** : Mobile, tablette, desktop
- **Animations** : Fade-in au scroll, hover sur cartes, transitions fluides

---

## 🔧 Commandes utiles

```bash
# Démarrer les services en arrière-plan
docker compose up -d --build

# Voir les logs
docker compose logs -f

# Voir les logs du backend uniquement
docker compose logs -f backend

# Arrêter les services
docker compose down

# Arrêter et supprimer les volumes (reset DB)
docker compose down -v

# Rebuild d'un service spécifique
docker compose up -d --build backend

# Accéder à la base de données
docker exec -it dental_postgres psql -U dental_user -d dental_clinic

# Inspecter les données
docker exec -it dental_postgres psql -U dental_user -d dental_clinic \
  -c "SELECT * FROM appointments;"
```

---

## 📞 Contact Cabinet

- **Adresse** : 123 Boulevard Zerktouni, Casablanca 20000
- **Téléphone** : +212 5 22 XX XX XX
- **Email** : contact@drselmabennis.ma
- **Horaires** : Lun–Ven 9h–19h | Sam 9h–13h

---

*Développé avec ❤️ pour Cabinet Dr Selma Bennis – 2025*
