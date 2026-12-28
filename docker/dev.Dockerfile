# Imagem de desenvolvimento usada pela API e pelo front (o "context" no
# docker-compose.yml define qual dos dois). Só instala as dependências: o código
# vem do seu computador por um volume, então editar um arquivo não exige rebuild.
FROM node:24.13.0-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci
