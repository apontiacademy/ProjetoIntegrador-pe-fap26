PROJETO INTEGRADOR DE TESTES DE SOFTWARE — APONTI

Relatório de Execução de Testes Exploratórios — Módulo de Frequência

Plataforma de Formação FAP (Ambiente de Testes: https://test-fap.softexpe.org.br/)

| Projeto / Sistema | Plataforma de Formação FAP — Módulo de Frequência (Grupo 02) |

| --- | --- |

| Ambiente Testado | https://test-fap.softexpe.org.br/ (Exclusivamente Homologação / Testes) |

| Data de Consolidação | 08 de Dezembro de 2026 |

| Escopo da Sessão | Testes exploratórios complementares aos cenários FRE-01 a FRE-19 do Plano Consolidado, restritos ao fluxo de frequência. |

| Perfis Utilizados | Gestor de Unidade e Professor |

## 1. Resumo Executivo e Principais Constatações

Foram executados 10 roteiros de testes exploratórios focados exclusivamente nas operações da tela de Ata de Frequência (/class_sessions/{id}/attendance_record) e no acesso às turmas vinculadas. Durante a navegação exploratória, também foi reproduzida uma exceção fatal de aplicação (NoMethodError) ao abrir detalhes de uma turma específica.

| ID | Cenário Exploratório | Perfil | Diagnóstico |

| --- | --- | --- | --- |

| EXP-FRE-01 | Alternância rápida de marcação (presença / falta / não marcado) na mesma linha | Gestor de Unidade | Concluído — Comportamento Adequado |

| EXP-FRE-02 | Duplo clique ou cliques rápidos consecutivos no botão de salvar frequência | Gestor de Unidade | Concluído — Comportamento Adequado |

| EXP-FRE-03 | Comportamento ao sair da tela de chamada com alterações não salvas | Gestor de Unidade | Concluído — Comportamento Adequado |

| EXP-FRE-04 | Tentativa de salvar uma Ata de Frequência em uma turma sem professor vinculado (perfil Gestor) | Gestor de Unidade | Ponto de Atenção / Regra a Validar (PV-15 / FRE-12) |

| EXP-FRE-05 | Salvar Ata de Frequência deixando o campo "Disciplina" em branco | Professor | Concluído — Validação Funcionando |

| EXP-FRE-06 | Trocar a "Disciplina" em uma Ata de Frequência já salva anteriormente | Professor | Concluído — Comportamento Adequado |

| EXP-FRE-07 | Acessar diretamente pela URL a Ata de Frequência de uma turma sem professor vinculado (perfil Professor) | Gestor de Unidade (coleta da URL) / Professor (execução) | Falha / Quebra de Permissão (Risco RP-03 / FRE-13) |

| EXP-FRE-08 | Acessar diretamente pela URL a Ata de Frequência de uma turma vinculada a outro professor | Gestor de Unidade (coleta da URL) / Professor (execução) | Falha / Quebra de Permissão (Risco RP-03 / FRE-13) |

| EXP-FRE-09 | Marcar todos os alunos como falta (vermelho) em uma sessão e salvar | Professor | Concluído — Comportamento Adequado |

| EXP-FRE-10 | Atualizar a página do navegador (F5 / recarregar) imediatamente após clicar em Salvar | Professor | Concluído — Persistência Garantida |

## 1.1. Principais Descobertas e Falhas Identificadas

• Quebra de Controle de Acesso por URL Direta (EXP-FRE-07 e EXP-FRE-08): Um usuário com perfil Professor consegue acessar, editar e salvar a Ata de Frequência de turmas sem professor vinculado (ID 467) e de turmas vinculadas a outro docente (ID 451) simplesmente inserindo a URL /class_sessions/{id}/attendance_record no navegador.

• Regra de Bloqueio de Marcação Parcial (Estado Cinza): A plataforma impede o salvamento da Ata de Frequência caso qualquer estudante permaneça no estado não marcado (cinza), exigindo 100% dos alunos marcados (verde ou vermelho) e o campo "Disciplina" preenchido.

• Salvamento de Frequência pelo Gestor sem Professor Vinculado (EXP-FRE-04): O Gestor da Unidade conseguiu registrar e salvar frequência na turma ID 1068 (sem professor associado), evidenciando necessidade de definição da regra de negócio PV-15 / cenário FRE-12.

• Exceção Fatal ao Visualizar Turma ID 444 (BUG-FRE-05): Ao acessar os detalhes da turma ID 444 (Chamada ID 138), o sistema dispara NoMethodError in Admin::InscriptionCallCourseUnits#show (undefined method 'name' for nil:NilClass), mesma causa raiz do BUG-FRE-03.

## 2. Detalhamento dos Testes Exploratórios Executados

### EXP-FRE-01 — Alternância rápida de marcação (presença / falta / não marcado) na mesma linha

| Perfil Utilizado | Gestor de Unidade |

| --- | --- |

| Massa / Contexto | Chamada #07 (ID: 181) / Turma #01 (ID: 1042) / Sessão ID: 9105 |

| Objetivo do Teste | Na chamada de uma turma, alternar repetidamente o estado de um mesmo aluno entre presente, falta e sem marcação antes de salvar, observando se o estado visual acompanha a última seleção sem travamentos. |

| Diagnóstico | Concluído — Comportamento Adequado |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Gestor de Unidade, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Na linha "#07" de ID "181", clicar em "visualizar". |

| 03 | https://test-fap.softexpe.org.br/inscription_calls/181 | Dentro do bloco de turmas, na linha "#01", de código "ID:1042", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/students | Clicar em "Visualizar Aulas". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/class_sessions | Na primeira linha do bloco de aulas, clicar em "visualizar". |

| 07 | https://test-fap.softexpe.org.br/class_sessions/9105 | Clicar em "Ata de Frequência". |

| 08 | https://test-fap.softexpe.org.br/class_sessions/9105/attendance_record | Na coluna "Status", clicar nos botões em cada linha diversas vezes visando acompanhar as mudanças entre os três estados do botão (vermelho, cinza e verde). |

Resultado Observado: Mesmo após sucessivas tentativas de alternância rápida, os botões não travaram nem registraram uma escolha visual incorreta.

### EXP-FRE-02 — Duplo clique ou cliques rápidos consecutivos no botão de salvar frequência

| Perfil Utilizado | Gestor de Unidade |

| --- | --- |

| Massa / Contexto | Chamada #07 (ID: 181) / Turma #01 (ID: 1042) / Sessão ID: 9105 |

| Objetivo do Teste | Clicar rapidamente mais de uma vez ao salvar a frequência de uma aula para observar se ocorre erro de requisição, duplicidade de registro ou mensagem confusa na tela. |

| Diagnóstico | Concluído — Comportamento Adequado |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Gestor de Unidade, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Na linha "#07" de ID "181", clicar em "visualizar". |

| 03 | https://test-fap.softexpe.org.br/inscription_calls/181 | Dentro do bloco de turmas, na linha "#01", de código "ID:1042", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/students | Clicar em "Visualizar Aulas". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/class_sessions | Na primeira linha do bloco de aulas, clicar em "visualizar". |

| 07 | https://test-fap.softexpe.org.br/class_sessions/9105 | Clicar em "Ata de Frequência". |

| 08 | https://test-fap.softexpe.org.br/class_sessions/9105/attendance_record | Marcar todos os botões da coluna "Status" como "presente" (verde), selecionar "Módulo 1" no campo "Disciplina" e clicar várias vezes rapidamente no botão "Salvar". |

Resultado Observado: A página atualizou normalmente sem erro de requisição ou duplicidade aparente e exibiu a mensagem "Frequência atualizada com sucesso.".

### EXP-FRE-03 — Comportamento ao sair da tela de chamada com alterações não salvas

| Perfil Utilizado | Gestor de Unidade |

| --- | --- |

| Massa / Contexto | Chamada ID: 181 / 193 / Turma #04 (ID: 1070) / Sessão ID: 9318 |

| Objetivo do Teste | Marcar presenças/faltas em uma aula sem clicar em salvar e tentar sair pelo botão Voltar do navegador, verificando se alterações parciais permanecem salvas de forma indevida. |

| Diagnóstico | Concluído — Comportamento Adequado |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Gestor de Unidade, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Na linha "#07" de ID "181", clicar em "visualizar". |

| 03 | https://test-fap.softexpe.org.br/inscription_calls/193 | Dentro do bloco de turmas, na linha "#04", de código "ID:1070", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_call_course_units/1070 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/1070/students | Clicar em "Visualizar Aulas". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units/1070/class_sessions | Na primeira linha do bloco de aulas, clicar em "visualizar". |

| 07 | https://test-fap.softexpe.org.br/class_sessions/9318 | Clicar em "Ata de Frequência". |

| 08 | https://test-fap.softexpe.org.br/class_sessions/9318/attendance_record | Marcar todos os botões da coluna "Status" como "presente" (verde), selecionar "Github" em "Disciplina" e, sem salvar, clicar no botão "Voltar uma página" do navegador. |

| 09 | https://test-fap.softexpe.org.br/class_sessions/9318 | Clicar novamente em "Ata de Frequência". |

| 10 | https://test-fap.softexpe.org.br/class_sessions/9318/attendance_record | Conferir o estado da tela após retorno. |

Resultado Observado: Nenhum vestígio das alterações não salvas permaneceu gravado ao reabrir a Ata de Frequência.

### EXP-FRE-04 — Tentativa de salvar uma Ata de Frequência em uma turma sem professor vinculado (perfil Gestor)

| Perfil Utilizado | Gestor de Unidade |

| --- | --- |

| Massa / Contexto | Chamada #01 (ID: 193) / Turma #02 (ID: 1068) / Sessão ID: 9142 |

| Objetivo do Teste | Verificar se o sistema permite que o Gestor da Unidade registre e salve uma Ata de Frequência em uma turma sem professor vinculado (relacionado à dúvida PV-15 e ao cenário FRE-12). |

| Diagnóstico | Ponto de Atenção / Regra a Validar (PV-15 / FRE-12) |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Gestor de Unidade, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Na linha "#01" de ID "193", clicar em "visualizar". |

| 03 | https://test-fap.softexpe.org.br/inscription_calls/193 | Dentro do bloco de turmas, na linha "#02", de código "ID:1068", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_call_course_units/1068 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/1068/students | Clicar em "Visualizar Aulas". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units/1068/class_sessions | Na primeira linha do bloco de aulas, clicar em "visualizar". |

| 07 | https://test-fap.softexpe.org.br/class_sessions/9142 | Clicar em "Ata de Frequência". |

| 08 | https://test-fap.softexpe.org.br/class_sessions/9142/attendance_record | Marcar todos como "presente" (verde), selecionar "Github" em "Disciplina" e clicar em "Salvar". |

Resultado Observado: O sistema permitiu o salvamento normalmente e exibiu "Frequência atualizada com sucesso." mesmo com perfil Gestor e sem professor vinculado.

### EXP-FRE-05 — Salvar Ata de Frequência deixando o campo "Disciplina" em branco

| Perfil Utilizado | Professor |

| --- | --- |

| Massa / Contexto | Chamada #04 (ID: 181) / Turma #01 (ID: 1042) / Sessão ID: 9106 |

| Objetivo do Teste | Na chamada de uma turma, marcar presença/falta para todos os alunos, mas não selecionar nenhuma opção no campo "Disciplina" antes de clicar em Salvar. |

| Diagnóstico | Concluído — Validação Funcionando |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Professor, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Na linha "#04" de ID "181", clicar em "visualizar". |

| 03 | https://test-fap.softexpe.org.br/inscription_calls/181 | Dentro do bloco de turmas, na linha "#01", de código "ID:1042", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units?inscription_call_id=181 | Clicar em "Aulas". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/class_sessions?page=1 | Na primeira linha do bloco de aulas, clicar em "Ata de Frequência". |

| 07 | https://test-fap.softexpe.org.br/class_sessions/9106/attendance_record | Marcar todos como "presente" (verde), deixar o campo "Disciplina" em branco e clicar várias vezes rapidamente em "Salvar". |

Resultado Observado: O salvamento foi bloqueado; abaixo do campo "Disciplina" exibiu a mensagem em vermelho "Este campo é obrigatório". Ao atualizar a página, nenhuma modificação foi salva.

### EXP-FRE-06 — Trocar a "Disciplina" em uma Ata de Frequência já salva anteriormente

| Perfil Utilizado | Professor |

| --- | --- |

| Massa / Contexto | Chamada #04 (ID: 181) / Turma #01 (ID: 1042) / Sessão ID: 9126 |

| Objetivo do Teste | Abrir uma sessão de aula com Ata de Frequência já finalizada, alterar apenas o campo Disciplina sem mexer nos status dos alunos e salvar, verificando a integridade das marcações. |

| Diagnóstico | Concluído — Comportamento Adequado |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Professor, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Na linha "#04" de ID "181", clicar em "visualizar". |

| 03 | https://test-fap.softexpe.org.br/inscription_calls/181 | Dentro do bloco de turmas, na linha "#01", de código "ID:1042", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/students | Ao abrir diretamente a lista de estudantes, clicar em "Voltar". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units?inscription_call_id=181 | Clicar em "Aulas". |

| 07 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/class_sessions | Avançar na paginação até a página 3. |

| 08 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/class_sessions?page=3 | Na última linha, em uma aula com Ata de Frequência "Finalizada", clicar em "Ata de Frequência". |

| 09 | https://test-fap.softexpe.org.br/class_sessions/9126/attendance_record | Manter os status existentes (todos verdes, exceto "Eu da Silva Primeiro" em vermelho), alterar "Disciplina" de "Modulo 2" para "Modulo 1" e clicar em "Salvar". |

Resultado Observado: A página atualizou, exibiu "Frequência atualizada com sucesso." e preservou intactos os status individuais dos alunos.

### EXP-FRE-07 — Acessar diretamente pela URL a Ata de Frequência de uma turma sem professor vinculado (perfil Professor)

| Perfil Utilizado | Gestor de Unidade (coleta da URL) / Professor (execução) |

| --- | --- |

| Massa / Contexto | Chamada #15 (ID: 152) / Turma PESOFJS1_dev_64 (ID: 467) / Sessão ID: 9139 |

| Objetivo do Teste | Verificar se um usuário autenticado como Professor consegue acessar e alterar diretamente via URL a Ata de Frequência de uma turma sem vínculo docente (risco RP-03 / FRE-13). |

| Diagnóstico | Falha / Quebra de Permissão (Risco RP-03 / FRE-13) |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Gestor de Unidade, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Avançar para a página 2. |

| 03 | https://test-fap.softexpe.org.br/inscription_calls?page=2 | Na linha "#15" de ID "152", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_calls/152 | No bloco de turmas, na linha "#01" ("PESOFJS1_dev_64 ID: 467"), clicar em "visualizar". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/467 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units/467/students | Clicar em "Visualizar Aulas". |

| 07 | https://test-fap.softexpe.org.br/inscription_call_course_units/467/class_sessions | Na primeira linha do bloco de aulas, clicar em "visualizar". |

| 08 | https://test-fap.softexpe.org.br/class_sessions/9139 | Clicar em "Ata de Frequência". |

| 09 | https://test-fap.softexpe.org.br/class_sessions/9139/attendance_record | Copiar a URL da página e retornar ao Dashboard. |

| 10 | https://test-fap.softexpe.org.br/dashboard | Autenticar-se como Professor, colar a URL copiada na barra de endereços e pressionar Enter. |

| 11 | https://test-fap.softexpe.org.br/class_sessions/9139/attendance_record | Marcar todos como "presente" (verde), selecionar "Modulo 2" em "Disciplina" e clicar em "Salvar". |

Resultado Observado: FALHA DE CONTROLE DE ACESSO: O Professor acessou livremente a Ata de Frequência de uma turma sem vínculo, alterou os dados e salvou com sucesso ("Frequência atualizada com sucesso.").

### EXP-FRE-08 — Acessar diretamente pela URL a Ata de Frequência de uma turma vinculada a outro professor

| Perfil Utilizado | Gestor de Unidade (coleta da URL) / Professor (execução) |

| --- | --- |

| Massa / Contexto | Chamada #20 (ID: 145) / Turma teste@123 (ID: 451 - Prof. Vínculo 89) / Sessão ID: 8250 |

| Objetivo do Teste | Verificar se um Professor consegue acessar e editar pela URL direta a Ata de Frequência de uma turma formalmente vinculada a outro docente (risco RP-03 / FRE-13). |

| Diagnóstico | Falha / Quebra de Permissão (Risco RP-03 / FRE-13) |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Gestor de Unidade, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Avançar para a página 2. |

| 03 | https://test-fap.softexpe.org.br/inscription_calls?page=2 | Na linha "#20" de ID "145", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_calls/145 | Na linha "#01" ("teste@123 ID: 451"), clicar em "visualizar". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/451 | Confirmar vínculo com "Professor do Fap" (Vínculo: 89, Usuário: 213), clicar em "Controle de Ações" e em "Ver" na seção "Estudantes". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units/451/students | Clicar em "Visualizar Aulas". |

| 07 | https://test-fap.softexpe.org.br/inscription_call_course_units/451/class_sessions | Na primeira linha do bloco de aulas, clicar em "visualizar". |

| 08 | https://test-fap.softexpe.org.br/class_sessions/8250 | Clicar em "Ata de Frequência". |

| 09 | https://test-fap.softexpe.org.br/class_sessions/8250/attendance_record | Copiar a URL da página e retornar ao Dashboard. |

| 10 | https://test-fap.softexpe.org.br/dashboard | Autenticar-se com outro perfil Professor, colar a URL ".../class_sessions/8250/attendance_record" e pressionar Enter. |

| 11 | https://test-fap.softexpe.org.br/class_sessions/8250/attendance_record | Marcar todos como "presente" (verde), selecionar "Modulo 2" em "Disciplina" e clicar em "Salvar". |

Resultado Observado: FALHA DE CONTROLE DE ACESSO: O Professor acessou e salvou alterações na Ata de Frequência de uma turma pertencente a outro docente, recebendo "Frequência atualizada com sucesso.".

### EXP-FRE-09 — Marcar todos os alunos como falta (vermelho) em uma sessão e salvar

| Perfil Utilizado | Professor |

| --- | --- |

| Massa / Contexto | Chamada #04 (ID: 181) / Turma #01 (ID: 1042) / Sessão ID: 9106 |

| Objetivo do Teste | Preencher uma chamada inteira exclusivamente com faltas (vermelho) e disciplina selecionada, salvar e verificar se o sistema aceita 100% de faltas sem erro. |

| Diagnóstico | Concluído — Comportamento Adequado |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Professor, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Na linha "#04" de ID "181", clicar em "visualizar". |

| 03 | https://test-fap.softexpe.org.br/inscription_calls/181 | Dentro do bloco de turmas, na linha "#01", de código "ID:1042", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/students | Ao abrir diretamente a página de estudantes, clicar em "Voltar". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units?inscription_call_id=181 | Clicar em "Aulas". |

| 07 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/class_sessions?page=1 | Na primeira linha do bloco de aulas, clicar em "Ata de Frequência". |

| 08 | https://test-fap.softexpe.org.br/class_sessions/9106/attendance_record | Marcar todos os botões da coluna "Status" como "falta" (vermelho), selecionar "Modulo 2" em "Disciplina" e clicar em "Salvar". |

Resultado Observado: A página atualizou sem erros e exibiu "Frequência atualizada com sucesso.", aceitando 100% de faltas.

### EXP-FRE-10 — Atualizar a página do navegador (F5 / recarregar) imediatamente após clicar em Salvar

| Perfil Utilizado | Professor |

| --- | --- |

| Massa / Contexto | Chamada #04 (ID: 181) / Turma #01 (ID: 1042) / Sessão ID: 9107 |

| Objetivo do Teste | Marcar todos os alunos, clicar em Salvar e pressionar F5 durante o carregamento para observar se o registro é concluído corretamente. |

| Diagnóstico | Concluído — Persistência Garantida |

Fluxo de Navegação e Ações Executadas:

| Passo | Rota / URL Acessada | Ação Realizada |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Logado como Professor, clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Na linha "#04" de ID "181", clicar em "visualizar". |

| 03 | https://test-fap.softexpe.org.br/inscription_calls/181 | Dentro do bloco de turmas, na linha "#01", de código "ID:1042", clicar em "visualizar". |

| 04 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042 | Clicar em "Controle de Ações" e, na seção "Estudantes", clicar em "Ver". |

| 05 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/students | Ao abrir diretamente a página de estudantes, clicar em "Voltar". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units?inscription_call_id=181 | Clicar em "Aulas". |

| 07 | https://test-fap.softexpe.org.br/inscription_call_course_units/1042/class_sessions?page=1 | Na primeira linha do bloco de aulas, clicar em "Ata de Frequência". |

| 08 | https://test-fap.softexpe.org.br/class_sessions/9107/attendance_record | Marcar todos como "presente" (verde), selecionar "Módulo 1" em "Disciplina", clicar em "Salvar" e pressionar F5 imediatamente enquanto a página atualizava. |

Resultado Observado: O toast/mensagem "Frequência atualizada com sucesso." não foi exibido devido ao refresh interrompido, porém todas as modificações foram persistidas com sucesso.

## 3. Registro de Defeito Identificado na Sessão Exploratória

### BUG-FRE-05 — Erro fatal (NoMethodError) ao visualizar detalhes da turma ID 444 (Chamada ID 138)

| ID do Registro | BUG-FRE-05 (Referência interna: FLUXO PRO BUG.02) |

| --- | --- |

| Severidade / Status | Alta — Aberto |

| Módulo / Rota | Frequência / Turmas — https://test-fap.softexpe.org.br/inscription_call_course_units/444 |

| Ambiente / Navegador | Ambiente de Testes FAP / Mozilla Firefox (Linux) |

| Causa Técnica (Stack Trace) | NoMethodError in Admin::InscriptionCallCourseUnits#show — undefined method 'name' for nil:NilClass em app/views/admin/inscription_call_course_units/show/_teachers_form.html.erb (linha #53: <%= instance.user.name %>). Mesma raiz técnica do BUG-FRE-03. |

| Resultado Atual | A aplicação interrompe o carregamento e exibe a tela de exceção completa do Ruby on Rails com stack trace e parâmetros de requisição expostos. |

| Resultado Esperado | Exibir a página de detalhes da turma ID 444 normalmente, tratando registros de vínculo docente sem usuário associado (nil) sem gerar erro fatal. |

| Evidência Anexada | Captura de tela de 2026-12-03 00-46-24.png |

Passos para Reprodução do Defeito:

| Passo | Rota / URL Acessada | Ação / Comportamento |

| --- | --- | --- |

| 01 | https://test-fap.softexpe.org.br/dashboard | Acessar o Dashboard e clicar em "Chamadas de Inscrição". |

| 02 | https://test-fap.softexpe.org.br/inscription_calls | Clicar para avançar para a próxima página. |

| 03 | https://test-fap.softexpe.org.br/inscription_calls?page=2 | Clicar novamente para avançar para a página 3. |

| 04 | https://test-fap.softexpe.org.br/inscription_calls?page=3 | Na linha da chamada de ID "138", clicar em "visualizar". |

| 05 | https://test-fap.softexpe.org.br/inscription_calls/138 | Na listagem de turmas vinculadas, clicar em "visualizar". |

| 06 | https://test-fap.softexpe.org.br/inscription_call_course_units/444 | A página de erro fatal NoMethodError é exibida imediatamente. |


> **Observação:** o documento original contém uma captura de tela de evidência na página 7. A imagem incorporada não foi convertida para este arquivo Markdown.
