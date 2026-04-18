# Observabilidade — mvds-cookie

> Define logging, correlation, health checks e a postura básica de observabilidade do backend. Métricas e tracing distribuído avançado entram em ADR futuro quando operação em produção for formalizada.

## 1. Logging — Serilog

O backend usa **Serilog** como provider de logging, plugado no pipeline do .NET via `UseSerilog()` no composition root.

### 1.1 Sinks

- **Console** (`Serilog.Sinks.Console`) — sempre ligado. Formato legível em dev, estruturado (JSON) em produção via `CompactJsonFormatter`.
- Outros sinks (arquivo, Seq, Elastic, OpenTelemetry) ficam em ADR próprio quando produção real for definida.

### 1.2 Enrichers

- `FromLogContext` — permite anexar propriedades por escopo.
- `WithMachineName`, `WithEnvironmentName`, `WithProcessId` — metadados do processo.
- `WithCorrelationId` (custom) — anexa o `traceId` do request a toda linha de log emitida durante o processamento.

### 1.3 Formato mínimo da entrada de log

Cada linha estruturada contém:

- `Timestamp` (UTC, ISO 8601)
- `Level` (`Verbose` / `Debug` / `Information` / `Warning` / `Error` / `Fatal`)
- `MessageTemplate` (com placeholders nomeados, nunca string concatenada)
- `TraceId` (correlation id do request)
- `RequestPath`, `RequestMethod` (quando dentro de um request)
- `UserId` / `UserEmail` (quando autenticado — ver seção 4 sobre PII)
- `Exception` (quando aplicável)

### 1.4 Níveis

- **Debug / Verbose:** diagnóstico detalhado — ligado em dev, desligado em prod.
- **Information:** eventos de negócio relevantes (comando aceito, entidade criada, usuário autenticado), health checks verdes.
- **Warning:** degradações (rate limit atingido, retry ocorreu, claim esperada ausente mas tratada).
- **Error:** falha que impede a operação atual (exceção não esperada, 500). Sempre com stack trace + traceId.
- **Fatal:** falha que deixa o processo inutilizável (ex.: startup não consegue conectar no banco).

## 2. Correlation ID

- Baseado em **W3C Trace Context**. Todo request pega `Activity.Current?.Id` como correlation id canônico.
- Se o cliente mandar `traceparent`, ele é propagado. Se não, o backend gera.
- Middleware de correlation coloca o `traceId` no `LogContext` (via Serilog `PushProperty`) para que **toda** linha de log daquele request carregue a propriedade.
- O mesmo `traceId` aparece no corpo de resposta de erro (RFC 7807 — campo `traceId`), permitindo ao cliente reportar um erro com um identificador único que a gente consegue correlacionar nos logs.

## 3. Health checks

- **`GET /health`** (público, sem auth) — endpoint único no bootstrap. Retorna `200 OK` com `{ "status": "healthy" }` quando tudo ok; `503` com detalhes quando degradado.
- Health check básico nesta feature verifica apenas que o processo está vivo. Checks adicionais (banco, Keycloak JWKS) são adicionados em features posteriores quando valer a pena.
- Endpoints futuros `/health/ready` e `/health/live` podem ser introduzidos para distinguir readiness vs liveness quando houver orquestrador (K8s) envolvido.

## 4. PII e segredos em logs

**Regras invariantes:**

- **Nunca logar** access token, refresh token, ID token, senha, chave de assinatura ou qualquer credencial, em nível algum.
- **Nunca logar** corpo de request que contenha senha (ex.: nenhum endpoint nosso recebe senha, mas fica registrado como regra).
- `UserId` e `UserEmail` **podem** ir nos logs — são necessários para correlação. São considerados PII leve; regras de retenção de log devem respeitar política de dados em ambientes regulados.
- Stack trace em produção **nunca** aparece no corpo de resposta HTTP (RFC 7807 — `detail` é neutro). Stack trace **vai** pro log.
- Em caso de dúvida, não logar — logar a menos é reversível, logar a mais vaza.

## 5. Métricas (futuro)

Métricas via OpenTelemetry (Prometheus exporter) ficam em ADR próprio quando produção for formalizada. Nesta fase, só os logs estruturados são tratados.

## 6. Tracing distribuído (futuro)

Como o sistema hoje é essencialmente um backend + banco + Keycloak, tracing distribuído completo (OpenTelemetry spans cruzando serviços) é overkill. Mantemos o W3C Trace Context apenas para correlation id. Quando houver um segundo serviço (ex.: job externo, M2M), tracing vira ADR.

## 7. Referências

- ADR 0005 — Erros HTTP em RFC 7807 (campo `traceId` vindo daqui)
- `docs/architecture/api-conventions.md` (seção correlation id)
- Serilog documentation
- W3C Trace Context spec
