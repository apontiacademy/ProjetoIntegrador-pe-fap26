# Relatórios de BUGS

**Data:** 24/12/2026
**Ambiente:** https://test-fap.softexpe.org.br (versão 2.21.0 tes), Node.js v26.13.1, Cucumber + Playwright
**Execução:** `npm test`
**Responsável** Dacyrrôse Melo

## Resumo

| Resultado | Quantidade | Cenários |
|---|---|---|
| Aprovados | 9 | CT-01, 02, 03, 05, 11, 12, 14, 16, 17 |
| Falharam | 5 | CT-06, 07, 08, 18, 19 |
| Pulados (não testados) | 5 | CT-04, 09, 10, 13, 15 |
| **Total** | **19** | |

**Nenhum defeito do sistema foi confirmado nesta execução.** As 5 falhas estão detalhadas abaixo.

Os cenários CT-03, 05, 14, 16 e 17, marcados com `@BUG-03`, passaram nesta execução.

O CT-14 foi ajustado para consultar a lista de estudantes de uma turma vazia. A tela de chamada dessa turma não foi testada.

## Falhas

### CT-06: Consultar histórico de frequência da turma

- **Bug encontrado:** não confirmado. A opção de histórico não foi encontrada na tela de chamada.
- **Resultado:** falhou em "o professor acessa o histórico de frequência da turma".
- **Evidência do Playwright:** `Timeout 10000ms exceeded`, aguardando link ou aba com o nome "Histórico".
- **Causa provável:** o teste espera uma tela que não existe com esse nome. "Log Frequência" é uma auditoria de leituras por QR Code. O "Relatório de Aulas e Frequências" é um candidato ainda não verificado.
- **Status:** pendente. A equipe precisa definir qual tela é o histórico.

### CT-07 e CT-08: Associar professor e ver detalhes da turma (Gestor da Unidade)

- **Bug encontrado:** não confirmado.
- **Resultado:** os dois falharam ao abrir a turma, antes das verificações. O CT-08 havia passado em 23/12.
- **Evidência do Playwright:** `Timeout 10000ms exceeded`, aguardando o link "Visualizar" de `/inscription_call_course_units/`.
- **Causa provável:** ainda não identificada. É preciso conferir a captura de tela da falha.
- **Status:** pendente. No CT-07, além disso, o teste ainda não escolhe o professor nem salva.

### CT-18: Adicionar nova aula com data válida

- **Bug encontrado:** não confirmado.
- **Resultado:** falhou em "o professor adiciona uma nova aula informando uma data válida".
- **Evidência do Playwright:** `Timeout 10000ms exceeded`, aguardando botão "Adicionar Aula", "Nova Aula" ou "Nova Sessão".
- **Causa provável:** o perfil Professor não tem essa opção nas telas de chamada e de Aulas verificadas.
- **Status:** bloqueado. Confirmar qual perfil cria aulas e se o professor deveria poder.

### CT-19: Impedir cadastro de aula com data inválida

- **Bug encontrado:** não confirmado.
- **Resultado:** falhou em "o professor adiciona uma nova aula informando uma data inválida". A validação da data não chegou a ser testada.
- **Evidência do Playwright:** mesma do CT-18.
- **Causa provável:** mesma do CT-18.
- **Status:** bloqueado, depende do CT-18.

## Cenários não testados

| Cenário | Variável ausente no `.env` |
|---|---|
| CT-04, 09, 10 | `TOTAL_ALUNOS_TURMA` |
| CT-13 | `SESSAO_AULA_NAO_VINCULADA_ID` |
| CT-15 | `SESSAO_AULA_SEM_REGISTRO_ID` |

## Observações

- O sistema exige a disciplina e a marcação de todos os alunos para salvar a chamada.
- O CT-08, quando executa até o fim, confirma apenas que há conteúdo sobre professor e a opção de associação. Não confere qual professor está associado.
- O CI não fornece credenciais aos testes, e o mock não acompanha o seletor de perfil atual. Os resultados acima são de execução local.