# Spec: Autenticação e portal inicial

> Slug: `autenticacao-e-portal-inicial` · Autor: product-analyst · Última atualização: 2026-04-15

## 1. Contexto

O portal mvds-cookie será, no estado final, o ponto único para gerenciar o catálogo de instalações de sistemas (aplicações, contratos, licenças, parâmetros e empresas). Antes de qualquer funcionalidade de negócio existir, o produto precisa de uma porta de entrada: um lugar onde o usuário chega, reconhece o produto pela identidade visual, entra com suas credenciais e aterrissa autenticado na casca do portal.

Esta feature entrega essa porta de entrada — e apenas isso. Ela não implementa nenhuma funcionalidade de negócio pós-login. O valor dela é estabelecer a base sobre a qual todas as features seguintes (cadastros, listagens, gestão) serão construídas, e validar de ponta a ponta que o fluxo de autenticação funciona com a identidade visual do produto.

## 2. Atores e perfis envolvidos

- **Usuário do portal** — único papel nesta feature. É a pessoa que acessa o portal. Nesta fase do produto, todos os usuários têm o mesmo nível de acesso; não há distinção entre administrador, operador ou consultor. Essa granularidade será introduzida em features posteriores, quando houver funcionalidade de negócio que justifique diferenciação.

Justificativa para o papel único: não há nenhuma ação pós-login nesta feature que exija segregação de permissões. Criar papéis especializados agora seria inventar requisito.

## 3. User stories

- **US-01 — Chegada ao portal não autenticado.** Como visitante do portal, quero, ao abrir a home sem estar autenticado, ver uma página de boas-vindas com a identidade visual do produto e um convite claro para entrar, para entender onde estou e como acessar.
- **US-02 — Iniciar autenticação.** Como visitante do portal, quero clicar em "Entrar" e ser levado a uma tela de login que mantenha a identidade visual do produto, para não sentir que fui levado para fora do produto.
- **US-03 — Informar credenciais válidas.** Como usuário do portal com credenciais válidas, quero informar meu identificador e senha e ser redirecionado de volta ao portal já autenticado, para começar a usar o produto.
- **US-04 — Credenciais inválidas.** Como usuário do portal que errou as credenciais, quero receber uma mensagem de erro clara na própria tela de login e poder tentar de novo sem perder o contexto, para corrigir e continuar.
- **US-05 — Confirmar estado autenticado.** Como usuário do portal recém-autenticado, quero ver uma indicação explícita de que estou logado (incluindo quem eu sou) e que o portal está operacional, para ter certeza de que a autenticação funcionou.
- **US-06 — Encerrar sessão.** Como usuário do portal autenticado, quero poder sair explicitamente do portal a qualquer momento, para encerrar minha sessão quando terminar de usar.
- **US-07 — Retorno com sessão ativa.** Como usuário do portal que já se autenticou recentemente e cuja sessão ainda está ativa, quero, ao voltar ao portal, ser reconhecido automaticamente sem precisar informar credenciais de novo, para ter uma experiência fluida.

## 4. Fluxos

### Fluxo principal (primeira autenticação bem-sucedida)

1. Visitante abre a URL do portal no navegador, sem sessão ativa.
2. Portal exibe página de boas-vindas com identidade visual do produto (logo, cor, tipografia) e botão "Entrar".
3. Visitante clica em "Entrar".
4. Portal encaminha o visitante à tela de login do provedor de identidade, vestida com a identidade visual do produto.
5. Visitante informa seu identificador (e-mail ou nome de usuário) e sua senha.
6. Provedor de identidade valida as credenciais com sucesso e estabelece uma sessão ativa.
7. Usuário é trazido de volta ao portal, agora em estado autenticado.
8. Portal exibe a casca autenticada: identificação de quem está logado e um botão "Sair". Nenhum conteúdo de negócio é exibido neste momento (é responsabilidade de features futuras).

### Fluxos alternativos / exceções

