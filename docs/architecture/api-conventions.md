# Convenções de API — mvds-cookie

> Aplicam-se a **todas** as rotas expostas pelo backend. Novas rotas que quebrem estas convenções precisam ser justificadas via ADR.

## 1. Versionamento (ADR 0004)

- Toda rota vive sob `/v1/` até que exista motivo para `/v2/`.
- Implementação: `app.MapGroup("/v1")` no composition root, subgrupos por recurso.
- Campo versão não vai em header, não vai em query string — vai no path.
- Mudanças breaking bump de versão maior. Adição de campo opcional, novo endpoint, novo status não obrigatório continuam em `/v1`.

## 2. Estilo REPR (Request-Endpoint-Parameter-Response)

- Cada endpoint é um arquivo com Request/Response locais e o handler delegando pra MediatR.
- **Um arquivo por endpoint** — facilita busca, blame, review e move.
- Agrupamento por recurso via `MapGroup("/empresas")`, `MapGroup("/contratos")` etc.

## 3. Naming de rotas

- Recursos no **plural**, em **kebab-case** se composto: `/v1/empresas`, `/v1/parametros-globais`.
- IDs na rota são **GUID** (string) em rotas de domínio; sub-rotas seguem o recurso pai: `/v1/empresas/{empresaId}/contratos`.
- Verbos não entram na URL — a ação vira método HTTP. Ações não-CRUD que não cabem em REST puro podem usar sub-rota nominal em último caso (`POST /v1/contratos/{id}/renovar`), mas exigem justificativa.

## 4. Métodos HTTP e semântica

| Método  | Uso                                 | Status de sucesso comum |
|---------|-------------------------------------|-------------------------|
| GET     | leitura, idempotente                | 200 OK                  |
| POST    | criação ou ação não idempotente     | 201 Created (+ Location) ou 200 OK |
| PUT     | substituição total, idempotente     | 200 OK ou 204 No Content|
| PATCH   | atualização parcial                 | 200 OK                  |
| DELETE  | remoção, idempotente                | 204 No Content          |

- `POST` que cria recurso devolve `201 Created` com header `Location: /v1/<recurso>/<id>`.
- `DELETE` não retorna corpo; `204` é a regra.

## 5. Paginação

- Query string: `?page=1&pageSize=20`.
- Default: `page=1`, `pageSize=20`.
- Máximo: `pageSize=100`. Valores acima são normalizados para 100.
- Resposta:
  ```json
  {
    "items": [ ... ],
    "page": 1,
    "pageSize": 20,
    "totalItems": 137,
    "totalPages": 7
  }
  ```
- Nunca usar `offset` nem cursor sem ADR — manter `page/pageSize` como único estilo até surgir necessidade real.

## 6. Filtros e ordenação

- Filtros simples via query string, em camelCase: `?empresaId=...&ativo=true`.
- Ordenação: `?sort=nome` (asc) ou `?sort=-criadoEm` (desc). Apenas uma chave de ordenação por padrão. Mais que isso, escalar pra ADR.

## 7. Formato de payload

- JSON, `application/json`.
- Propriedades em **camelCase** (default do `System.Text.Json` com `PropertyNamingPolicy = CamelCase`).
- Datas em **ISO 8601 UTC** com `Z` sufixo. Timestamps de banco em `timestamptz`.
- Valores monetários como `decimal`, serializados como número (não string) — mas acompanhados de `moeda` quando houver.
- `null` explícito, nunca omitido.

## 8. Erros (ADR 0005)

- Formato único: **RFC 7807 Problem Details** (`application/problem+json`).
- Campos mínimos: `type`, `title`, `status`, `detail`, `instance`, `traceId`.
- Validação usa extensão `errors` (mapa `campo → lista de mensagens`).

### Catálogo de `type` URIs (inicial)

Todos sob base `https://mvds-cookie.local/errors/`:

| URI                                          | Status | Quando usar                                         |
|----------------------------------------------|--------|-----------------------------------------------------|
| `.../validation`                             | 400    | falha de FluentValidation                           |
| `.../domain-rule-violation`                  | 400/409| regra de domínio (`DomainException`)                |
| `.../not-found`                              | 404    | recurso não existe                                  |
| `.../conflict`                               | 409    | concorrência otimista / duplicidade                 |
| `.../unauthenticated`                        | 401    | JWT ausente/inválido/expirado                       |
| `.../forbidden`                              | 403    | JWT válido, sem permissão                           |
| `.../unavailable`                            | 503    | dependência externa indisponível                    |
| `.../internal`                               | 500    | erro inesperado (sem detalhe em prod)               |

Novos tipos de erro se juntam a esta tabela — editar este doc direto, sem ADR, desde que não contradiga o formato RFC 7807.

## 9. Status codes não óbvios

- **401 Unauthenticated** — falta token, token expirado, token inválido. Cliente deve reautenticar.
- **403 Forbidden** — token válido mas sem permissão. Cliente **não** deve reautenticar.
- **409 Conflict** — violação de regra de unicidade, concorrência otimista, transição de estado inválida.
- **422 Unprocessable Entity** — **não usamos**. Preferimos `400` com `type` distinto. `422` gera debate infinito sobre quando usar — padronizar em `400` evita ambiguidade.

## 10. Idempotência

- `GET`, `PUT`, `DELETE` são naturalmente idempotentes — respeitar.
- `POST` que cria recurso **não** é idempotente por default. Quando a feature exigir (ex.: reprocessar uma requisição sem criar duplicata), usar header `Idempotency-Key` com UUID do cliente, persistido por tempo definido na feature.
- Idempotency-Key **não** é obrigatório no v1 geral — é uma ferramenta disponível que features específicas adotam quando precisam.

## 11. Correlation ID

- Todo request gera (ou propaga) um `traceId` via W3C Trace Context (`Activity.Current?.Id`).
- `traceId` aparece **sempre** no corpo de resposta de erro (RFC 7807) e em **todas** as linhas de log produzidas durante o request.
- Cliente pode propagar via header `traceparent`; se não propagar, o backend gera.

## 12. Autenticação em rotas

- Todas as rotas sob `/v1/` são **protegidas por default** (exigem JWT válido). Rotas públicas (health, metadata) ficam **fora** do `MapGroup("/v1")` ou recebem `.AllowAnonymous()` **explícito**.
- Cada rota protegida declara policy de autorização explicitamente — nunca depender só de "está autenticado".
- ADR 0001 + `docs/architecture/auth-strategy.md` detalham o fluxo.

## 13. Health checks

- `GET /health` público (sem auth), retorna `200 OK` com corpo mínimo `{ "status": "healthy" }` ou `503` com detalhes quando degradado.
- `GET /health/ready` e `GET /health/live` podem ser adicionados em features posteriores se precisarmos distinguir readiness vs liveness.
