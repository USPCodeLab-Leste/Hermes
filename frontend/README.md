# Como rodar

> O jeito mais simples é `make up` na raiz do repositório ([instruções](../README.md#como-rodar)), que sobe o front, a API e o banco. Os passos abaixo rodam só o front, fora do Docker.

1. Tenha o Node.js instalado (uma versão recente).
2. No terminal, vá até a pasta do projeto:

```bash
cd frontend
```

3. Instale as dependências:

```bash
npm install
```

4. Copie `.env.example` para `.env`. A API precisa estar rodando em `VITE_BASE_URL`.

5. Suba o servidor de desenvolvimento:

```bash
npm run dev
```

6. Abra o link que aparecer no terminal (geralmente http://localhost:5173).

Se der algum erro estranho, tenta remover a pasta `node_modules` e rodar `npm install` de novo.
