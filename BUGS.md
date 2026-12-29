# Relatório de bugs e observações — Fluxo de Inscrição (Grupo 05)

- **Sistema testado:** https://test-fap.softexpe.org.br (ambiente de testes)
- **Fluxo:** Chamadas de Inscrição → Nova Inscrição (`/inscription_calls/<id>/inscriptions/new`)
- **Perfil usado:** Admin
- **Navegador:** Chromium (Playwright)
- **Período dos testes:** dezembro de 2026
- **Chamadas usadas:** 212 (BUG-01) e 216 (BUG-02 e BUG-03)

> Os bugs abaixo foram **reproduzidos por testes automatizados** (nome do teste em cada item).
> Itens marcados como *hipótese* ou *a confirmar* ainda precisam de validação manual ou do time de desenvolvimento.

## Resumo

| ID | Título | Gravidade | Status | Teste que reproduz |
|---|---|---|---|---|
| BUG-01 | Idade mínima calculada com data de referência fixa (01/10/2000) | Alta | Confirmado | `DIAGNÓSTICO`, `LIMITE`, BDD12, BDD14 |
| BUG-02 | Botão "Salvar" não é desabilitado após o 1º clique (3 envios) | Baixa a média | Confirmado no teste; confirmar à mão | BDD08 |
| BUG-03 | Mensagem de sucesso com erro de concordância e diferente do BDD | Baixa | Confirmado | BDD08 (saída do erro) |

---

## BUG-01 — Idade mínima calculada com data de referência fixa (01/10/2000)

- **Gravidade:** Alta (bloqueia a inscrição da maioria dos candidatos reais)
- **Onde:** Chamada 212 → Nova Inscrição → campo **Data de Nascimento**
- **Passos para reproduzir:**
  1. Abrir o formulário "Nova Inscrição" da chamada 212.
  2. Digitar uma data de nascimento posterior a 01/10/1982, por exemplo `27/01/1990`.
  3. Sair do campo (Tab).
- **Resultado esperado:** aceitar quem tem 18 anos ou mais na data atual. Em 16/12/2026, isso é qualquer nascimento até 16/12/2008.
- **Resultado obtido:** aparece "Para participar da seleção o candidato deve ter idade mínima de 18 anos". O site aceita até **01/10/1982** e recusa a partir de **02/10/1982**, o que equivale a medir a idade em **01/10/2000**.
- **Dados do diagnóstico (nascimento → resultado):**

  | Nascimento | Resultado |
  |---|---|
  | 15/03/1975, 15/03/1980, 15/06/1981, 31/12/1981, 01/01/1982, 15/06/1982 | aceita |
  | 15/03/1985, 27/01/1990, 15/03/2000, 15/03/2005 | RECUSA |
  | 16/12/2008 (faz 18 anos na data do teste) | RECUSA |

  Teste de limite (busca binária): último aceito `01/10/1982`, primeiro recusado `02/10/1982`.
- **Evidências:** print do aviso na tela; saída dos testes `@diagnostico` e `@limite`.
- **Hipótese (não confirmada):** a regra usa uma data de referência fixa em vez da data atual, ou a chamada 212 está configurada com uma data errada. Não foi possível ver o código do sistema. Vale comparar com outra chamada.
- **Impacto:** quem nasceu depois de 01/10/1982 não consegue concluir a inscrição nessa chamada.
- **Testes relacionados:** BDD12 (18 anos hoje) e BDD14 (36 anos) falham enquanto o bug existir. BDD13 (17 anos e 364 dias) e BDD15 (10 anos) passam, porque recusar menor de idade ainda funciona.

---

## BUG-02 — Botão "Salvar" não é desabilitado após o primeiro clique

- **Gravidade:** Baixa a média
- **Onde:** Chamada 216 → Nova Inscrição → botão **Salvar**
- **Passos para reproduzir:**
  1. Preencher o formulário com dados válidos.
  2. Clicar em **Salvar** três vezes, rapidamente.
