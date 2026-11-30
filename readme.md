# Equipe 02 - Frequência

Repositório destinado à organização e ao desenvolvimento dos testes de frequência do Projeto Integrador da APONTI Academy.

## Sobre o projeto

A Equipe 02 é responsável pela estruturação e execução dos testes relacionados à funcionalidade de frequência no ambiente FAP Moodle.

O objetivo é verificar se os fluxos de registro, consulta e edição de frequência funcionam corretamente, considerando as permissões e responsabilidades de cada perfil de usuário.

Os testes serão realizados com os seguintes perfis:

- **Professor:** responsável pelo acesso às turmas vinculadas e pelo registro e gerenciamento da frequência dos alunos.
- **Gestor da Unidade:** perfil utilizado para validar as permissões de acesso e as restrições relacionadas ao registro e à edição de frequência.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| Gherkin | Descrever os cenários de teste em linguagem próxima à natural. |
| Cucumber | Organizar e executar os cenários de teste escritos em Gherkin. |
| Playwright | Automatizar as interações com o navegador e validar os comportamentos da aplicação. |
| TypeScript | Implementar os códigos de automação e as definições dos passos de teste. |

## Estrutura de pastas

A estrutura foi organizada para separar os cenários de teste, suas implementações e os recursos utilizados na automação.

```text
equipe-02-frequencia/
│
├── tests/
│   ├── features/
│   │   ├── aulas/
│   │   │   └── aulas.feature
│   │   │
│   │   ├── autenticacao/
│   │   │   └── login.feature
│   │   │
│   │   ├── alunos/
│   │   │
│   │   ├── frequencia/
│   │   │   └── frequencia.feature
│   │   │
│   │   ├── permissoes/
│   │   │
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
│   │
│   ├── pages/
│   │   └── LoginPage.ts
│   │
│   ├── support/
│   │   ├── browser.ts
│   │   ├── hooks.ts
│   │   └── world.ts
│   │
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