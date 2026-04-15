# infra/

Infraestrutura de desenvolvimento local do projeto `mvds-cookie`.

## Conteúdo

```
infra/
├── README.md              ← este arquivo
└── keycloak/
    ├── README.md          ← instruções específicas do Keycloak
    └── import/            ← arquivos de realm export/import (volume montado no container)
```

## Docker Compose

O `docker-compose.yml` vive na **raiz do repositório** (não aqui em `infra/`) para
ficar visível e ser reconhecido automaticamente por IDEs e pelo CLI.

### Subir o stack local

```bash
# 1. Copie o exemplo de variáveis e ajuste senhas
cp .env.example .env

# 2. Suba os containers
docker compose up -d

# 3. Verifique a saúde
docker compose ps
```

Serviços expostos:

| Serviço             | Host                    | Porta | Credenciais |
|---------------------|-------------------------|-------|-------------|
| Postgres (app)      | `localhost`             | 5432  | `.env`      |
| Postgres (keycloak) | `localhost`             | 5433  | `.env`      |
| Keycloak            | http://localhost:8080   | 8080  | `.env`      |
| Keycloak mgmt       | http://localhost:9000   | 9000  | —           |

### Persistência de dados

Os dois Postgres guardam dados em volumes nomeados:

- `mvds-cookie-postgres-app-data`
- `mvds-cookie-postgres-keycloak-data`

**`docker compose down` preserva os dados.** Eles só são perdidos com
`docker compose down -v` (flag explícita de remoção de volumes). Use com cuidado.

Para inspecionar volumes:

```bash
docker volume ls | grep mvds-cookie
```

### Resetar tudo (apaga dados!)

```bash
docker compose down -v
```

## Próximos passos

- Quando o `backend-dotnet` agent rodar o bootstrap da solution, ele usa a
  connection string `Host=localhost;Port=5432;Database=mvds_cookie` para
  desenvolvimento local. Credenciais via `dotnet user-secrets`.
- Quando o `react-frontend` agent implementar o tema customizado do Keycloak
  em `keycloak-theme/`, descomente a linha de volume correspondente em
  `docker-compose.yml` para carregá-lo no container.
- Para exportar um realm do Keycloak e versioná-lo: siga `infra/keycloak/README.md`.
