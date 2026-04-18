# 0003 — PostgreSQL via EF Core + Npgsql

- **Status:** Accepted
- **Data:** 2026-04-15
- **Decisores:** solution-architect + humano

## Contexto

O portal precisa de um banco relacional confiável para persistir o catálogo de instalações (Empresa, Contrato, Licença, Aplicação, Parâmetro) e crescer sem surpresas. Queremos um único banco — não há requisito nem volume que justifique polyglot persistence nesta fase. O banco precisa ser open-source, ter bom ferramental com .NET, rodar facilmente em container para dev local, e ter histórico sólido em produção.

## Opções consideradas

1. **PostgreSQL via EF Core + Npgsql** — banco relacional open-source maduro; driver `Npgsql.EntityFrameworkCore.PostgreSQL` mantido pela comunidade .NET, com suporte a tipos nativos do Postgres (`jsonb`, arrays, `uuid`, timestamps com fuso).
2. **SQL Server (via EF Core)** — muito bem integrado a .NET, mas licenciamento é um atrito (mesmo a edição Express) e compose local fica mais pesado.
3. **MySQL/MariaDB** — alternativa open-source, mas ecossistema .NET menos carinhoso e suporte a recursos avançados (ex.: `jsonb` real, CTE recursivo, índices parciais) é inferior ao Postgres.
4. **SQLite** — excelente pra testes e protótipos, mas não é alternativa pra produção num portal corporativo.

## Decisão

Adotamos **PostgreSQL** como único banco relacional da aplicação, acessado via **EF Core + Npgsql**. Toda a persistência passa por `DbContext` (`CookieDbContext`) implementado em `Mvds.Cookie.Infrastructure`. Vamos usar `EFCore.NamingConventions` para forçar `snake_case` em nomes de tabelas/colunas (padrão de projeto Postgres).

Migrations são gerenciadas por EF Core (`dotnet ef migrations add ...`), reversíveis, versionadas no repo, aplicadas automaticamente no startup em **ambiente de desenvolvimento** e manualmente em **produção** (pipeline de deploy ou script operacional explícito — nunca automático em prod).

O Postgres da aplicação roda no Docker Compose local em `localhost:5442` (container interno `5432`), database `mvds_cookie`. Um Postgres separado atende o Keycloak em `localhost:5443`.

## Consequências

### Positivas

- Banco open-source maduro, sem custo de licença, amplamente usado em produção.
- `Npgsql` suporta tipos nativos do Postgres (`uuid`, `jsonb`, timestamps com `timestamptz`).
- Migrations reversíveis e versionadas — histórico rastreável no git.
- `EFCore.NamingConventions` dá ao banco um aspecto idiomático de Postgres (`snake_case`), facilita consultas manuais.
- Mesmo banco para dev e prod elimina surpresas de divergência de dialeto.

### Negativas

- EF Core é produtivo mas esconde complexidade: consultas mal escritas viram N+1 ou cartesian explosion — exige atenção em code review.
- Auto-migrate em dev é conveniente mas perigoso se alguém ligar por engano em produção — por isso a política é explícita: **nunca automático em prod**.
- Testar queries reais exige Postgres de verdade (Testcontainers) — mockar `DbContext` dá ilusão de teste e é proibido.

### Neutras / a observar

- Caso surja demanda real por busca textual, `jsonb` avançado ou tipos geoespaciais, Postgres entrega sem trocar de banco.
- Read models/projeções futuras podem reaproveitar o mesmo Postgres via views materializadas antes de pensar em banco secundário.

## Referências

- Convenções: `docs/architecture/persistence.md`
- `docs/architecture/testing-strategy.md` (regra: Testcontainers.PostgreSql obrigatório em integration tests)
- Npgsql documentation
- `EFCore.NamingConventions` package
