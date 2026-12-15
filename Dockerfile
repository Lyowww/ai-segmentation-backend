# One image that serves the React app and the API from the same origin.
# Build:  docker build -t recypic .
# Run:    docker run --rm -p 8080:8080 --env-file server/.env -e PORT=8080 recypic

# ---- 1. Build the React frontend ----
FROM node:20-slim AS web
WORKDIR /app
COPY package.json package-lock.json ./
# `npm install` (not `npm ci`): the root lockfile is an old v1 file that is out of
# sync with package.json, which `npm ci` rejects. --legacy-peer-deps matches how
# the project is installed locally (React 19 with react-scripts 5).
RUN npm install --legacy-peer-deps --no-audit --no-fund
COPY public ./public
COPY src ./src
# In production the browser calls the API on the same origin.
ENV REACT_APP_API_URL=/api
RUN npm run build

# ---- 2. Install backend dependencies (includes sharp's Linux binaries) ----
FROM node:20-slim AS server-deps
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

# ---- 3. Runtime image ----
FROM node:20-slim
ENV NODE_ENV=production
WORKDIR /app/server
COPY --from=server-deps /app/server/node_modules ./node_modules
COPY server/package.json ./
COPY server/src ./src
COPY --from=web /app/build /app/build
USER node
ENV PORT=8080
EXPOSE 8080
CMD ["node", "src/serve.js"]
