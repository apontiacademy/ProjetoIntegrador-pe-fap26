# language: pt
@alunos @frequencia
Funcionalidade: Exibição de alunos matriculados na lista de chamada

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Professor"

  @CT-09
  Cenário: Visualizar lista completa de alunos matriculados
    Dado que o professor possui uma turma vinculada com alunos matriculados e elegíveis
    Quando o professor acessa a tela de chamada da turma vinculada
    Então todos os alunos matriculados e elegíveis devem ser exibidos corretamente na lista de chamada

  @CT-10
  Cenário: Comparar quantidade de matriculados e alunos exibidos na chamada
    Dado que a turma vinculada possui uma quantidade conhecida de alunos matriculados e elegíveis
    Quando o professor acessa a tela de chamada dessa turma
    Então a quantidade de alunos exibidos na chamada deve corresponder exatamente ao total de alunos matriculados e elegíveis

  @CT-14
  Cenário: Acessar frequência de turma sem alunos matriculados
    Dado que o professor possui uma turma vinculada sem nenhum aluno matriculado
    Quando o professor acessa a funcionalidade de frequência dessa turma
    Então o sistema deve exibir uma mensagem informando que não existem alunos disponíveis para a chamada