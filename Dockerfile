# Painel (OrsonPainel) monta a partir da raiz do repo; a aplicação vive em web/
FROM node:22-slim
WORKDIR /web

COPY web/package.json web/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY web/ .
RUN npm run build

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
# Prepara a base de dados no arranque (idempotente); 30 tentativas de 3s
# para esperar a BD a acordar; depois arranca o site com fallback honesto.
CMD ["sh","-c","i=0; until node scripts/prepare-db.mjs; do i=$((i+1)); [ $i -ge 30 ] && break; sleep 3; done; npm start"]
