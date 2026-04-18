# Glossário — mvds-cookie

> Ubiquitous language do projeto. Cada termo tem **um** significado. Se um termo aparecer com dois sentidos diferentes, é bug de linguagem e deve ser escalado ao leader.
>
> O mapeamento técnico (português → inglês) é a ponte entre este glossário e o código. Backend .NET e frontend React devem usar o nome em inglês ao nomear classes, propriedades, rotas e componentes.

---

## Portal
- **Definição:** aplicação web única através da qual o usuário acessa e gerencia o catálogo de instalações de sistemas do produto.
- **Exemplo de uso:** "o usuário chega na home do portal e clica em Entrar".
- **Mapeamento técnico:** `Portal`.
- **Sinônimos a evitar:** "sistema", "site", "aplicação" — quando se tratar do produto como um todo, usar sempre "portal".

## Usuário do portal
- **Definição:** pessoa que acessa o portal com credenciais válidas para visualizar ou operar o catálogo. Nesta fase do produto, não há distinção de nível de permissão entre usuários — todos têm o mesmo papel.
- **Exemplo de uso:** "um usuário do portal precisa se autenticar antes de acessar qualquer funcionalidade de negócio".
- **Mapeamento técnico:** `PortalUser`.
- **Sinônimos a evitar:** "operador", "cliente", "visitante". "Cliente" é especialmente perigoso porque pode ser confundido com Empresa (entidade de domínio).

## Autenticação
- **Definição:** processo pelo qual o usuário comprova sua identidade ao portal informando credenciais válidas, resultando em uma sessão ativa.
- **Exemplo de uso:** "a autenticação é feita em uma tela visualmente integrada ao produto, mas hospedada pelo provedor de identidade".
- **Mapeamento técnico:** `Authentication`.
- **Sinônimos a evitar:** "login" como substantivo de processo (usar "autenticação"); "login" é aceitável apenas como rótulo de botão/tela na interface.

## Credenciais
- **Definição:** conjunto de informações que o usuário fornece para se autenticar. Atualmente, um identificador de usuário (e-mail ou nome de usuário) e uma senha.
- **Exemplo de uso:** "ao informar credenciais inválidas, o usuário recebe mensagem de erro na própria tela de login".
- **Mapeamento técnico:** `Credentials`.
- **Sinônimos a evitar:** "login e senha" como termo técnico — preferir "credenciais".

## Tela de login
- **Definição:** tela onde o usuário informa suas credenciais. É hospedada pelo provedor de identidade externo, mas vestida com a identidade visual do portal (logo, cor, tipografia), de modo que o usuário perceba continuidade com o resto do produto.
- **Exemplo de uso:** "ao clicar em Entrar, o usuário é levado à tela de login".
- **Mapeamento técnico:** `LoginScreen` (conceitual; tecnicamente é um tema customizado no provedor de identidade).
- **Sinônimos a evitar:** "formulário de login", "página de autenticação".

## Provedor de identidade
- **Definição:** serviço externo ao portal responsável por validar credenciais, gerenciar senhas, recuperação de acesso e emissão da sessão. Do ponto de vista de negócio, é uma caixa-preta que o portal consulta para saber se o usuário é legítimo.
- **Exemplo de uso:** "a recuperação de senha é responsabilidade do provedor de identidade, não do portal".
- **Mapeamento técnico:** `IdentityProvider`.
- **Sinônimos a evitar:** citar o nome do produto específico (Keycloak) em documentos de negócio — é detalhe técnico.

## Sessão
- **Definição:** período contínuo em que um usuário está autenticado no portal. Começa quando a autenticação é concluída com sucesso e termina quando o usuário sai explicitamente ou quando expira por inatividade/tempo máximo definido pelo provedor de identidade.
- **Exemplo de uso:** "enquanto a sessão estiver ativa, o usuário não precisa informar credenciais novamente".
- **Mapeamento técnico:** `Session`.
- **Sinônimos a evitar:** "login ativo".

## Identidade visual do produto
- **Definição:** conjunto de elementos gráficos (logo, paleta de cores, tipografia, espaçamentos, tom de voz) que tornam o portal reconhecível como um único produto, aplicado de forma consistente em todas as telas — inclusive nas telas hospedadas por serviços externos.
- **Exemplo de uso:** "a tela de login deve respeitar a identidade visual do produto".
- **Mapeamento técnico:** `DesignSystem` / `BrandIdentity`.
- **Sinônimos a evitar:** "layout", "visual", "cara do sistema".

## Empresa
- **Definição:** entidade de domínio que representa um cliente/contratante cadastrado no catálogo. **Não** é um locatário técnico — o produto é single-tenant. Detalhes completos desta entidade serão modelados em feature posterior.
- **Exemplo de uso:** "o portal vai permitir cadastrar empresas e associá-las a contratos".
- **Mapeamento técnico:** `Company`.
- **Sinônimos a evitar:** "cliente" (confunde com Usuário do portal), "tenant", "organização".
