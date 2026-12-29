# Automação de testes — Fluxo de Inscrição (Grupo 05)

Testes automatizados end-to-end do formulário de inscrição da plataforma de formações (ambiente de testes
`https://test-fap.softexpe.org.br`), escritos com **Playwright + TypeScript** no padrão **Page Object**.
Os testes seguem os cenários BDD do plano de testes do grupo (`BDD01` a `BDD11`) e incluem testes extras de
limite de idade (`BDD12` a `BDD15`, `@diagnostico` e `@limite`).

Os bugs encontrados estão documentados em [`BUGS.md`](./BUGS.md).

## Tecnologias

- [Playwright Test](https://playwright.dev) + TypeScript
- `dotenv` para variáveis de ambiente
- Navegadores: Chromium (principal), Firefox e Pixel 5 (mobile) configurados em `playwright.config.ts`

## Estrutura

```
.
├── pages/
│   ├── LoginPage.ts          # login (/entrar)
│   └── InscricaoPage.ts      # formulário "Nova Inscrição" (campos, selects em cascata, salvar)
├── tests/
│   ├── fixtures.ts           # login + formulário aberto (contexto dos cenários)
│   ├── inscricao.spec.ts     # BDD01 a BDD08
│   ├── idade.spec.ts         # BDD12 a BDD15, @diagnostico, @limite
│   └── acesso.spec.ts        # BDD09 a BDD11
├── utils/
│   ├── dados.ts              # gerador de dados fictícios (nome, CPF válido, e-mail...)
│   └── foto.ts               # gerador de foto PNG aleatória (em memória)
├── evidencias/               # prints gerados nos testes (não versionar)
├── playwright.config.ts
├── .env.example
├── BUGS.md
└── README.md
```

## Como rodar

### 1. Pré-requisitos

- Node.js 18 ou superior
- Acesso ao ambiente de testes e a uma conta de teste

### 2. Instalação

```bash
npm install
npx playwright install
```

### 3. Configuração

Copie `.env.example` para `.env` e preencha as credenciais (**nunca versione o `.env`**):

```powershell
Copy-Item .env.example .env
```

| Variável | Para que serve |
|---|---|
| `BASE_URL` | endereço do ambiente de testes |
| `LOGIN_PATH` | tela de login (`/entrar`) |
| `FORM_PATH` | lista de inscrições da chamada (ex.: `/inscription_calls/212/inscriptions`) |
| `ADMIN_PATH` | URL administrativa usada no BDD09 |
| `CANDIDATO_EMAIL` / `CANDIDATO_SENHA` | conta usada nos cenários de inscrição |
| `GESTAO_EMAIL` / `GESTAO_SENHA` | conta do perfil Gestão (BDD10); opcional |

O arquivo `.env` precisa ficar na **mesma pasta** do `package.json`.

### 4. Execução

```powershell
# um cenário, com o navegador visível
npx playwright test -g "BDD01" --project=chromium --headed

# todos no Chrome, um por vez (recomendado: o ambiente é compartilhado e lento)
npx playwright test --project=chromium --workers=1

# testes de limite de idade
npx playwright test -g "@diagnostico" --project=chromium --headed
npx playwright test -g "@limite" --project=chromium --headed

# listar os testes que o Playwright enxerga
npx playwright test --list

# relatório HTML da última execução
npx playwright show-report
```

O teste lento do BDD11 (espera real de 15 minutos) só roda com a variável `RUN_SLOW`:

```powershell
$env:RUN_SLOW = "1"; npx playwright test -g "BDD11" --project=chromium
```

> Cada teste que conclui o fluxo (BDD01, BDD06, BDD08) **cria inscrições reais** na chamada configurada.
> Os nomes são aleatórios (ex.: "Carla Lima Souza"); apague-os pela lista de inscritos quando não precisar mais.

## Cenários automatizados

| ID | Cenário | Observação |
|---|---|---|
| BDD01 | Inscrição concluída com dados válidos | confere o nome na lista de inscritos |
| BDD02 | Inscrição em cada curso | **pendente** (o formulário não tem campo "Curso"; ver `BUGS.md`, OBS-04) |
| BDD03 | CPF em branco bloqueia o envio | |
| BDD04 | E-mail em formato inválido (4 exemplos) | |
| BDD05 | CPF inválido (111.111.111-11) | |
| BDD06 | CPF duplicado é bloqueado | |
| BDD07 | Nome com 151 caracteres | aceita "limitar OU alertar" até o PO decidir |
| BDD08 | Cliques repetidos em Salvar | **falha** por causa do BUG-02 |
| BDD09 | Candidato não acessa tela administrativa | precisa da URL administrativa real |
| BDD10 | Perfil Gestão vê o painel de inscritos | precisa de conta Gestão |
| BDD11 | Sessão expira após 15 min | lento; só com `RUN_SLOW=1` |
| BDD12 a 15 | Limite de idade mínima (18 anos) | BDD12 e BDD14 **falham** por causa do BUG-01 |
| `@diagnostico` | tabela de datas aceitas/recusadas | não falha; imprime o resultado |
| `@limite` | busca binária da data de corte | não falha; imprime o corte |

## Decisões técnicas

- **Page Object:** todos os locators ficam em `pages/`. Se o site mudar, só esses arquivos precisam de ajuste.
- **Selects em cascata:** estado → unidade → formação → horário são escolhidos em ordem, esperando as opções carregarem em cada etapa. O teste prefere as opções gravadas no codegen (Pernambuco, Aponti Pernambuco, Desenvolvedor Front End React, 001 - Segunda e Quarta) e usa a primeira opção se elas não existirem.
- **Foto aleatória:** a foto de perfil (obrigatória) é um PNG gerado em memória a cada execução (`utils/foto.ts`), enviado direto ao campo de arquivo.
- **Confirmar que salvou:** depois de **Salvar**, o teste espera o site sair da tela `/new` ou mostrar a mensagem de sucesso, e o BDD01 confere o nome gerado na lista. Se não salvar, o erro lista campos inválidos e salva um print em `evidencias/nao-salvou.png`.
- **Poucos testes em paralelo:** o padrão é 2 simultâneos (`WORKERS` ou `--workers=1` para mudar), porque o ambiente é compartilhado e lento.
- **Data de nascimento padrão:** `15/03/1980`, porque o site recusa nascidos depois de 01/10/1982 (BUG-01).

## Solução de problemas

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `No tests found` | pasta errada, filtro sem correspondência ou arquivo de teste faltando | confira com `npx playwright test --list`; use a etiqueta (`-g "@limite"`) em vez de texto com acento |
| `SyntaxError` ao rodar | arquivo cortado ao copiar/colar | rode `npx tsc --noEmit` e baixe o arquivo de novo |
| teste "skipped" | faltam credenciais no `.env` | confira se o `.env` está ao lado do `package.json` |
| login volta para `/users/sign_in` | senha errada no `.env` | confira o tamanho/valor da senha (sem aspas e sem espaço) |
| timeout em vários testes | muitos testes ao mesmo tempo no ambiente | rode com `--workers=1` |
| `A inscrição não foi salva` | campo inválido ou obrigatório | leia os campos listados no erro e `evidencias/nao-salvou.png` |

## Limites conhecidos

- BDD08: a UI não permite checar o banco de dados; o teste conta as requisições de envio e os registros na lista.
- BDD09: o log de auditoria não é visível pela interface.
- As mensagens de erro exatas do BDD ainda não foram conferidas uma a uma (algumas checagens são brandas).
