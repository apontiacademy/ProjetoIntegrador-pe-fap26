# Relatórios de BUGS

**Data:** 26/12/2026 (execuções de 24/12; CT-18 e 19 corrigidos e executados em 26/12)
**Ambiente:** https://test-fap.softexpe.org.br (versão 2.21.0 tes), Node.js v26.13.1, Cucumber + Playwright
**Execução:** `npm test`, seguido de execuções por cenário após correções nos testes e inclusão de dados no `.env`
**Responsável** Dacyrrôse Melo

## Resumo

| Resultado | Quantidade | Cenários |
|---|---|---|
| Aprovados | 17 | CT-01, 02, 03, 04, 05, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18 |
| Falharam | 2 | CT-06, 19 |
| Pulados | 0 | |
| **Total** | **19** | |

O resultado reúne execuções parciais. Não foi feita uma execução completa única depois das correções.

**Foram encontrados 2 defeitos no sistema:** o histórico de frequência fica vazio mesmo com a chamada salva (CT-06), e o cadastro de aula aceita a data 01/01/1800 (CT-19).

## Cadastro de aulas

O CT-18 foi aprovado: a aula de 07/12/2026 foi criada na turma 1071 e apareceu na lista. A falha anterior era do teste, que procurava a opção no perfil Professor e não no Gestor da Unidade.

## Falhas corrigidas nos testes

| Cenário | Causa | Correção |
|---|---|---|
| CT-07 | O teste abria uma chamada sem turmas e não confirmava o vínculo | Procura uma chamada com turma, seleciona o professor e confirma |
| CT-07 (nova execução) | `PROFESSORES_TESTE` continha um nome de exemplo e não havia professor disponível | Lista atualizada; nomes não encontrados são ignorados |
| CT-08 | O teste abria uma chamada sem turmas | Procura uma chamada com turma |
| CT-15 | O sistema bloqueava o salvamento, mas o teste não reconhecia o texto da mensagem | Validação ajustada à mensagem exibida |

Os CT-04, 09, 10, 13 e 15 antes não eram testados por falta de dados no `.env`.

## Falhas

### CT-06: Consultar histórico de frequência da turma

- **Bug encontrado:** sim. O histórico não apresenta a frequência de uma chamada salva.
- **Severidade sugerida:** alta.
- **Perfil:** Professor (aula criada pelo Gestor da Unidade).
- **Passos para reproduzir:**
  1. Criar uma aula em 23/12/2026, das 09:00 às 12:00, na turma 1106 (23 estudantes).
  2. Abrir a ata, marcar a frequência dos estudantes e salvar.
  3. Abrir `/classes_and_attendances/1106`.
  4. Na aba "Frequências", selecionar "Dezembro".
- **Resultado esperado:** o histórico apresenta os estudantes e a frequência registrada.
- **Resultado obtido:** "Nenhuma frequência foi feita ainda para Dezembro/2026.", embora a aula apareça na aba "Aulas".
- **Verificação:** reproduzido manualmente, com o salvamento da ata confirmado pela testadora. A coluna "Finalizado" da aula não foi conferida.
- **Automação:** o CT-06 executou este caminho e reproduziu o defeito (26/12, `reports/ct06.html`).
- **Status:** aberto.

### CT-19: Impedir cadastro de aula com data inválida

- **Bug encontrado:** sim. O sistema aceita o cadastro de aula com data 01/01/1800.
- **Severidade sugerida:** média.
- **Perfil:** Gestor da Unidade.
- **Passos para reproduzir:**
  1. Abrir `/inscription_call_course_units/1071/class_sessions/new`.
  2. Selecionar a disciplina "Modulo 1".
  3. Informar a data 01/01/1800, início 14:00 e fim 17:00.
  4. Clicar em "Salvar".
- **Resultado esperado:** o sistema impede o cadastro e exibe uma mensagem de validação.
- **Resultado obtido:** exibe "Aula foi criado com sucesso." e a aula de 01/01/1800 aparece na lista da turma, com a ata "Atrasada".
- **Evidência:** captura de tela no relatório do Cucumber (`reports/aulas.html`).
- **Status:** aberto.

## Limitações

### Fluxo do usuário

- A chamada é aberta diretamente pela URL da aula. A navegação pela lista de aulas não é testada.
- O CT-06 depende de uma chamada salva previamente na turma 1106 e apenas verifica se o mês não está vazio; não confere os status de cada estudante.
- O cadastro de aulas é aberto diretamente pela URL.
- Cada execução do CT-18 e do CT-19 pode criar uma aula. As aulas de teste precisam ser removidas manualmente.

### Vínculo de professor

- Não foi encontrada opção de excluir o vínculo, apenas ativar e inativar.
- Cada execução aprovada do CT-07 consome um professor disponível. Sem professor livre, o cenário falha por falta de dados.

### Massa de dados e IDs

- Turmas, aulas, alunos e professores precisam existir antes da execução.
- Os IDs de turmas e aulas são informados manualmente no `.env` e valem apenas para este ambiente.
- Os testes gravam presença e falta na aula configurada, alterando o estado para as próximas execuções.
- O CT-15 exige uma aula sem marcações.

### Alcance das verificações

- CT-04, 09 e 10 comparam apenas a quantidade de alunos, informada a partir da própria tela. Não comprovam elegibilidade.
- CT-08 não confere qual professor está associado.
- CT-12 não tenta abrir a chamada de uma aula pela URL como Gestor.
- CT-13 também passaria com um ID inexistente.
- CT-14 não testa a tela de chamada da turma vazia.

### Ambiente de execução

- O sistema exige a disciplina e a marcação de todos os alunos para salvar a chamada.
- O CI depende do cadastro dos secrets no repositório, e o mock não acompanha o seletor de perfil atual. Os resultados são de execução local.