- **FA-01 — Credenciais inválidas.** No passo 6, se as credenciais forem inválidas, o provedor de identidade mantém o usuário na tela de login e exibe mensagem de erro clara, sem revelar se o problema foi no identificador ou na senha. O usuário pode tentar novamente. O portal não recebe nenhuma sessão neste caso.
- **FA-02 — Usuário desiste durante o login.** Se o usuário fechar a tela de login ou voltar ao portal sem concluir a autenticação, ele volta ao estado de visitante não autenticado, podendo recomeçar o fluxo.
- **FA-03 — Sessão ainda ativa ao reabrir o portal.** Se o usuário já tem sessão ativa e reabre a URL do portal, ele cai diretamente na casca autenticada (passo 8), pulando os passos 2 a 7.
- **FA-04 — Encerrar sessão explicitamente.** Na casca autenticada, o usuário clica em "Sair". A sessão é encerrada e o usuário é levado de volta à página de boas-vindas (passo 2).
- **FA-05 — Sessão expirada.** Se a sessão expirar enquanto o usuário está no portal (por inatividade ou tempo máximo definido pelo provedor de identidade), o portal trata o usuário como não autenticado e o devolve à página de boas-vindas na próxima interação que exija autenticação.
- **FA-06 — Recuperação de senha / cadastro de novo usuário.** São responsabilidades do provedor de identidade, não do portal. O portal não oferece telas próprias para isso. Se o provedor de identidade oferecer essas opções na tela de login, elas aparecem ali e respeitam a identidade visual do produto.
- **FA-07 — Provedor de identidade indisponível.** Se o provedor de identidade não responder, o portal exibe mensagem de indisponibilidade temporária e orienta o usuário a tentar mais tarde. Nenhuma sessão é estabelecida.

## 5. Regras de negócio aplicáveis

Não há, neste momento, regras transversais registradas em `docs/domain/business-rules.md` (o arquivo ainda não foi criado). As regras abaixo são específicas desta feature e candidatas a serem promovidas a regras transversais quando features futuras reutilizá-las:

- **RF-01 — Autenticação obrigatória para conteúdo de negócio.** Nenhum conteúdo de negócio do portal pode ser exibido a um usuário sem sessão ativa. A página de boas-vindas e a tela de login são as únicas visualizações acessíveis a visitantes não autenticados.
- **RF-02 — Identidade visual contínua.** Todas as telas apresentadas ao usuário durante o fluxo de autenticação — incluindo a tela de login hospedada pelo provedor de identidade — devem respeitar a identidade visual do produto. O usuário nunca deve perceber que saiu do produto.
- **RF-03 — Mensagem de erro neutra em credenciais inválidas.** A mensagem de erro em caso de credenciais inválidas não deve diferenciar se o problema foi no identificador ou na senha. Isso evita ajudar eventuais tentativas de descoberta de identificadores válidos.
- **RF-04 — Recuperação de credenciais é do provedor de identidade.** O portal não implementa recuperação de senha, alteração de senha ou cadastro de novos usuários. Tudo isso pertence ao provedor de identidade.
- **RF-05 — Encerramento explícito de sessão disponível sempre.** Enquanto houver sessão ativa, o botão "Sair" deve estar acessível ao usuário em qualquer ponto do portal.

## 6. Entidades envolvidas

Nenhuma entidade de domínio de negócio é criada ou modificada por esta feature. Os conceitos que aparecem aqui (Usuário do portal, Sessão) são termos do glossário, não entidades gerenciadas pelo catálogo. Entidades como Empresa, Contrato, Licença serão modeladas em `docs/domain/entities/` em features posteriores.

N/A — esta é a feature de casca de autenticação e não toca o modelo de domínio de negócio.

## 7. Dados de entrada e saída (linguagem de negócio)

### Entrada (na tela de login)

