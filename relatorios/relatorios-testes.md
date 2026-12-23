# Relatórios de BUGS

**Data:** 23/12/2026
**Ambiente:** https://test-fap.softexpe.org.br (versão 2.21.0 tes), Node.js v26.13.1, Cucumber + Playwright
**Execução:** `npm test`
**Responsável** Dacyrrôse Melo

## Resumo

| Resultado | Quantidade | Cenários |
|---|---|---|
| Aprovados | 9 | CT-01, 02, 03, 05, 08, 11, 12, 16, 17 |
| Falharam | 4 | CT-06, 07, 18, 19 |
| Pulados (não testados) | 6 | CT-04, 09, 10, 13, 14, 15 |
| **Total** | **19** | |

**Nenhum defeito do sistema foi confirmado nesta execução.** As 4 falhas estão detalhadas abaixo.

Os cenários CT-03, 05, 08, 16 e 17, marcados com `@BUG-03`, passaram nesta execução.

## Falhas

### CT-06: Consultar histórico de frequência da turma

- **Bug encontrado:** não confirmado. A opção de histórico não foi encontrada na tela de chamada.
- **Resultado:** falhou em "o professor acessa o histórico de frequência da turma".
- **Evidência do Playwright:** `Timeout 10000ms exceeded`, aguardando link ou aba com o nome "Histórico".
- **Causa provável:** o teste espera uma tela que não existe com esse nome. "Log Frequência" é uma auditoria de leituras por QR Code. O "Relatório de Aulas e Frequências" é um candidato ainda não verificado.
- **Status:** pendente. A equipe precisa definir qual tela é o histórico.

### CT-07: Adicionar professor à turma como Gestor da Unidade

- **Bug encontrado:** não. O teste está incompleto.
- **Resultado:** falhou em "o professor deve ser associado à turma com sucesso".
- **Evidência do Playwright:** `Timeout 10000ms exceeded`, aguardando mensagem de sucesso. O único texto correspondente estava oculto.
- **Causa provável:** o teste abre a associação, mas não escolhe o professor nem salva.
- **Status:** pendente. Completar o teste e definir o professor de teste.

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
| CT-14 | `TURMA_VAZIA_ID` |
| CT-15 | `SESSAO_AULA_SEM_REGISTRO_ID` |

## Observações

- O sistema exige a disciplina e a marcação de todos os alunos para salvar a chamada.
- O CT-08 confirma apenas que há conteúdo sobre professor e a opção de associação. Não confere qual professor está associado.
- O CI não fornece credenciais aos testes, e o mock não acompanha o seletor de perfil atual. Os resultados acima são de execução local.