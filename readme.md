# Equipe 02 - Frequência

Testes automatizados da funcionalidade de **frequência** da plataforma FAP Moodle, desenvolvidos no Projeto Integrador da APONTI Academy.

## Equipe

- Maria Vitória
- Victor Vieira
- Dacyrrôse Melo
- Gabriel Vieira
- Jonathan Mendes

## O que está sendo feito

Os cenários são escritos em Gherkin (em português) e executados com Cucumber. O Playwright abre o navegador no ambiente de testes e repete as ações de um usuário: fazer login, escolher o perfil, abrir a chamada, marcar presença e falta, salvar e conferir o resultado.

São usados dois perfis: **Professor** e **Gestor da Unidade**.

## Situação atual (24/12/2026)

| Funcionalidade | Cenários | Situação |
|---|---|---|
| Login | CT-01, 02 | Aprovados |
| Turmas e permissões | CT-03, 11, 12 | Aprovados |
| Lista de estudantes de turma vazia | CT-14 | Aprovado |
| Detalhes da turma (Gestor) | CT-08 | Aprovado |
| Registrar, salvar, manter e editar frequência | CT-05, 16, 17 | Aprovados |
| Histórico de frequência | CT-06 | Falhou: tela não identificada |
| Associar professor à turma | CT-07 | Aprovado |
| Cadastro de aulas | CT-18, 19 | Falharam: função não encontrada no perfil Professor |
| Lista de alunos, permissões e validação | CT-04, 09, 10, 13, 15 | Não testados: faltam dados no `.env` |

Os detalhes estão em [relatorios/relatorios-testes.md](relatorios/relatorios-testes.md).

## Tecnologias

| Tecnologia | Utilização |
|---|---|
| Gherkin | Escrita dos cenários |
| Cucumber | Organização e execução dos cenários (BDD) |
| Playwright | Automação do navegador |
| TypeScript | Código da automação |

## Estrutura

    features/          Cenários em Gherkin, separados por funcionalidade
    src/
      data/            Configuração lida do .env
      pages/           Page Objects: seletores e ações de cada tela
      steps/           Implementação dos passos
      support/         Navegador, Hooks, World e mock
    relatorios/        Resultados dos testes
    cucumber.js        Configuração do Cucumber

## Como executar

Pré-requisitos: Node.js, npm, Git e um usuário de teste com os dois perfis.

    git clone -b Frequência https://github.com/apontiacademy/ProjetoIntegrador-pe-fap26.git
    cd ProjetoIntegrador-pe-fap26
    npm install
    npx playwright install chromium

Copie `.env.example` para `.env` e preencha:

| Variável | O que informar |
|---|---|
| `BASE_URL` | Endereço do ambiente de testes |
| `FAP_EMAIL`, `FAP_SENHA` | Credenciais do usuário de teste |
| `TURMA_VALIDA_ID` | Turma vinculada ao professor |
| `SESSAO_AULA_VINCULADA_ID` | Sessão de aula dessa turma, usada para gravar a frequência |
| `SESSAO_AULA_SEM_REGISTRO_ID` | Sessão sem chamada salva (CT-15) |
| `SESSAO_AULA_NAO_VINCULADA_ID` | Sessão de outro professor (CT-13) |
| `TURMA_VAZIA_ID` | ID de uma turma sem estudantes (CT-14) |
| `TOTAL_ALUNOS_TURMA` | Total de alunos esperado (CT-04, 09, 10) |
| `PROFESSORES_TESTE` | Opcional. Nomes ou e-mails separados por vírgula; o CT-07 vincula o primeiro que não estiver na turma |

O ID da sessão é o número da URL `/class_sessions/ID/attendance_record`. Cenários sem os dados opcionais são pulados.

Comandos:

    npm test                             # todos os cenários
    npm run test:smoke                   # cenários principais
    npx cucumber-js --tags "@CT-05"      # um cenário específico
    npm run test:dry                     # confere os passos sem executar

## Cuidados

- Os testes **gravam dados de verdade**. Use apenas turmas e sessões de teste.
- Cada execução aprovada do CT-07 vincula um professor. Não foi encontrada opção de excluir o vínculo, apenas ativar e inativar.
- Para salvar, o teste escolhe a primeira disciplina e marca como presentes os alunos sem marcação.
- Não envie ao repositório o `.env`, senhas ou prints com dados pessoais.

## Limitações conhecidas

- O CI do GitHub Actions não fornece credenciais aos testes.
- O mock (`USE_MOCK=true`) não acompanha o seletor de perfil atual.