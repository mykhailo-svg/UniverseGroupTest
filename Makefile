#----------------Actions --------------------------------------------------

up: ## Start all containers
	docker compose up --build
down: ## Stop all containers
	docker compose down
