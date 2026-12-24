
# language: pt
@alunos @frequencia
Funcionalidade: Exibição de alunos matriculados na lista de chamada
  Como professor
  Quero visualizar os alunos matriculados e elegíveis na chamada
  Para registrar a frequência corretamente

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Professor"

  @CT-04 @regressao @bloqueado @BUG-03
  Cenário: Exibir todos os alunos esperados na lista de chamada
    Dado que o professor possui uma turma vinculada com alunos matriculados e elegíveis
    Quando o professor acessa a tela de chamada da turma vinculada
    Então todos os alunos esperados devem ser exibidos na lista de chamada

  @CT-09 @regressao @bloqueado @BUG-03
  Cenário: Exibir somente alunos elegíveis na lista de chamada
    Dado que a turma vinculada possui alunos elegíveis e não elegíveis para a chamada
    Quando o professor acessa a tela de chamada da turma vinculada
    Então somente os alunos elegíveis devem ser exibidos na lista de chamada

  @CT-10 @regressao @bloqueado @BUG-03
  Cenário: Conferir a quantidade de alunos exibidos na chamada
    Dado que a turma vinculada possui uma quantidade conhecida de alunos elegíveis
    Quando o professor acessa a tela de chamada da turma vinculada
    Então a quantidade de alunos exibidos deve corresponder ao total esperado

  @CT-14 @negativo @bloqueado @BUG-03
  Cenário: Consultar estudantes de turma sem alunos matriculados
    Dado que o professor possui uma turma vinculada sem alunos matriculados
    Quando o professor acessa a lista de estudantes da turma sem alunos
    Então o sistema deve informar que não existem estudantes registrados na turma
