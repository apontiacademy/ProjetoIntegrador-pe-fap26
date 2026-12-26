# Integração Contínua (CI)

Este projeto usa o **GitHub Actions** para executar automaticamente a suíte de testes E2E (Playwright) a cada alteração no repositório.

O workflow está definido em [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).

## Quando o workflow é executado

| Evento | Branches |
| --- | --- |
| `push` | `main`, `Matricula` |
| `pull_request` | para `main` |
| Manual (`workflow_dispatch`) | qualquer branch, pela aba **Actions → Run workflow** |

## Etapas

1. **Checkout do código**: baixa o repositório.
2. **Configurar Node.js**: instala o Node 20, com cache de dependências do npm.
3. **Instalar dependências**: executa `npm ci`.
4. **Instalar navegador Chromium**: executa `npx playwright install --with-deps chromium`. Somente o Chromium é instalado, pois é o único projeto ativo no `playwright.config.ts`.
5. **Executar testes**: executa `npx playwright test`.
6. **Publicar relatório**: envia a pasta `playwright-report/` como artefato do run, mesmo que algum teste falhe. O artefato fica disponível por **14 dias**.

## Comportamento em CI

Com a variável `CI=true`, o `playwright.config.ts` aplica:

- **2 retentativas** para testes que falharem;
- **falha do build** caso exista algum `test.only` esquecido no código;
- **trace** coletado na primeira retentativa, para facilitar a depuração.

A execução continua sequencial (1 worker), como no ambiente local.

## Configuração necessária no GitHub

O arquivo `.env` não é versionado. Por isso, as credenciais devem ser cadastradas em
**Settings → Secrets and variables → Actions**.

### Secrets (obrigatórios)

| Nome | Descrição |
| --- | --- |
| `EMAIL` | E-mail da conta de teste |
| `PASSWORD` | Senha da conta de teste |

### Variables (opcional)

| Nome | Descrição |
| --- | --- |
| `TEST_CALL_ID` | ID da chamada reservada ao Grupo 01. Se não for definida, os testes localizam uma chamada automaticamente. |

### Testes de escrita/alteração

A variável `ALLOW_MUTATION_TESTS` está fixada em `false` no workflow. Assim, o CI **não cria nem altera registros** no ambiente de testes. Para habilitar esses cenários, é preciso alterar o valor diretamente no `ci.yml`, com autorização prévia.

## Como consultar o resultado

1. Abra a aba **Actions** do repositório.
2. Selecione o run desejado.
3. Na seção **Artifacts**, baixe o `playwright-report`.
4. Extraia o arquivo e abra o `index.html`, ou execute `npx playwright show-report <pasta-extraída>`.

## Reprodução local com Docker

O projeto também disponibiliza [`Dockerfile`](../Dockerfile) (`mcr.microsoft.com/playwright:v1.66.1-noble`), [`compose.yaml`](../compose.yaml) (serviço `e2e`) e [`.dockerignore`](../.dockerignore) para espelhar localmente o ambiente Linux + Chromium utilizado no CI. Assim como no workflow, a variável `ALLOW_MUTATION_TESTS` permanece em `false` por padrão e os relatórios são gravados em `playwright-report/` e `test-results/`. Consulte o passo a passo completo em [`README.md`](../README.md#21-execução-com-docker).
