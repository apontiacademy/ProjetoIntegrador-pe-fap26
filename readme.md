# Equipe 02 - Frequência

Esta branch é composta pela Equipe 02:

- Maria Vitória
- Victor Vieira
- Dacyrrôse Melo
- Gabriel Vieira
- Jonathan Mendes

**Responsabilidade:** organização e desenvolvimento dos testes da funcionalidade de frequência do Projeto Integrador da APONTI Academy, no sistema FAP Moodle.

## Sobre o projeto

O projeto tem como objetivo validar o funcionamento da funcionalidade de frequência, verificando os fluxos de acesso, visualização de turmas, listagem de alunos, registro de presença e ausência, consulta ao histórico e edição dos registros.

Os testes contemplam dois perfis de usuário:

- **Professor:** responsável por acessar suas turmas vinculadas e realizar o gerenciamento da frequência dos alunos.
- **Gestor da Unidade:** utilizado para validar as permissões e restrições de acesso às funcionalidades de frequência.

## Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| Gherkin | Escrita dos cenários de teste em linguagem natural. |
| Cucumber | Organização e execução dos cenários BDD. |
| Playwright | Automação das interações com o navegador. |
| TypeScript | Desenvolvimento dos códigos de automação. |

## Estrutura do projeto

A organização dos diretórios busca separar os cenários de teste, as implementações dos passos e os recursos utilizados durante a automação.

    equipe-02-frequencia/
    │
    ├── tests/
    │   ├── features/
    │   │   ├── aulas/
    │   │   │   └── aulas.feature
    │   │   ├── autenticacao/
    │   │   │   └── login.feature
    │   │   ├── alunos/
    │   │   ├── frequencia/
    │   │   │   └── frequencia.feature
    │   │   ├── permissoes/
    │   │   └── turmas/
    │   │       └── turmas.feature
    │   │
    │   └── steps/
    │       ├── autenticacao.steps.ts
    │       ├── aulas.steps.ts
    │       ├── frequencia.steps.ts
    │       ├── permissoes.steps.ts
    │       └── turmas.steps.ts
    │
    ├── src/
    │   ├── data/
    │   │   └── usuarios.ts
    │   ├── pages/
    │   │   └── LoginPage.ts
    │   ├── support/
    │   │   ├── browser.ts
    │   │   ├── hooks.ts
    │   │   └── world.ts
    │   └── utils/
    │
    ├── relatorios/
    │   └── relatorios-testes.md
    │
    ├── .gitignore
    ├── cucumber.js
    ├── package.json
    ├── package-lock.json
    ├── tsconfig.json
    └── README.md

### Descrição das pastas

- **tests/features:** contém os arquivos `.feature`, nos quais são descritos os cenários de teste utilizando Gherkin.
- **tests/steps:** contém a implementação dos passos descritos nos cenários, conectando o Cucumber às ações realizadas com Playwright.
- **src/data:** armazena os dados utilizados durante os testes, como usuários e informações de acesso.
- **src/pages:** concentra as classes que representam as páginas do sistema, seus seletores e métodos, seguindo o padrão Page Object Model (POM).
- **src/support:** reúne os recursos de configuração e suporte da automação, como navegador, Hooks e World.
- **src/utils:** contém funções auxiliares reutilizáveis.
- **relatorios:** reúne a documentação dos testes, resultados e evidências.

## Escopo dos testes

### 1. Autenticação

- Validar login com credenciais válidas.
- Validar login com credenciais inválidas.
- Verificar o acesso conforme o perfil do usuário.

### 2. Turmas e aulas

- Verificar a exibição das turmas vinculadas ao professor.
- Validar o acesso aos detalhes de uma turma.
- Verificar a associação entre professor e turma.
- Validar a criação de turmas e aulas, quando permitido.
- Verificar o comportamento de turmas sem alunos.

### 3. Alunos

- Validar a listagem de alunos matriculados.
- Verificar se todos os alunos elegíveis são exibidos.
- Comparar a quantidade de alunos matriculados com a quantidade apresentada pelo sistema.

### 4. Frequência

- Validar o registro de presença e ausência.
- Verificar se os registros são salvos corretamente.
- Validar a persistência dos dados após atualizar a página.
- Verificar a consulta ao histórico de frequência.
- Validar a edição de registros existentes.
- Verificar o comportamento ao tentar salvar a frequência sem preencher os dados necessários.
- Validar o comportamento diante de datas inválidas.

### 5. Permissões

- Verificar se o professor acessa somente as turmas vinculadas a ele.
- Validar se o professor consegue registrar e editar a frequência de suas turmas.
- Verificar se o Gestor da Unidade possui as restrições previstas para registro e edição de frequência.
- Validar o bloqueio de ações não permitidas para cada perfil.

## Estratégia de testes

A equipe utilizará a abordagem BDD (Behavior-Driven Development), descrevendo os comportamentos esperados do sistema por meio de cenários escritos em Gherkin.

Os cenários serão organizados no Cucumber e automatizados com Playwright.

Serão considerados:

- **Testes positivos:** verificam o funcionamento esperado das funcionalidades.
- **Testes negativos:** verificam o comportamento diante de informações inválidas ou ações incorretas.
- **Testes de permissão:** verificam os acessos permitidos e restritos para cada perfil.
- **Testes de persistência:** verificam se os registros permanecem salvos após atualizar ou acessar novamente a página.

## Configuração do ambiente

### Pré-requisitos

- Node.js
- npm
- Git
- Acesso ao ambiente FAP Moodle.
- Usuários de teste dos perfis contemplados.

### Instalação

Clone o repositório:

    git clone URL_DO_REPOSITORIO

Acesse a pasta:

    cd equipe-02-frequencia

Instale as dependências:

    npm install

### Execução dos testes

Após configurar a integração entre Cucumber, TypeScript e Playwright, os cenários poderão ser executados com:

    npx cucumber-js

Para verificar a descoberta dos cenários e dos passos sem executar as ações:

    npx cucumber-js --dry-run

**Observação:** a execução depende das configurações de `cucumber.js`, TypeScript e da integração com Playwright.

## Boas práticas

- Manter os cenários separados por funcionalidade.
- Utilizar nomes claros e objetivos para os testes.
- Evitar duplicação de passos e métodos.
- Centralizar seletores e ações nas classes de páginas.
- Manter os dados de teste separados da implementação.
- Utilizar Hooks para preparar e finalizar os cenários quando necessário.
- Registrar falhas e evidências relevantes.
- Atualizar a documentação conforme a evolução do projeto.
- Não compartilhar credenciais reais no repositório.

## Informações do projeto

| Item | Descrição |
|---|---|
| Projeto | Projeto Integrador - APONTI Academy |
| Sistema | FAP Moodle |
| Equipe | Equipe 02 |
| Funcionalidade | Frequência |
| Perfis testados | Professor e Gestor da Unidade |
| Abordagem | BDD |
| Automação | Cucumber + Playwright |

---

**Desenvolvido pela Equipe 02 como parte do Projeto Integrador da APONTI Academy.**