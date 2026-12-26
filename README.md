# Automação de Testes — Grupo 01 (Matrícula) | Plataforma FAP

Suíte de testes automatizados end-to-end com **Playwright** para o módulo de **Matrícula** da Plataforma de Formação FAP (Aponti), cobrindo os cenários traqueados em `CONTEXT.md` e `docs/Plano de Testes - Grupo 1.pdf` (`SMOKE-01` a `SMOKE-03` e `MAT-01` a `MAT-20`).

- **Ambiente permitido (exclusivo de testes):** `https://test-fap.softexpe.org.br/`
- **Navegador padrão:** Chromium / Google Chrome desktop (conforme `CONTEXT.md`, Seção 8)
- **Execução:** sequencial (`workers: 1` e `fullyParallel: false`), evitando concorrência na conta compartilhada e na troca de perfil (`#dropdownRoles`) entre `Gestor da Unidade` e `Supervisor`

---

## 1. Pré-requisitos

- **Node.js** `v18+` (`v22` recomendado)
- **npm** (instalado junto com o Node.js)
- **Alternativa via container:** **Docker Desktop** (dispensa a instalação local do Node.js; veja a seção [2.1 Execução com Docker](#21-execução-com-docker))

## 2. Instalação

Na raiz do projeto, execute:

```bash
npm install
npx playwright install chromium
```

## 2.1 Execução com Docker

O Docker executa a suíte Playwright com Chromium; ele **não hospeda a Plataforma FAP**. Os testes acessam exclusivamente o ambiente de testes remoto configurado no projeto. Não é necessário instalar Node.js no computador para usar esta opção.

1. Instale e abra o [**Docker Desktop para Windows**](https://www.docker.com/products/docker-desktop/). Durante a instalação, habilite o backend WSL 2 caso seja solicitado e reinicie o computador se o instalador pedir.
2. No PowerShell, na pasta do projeto, confirme que Docker está disponível:

   ```powershell
   docker --version
   docker compose version
   ```

3. Crie o arquivo local de credenciais e preencha-o com a conta de teste autorizada:

   ```powershell
   Copy-Item .env.example .env
   ```

   Edite `.env` e preencha `EMAIL` e `PASSWORD`. Mantenha `ALLOW_MUTATION_TESTS=false` para começar; não compartilhe nem versione esse arquivo.

4. Construa a imagem do executor:

   ```powershell
   docker compose build
   ```

5. Confira se os testes foram encontrados, sem abrir navegador ou acessar o site:

   ```powershell
   docker compose run --rm e2e npm run test:list
   ```

6. Execute primeiro os testes de autenticação/leitura:

   ```powershell
   docker compose run --rm e2e npm run test:auth
   ```

   Para executar toda a suíte:

   ```powershell
   docker compose run --rm e2e
   ```

   Os relatórios ficam nas pastas `playwright-report/` e `test-results/` no computador. Testes de escrita continuam desabilitados por padrão; só habilite `ALLOW_MUTATION_TESTS=true` e informe um `TEST_CALL_ID` reservado ao Grupo 01 quando houver autorização explícita e dados fictícios `G01`.

7. Para abrir o relatório HTML após a execução, inicie o servidor do relatório:

   ```powershell
   docker compose run --rm --service-ports e2e npx playwright show-report --host 0.0.0.0
   ```

   Acesse `http://localhost:9323` no navegador. Encerre o servidor com `Ctrl+C`.

O arquivo `.env` é injetado no container em tempo de execução e excluído da imagem Docker. O container usa a mesma versão do Playwright definida no lockfile do projeto.

## 3. Configuração do arquivo `.env`

1. Copie o arquivo `.env.example` para `.env` na raiz do projeto:

   ```bash
   # Windows (PowerShell)
   Copy-Item .env.example .env

   # Linux / macOS
   cp .env.example .env
   ```

2. Preencha as variáveis usando **`=`** (nunca `:`):

   ```env
   EMAIL=seu_email_de_teste
   PASSWORD=sua_senha_de_teste

   # Opcional: ID de uma chamada reservada ao Grupo 01 (PV-08) para testes com escrita/alteração
   TEST_CALL_ID=
   # Defina como true apenas quando autorizar a execução dos cenários que criam/alteram registros (prefixo G01)
   ALLOW_MUTATION_TESTS=false
   ```

| Variável | Obrigatória | Descrição |
| :--- | :---: | :--- |
| `EMAIL` | Sim | E-mail da conta de teste com acesso aos perfis `Gestor da Unidade` e `Supervisor`. |
| `PASSWORD` | Sim | Senha da conta de teste. |
| `TEST_CALL_ID` | Não | ID da chamada reservada ao Grupo 01 (`PV-08`) para testes que criam ou alteram registros. Se omitida em testes somente leitura (`MAT-10`, `MAT-19`, `MAT-20`), o helper localiza automaticamente a primeira chamada com usuários inscritos. |
| `ALLOW_MUTATION_TESTS` | Não | Deve ser `true` para habilitar os cenários com escrita/alteração (`MAT-01`, `MAT-04`, `MAT-06`, `MAT-09`, `MAT-11`, `MAT-13`, `MAT-15`, `MAT-17`). O padrão é `false`. |

> **Importante:** o arquivo `.env` já está no `.gitignore`. Nunca versione credenciais, tokens ou senhas.

---

## 4. Como executar os testes

### Comandos principais (`package.json`)

| Comando | O que faz |
| :--- | :--- |
| `npm run test:list` | Lista todos os testes registrados sem abrir o navegador. |
| `npm run test:auth` | Executa `tests/auth.spec.ts` (`SMOKE-01..03` e `MAT-07` — somente leitura). |
| `npm test` | Executa a suíte completa em modo headless. |
| `npm run test:headed` | Executa a suíte com a janela do navegador visível. |
| `npm run test:ui` | Abre a interface interativa do Playwright Test Runner. |
| `npm run report` | Abre o último relatório HTML gerado em `playwright-report/`. |

### Execuções específicas úteis

- **Rodar apenas os testes somente leitura (seguros no ambiente compartilhado):**

  ```bash
  npx playwright test tests/auth.spec.ts tests/filtros-contadores.spec.ts
  npx playwright test -g "MAT-19"
  ```

- **Rodar um único cenário pelo ID:**

  ```bash
  npx playwright test -g "MAT-10"
  ```

- **Rodar um arquivo específico:**

  ```bash
  npx playwright test tests/filtros-contadores.spec.ts
  ```

---

## 5. Organização da suíte e status dos cenários

| Arquivo | Cenários | Modo | Requisito / Observação |
| :--- | :--- | :--- | :--- |
| `tests/auth.spec.ts` | `SMOKE-01`, `SMOKE-02`, `SMOKE-03`, `MAT-07` | Somente leitura | Login, redirecionamento sem sessão, modal *Entenda o Fluxo* e bloqueio de acesso para `Supervisor`. |
| `tests/filtros-contadores.spec.ts` | `MAT-10`, `MAT-20` | Somente leitura | Confronto entre cards totalizadores e filtros, além de combinação de filtros avançados e paginação. |
| `tests/inscricoes-cadastro-edicao.spec.ts` | `MAT-01`, `MAT-06`, `MAT-09`, `MAT-15` | Escrita controlada (`G01`) | Exige `TEST_CALL_ID` e `ALLOW_MUTATION_TESTS=true`. |
| `tests/matricula-status-vagas.spec.ts` | `MAT-19` | Somente leitura | Confirma botão `Matricular` desabilitado para usuário inscrito reprovado no ranking. |
| `tests/matricula-status-vagas.spec.ts` | `MAT-04`, `MAT-11`, `MAT-13`, `MAT-17` | Escrita controlada (`G01`) | Exige `TEST_CALL_ID` e `ALLOW_MUTATION_TESTS=true`. |
| `tests/matricula-status-vagas.spec.ts` | `MAT-02`, `MAT-03`, `MAT-05`, `MAT-08`, `MAT-18` | Pendente (`test.fixme`) | Aguardando definição oficial (`PV-07`, `PV-09`, `PV-10`) ou inspeção de `/relocations/new` e pré-condição de turma lotada/múltiplas turmas. |
| `tests/matricula-excecoes-pv.spec.ts` | `MAT-12`, `MAT-14`, `MAT-16` | Pendente (`test.fixme`) | Regras de exceção pendentes de validação oficial do PO/Coordenação. |

---

## 6. Integração Contínua (CI — GitHub Actions)

O repositório conta com pipeline automatizado no **GitHub Actions** definido em [`.github/workflows/ci.yml`](.github/workflows/ci.yml) e detalhado em [`docs/CI.md`](docs/CI.md):

- **Gatilhos:** `push` nas branches `main` e `Matricula`, `pull_request` para `main` e execução manual (`workflow_dispatch`).
- **Ambiente:** `ubuntu-latest`, Node.js `20` (com cache npm), `timeout-minutes: 60`, `npm ci`, `npx playwright install --with-deps chromium` e `npx playwright test` com `CI=true` (2 retentativas, `forbidOnly`, `trace: 'on-first-retry'` e 1 worker).
- **Credenciais e segurança:** `EMAIL` e `PASSWORD` configurados via **GitHub Secrets**; `TEST_CALL_ID` opcional via **GitHub Variables** (`vars.TEST_CALL_ID`); `ALLOW_MUTATION_TESTS` fixado em `'false'` no workflow (o CI não altera registros no ambiente de testes).
- **Relatório:** a pasta `playwright-report/` é publicada como artefato `playwright-report` com retenção de **14 dias** (`if: ${{ !cancelled() }}`).

![Pipeline CI/CD — Estratégia de Testes e Decisão de Qualidade](docs/assets/pipeline-ci.svg)

*Veja o código Mermaid editável e a estratégia de execução (quais testes rodam a cada commit, quais não precisam rodar sempre e os riscos de rodar tudo em todo commit) em [`docs/CI.md`](docs/CI.md#arquitetura-da-pipeline-e-estratégia-de-testes).*

---

## 7. Estrutura do projeto

```text
.
├── .agents/plugins/playwright-mcp/   # Plugin de workspace do Playwright MCP e regras de uso
├── .github/workflows/
│   └── ci.yml                        # Workflow GitHub Actions (Testes E2E - Playwright)
├── docs/
│   ├── assets/
│   │   └── pipeline-ci.svg           # Diagrama visual da pipeline CI/CD e Quality Gate
│   ├── CI.md                         # Documentação da integração contínua (GitHub Actions)
│   └── Plano de Testes - Grupo 1.pdf # Documento oficial do plano de testes do Grupo 01
├── fixtures/
│   ├── auth.fixture.ts               # Fixtures gestorPage e supervisorPage (restaura perfil ao final)
│   ├── matricula.fixture.ts          # Facade do módulo de Matrícula vinculada à gestorPage
│   └── index.ts                      # Re-exportação de test, expect e tipos
├── helpers/
│   ├── auth.ts                       # Login, leitura/troca de perfil (#dropdownRoles) e logout
│   ├── navigation.ts                 # Navegação, filtros, paginação e getMutationTestConfig()
│   ├── selectors.ts                  # Rotas, status e seletores reais (observados via MCP)
│   ├── testData.ts                   # Gerador de massa fictícia com prefixo obrigatório G01
│   ├── ui.ts                         # Helpers de Vue Multiselect, contadores e Alocados/Vagas
│   └── index.ts                      # Barrel de exportação dos helpers
├── tests/
│   ├── auth.spec.ts                  # SMOKE-01..03 e MAT-07
│   ├── filtros-contadores.spec.ts    # MAT-10 e MAT-20
│   ├── inscricoes-cadastro-edicao.spec.ts # MAT-01, MAT-06, MAT-09 e MAT-15
│   ├── matricula-status-vagas.spec.ts     # MAT-02..05, MAT-08, MAT-11, MAT-13, MAT-17..19
│   └── matricula-excecoes-pv.spec.ts      # MAT-12, MAT-14 e MAT-16
├── .dockerignore                     # Exclusões do build Docker (.env, .git, node_modules, relatórios)
├── .env.example                      # Modelo de variáveis de ambiente (formato dotenv)
├── compose.yaml                      # Serviço e2e com volumes de relatórios e porta 9323
├── CONTEXT.md                        # Contexto funcional, técnico e regras anti-alucinação
├── Dockerfile                        # Imagem do executor Playwright (mcr.microsoft.com/playwright:v1.66.1-noble)
├── package.json                      # Scripts npm e dependências do projeto
└── playwright.config.ts              # Configuração do Playwright (baseURL, timeout, dotenv, worker único)
```

---

## 8. Regras de segurança e boas práticas do Grupo 01

- **Isolamento de ambiente:** nunca aponte scripts ou comandos para ambiente de produção. Use exclusivamente `https://test-fap.softexpe.org.br/`.
- **Massa de dados fictícia:** utilize exclusivamente registros com prefixo **`G01`** (gerados via `helpers/testData.ts`) para evitar colisão com outras equipes.
- **Confidencialidade:** `.env`, `playwright-report/`, `test-results/`, `playwright/.auth/` e `.playwright-mcp/` já estão no `.gitignore`. Não suba credenciais nem capturas confidenciais no repositório.
- **Terminologia oficial:** no escopo do Grupo 01 (Matrícula), utilize sempre **usuário inscrito** e **usuário matriculado**.
- **Contorno de `BUG-FRE-02`:** o helper `goToInscriptionCalls` navega diretamente pelo menu lateral para `/inscription_calls`, contornando a instabilidade conhecida no Dashboard.

---

## 9. Solução de problemas comuns

- **`injected env (0) from .env` ou erro `Credenciais ausentes no ambiente`:**
  - Confira se o `.env` usa **`=`** (`EMAIL=...` e `PASSWORD=...`) e não `:`.
  - Confirme se os nomes das chaves estão em maiúsculas, sem espaços antes do `=`, e se o arquivo foi salvo em **UTF-8**.
- **Testes de escrita aparecendo como `skipped`:**
  - Esse comportamento é intencional para proteger o ambiente compartilhado. Para habilitá-los, preencha `TEST_CALL_ID=<id_da_chamada_G01>` e `ALLOW_MUTATION_TESTS=true` no `.env`.
- **Testes marcados como `fixme`:**
  - Representam cenários cuja regra de negócio ou tela específica ainda aguarda resposta do PO/Coordenação (`PV-07`, `PV-09`, `PV-10`, regras de exceção de `MAT-12`, `MAT-14`, `MAT-16`) ou inspeção via MCP (ex.: `/relocations/new`).
- **Erro `strict mode violation` ou timeout em chamadas remotas:**
  - O projeto já usa `timeout: 60_000` em `playwright.config.ts` e seletores desambiguados (`a#dropdown05` e `.first()` na barra de paginação duplicada da plataforma). Caso alguma tela mude, inspecione o DOM real com o Playwright MCP e atualize `helpers/selectors.ts`.
