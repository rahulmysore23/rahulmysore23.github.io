FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends fonts-dejavu-core python3 curl ca-certificates
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ARG SITE_URL=https://rahulmysore23.github.io
RUN npm run build

FROM python:3.12-slim-bookworm
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY --from=build --chown=65534:65534 /app/dist dist/
COPY --from=build --chown=65534:65534 /app/anime.json /app/movies.json ./
COPY --chown=65534:65534 app.py serve.py sync.py ./
USER 65534:65534
CMD ["sh","-c","exec gunicorn --no-control-socket --threads 6 --bind 0.0.0.0:${PORT:-3000} app:app"]
