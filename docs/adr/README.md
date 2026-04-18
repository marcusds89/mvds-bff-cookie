# ADRs — mvds-cookie

> Architecture Decision Records do projeto. Cada decisão técnica estrutural vira um ADR numerado sequencialmente e imutável após aceito.
>
> Mudança de decisão nunca edita o ADR antigo: cria-se um novo ADR que substitui o anterior (campo `Supersedes`). A única edição permitida em ADR aceito é marcar seu status como `Superseded by NNNN`.

## Como criar um novo ADR

1. Pegue o próximo número sequencial desta tabela.
2. Copie `_template.md` para `NNNN-<slug>.md`.
3. Preencha todas as seções obrigatórias — ao menos **2 opções consideradas** e **consequências negativas** são obrigatórias.
4. Atualize esta tabela.

## Índice

| #    | Título                                                                    | Status   | Data       |
|------|---------------------------------------------------------------------------|----------|------------|
| 0001 | [Keycloak com tema customizado](0001-keycloak-tema-customizado.md)        | Accepted | 2026-04-15 |
| 0002 | [Clean Architecture + CQRS com MediatR](0002-clean-architecture-e-cqrs.md)| Accepted | 2026-04-15 |
| 0003 | [PostgreSQL via EF Core + Npgsql](0003-postgres-via-npgsql.md)            | Accepted | 2026-04-15 |
| 0004 | [Versionamento de API por URL](0004-versionamento-api-url-based.md)       | Accepted | 2026-04-15 |
| 0005 | [Erros HTTP em RFC 7807 Problem Details](0005-erros-http-rfc7807.md)      | Accepted | 2026-04-15 |
| 0006 | [Single-tenant — Empresa é entidade de domínio](0006-single-tenant.md)    | Accepted | 2026-04-15 |
