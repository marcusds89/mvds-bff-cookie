# MVDS Cookie - Backend

Backend .NET 10 em Clean Architecture (Domain / Application / Infrastructure / Api).

## Pre-requisitos

- .NET 10 SDK
- Docker rodando (necessario para Testcontainers nos testes de integracao)
- Postgres + Keycloak do docker-compose na raiz do repositorio

## Como rodar

```bash
# Subir infraestrutura local (na raiz do repo)
docker compose up -d

# Rodar a API
dotnet run --project src/Mvds.Cookie.Api
```

A API escuta em `http://localhost:5000` por default (configuravel via `ASPNETCORE_URLS`).

## Como testar

```bash
# Todos os testes (unit + integration)
dotnet test

# Apenas unit tests (sem Docker)
dotnet test --filter "Category!=Integration"

# Apenas integration tests (requer Docker)
dotnet test --filter "Category=Integration"
```

## Configuracao de user-secrets (dev local)

Os placeholders de `appsettings.Development.json` ja apontam para a infraestrutura local do docker-compose. Para customizar ou em ambientes onde as portas sao diferentes:

```bash
cd src/Mvds.Cookie.Api

# Connection string do Postgres
dotnet user-secrets set "ConnectionStrings:Cookie" "Host=localhost;Port=5442;Database=mvds_cookie;Username=postgres;Password=postgres"

# Keycloak authority
dotnet user-secrets set "Authentication:Authority" "http://localhost:8090/realms/mvds-cookie"

# Keycloak audience
dotnet user-secrets set "Authentication:Audience" "mvds-cookie-portal"
```

**Nunca versione credenciais reais.** Valores sensiveis devem ficar em user-secrets ou variaveis de ambiente.

## Estrutura

```
backend/
├── Mvds.Cookie.sln
├── Directory.Build.props              # Nullable, TreatWarningsAsErrors, LangVersion
├── Directory.Packages.props           # Central Package Management
├── src/
│   ├── Mvds.Cookie.Domain/            # Entidades, VOs, eventos, excecoes (zero deps externas)
│   ├── Mvds.Cookie.Application/       # Commands, queries, handlers, validators, DTOs
│   ├── Mvds.Cookie.Infrastructure/    # EF Core, DbContext, repositorios, integracoes
│   └── Mvds.Cookie.Api/               # Minimal APIs, middleware, Program.cs
└── tests/
    ├── Mvds.Cookie.Domain.Tests/          # Unit
    ├── Mvds.Cookie.Application.Tests/     # Unit
    ├── Mvds.Cookie.Infrastructure.Tests/  # Integration (Testcontainers)
    └── Mvds.Cookie.Api.Tests/             # Integration (WebApplicationFactory + Testcontainers)
```

## EF Core Migrations

```bash
# Gerar migration
dotnet ef migrations add <NomeDaMigration> \
  --project src/Mvds.Cookie.Infrastructure \
  --startup-project src/Mvds.Cookie.Api \
  --output-dir Persistence/Migrations

# Aplicar no banco local
dotnet ef database update \
  --project src/Mvds.Cookie.Infrastructure \
  --startup-project src/Mvds.Cookie.Api
```

**Migrations em producao sao aplicadas manualmente, nunca automaticamente.**
