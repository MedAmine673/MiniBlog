# MiniBlog

A tiny blog app for learning the full dev → deployment pipeline: local dev,
Docker, docker-compose, GitHub Actions, and Azure Container Apps.

Stack: React (Vite) + Express + PostgreSQL, one Docker image, deployed to
Azure Container Apps via GitHub Actions.

## Project layout

```
miniblog/
├── api/                  # Express backend
│   ├── db/               # pool.js (connection) + migrate.js (creates tables)
│   ├── routes/           # posts.js, auth.js
│   └── index.js          # app entrypoint; also serves the built frontend
├── frontend/              # React (Vite) app
│   └── src/pages/        # PostList, PostDetail, NewPost, Login
├── Dockerfile             # multi-stage build: frontend build → served by API
├── docker-compose.yml     # app + Postgres, one command
└── .github/workflows/deploy.yml
```

## Stage 1 — Run it with no Docker at all

Get the logic right before adding any infrastructure.

1. Start a local Postgres any way you like (or skip ahead to the Docker
   command in Stage 2 just for the database).
2. Copy `api/.env.example` to `api/.env` and fill in your local DB
   credentials. Generate an admin password hash:
   ```bash
   cd api
   npm install
   node -e "console.log(require('bcryptjs').hashSync('yourpassword', 10))"
   ```
   Paste the output into `ADMIN_PASSWORD_HASH` in `.env`.
3. Create the tables:
   ```bash
   npm run migrate
   ```
4. Run the API:
   ```bash
   npm run dev
   ```
5. In another terminal, run the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Visit the URL Vite prints (usually http://localhost:5173). It proxies
   `/api/*` calls to the Express server on port 3000.

## Stage 2 — Containerize with docker-compose

Now bring in Docker, per Step 4 of the plan.

```bash
docker compose up --build
```

This builds the multi-stage `Dockerfile` (frontend build → copied into the
Express container) and starts Postgres alongside it. Then run the migration
once inside the running container:

```bash
docker compose exec app node db/migrate.js
```

Visit http://localhost:3000 — one container now serves both the API and the
built React app.

## Stage 3 — Push to GitHub

```bash
git add .
git commit -m "MiniBlog: local + Docker working"
gh repo create miniblog --private --source=. --push
# or create the repo on github.com and `git remote add origin <url>` then push
```

## Stage 4 — Deploy to Azure manually first

Understand each piece before automating it (Step 6 of the plan):

```bash
# Resource group
az group create --name miniblog-rg --location eastus

# Container registry
az acr create --resource-group miniblog-rg --name <youruniqueacrname> --sku Basic

# Build and push the image (ACR can build it for you, no local Docker needed)
az acr build --registry <youruniqueacrname> --image miniblog:latest .

# Managed Postgres
az postgres flexible-server create \
  --resource-group miniblog-rg \
  --name miniblog-db \
  --admin-user miniblogadmin \
  --admin-password "<a-strong-password>" \
  --sku-name Standard_B1ms

# Container Apps environment + the app itself
az containerapp env create --name miniblog-env --resource-group miniblog-rg --location eastus

az containerapp create \
  --name miniblog-app \
  --resource-group miniblog-rg \
  --environment miniblog-env \
  --image <youruniqueacrname>.azurecr.io/miniblog:latest \
  --target-port 3000 \
  --ingress external \
  --registry-server <youruniqueacrname>.azurecr.io \
  --env-vars PGHOST=miniblog-db.postgres.database.azure.com PGUSER=miniblogadmin PGPASSWORD=secretref:pg-password PGDATABASE=miniblog JWT_SECRET=secretref:jwt-secret ADMIN_USERNAME=admin ADMIN_PASSWORD_HASH=secretref:admin-hash
```

Azure prints a public URL like `https://miniblog-app.<region>.azurecontainerapps.io`.
Run the migration once against the managed database (e.g. via `psql` or a
one-off `az containerapp exec`).

## Stage 5 — Automate with GitHub Actions

Once the manual deploy works, add these repo secrets (Settings → Secrets and
variables → Actions):

- `AZURE_CREDENTIALS` — output of
  `az ad sp create-for-rbac --name miniblog-ci --role contributor --scopes /subscriptions/<sub-id>/resourceGroups/miniblog-rg --sdk-auth`
- `ACR_NAME` — e.g. `youruniqueacrname`
- `AZURE_RESOURCE_GROUP` — `miniblog-rg`
- `CONTAINER_APP_NAME` — `miniblog-app`

Then every push to `main` runs `.github/workflows/deploy.yml`, which builds
the image, pushes it to ACR, and updates the Container App to use it.

## API reference

| Method | Path                        | Auth  | Purpose                     |
|--------|-----------------------------|-------|------------------------------|
| GET    | /api/posts                  | none  | list all posts               |
| GET    | /api/posts/:id              | none  | one post + its comments      |
| POST   | /api/posts                  | admin | create a post                |
| POST   | /api/posts/:id/comments     | none  | add a comment                |
| POST   | /api/auth/login             | none  | get a JWT for admin actions  |
