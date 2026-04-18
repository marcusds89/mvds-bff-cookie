# Persistência — mvds-cookie

> Consolida ADR 0003 (PostgreSQL via EF Core + Npgsql) e ADR 0006 (single-tenant) em convenções aplicáveis a toda mudança de schema.

## 1. Banco único

- Um único Postgres da aplicação: database `mvds_cookie`.
- Em dev via Docker Compose: host `localhost`, porta `5442`, container interno `5432`.
- Postgres do Keycloak é **separado** (porta `5443`) e **não** é compartilhado com a aplicação.
- Single-tenant: **nenhuma tabela recebe `tenant_id`** como mecanismo transversal (ADR 0006).

## 2. Acesso

- `Mvds.Cookie.Infrastructure` hospeda `CookieDbContext : DbContext`.
- Provider: `Npgsql.EntityFrameworkCore.PostgreSQL`.
- Naming conventions: `EFCore.NamingConventions` com `UseSnakeCaseNamingConvention()`. Toda tabela/coluna/índice/FK no banco em `snake_case`; no código C# segue PascalCase normal.
- Registro das entidades via `IEntityTypeConfiguration<T>` em arquivos dedicados (um por entidade), nunca configuração inline no `OnModelCreating`.

## 3. Migrations

- Geradas por `dotnet ef migrations add <Nome>` a partir do projeto Infrastructure.
- **Reversíveis** — toda migration precisa ter `Down` funcional. Code review reprova migration não-reversível sem justificativa explícita.
- Versionadas no repo sob `backend/src/Mvds.Cookie.Infrastructure/Migrations/`.
- **Aplicação:**
  - **Desenvolvimento:** aplicação automática no startup via `context.Database.Migrate()` guarded por `if (env.IsDevelopment())`.
  - **Produção:** **nunca** automática. Aplicação via comando explícito (`dotnet ef database update`) ou script de deploy — passo dedicado do pipeline, auditável.
- Uma migration por mudança lógica. Não agrupar mudanças não-relacionadas numa única migration.
- Nunca editar migration já aplicada em qualquer ambiente além do local do autor — criar nova migration corretiva.

## 4. Convenções de schema

### 4.1 Tipos

- **Chaves primárias:** `uuid` (v4) por default. Gerado em código (C# `Guid.NewGuid()` via value generator ou no próprio domínio) — não delegar ao banco. Isso permite gerar IDs antes de `SaveChanges` e facilita event sourcing futuro.
- **Timestamps:** `timestamptz` sempre. Persistir em UTC; fronteira (API) serializa como ISO 8601 com `Z`.
- **Strings de tamanho conhecido:** `varchar(n)` com `n` explícito. Sem limite = `text` com justificativa.
- **Decimais monetários:** `numeric(18,2)` default; revisitar caso haja moeda com mais casas.
- **Enums do domínio:** persistir como `varchar` com conversão EF, **não** como `enum` nativo do Postgres — facilita adição/remoção de valores sem migration custosa.
- **Booleans:** `boolean`, nunca `int`.

### 4.2 Naming

- Tabelas no **plural snake_case**: `empresas`, `contratos`, `licencas`, `parametros_globais`.
- Colunas em `snake_case`: `criado_em`, `empresa_id`, `valor_total`.
- FKs: `<tabela_alvo_singular>_id` → `empresa_id`, `contrato_id`.
- Índices: `ix_<tabela>_<colunas>`. Únicos: `ux_<tabela>_<colunas>`.
- Constraints: `ck_<tabela>_<regra>`.

### 4.3 Colunas transversais obrigatórias

Toda entidade persistida tem no mínimo:

- `id uuid` — PK.
- `criado_em timestamptz` — preenchido em insert via handler/interceptor, UTC.
- `atualizado_em timestamptz` — preenchido em update via interceptor, UTC.

Colunas de auditoria estendida (quem criou, quem atualizou) chegam quando a primeira feature com necessidade real de auditoria aparecer — serão formalizadas em ADR.

### 4.4 Soft delete

- **Não é default.** Entidades são apagadas de verdade, a menos que haja requisito de negócio explícito para manter histórico.
- Quando for necessário, soft delete é feito por coluna `excluido_em timestamptz NULL` + global query filter do EF Core. A primeira entidade que precisar vira ADR.

## 5. Transações

- Comando MediatR executa dentro de transação via pipeline behavior `TransactionBehavior` — um Command = uma transação.
- Query MediatR não abre transação explícita (leitura).
- Nunca emitir side effects externos (HTTP, mensageria) antes do `SaveChangesAsync` ter confirmado — caso contrário, o side effect pode acontecer e a escrita falhar.

## 6. Regras de consulta

- Toda consulta usa LINQ tipado ou, em último caso, `FromSqlInterpolated`. **Raw SQL concatenado é proibido** (risco de injeção, perda de tipagem).
- Queries de listagem **sempre** paginadas. Nunca `ToListAsync()` num set sem filtro/paginação — review reprova.
- Incluir relações com `Include` só quando necessário; preferir `Select` para DTO de leitura e evitar carregamento pesado.
- Cuidado com N+1: toda query de listagem com relação verificada explicitamente.

## 7. Concorrência

- Default: sem controle de concorrência otimista.
- Quando uma entidade precisar dele, adicionar coluna `row_version bytea` (ou `xmin` do Postgres via Npgsql) com `IsRowVersion()`. Violação devolve `409 Conflict` no formato RFC 7807 com `type` `.../conflict`.

## 8. Índices

- FKs sempre indexadas — Postgres **não** cria automaticamente.
- Colunas usadas em filtros de listagem frequente têm índice explícito na migration.
- Índices únicos via `HasIndex(...).IsUnique()` com nome explícito `ux_...`.

## 9. Configuração de conexão

- Connection string em **user secrets** para dev local, em **variável de ambiente** (`ConnectionStrings__Cookie`) em produção.
- Nunca versionar connection string com senha real no `appsettings.*.json`.
- Placeholder em `appsettings.Development.json`:
  ```
  "ConnectionStrings": {
    "Cookie": "Host=localhost;Port=5442;Database=mvds_cookie;Username=postgres;Password=postgres"
  }
  ```

## 10. Referências

- ADR 0003 — PostgreSQL via EF Core + Npgsql
- ADR 0006 — Single-tenant
- `docs/architecture/testing-strategy.md` (Testcontainers.PostgreSql)
