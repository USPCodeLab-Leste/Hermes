# Comandos do projeto. Rode `make help` para listar.
.DEFAULT_GOAL := help

.PHONY: help up down logs ps seed db-reset psql

help: ## Lista os comandos disponíveis
	@grep -hE '^[a-zA-Z0-9_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-10s\033[0m %s\n", $$1, $$2}'

up: ## Sobe banco, API e front com hot reload
	@# Criadas aqui para não nascerem com dono root no Linux.
	@mkdir -p backend/node_modules frontend/node_modules
	docker compose up -d --build --renew-anon-volumes --wait
	@echo ""
	@echo "  front   -> http://$$(docker compose port frontend 5173 | sed 's/.*:/localhost:/')"
	@echo "  API     -> http://$$(docker compose port backend 3000 | sed 's/.*:/localhost:/')"
	@echo "  Swagger -> http://$$(docker compose port backend 3000 | sed 's/.*:/localhost:/')/docs"
	@echo ""
	@echo "  admin   -> admin.demo@usp.br / hermes1234"
	@echo "  aluno   -> aluno.demo@usp.br / hermes1234"

down: ## Para tudo (mantém os dados do banco)
	docker compose down

logs: ## Acompanha os logs (de um serviço só: make logs s=backend)
	docker compose logs -f $(s)

ps: ## Mostra o estado dos serviços
	docker compose ps

seed: ## Recria os dados de exemplo, com datas atualizadas
	docker compose exec backend node src/seed.js

db-reset: ## APAGA o banco de desenvolvimento e recria do zero
	docker compose down --volumes
	@$(MAKE) --no-print-directory up

psql: ## Abre o psql no banco de desenvolvimento
	docker compose exec db psql -U postgres -d hermes
