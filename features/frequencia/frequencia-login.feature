
# language: pt

Funcionalidade: Gerenciamento de frequência dos alunos
  Como usuário da plataforma
  Quero acessar as funcionalidades de frequência
  Para gerenciar e consultar a frequência das turmas

  @FRE-01
  Cenário: Realizar login na plataforma
    Dado que o usuário possui credenciais válidas
    Quando acessa a plataforma e informa suas credenciais
    E clica no botão de entrar
    Então o sistema deve realizar o login com sucesso

  @FRE-02
  Cenário: Utilizar o Dashboard
    Dado que o usuário realizou login na plataforma
    Quando acessa o Dashboard
    Então o Dashboard deve estar disponível para uso

  @FRE-03
  Cenário: Professor acessar turma vinculada
    Dado que o professor realizou login na plataforma
    E possui uma turma associada ao seu perfil
    Quando acessa a área de turmas
    Então deve visualizar as turmas associadas ao seu perfil

  @FRE-04
  Cenário: Visualizar lista completa de alunos na chamada
    Dado que o professor acessou uma turma vinculada
    Quando abre a chamada da turma
    Então todos os alunos matriculados e elegíveis devem aparecer na lista

  @FRE-05
  Cenário: Registrar presença e falta dos alunos
    Dado que o professor abriu a chamada de uma turma
    E visualizou a lista de alunos
    Quando marca a presença ou falta de cada aluno
    E salva os registros
    Então as informações de presença e falta devem ser salvas corretamente

  @FRE-06
  Cenário: Consultar histórico de frequência
    Dado que existem registros de frequência para uma turma
    Quando o usuário acessa o histórico de frequência
    Então o sistema deve exibir o histórico consolidado de presenças e faltas

  @FRE-07
  Cenário: Adicionar professor à turma
    Dado que o gestor realizou login na plataforma
    E possui permissão para gerenciar turmas
    Quando seleciona uma turma e adiciona um professor
    Então o professor deve ser associado à turma

  @FRE-08
  Cenário: Visualizar detalhes da turma
    Dado que o gestor acessou a área de gerenciamento de turmas
    Quando seleciona uma turma para visualizar seus detalhes
    Então deve visualizar o professor associado
    E deve conseguir realizar a associação quando necessário
