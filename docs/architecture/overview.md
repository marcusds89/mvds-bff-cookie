# Visão geral da arquitetura — mvds-cookie

> Consolidação das decisões fundacionais já formalizadas em ADRs. Para detalhes de cada decisão, consulte o ADR correspondente.

## Forma do produto

mvds-cookie é um **portal único** para gerenciamento do catálogo de instalações de sistemas da organização. Uso interno, usuários operadores cadastram aplicações, contratos, licenças, parâmetros e empresas. Single-tenant (ADR 0006).

## Componentes de alto nível

```
+-------------------+     OIDC (Auth Code + PKCE)     +------------------+
|  Frontend React   | <---------------------------->  |     Keycloak     |
|  (Vite + TS)      |    tokens JWT (Bearer)          |  (realm mvds-    |
|                   | ---------------------------+    |   cookie, tema   |
+---------+---------+                            |    |   mvds)          |
          |                                      |    +--------+---------+
          | HTTP /v1/*                           |             |
          | Authorization: Bearer <JWT>          |             | Postgres (kc)
          v                                      |             v
+-------------------+                            |    +------------------+
|   Backend .NET    |   valida JWT -----> JWKS --+    |  postgres-       |
|  (Minimal APIs)   |   via Authority do realm        |  keycloak        |
|  Clean Arch+CQRS  |                                 +------------------+
+---------+---------+
          | EF Core + Npgsql
          v
+-------------------+
|  PostgreSQL app   |
|  (mvds_cookie)    |
+-------------------+
```

- **Frontend React (`frontend/`)** — SPA em Vite + TS, consome a API via `/v1/*` usando Bearer JWT emitido pelo Keycloak.
- **Backend .NET (`backend/`)** — solução `Mvds.Cookie.*` em Clean Architecture + CQRS, expõe API HTTP sob `/v1`.
- **Keycloak** — provedor de identidade, realm `mvds-cookie`, com tema customizado `mvds` carregado de `keycloak-theme/`.
- **Postgres da aplicação** — banco único `mvds_cookie`, acessado só pelo backend.
- **Postgres do Keycloak** — banco dedicado do Keycloak, separado do banco da aplicação, não compartilhado.

## Camadas do backend (ADR 0002)

4 projetos, dependências sempre apontando pra dentro:

```
Mvds.Cookie.Api
   |
   v
Mvds.Cookie.Application --------> Mvds.Cookie.Domain
   ^
   |
Mvds.Cookie.Infrastructure
```

- **Domain** — entidades, value objects, domain events, regras puras. Sem dependência externa.
- **Application** — commands, queries, handlers (MediatR), validators (FluentValidation), interfaces de porta (repositórios, serviços externos).
- **Infrastructure** — EF Core `CookieDbContext`, implementações de repositório, adapters externos, Serilog sinks.
- **Api** — Minimal APIs em estilo REPR, agrupadas em `MapGroup("/v1")`. Composition root (`Program.cs`), middlewares (autenticação, problem details, correlation id), configuração.

## Stack

### Backend
.NET 10 · MediatR · FluentValidation · EF Core + `Npgsql.EntityFrameworkCore.PostgreSQL` + `EFCore.NamingConventions` · Serilog · xUnit · FluentAssertions · `Testcontainers.PostgreSql`

### Frontend
React · Vite · TypeScript · Tailwind · clsx · tailwind-variants · TanStack Query · Zustand · React Hook Form · Zod · react-router · `oidc-client-ts` + `react-oidc-context` · Vitest · React Testing Library · MSW · Playwright · Storybook. Dark mode como default. WCAG 2.2 AA obrigatório.

### Infra
Docker Compose local (`infra/docker-compose.yml`): `postgres-app` (`localhost:5442`), `postgres-keycloak` (`localhost:5443`), `keycloak` (`http://localhost:8090`).

## Referências rápidas

- ADR 0001 — Keycloak com tema customizado
- ADR 0002 — Clean Architecture + CQRS com MediatR
- ADR 0003 — PostgreSQL via EF Core + Npgsql
- ADR 0004 — Versionamento de API por URL
- ADR 0005 — Erros HTTP em RFC 7807 Problem Details
- ADR 0006 — Single-tenant — Empresa é entidade de domínio
