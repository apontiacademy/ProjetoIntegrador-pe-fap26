# Relatórios de BUGS

**Data:** 24/12/2026
**Ambiente:** https://test-fap.softexpe.org.br (versão 2.21.0 tes), Node.js v26.13.1, Cucumber + Playwright
**Execução:** `npm test`, seguido de execuções por cenário após correções nos testes e inclusão de dados no `.env`
**Responsável** Dacyrrôse Melo

## Resumo

| Resultado | Quantidade | Cenários |
|---|---|---|
| Aprovados | 16 | CT-01, 02, 03, 04, 05, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17 |
| Falharam | 3 | CT-06, 18, 19 |
| Pulados | 0 | |
| **Total** | **19** | |

O resultado reúne execuções parciais. Não foi feita uma execução completa única depois das correções.

**Nenhum defeito do sistema foi confirmado.** As 3 falhas estão detalhadas abaixo.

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

- **Bug encontrado:** não confirmado. A opção de histórico não foi encontrada na tela de chamada.
- **Resultado:** falhou em "o professor acessa o histórico de frequência da turma".
- **Evidência do Playwright:** `Timeout 10000ms exceeded`, aguardando link ou aba com o nome "Histórico".
- **Causa provável:** o teste espera uma tela que não existe com esse nome. "Log Frequência" é uma auditoria de leituras por QR Code. O "Relatório de Aulas e Frequências" e a lista de aulas da turma são candidatos ainda não verificados.
- **Status:** pendente. A equipe precisa definir qual tela é o histórico.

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

## Limitações

### Fluxo do usuário

- A chamada é aberta diretamente pela URL da aula. A navegação pela lista de aulas não é testada.
- O histórico (CT-06) e o cadastro de aulas (CT-18 e 19) não têm fluxo identificado.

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
- O CI não fornece credenciais aos testes e o mock não acompanha o seletor de perfil atual. Os resultados são de execução local.