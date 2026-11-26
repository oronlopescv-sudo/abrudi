# Painel (OrsonPainel) monta a partir da raiz do repo; a aplicação vive em web/
FROM node:22-slim
WORKDIR /web

COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY web/ .
RUN npm run build

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["npm", "start"]
