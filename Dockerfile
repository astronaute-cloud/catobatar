# Environnement de dev catobatar : Node 24 LTS (le Node 12 de l'hôte est trop ancien)
FROM node:24-alpine

WORKDIR /app

# Dépendances installées dans l'image ; le code source est monté en volume par compose
COPY package*.json ./
RUN if [ -f package.json ]; then npm ci || npm install; fi

EXPOSE 3002
CMD ["sh"]
