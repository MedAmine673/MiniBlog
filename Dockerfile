# Multi-stage build: build the React app, then run it from the Express server.
# This is the "one container instead of two" option from Step 4.

# --- Stage 1: build the frontend ---
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# --- Stage 2: build the API and add the frontend's static files ---
FROM node:20-alpine
WORKDIR /app
COPY api/package*.json ./
RUN npm ci --omit=dev
COPY api/ ./
COPY --from=frontend-build /app/frontend/dist ./public

ENV PORT=3000
EXPOSE 3000
CMD ["node", "index.js"]
