# infra/keycloak/

Artefatos de configuração do Keycloak para desenvolvimento local.

## `import/`

Pasta montada como volume read-only no container (`/opt/keycloak/data/import`).
Qualquer arquivo `.json` aqui é importado automaticamente na primeira
inicialização (ou quando o Keycloak é iniciado com `--import-realm`).

**Fluxo recomendado para versionar um realm:**

1. Configure o realm manualmente pela UI em `http://localhost:8080`.
2. Exporte o realm para JSON (ver seção abaixo).
3. Coloque o JSON em `infra/keycloak/import/` e commite.
4. Em outro ambiente, basta subir o `docker compose up -d` — o realm é
   importado automaticamente no primeiro start.

### Exportando um realm

O export precisa ser feito com o Keycloak **parado** (modo offline) ou via API.
O caminho mais simples é `exec` no container para usar o CLI `kc.sh`:

```bash
# Exporta todos os realms (exceto master) para a pasta de import
docker compose exec keycloak /opt/keycloak/bin/kc.sh export \
    --dir /opt/keycloak/data/import \
    --realm mvds-cookie \
    --users realm_file
```

> **Atenção:** o export com `--users realm_file` inclui usuários no JSON. Para
> ambientes que não sejam dev local, **não** exporte usuários — use
> `--users skip` e gerencie usuários separadamente.

### Realm `mvds-cookie`

Ainda não existe. Será criado pelo `solution-architect` (ou manualmente pelo
humano) e documentado como parte do ADR de auth quando a primeira feature que
exige autenticação for priorizada.

## Tema customizado

O tema customizado do Keycloak vive em `/keycloak-theme/` na raiz do repo
(não aqui). O `react-frontend` agent é responsável por implementá-lo a partir
das specs do `ux-design-system`.

Para ativar o tema no container local, descomente a linha de volume
correspondente em `docker-compose.yml`:

```yaml
volumes:
  - ./keycloak-theme:/opt/keycloak/themes/custom:ro
```
