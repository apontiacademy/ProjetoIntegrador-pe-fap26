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

## Situação atual (26/12/2026)

**17 cenários aprovados e 2 com falha**, de um total de 19. O resultado reúne execuções parciais.

| Funcionalidade | Cenários | Situação |
|---|---|---|
| Login | CT-01, 02 | Aprovados |
| Turmas e permissões | CT-03, 11, 12, 13 | Aprovados |
| Lista de estudantes | CT-04, 09, 10, 14 | Aprovados |
| Detalhes da turma e associação de professor (Gestor) | CT-07, 08 | Aprovados |
| Registrar, validar, manter e editar frequência | CT-05, 15, 16, 17 | Aprovados |
| Histórico de frequência | CT-06 | Falhou: defeito, histórico vazio com chamada salva |
| Cadastro de aula com data válida (Gestor) | CT-18 | Aprovado |
| Cadastro de aula com data inválida (Gestor) | CT-19 | Falhou: defeito, o sistema aceita 01/01/1800 |

Os detalhes estão em [relatorios/relatorios-testes.md](relatorios/relatorios-testes.md).

## Fluxo do usuário nos testes

**Professor:** login → seleciona o perfil Professor → abre a chamada de uma aula da turma → escolhe a disciplina → marca presença ou falta de todos os alunos → salva → reabre a chamada e confere os registros.

**Histórico (Professor):** login → seleciona o perfil → Relatório de Aulas e Frequências (`TURMA_HISTORICO_ID`) → Frequências → mês da aula.

**Cadastro de aulas (Gestor da Unidade):** login → seleciona o perfil → abre o formulário Nova Aula pela URL (`TURMA_AULAS_ID`) → escolhe a disciplina, a data e o horário → Salvar.

**Gestor da Unidade:** login → seleciona o perfil → Chamadas de Inscrição → abre uma chamada com turma → abre os detalhes da turma → Adicionar Professor(a) → busca o professor → Confirmar Vínculo.

Nos cenários de chamada, o teste abre a aula diretamente pela URL (`SESSAO_AULA_VINCULADA_ID`), sem navegar pela lista de aulas.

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

## Massa de dados

Os testes dependem de dados que já precisam existir no ambiente. Eles não criam turmas, aulas, alunos ou professores.

| Dado | Exigência | Como obter |
|---|---|---|
| Usuário de teste | Perfis Professor e Gestor da Unidade | Solicitar à equipe |
| `TURMA_VALIDA_ID` | Turma do professor, com pelo menos 2 alunos | Número da turma na URL |
| `SESSAO_AULA_VINCULADA_ID` | Aula dessa turma; será alterada pelos testes | URL da chamada |
| `SESSAO_AULA_SEM_REGISTRO_ID` | Aula sem nenhum aluno marcado | URL da chamada |
| `SESSAO_AULA_NAO_VINCULADA_ID` | Aula existente de turma de outro professor | Perfil Gestor ou equipe |
| `TURMA_VAZIA_ID` | Turma sem estudantes | Número da turma na URL |
| `TOTAL_ALUNOS_TURMA` | Total em "Estudantes Aptos" | Contagem na tela de chamada |
| `PROFESSORES_TESTE` | Professores ainda não vinculados à turma do CT-07 | Busca em Adicionar Professor(a) |

Os IDs valem só para o ambiente em que foram obtidos. Se o banco de testes for recriado ou os dados mudarem, atualize o `.env`.

## Cuidados

- Os testes **gravam dados de verdade**. Use apenas turmas e aulas de teste.
- Cada execução aprovada do CT-07 vincula um professor. Não foi encontrada opção de excluir o vínculo, apenas ativar e inativar. A lista de professores disponíveis se esgota.
- Para rodar sem consumir um professor: `npx cucumber-js --tags "not @CT-07"`.
- Para salvar, o teste escolhe a primeira disciplina (se não houver uma) e marca como presentes os alunos sem marcação.
- Não salve a aula usada no CT-15: ela deixa de servir ao cenário.
- Não envie ao repositório o `.env`, senhas ou prints com dados pessoais.

## Limitações conhecidas

- CT-06, 18 e 19 dependem de a equipe definir onde ficam o histórico e o cadastro de aulas.
- CT-04, 09 e 10 comparam apenas a quantidade de alunos. Não conferem nomes nem elegibilidade.
- CT-08 confirma que há conteúdo sobre professor e a opção de associação, sem conferir quem está associado.
- CT-12 verifica que não há botão de salvar na lista de chamadas de inscrição. Não tenta abrir a chamada de uma aula pela URL.
- CT-13 aceita redirecionamento ou "não encontrada" como bloqueio. Um ID inexistente também passaria.
- CT-14 consulta a lista de estudantes, não a tela de chamada da turma vazia.
- Algumas marcações `@bloqueado` e `@BUG-03` dos arquivos `.feature` estão desatualizadas.
- O CI do GitHub Actions não fornece credenciais aos testes.
- O mock (`USE_MOCK=true`) não acompanha o seletor de perfil atual.