| Campo          | Significado                                               | Obrigatório | Observação                                                                 |
|----------------|-----------------------------------------------------------|-------------|----------------------------------------------------------------------------|
| Identificador  | E-mail ou nome de usuário que identifica unicamente o usuário no provedor de identidade | Sim         | Formato exato (e-mail vs nome de usuário) é decisão do provedor de identidade |
| Senha          | Senha secreta do usuário                                  | Sim         | Nunca é exibida em texto claro na tela                                     |

### Saída (portal pós-autenticação)

| Campo                       | Significado                                            | Observação                                              |
|-----------------------------|--------------------------------------------------------|---------------------------------------------------------|
| Identificação do usuário    | Nome (ou identificador) de quem está autenticado       | Exibido na casca autenticada para confirmar o login     |
| Indicador de sessão ativa   | Sinal visual de que há sessão em curso                 | Ex.: menu de usuário, avatar, botão "Sair" sempre visível |
| Ação "Sair"                 | Comando para encerrar a sessão                         | Sempre acessível enquanto houver sessão ativa           |

## 8. Critérios de aceite

### US-01 — Chegada ao portal não autenticado

- CA-01.1 — A página de boas-vindas exibe o logo do produto, usa a paleta de cores e a tipografia da identidade visual do produto.
- CA-01.2 — A página de boas-vindas contém um único chamado à ação principal, rotulado "Entrar".
- CA-01.3 — A página de boas-vindas não exibe nenhum conteúdo que exija autenticação (listagens, cadastros, dados de negócio).

### US-02 — Iniciar autenticação

```
Dado que o visitante está na página de boas-vindas do portal
Quando ele clica em "Entrar"
Então ele é levado à tela de login
E a tela de login exibe o logo, as cores e a tipografia da identidade visual do produto
```

### US-03 — Informar credenciais válidas

```
Dado que o usuário está na tela de login
E possui credenciais válidas
Quando ele informa seu identificador e sua senha e confirma
Então ele é retornado ao portal
E o portal exibe a casca autenticada
E a casca autenticada mostra a identificação de quem está logado
E a casca autenticada exibe o botão "Sair"
E nenhum conteúdo de negócio é exibido
```

### US-04 — Credenciais inválidas

```
Dado que o usuário está na tela de login
Quando ele informa credenciais inválidas e confirma
Então ele permanece na tela de login
E uma mensagem de erro é exibida informando que as credenciais são inválidas
E a mensagem não diferencia se o problema foi no identificador ou na senha
E o usuário pode tentar novamente sem recarregar a tela
```

### US-05 — Confirmar estado autenticado

- CA-05.1 — Ao entrar na casca autenticada, o usuário vê a identificação de quem está logado em local visível e consistente.
- CA-05.2 — A casca autenticada deixa explícito, por texto ou elemento visual, que a autenticação ocorreu com sucesso.
- CA-05.3 — Nenhuma funcionalidade de negócio é oferecida na casca autenticada desta feature.

### US-06 — Encerrar sessão

```
Dado que o usuário está autenticado no portal
Quando ele clica em "Sair"
Então sua sessão é encerrada
E ele é levado de volta à página de boas-vindas do portal
E uma nova tentativa de acesso exige informar credenciais novamente
```

### US-07 — Retorno com sessão ativa

```
Dado que o usuário já se autenticou recentemente
E sua sessão ainda está ativa
Quando ele abre novamente a URL do portal
Então ele acessa diretamente a casca autenticada
E não é solicitado a informar credenciais novamente
```

### Critérios transversais

- CA-T1 — Em nenhum ponto do fluxo de autenticação o usuário é exposto a uma tela sem a identidade visual do produto.
- CA-T2 — Em nenhum ponto um visitante sem sessão ativa consegue acessar a casca autenticada ou qualquer conteúdo que não seja a página de boas-vindas e a tela de login.
- CA-T3 — Em caso de indisponibilidade do provedor de identidade, o portal exibe mensagem de indisponibilidade temporária e não deixa o usuário preso em tela branca ou de erro técnico.

## 9. Dependências

