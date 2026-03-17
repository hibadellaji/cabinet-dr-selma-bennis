# 🚀 Guide de Déploiement – Render.com
## Cabinet Dr Selma Bennis

Render offre un hébergement gratuit avec HTTPS automatique.
Suivez ces étapes dans l'ordre exact.

---

## ÉTAPE 1 — Préparer votre code sur GitHub

### 1.1 Créer un compte GitHub (si pas encore fait)
→ https://github.com/signup

### 1.2 Créer un nouveau dépôt
1. Cliquez sur **"New repository"**
2. Nom : `cabinet-dr-selma-bennis`
3. Visibilité : **Private** (recommandé)
4. Cliquez **"Create repository"**

### 1.3 Pousser le code
Ouvrez un terminal dans le dossier du projet :

```bash
cd dental-clinic

git init
git add .
git commit -m "Initial commit – Cabinet Dr Selma Bennis"
git branch -M main
git remote add origin https://github.com/VOTRE_USERNAME/cabinet-dr-selma-bennis.git
git push -u origin main
```

---

## ÉTAPE 2 — Créer un compte Render

→ https://render.com
Cliquez **"Get Started for Free"** et connectez-vous avec GitHub.

---

## ÉTAPE 3 — Déployer la base de données PostgreSQL

1. Dans Render, cliquez **"New +"** → **"PostgreSQL"**
2. Remplissez :
   - **Name** : `dental-postgres`
   - **Database** : `dental_clinic`
   - **User** : `dental_user`
   - **Region** : Frankfurt (EU) — le plus proche du Maroc
   - **Plan** : Free
3. Cliquez **"Create Database"**
4. ⏳ Attendez que le statut passe à **"Available"**
5. **IMPORTANT** : Notez la valeur **"Internal Database URL"** — vous en aurez besoin à l'étape 4.

---

## ÉTAPE 4 — Déployer le Backend (Node.js)

1. Cliquez **"New +"** → **"Web Service"**
2. Connectez votre dépôt GitHub `cabinet-dr-selma-bennis`
3. Remplissez :
   - **Name** : `dental-backend`
   - **Region** : Frankfurt (EU)
   - **Branch** : `main`
   - **Root Directory** : `backend`
   - **Runtime** : **Docker**
   - **Plan** : Free

4. Descendez jusqu'à **"Environment Variables"** et ajoutez :

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `3001` |
| `DB_HOST` | *(copiez depuis Internal Database URL — la partie après `@` et avant `:5432`)* |
| `DB_PORT` | `5432` |
| `DB_NAME` | `dental_clinic` |
| `DB_USER` | `dental_user` |
| `DB_PASSWORD` | *(le mot de passe généré par Render pour la DB)* |
| `CORS_ORIGIN` | `*` |

   > 💡 **Astuce** : Dans les détails de votre DB Render, cliquez "Connect" pour voir toutes les valeurs séparées.

5. Cliquez **"Create Web Service"**
6. ⏳ Attendez le déploiement (3–5 min). Le statut doit passer à **"Live"**.
7. **Notez l'URL** du backend : `https://dental-backend-XXXX.onrender.com`

### Tester le backend
Ouvrez dans votre navigateur :
```
https://dental-backend-XXXX.onrender.com/health
```
Vous devez voir : `{"status":"ok","service":"Cabinet Dr Selma Bennis API",...}`

---

## ÉTAPE 5 — Déployer le Frontend (Nginx)

1. Cliquez **"New +"** → **"Web Service"**
2. Connectez le même dépôt GitHub
3. Remplissez :
   - **Name** : `dental-frontend`
   - **Region** : Frankfurt (EU)
   - **Branch** : `main`
   - **Root Directory** : `frontend`
   - **Runtime** : **Docker**
   - **Plan** : Free

4. Ajoutez la variable d'environnement :

| Key | Value |
|-----|-------|
| `BACKEND_URL` | `https://dental-backend-XXXX.onrender.com` |

   > ⚠️ Remplacez `dental-backend-XXXX` par l'URL exacte de votre backend (étape 4).

5. Cliquez **"Create Web Service"**
6. ⏳ Attendez le déploiement (2–3 min).
7. Votre site sera disponible à : `https://dental-frontend-XXXX.onrender.com`

---

## ÉTAPE 6 — Initialiser la base de données

Une fois le backend déployé et Live, ouvrez dans votre navigateur :
```
https://dental-backend-XXXX.onrender.com/health
```

Les tables et données de test sont créées automatiquement au premier démarrage du backend.

Pour vérifier les données, testez :
```
https://dental-backend-XXXX.onrender.com/appointments
```

---

## ✅ Résultat final

| Service | URL |
|---------|-----|
| 🌐 Site web | `https://dental-frontend-XXXX.onrender.com` |
| 🔧 API Backend | `https://dental-backend-XXXX.onrender.com` |
| 👨‍💼 Admin | `https://dental-frontend-XXXX.onrender.com/admin.html` |

---

## ⚠️ Limites du plan gratuit Render

| Limite | Détail |
|--------|--------|
| **Sommeil automatique** | Les services gratuits s'endorment après 15 min d'inactivité. Le premier chargement peut prendre 30–60 secondes. |
| **PostgreSQL** | La DB gratuite expire après **90 jours** (il faut la recréer). |
| **Bande passante** | 100 GB/mois (largement suffisant pour un cabinet). |

> Pour éviter le sommeil : passez au plan **Starter ($7/mois)** ou utilisez un service de ping comme https://uptimerobot.com (gratuit).

---

## 🔄 Mises à jour du site

Pour mettre à jour le site après modification du code :

```bash
git add .
git commit -m "Mise à jour du site"
git push origin main
```

Render redéploie automatiquement à chaque push sur `main`.

---

## 🆘 Problèmes courants

### Le backend affiche "Cannot connect to DB"
→ Vérifiez que les variables `DB_HOST`, `DB_USER`, `DB_PASSWORD` sont correctes dans Render.

### Le formulaire ne soumet pas
→ Vérifiez que `BACKEND_URL` dans le frontend correspond exactement à l'URL du backend.

### "Service unavailable" au premier chargement
→ Normal sur le plan gratuit (réveil du service). Attendez 30 secondes et réessayez.

---

*Guide rédigé pour Cabinet Dr Selma Bennis – Mars 2025*
