# 0002 — Clean Architecture + CQRS com MediatR

- **Status:** Accepted
- **Data:** 2026-04-15
- **Decisores:** solution-architect + humano

## Contexto

O backend .NET vai crescer ao longo de várias features (Empresa, Contrato, Licença, Aplicação, Parâmetro), cada uma com regras de negócio próprias. Precisamos de uma organização que (a) proteja o domínio de detalhes de infraestrutura, (b) facilite testar regras de negócio sem banco/HTTP, (c) deixe clara a intenção de cada operação (leitura vs. escrita), (d) não crie cerimônia excessiva num projeto que ainda é pequeno.

A alternativa ingênua (tudo num projeto só, controllers conversando direto com `DbContext`) funciona pra CRUD trivial mas degenera rápido quando entram validações de negócio, transações compostas e regras transversais. Queremos evitar retrabalho em 6 meses.

## Opções consideradas

1. **Clean Architecture em 4 projetos (Domain/Application/Infrastructure/Api) + CQRS com MediatR** — separação estrita de camadas, dependências apontando pra dentro, handlers de Command/Query por caso de uso.
2. **Arquitetura em camadas tradicional (Controller → Service → Repository)** — mais simples, mais familiar, mas tende a acumular "god services" e misturar leitura/escrita.
3. **Vertical Slice Architecture** — organização por feature em vez de por camada técnica, cada slice com seus próprios handlers/DTOs/validators. Similar ao CQRS mas sem a separação explícita de Domain isolado.

## Decisão

Adotamos **Clean Architecture em 4 projetos** com **CQRS via MediatR**:

- `Mvds.Cookie.Domain` — entidades, value objects, domain events, regras de negócio puras. Zero dependência externa (nem MediatR, nem EF).
- `Mvds.Cookie.Application` — commands, queries, handlers, validators FluentValidation, interfaces de repositório/serviço. Depende só de `Domain`.
- `Mvds.Cookie.Infrastructure` — EF Core + Npgsql, implementações de repositório, integrações externas, Serilog sinks. Depende de `Application`.
- `Mvds.Cookie.Api` — Minimal APIs (REPR) em `MapGroup("/v1")`, composition root, middlewares, autenticação. Depende de `Application` e `Infrastructure`.

Commands e Queries são separados (CQRS leve — mesmo banco, intenções distintas). Handlers são enxutos e testáveis. Minimal APIs em estilo REPR (Request-Endpoint-Parameter-Response) organizam cada rota como um arquivo dedicado.

## Consequências

### Positivas

- Domínio testável sem banco nem HTTP — unit tests rodam em milissegundos.
- Cada caso de uso é um handler localizado: fácil achar, fácil mudar, fácil ler.
- CQRS deixa explícita a diferença entre ler e escrever — mesmo hoje usando o mesmo banco, podemos otimizar consultas sem contaminar o modelo de escrita.
- MediatR centraliza behaviors transversais (logging, validation, transaction) via pipeline.
- Estrutura preparada pra crescer sem virar monolito acoplado.

### Negativas

- Mais projetos = mais cerimônia inicial pra cada feature (adicionar Command, Handler, Validator, Endpoint em arquivos separados).
- MediatR é "mágica" pra quem não conhece — precisa doc onboarding.
- CQRS puro exige disciplina pra não deixar Query dependente de Command ou vice-versa.
- Risco de over-engineering em cadastros triviais — mitigamos mantendo handlers curtos e diretos, sem abstrair prematuramente.

### Neutras / a observar

- Vamos manter vigilância sobre a complexidade: se um handler tiver mais de ~80 linhas, é sinal de extrair regra pro domínio.
- Se no futuro a leitura ficar pesada, CQRS permite introduzir read model/projeção sem refatorar o modelo de escrita.

## Referências

- Convenções: `docs/architecture/overview.md`, `docs/architecture/api-conventions.md`
- Uncle Bob — The Clean Architecture (blog post original)
- MediatR + FluentValidation pipeline behaviors (padrão comunidade .NET)
