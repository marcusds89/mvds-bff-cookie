# Estratégia de testes — mvds-cookie

> Define a pirâmide de testes do projeto, o que cada camada cobre, e regras invariantes (o que é proibido mockar, cobertura esperada, ferramentas).

## 1. Pirâmide

```
          /\
         /E2\          (poucos, caros, fluxos críticos fim-a-fim)
        /----\
       / INT  \        (médios, realistas, cobrem integração real)
      /--------\
     /   UNIT   \      (muitos, rápidos, cobrem regra de negócio)
    /------------\
```

- **Base larga de unit tests** em `Mvds.Cookie.Domain` e `Mvds.Cookie.Application`.
- **Camada média de integration tests** que exercitam `Infrastructure` contra um Postgres real e `Api` contra um `WebApplicationFactory`.
- **Topo fino de E2E** em Playwright cobrindo 2-3 fluxos que representam o produto em uso.

## 2. Backend

### 2.1 Projetos de teste

Quatro projetos espelhando a solução:

- `Mvds.Cookie.Domain.Tests` — unit, puro, sem dependências externas.
- `Mvds.Cookie.Application.Tests` — unit, handlers com repositórios fake/in-memory.
- `Mvds.Cookie.Infrastructure.Tests` — integration, Postgres real via Testcontainers.
- `Mvds.Cookie.Api.Tests` — integration, `WebApplicationFactory<Program>` + Testcontainers para banco.

### 2.2 Ferramentas

- **xUnit** como runner.
- **FluentAssertions** para assertions legíveis.
- **Testcontainers.PostgreSql** para subir Postgres efêmero nos testes de integração.
- **NSubstitute** para fakes/mocks onde couber (interfaces de porta).

### 2.3 Regras invariantes

- **Proibido mockar `DbContext`, `DbSet<T>` ou queries de EF Core.** Esse tipo de mock gera falso positivo — a consulta mockada não exerce o provider real e erros de tradução LINQ passam despercebidos. Teste de repositório/query = Testcontainers, sempre.
- **Integration test que toca banco exige Testcontainers.PostgreSql.** Nada de SQLite in-memory "parecido" — os dialetos divergem.
- **Cada teste é independente.** Sem ordem implícita, sem estado global compartilhado. Fixtures podem preparar banco, mas limpam entre testes (ou cada teste usa schema próprio).
- **Commands são testados até o handler.** Validators têm teste próprio. Domain rules são testadas no Domain.
- **Não testar EF Core / ASP.NET por dentro.** Testamos o **nosso** comportamento.
- **Cobertura esperada (orientativa, não métrica cega):**
  - Domain: >= 90% de cobertura de linha.
  - Application handlers: >= 80%.
  - Infrastructure: não perseguir métrica de linha; perseguir cobertura de caminhos reais (happy path + cada erro mapeado).
  - Api: smoke test de cada endpoint + casos de autorização.

### 2.4 Smoke test de bootstrap

Toda feature que cria projetos novos precisa pelo menos de **1 teste dummy por projeto** provando que o setup do xUnit funciona. Sem isso, code review barra.

### 2.5 Test data

- Builders de entidade para dados de teste (`EmpresaBuilder().Com(...).Build()`). Sem fixture mágica que reinventa a roda — um builder por entidade.
- `Bogus` pode ser usado para gerar dados realistas onde ajuda, mas **nunca** como fonte de não-determinismo (seed fixo por teste).

## 3. Frontend

### 3.1 Unit + componente

- **Vitest** como runner.
- **React Testing Library** para renderizar componentes — teste de **comportamento**, não de implementação.
- Componentes do design system (Button, Input, Label, Card, etc.) têm teste próprio cobrindo: estados visuais, acessibilidade (roles, labels), eventos.

### 3.2 Integração com API / fluxos

- **MSW (Mock Service Worker)** intercepta `fetch` em testes para simular backend sem precisar levantar stack inteira.
- Fluxo de autenticação (OIDC) é testado via mock do `react-oidc-context` em nível de provider — troca o provider real por um que devolve usuário simulado. MSW cobre as chamadas à API subsequentes.

### 3.3 E2E

- **Playwright** cobre fluxos críticos fim-a-fim contra um stack local rodando de verdade (backend + Keycloak + Postgres via Docker Compose).
- Fluxos críticos nesta fase: login bem-sucedido, login com credenciais inválidas, logout, retorno com sessão ativa. Mais fluxos chegam conforme features de negócio forem implementadas.
- E2E roda no CI sob flag (não bloqueia PR por default, mas roda em pipeline dedicado).

### 3.4 Acessibilidade

- **Cada componente do design system** precisa de assertion de acessibilidade (via `jest-axe` ou equivalente do Vitest) — WCAG 2.2 AA é requisito do projeto.

### 3.5 Storybook

- Storybook não é teste, mas é **documentação viva** do design system. Todo componente novo tem story. Test runner do Storybook pode ser usado como smoke visual.

## 4. Pipeline

- `dotnet test` roda todos os projetos `.Tests`. Falha de teste bloqueia build.
- `pnpm test` (ou equivalente) roda Vitest no frontend. Falha bloqueia.
- Playwright roda em job separado.
- Cobertura é reportada (via `coverlet` no backend, `vitest --coverage` no frontend), mas **não bloqueia por número** — bloqueia por regressão significativa a ser combinada quando a baseline existir.

## 5. O que este documento NÃO cobre

- **Plano de teste por feature** é responsabilidade do `product-analyst` / `solution-architect` no contrato da feature.
- **Critério de aceite de PR** é do `code-reviewer`.

## 6. Referências

- ADR 0002 — Clean Architecture + CQRS (define as camadas testáveis)
- ADR 0003 — PostgreSQL (testes de integração obrigam Testcontainers)
- `docs/architecture/persistence.md`
