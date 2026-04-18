# 0006 — Single-tenant — Empresa é entidade de domínio, não locatário

- **Status:** Accepted
- **Data:** 2026-04-15
- **Decisores:** solution-architect + humano

## Contexto

O portal mvds-cookie gerencia o catálogo de instalações de sistemas para uso **interno** — usuários internos operando o produto para manter dados sobre os clientes/contratantes da organização. O conceito de "Empresa" aparece cedo no domínio, e é tentador associá-lo a tenancy técnica ("cada Empresa é um tenant"). Essa interpretação está **errada** pra este produto e precisa ficar formalizada antes que alguém implemente `tenant_id` numa tabela.

O glossário já é explícito: *"Empresa — entidade de domínio que representa um cliente/contratante cadastrado no catálogo. **Não** é um locatário técnico — o produto é single-tenant."* Este ADR formaliza a decisão arquitetural correspondente.

## Opções consideradas

1. **Single-tenant (decisão adotada)** — uma única base de dados, uma única instância da aplicação, uma única fronteira de segurança. `Empresa` é entidade normal do domínio, com FK em `Contrato`, `Licença`, etc. Autorização se dá por papel de `PortalUser`, não por pertencer a uma empresa específica.
2. **Multi-tenant com `tenant_id` em toda tabela (row-level tenancy)** — cada tabela ganha `tenant_id`, queries são filtradas por `tenant_id` via global query filter. Exige disciplina feroz pra não vazar dados entre tenants.
3. **Multi-tenant com schema-per-tenant** — cada tenant em um schema Postgres dedicado. Isolamento maior, mas migrations multiplicam e o custo operacional sobe.
4. **Multi-tenant com banco-por-tenant** — isolamento máximo, custo máximo.

## Decisão

Adotamos **single-tenant**. Implicações concretas:

- Existe **uma** instância da aplicação, **uma** base de dados (`mvds_cookie`), **uma** fronteira de segurança.
- `Empresa` é uma entidade de domínio normal — tem suas próprias tabelas, mas **não** atua como locatário técnico.
- **Nenhuma tabela terá coluna `tenant_id`** como mecanismo transversal de isolamento.
- Não existe query filter global por tenant, não existe middleware de "tenant resolution".
- Autorização é função de papel do `PortalUser` (via roles do Keycloak), não de vínculo com `Empresa`.
- Se num futuro distante surgir necessidade de SaaS multi-tenant, isso exige **novo ADR substituindo este** e aprovação humana explícita — não é exceção informal.

## Consequências

### Positivas

- Simplicidade: não há risco de vazar dados entre tenants porque não há tenants.
- Queries, migrations, backups são triviais em comparação a qualquer estratégia multi-tenant.
- Código de domínio não carrega peso de isolamento transversal.
- `Empresa` fica semanticamente clara: é **quem** o catálogo descreve, não **pra quem** o catálogo pertence.

### Negativas

- Se o produto precisar virar SaaS multi-tenant, retrofit será caro — aceitamos esse custo consciente, porque o cenário atual é portal interno.
- Risco de alguém interpretar "Empresa" como locatário por analogia com outros produtos — mitigado pelo glossário e por este ADR.
- Perde-se possibilidade de "esconder" dados de uma Empresa de outros operadores do portal — se essa necessidade aparecer (ex.: consultores externos que só veem uma empresa), é autorização por linha (row-level security), **não** tenancy, e vira feature/ADR específico.

### Neutras / a observar

- Qualquer proposta de introduzir `tenant_id` transversal ou schema-per-tenant é bloqueada por este ADR e exige substituição formal.
- Filtros por `Empresa` em queries de negócio são permitidos normalmente (uma query pode filtrar contratos por empresa) — isso é **regra de negócio**, não tenancy.

## Referências

- Glossário: `docs/glossary.md` (verbete "Empresa")
- Convenções: `docs/architecture/persistence.md`, `docs/architecture/auth-strategy.md`
