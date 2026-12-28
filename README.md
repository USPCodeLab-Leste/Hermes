# Hermes | Mural Digital de Eventos

**Centralização e organização da comunicação entre entidades estudantis e alunos.**

## Problema identificado
Atualmente, a divulgação de eventos, processos seletivos e comunicados importantes das entidades estudantis é fragmentada. Grupos de WhatsApp sofrem com excesso de mensagens (spam), fazendo com que informações cruciais se percam no fluxo, enquanto o e-mail institucional muitas vezes é ignorado ou cai no esquecimento. Não existe um "canal oficial" unificado e fácil de consultar.

## Solução proposta
O **Hermes** (em referência ao deus mensageiro) é uma plataforma web que atua como um mural digital centralizado. Ele permite que administradores publiquem eventos oficiais de forma padronizada e que os alunos filtrem e consumam esse conteúdo com base em seus interesses, garantindo que a mensagem chegue ao destino de forma limpa e confiável.

## Principais funcionalidades
* **Curadoria por Interesses (Tags):** O usuário não é bombardeado com tudo; ele segue tags (ex: "Tecnologia", "Festas", "Esportes") e monta um feed personalizado.
* **Gestão de Eventos Temporais:** Todo post possui data de início e fim, permitindo saber exatamente o que está acontecendo agora e o que já expirou.
* **Permissões Hierárquicas:** Sistema seguro onde apenas Administradores (ADMs) podem publicar, garantindo a veracidade das informações, enquanto Usuários comuns interagem com o conteúdo.
* **Segurança de Dados:** Validação rigorosa de e-mails institucionais (USP) para evitar bots e contas falsas.

## Tecnologias utilizadas
* **Node.js:** Ambiente de execução do backend.
* **PostgreSQL:** Banco de dados relacional robusto para integridade das relações entre Usuários, Posts e Tags.
* **Docker & Docker Compose:** Containerização da aplicação e do banco de dados, garantindo um ambiente padronizado e fácil de rodar em qualquer máquina.
* **Express:** Framework para estruturação da API Rest.
* **React:** Biblioteca para construção de interfaces dinâmicas e reativas no Frontend.
* **Tailwind CSS:** Framework de estilização para um design ágil e responsivo.
* **TypeScript:** Superset do JavaScript que garante tipagem estática e maior segurança no código.
* **Zod:** Validação de esquemas e dados de entrada (Schema Validation).
* **JWT & Crypto:** Autenticação segura e criptografia de identificadores (UUID).

*Desenvolvido pela Equipe USPCodeLab Leste 🩷🤍*

<br>

## Como rodar

Você precisa do **Docker** (com Docker Compose v2.20 ou mais novo) e do **make**. No Windows, use o WSL 2.

```bash
git clone https://github.com/USPCodeLab-Leste/Hermes.git
cd Hermes
make up
```

A primeira vez demora alguns minutos. Depois disso, front e API recarregam sozinhos quando você salva um arquivo.

| O que | Onde |
| --- | --- |
| Front | http://localhost:5173 |
| API | http://localhost:3000 |
| Swagger | http://localhost:3000/docs |

O banco já vem com dados de exemplo. A senha dos dois usuários é `hermes1234`:

- **Admin:** `admin.demo@usp.br`
- **Aluno:** `aluno.demo@usp.br`

### Comandos

| Comando | O que faz |
| --- | --- |
| `make up` | Sobe tudo. Rode de novo se o `package.json` mudar |
| `make down` | Para tudo e mantém os dados |
| `make logs s=backend` | Acompanha os logs de um serviço (`db`, `backend` ou `frontend`) |
| `make seed` | Recria os dados de exemplo, com datas atualizadas |
| `make db-reset` | **Apaga** o banco local e recria. Necessário quando o `init.sql` muda |
| `make psql` | Abre o banco no terminal |

Sem o make, o equivalente a `make up` é `docker compose up -d --build --renew-anon-volumes --wait`.

### Configuração (opcional)

Nenhum `.env` é necessário. Para mudar algo, copie o `.env.example` da raiz para `.env` e rode `make up`:

- **Porta ocupada:** mude `DB_PORT`, `API_PORT` ou `WEB_PORT`.
- **E-mails:** sem `RESEND_API_KEY`, os links de verificação e de redefinição de senha aparecem em `make logs s=backend`.
- **Criar eventos pela interface:** o banner é obrigatório e precisa de uma chave do [imgbb](https://api.imgbb.com) em `VITE_IMG_API_KEY`.
- **Hot reload não funciona:** use `USE_POLLING=true`.

O ambiente da raiz não lê as configurações de banco, URLs e e-mail do `backend/.env`.

Para produção, veja o [README do back-end](backend/README.md). Para o app, veja o [README do mobile](mobile/README.md).

<br>

## Fluxo de Branches

- **Branch principal:** main
- Novas features devem ser criadas a partir da main
- **Padrão de nome:** /nome-feature

**Exemplo:** /auth-login

<br>

**Fluxo:**
1. Criar branch
2. Desenvolver
3. Commitar
4. Merge na main

<br>

## Padrão de Commit

**Formato:** 
tipo: descrição curta

**Tipos:**
- **feat** - Nova funcionalidade
- **fix** - Correção de bug
- **refactor** - Refatoração de código sem mudar comportamento
- **docs** - Alterações apenas em documentação
- **chore** - Tarefas de manutenção que não afetam a lógica principal

**Exemplo:**
feat: Endpoint GET users/me