- **Resultado esperado (BDD08):** o botão fica desabilitado no primeiro clique e apenas **1** requisição é enviada.
- **Resultado obtido:** **3** requisições `POST /inscription_calls/216/inscriptions` saem. A lista final tem **1** registro, então o servidor barrou as repetições.
- **Evidência:** saída do teste: `Requisições de envio: 3 | Registros na lista: 1` (repetida em duas execuções).
- **Hipótese (não confirmada):** as repetições são barradas pela regra de CPF único (o segundo envio de um CPF repetido volta com HTTP 200 e não salva, como visto no BDD06). Se for só isso, não há proteção contra duplo envio que não dependa do CPF.
- **A confirmar:** o teste dispara os cliques por código, mais rápido que uma pessoa. Repetir à mão, observando a aba Network do navegador.
- **Impacto:** carga desnecessária no servidor e usuário sem indicação de que o envio está em andamento. Não houve duplicata de registro.

---

## BUG-03 — Mensagem de sucesso diferente do BDD e com erro de concordância

- **Gravidade:** Baixa (texto)
- **Onde:** depois de salvar uma inscrição com sucesso
- **Resultado esperado (BDD01):** "Inscrição realizada com sucesso!"
- **Resultado obtido:** "Inscrição foi criado com sucesso." (concordância incorreta: "criada") e texto diferente do especificado.
- **Evidência:** aviso capturado pelo teste BDD08 na tela após o salvamento.
- **Observação:** pode ser o BDD que está desatualizado, e não o sistema. Confirmar com o PO qual é o texto correto.

---

## Observações e pontos a confirmar (ainda não são bugs)

| # | Observação | O que fazer |
|---|---|---|
| OBS-01 | **Cidade preenchida errada pelo teste:** em uma execução a cidade ficou "Acrelândia" com estado Pernambuco. A causa foi o teste escolher a 1ª opção antes de a busca do CEP terminar (já corrigido no teste). Não se sabe se a cidade deveria ser preenchida automaticamente pela busca do CEP. | Conferir à mão se a busca do CEP preenche a cidade. |
| OBS-02 | **Foto de perfil é obrigatória** na chamada 212 (aviso "Este campo é obrigatório" quando não enviada). | Confirmar a regra com o PO e se vale para todas as chamadas. |
| OBS-03 | **Redirecionamento após salvar:** o BDD01 fala em "tela de confirmação do comprovante", mas o sistema volta para a lista de inscrições. | Confirmar com o PO. |
| OBS-04 | **BDD02 (inscrição em cada curso):** o formulário não tem um campo "Curso"; tem estado, unidade de treinamento, formação e horário. O status "Pendente de Aprovação" do BDD também não foi verificado. | Atualizar o BDD com o PO. |
| OBS-05 | **BDD07 (nome com 151 caracteres):** o BDD aceita "limitar OU alertar". O teste passa com qualquer um dos dois. | O PO deve definir um comportamento único. |
| OBS-06 | **CPF vazio e CPF inválido** são bloqueados pelo navegador, sem envio ao servidor (BDD03 e BDD05). O BDD06 (CPF duplicado) é recusado pelo servidor (HTTP 200 em vez de 302). As mensagens exatas do BDD não foram conferidas uma a uma. | Conferir os textos à mão. |
| OBS-07 | **Desempenho:** com 8 testes ao mesmo tempo no mesmo ambiente, houve lentidão (login, busca de CEP e carregamento do formulário passaram de 30 a 90 segundos). | Rodar com poucos testes simultâneos; avaliar com o time se o ambiente suporta a carga. |

## Cenários ainda não cobertos

- **BDD09 e BDD10 (permissões):** falta confirmar a URL administrativa real e ter uma conta do perfil Gestão.
- **BDD11 (sessão expira em 15 min):** teste lento, só roda com `RUN_SLOW=1`; ainda não executado.
- **BDD02:** depende da atualização do BDD (OBS-04).
