# language: pt
@alunos @frequencia
Funcionalidade: Exibição de alunos matriculados na lista de chamada
  Como professor
  Quero visualizar corretamente os alunos matriculados e elegíveis na chamada
  Para registrar a frequência sem omissões ou divergências

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Professor"

  @CT-04 @CT-09 @regressao @bloqueado @BUG-03
  Cenário: Visualizar lista completa de alunos matriculados na chamada
    Dado que o professor possui uma turma vinculada com alunos matriculados e elegíveis
    Quando o professor acessa a tela de chamada da turma vinculada
    Então todos os alunos matriculados e elegíveis devem ser exibidos na lista de chamada

  @CT-10 @regressao @bloqueado @BUG-03
  Cenário: Comparar quantidade de matriculados e alunos exibidos na chamada
    Dado que a turma vinculada possui uma quantidade conhecida de alunos matriculados e elegíveis
    Quando o professor acessa a tela de chamada da turma vinculada
    Então a quantidade de alunos exibidos deve corresponder ao total de alunos matriculados e elegíveis

  @CT-14 @negativo @bloqueado @BUG-03
  Cenário: Acessar frequência de turma sem alunos matriculados
    Dado que o professor possui uma turma vinculada sem nenhum aluno matriculado
    Quando o professor acessa a tela de chamada da turma sem alunos
    Então o sistema deve informar que não existem alunos disponíveis para a chamada