- **Specs:** nenhuma (esta é a primeira spec do projeto).
- **Features que dependem desta:** todas as features futuras que exijam usuário autenticado, incluindo os futuros cadastros de Empresa, Contrato, Licença, Aplicação e Parâmetro.
- **Decisões pendentes (a validar com solution-architect):**
  - Tempo de duração da sessão ativa e política de expiração por inatividade — a definir com base no perfil de uso esperado.
  - Comportamento exato ao detectar sessão expirada durante uma interação do usuário (devolver direto à tela de login ou exibir aviso antes).
  - Tratamento de indisponibilidade do provedor de identidade — formato exato da mensagem e eventuais políticas de retry.
  - Viabilidade técnica de aplicar a identidade visual completa à tela de login hospedada pelo provedor de identidade, dentro dos limites de customização permitidos.
  - Se o identificador usado no login é e-mail, nome de usuário, ou ambos.

## 10. Premissas assumidas

As premissas abaixo foram adotadas sem confirmação explícita do humano e devem ser validadas no checkpoint:

- **P-01** — Nesta feature existe um único papel de negócio ("Usuário do portal"), sem distinção de níveis de permissão. Justificativa: não há nenhuma funcionalidade pós-login que exija segregação.
- **P-02** — A página de boas-vindas pré-login é pública e não exige qualquer forma de identificação ou consentimento do visitante antes de ele clicar em "Entrar".
- **P-03** — Recuperação de senha, alteração de senha e cadastro de novos usuários são responsabilidades do provedor de identidade. O portal não tem telas próprias para esses fluxos.
- **P-04** — O registro/provisionamento de novos usuários acontece fora do portal (operação administrativa no provedor de identidade). O portal não oferece autosserviço de cadastro de usuário nesta fase.
- **P-05** — A casca autenticada desta feature não precisa exibir nada além da identificação do usuário, do botão "Sair" e de uma confirmação visual de que a autenticação funcionou. Explicitamente, não há dashboard, menu lateral com itens de negócio, nem listagens.
- **P-06** — O portal é acessado exclusivamente via navegador web em dispositivos com tela suficiente para uma aplicação de gestão (desktop/laptop prioritariamente). Suporte a mobile não é requisito desta feature.
- **P-07** — Autenticação multifator, se configurada no provedor de identidade, acontece integralmente dentro do fluxo hospedado pelo provedor; o portal não precisa implementar nada específico para isso nesta feature.
- **P-08** — A mensagem de indisponibilidade do provedor de identidade é um requisito de robustez do fluxo, mas seu texto e visual exatos podem ser refinados pelo design system em feature posterior.

## 11. Fora de escopo

Esta feature entrega apenas a porta de entrada autenticada do portal. **Nada de funcionalidade de negócio** está incluído. Explicitamente fora de escopo:

- Cadastro, listagem, edição ou exclusão de Empresas.
- Cadastro, listagem, edição ou exclusão de Contratos.
- Cadastro, listagem, edição ou exclusão de Licenças.
- Cadastro, listagem, edição ou exclusão de Aplicações.
- Cadastro, listagem, edição ou exclusão de Parâmetros.
- Dashboard, relatórios, indicadores ou qualquer visualização de dados de negócio.
- Menu de navegação com itens de negócio na casca autenticada (pode existir um shell vazio, mas sem itens funcionais).
- Gestão de usuários do portal (criar, desativar, alterar dados) — é operação administrativa no provedor de identidade.
- Recuperação de senha, alteração de senha, cadastro de novos usuários — são responsabilidades do provedor de identidade.
- Diferenciação de perfis/papéis com permissões distintas — todos os usuários têm o mesmo acesso nesta fase.
- Auditoria, log de acessos, histórico de sessões.
- Personalização de preferências do usuário (tema, idioma, etc.).
- Integração com qualquer outro sistema além do provedor de identidade.
- Suporte otimizado para dispositivos móveis.
- Política específica de expiração de sessão (fica a cargo do provedor de identidade e será refinada em conjunto com o solution-architect).
