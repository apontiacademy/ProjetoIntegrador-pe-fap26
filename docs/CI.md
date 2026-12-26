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

## Arquitetura da Pipeline e Estratégia de Testes

> **Nota:** o workflow atual em [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) executa a suíte E2E Playwright em modo somente leitura. O diagrama abaixo ilustra a pipeline completa de referência em três etapas (**Build**, **Testes** e **Deploy Simulado**), mostrando onde entram os testes **unitários**, de **integração** e **E2E** e onde ocorre a **decisão de qualidade (*Quality Gate*)**.

![Pipeline CI/CD — Estratégia de Testes e Decisão de Qualidade](assets/pipeline-ci.svg)

<details>
<summary>Ver código Mermaid editável do diagrama</summary>

```mermaid
flowchart LR
    Commit["Commit / PR"] --> Build

    subgraph Build["1. Build"]
        B1["Checkout do código"]
        B2["Node.js 20 + npm ci"]
        B3["Validação de tipos e build Docker"]
        B1 --> B2 --> B3
    end

    Build --> Testes

    subgraph Testes["2. Testes"]
        T1["Testes Unitários (helpers e regras isoladas)"]
        T2["Testes de Integração (serviços, contratos e APIs)"]
        T3["Testes E2E - Playwright (fluxos críticos de Matrícula)"]
        T1 --> T2 --> T3
    end

    Testes --> Gate{"Decisão de Qualidade (Quality Gate)"}

    Gate -- "Aprovado - segue em frente" --> Deploy

    subgraph Deploy["3. Deploy Simulado"]
        D1["Publicação simulada em homologação"]
        D2["Artefato playwright-report publicado"]
        D1 --> D2
    end

    Gate -- "Reprovado - para a pipeline" --> Stop["Pipeline interrompida (bloqueia merge e deploy)"]
```

</details>

### Estratégia de execução de testes

- **Quais testes devem rodar a cada commit:** testes **unitários**, testes de **integração rápidos e isolados** e uma **suíte E2E enxuta de fumaça (*smoke*) e segurança crítica** em modo somente leitura (ex.: `SMOKE-01..03` e `MAT-07`), garantindo feedback rápido sem alterar dados compartilhados.
- **Quais testes não precisam rodar sempre:** suítes **E2E extensas**, regressão completa (`MAT-01` a `MAT-20`), cenários com **escrita/mutação controlada (`G01`)**, testes em múltiplos navegadores e validações pesadas/exploratórias — recomendados apenas em **Pull Requests para `main`**, **agendamento noturno (*nightly*)** ou **antes de releases** (`workflow_dispatch`).
- **Quais riscos o time corre se todos os testes rodarem em todo commit:** lentidão no feedback (filas longas no CI), aumento de falsos negativos (*flakiness*) por latência do ambiente remoto compartilhado, colisão de massa de dados entre execuções e equipes, custo elevado de minutos no CI e desgaste do time (que pode passar a ignorar alertas ou pular verificações).
