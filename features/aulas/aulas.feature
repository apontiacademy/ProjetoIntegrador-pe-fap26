# language: pt
@aulas @frequencia
Funcionalidade: Cadastro de aulas e sessões de frequência
  Como professor
  Quero criar novas sessões de aula com datas válidas
  Para habilitar o lançamento da chamada correspondente

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    E acessou a tela de chamada de uma turma vinculada com alunos matriculados

  @CT-18 @regressao @bloqueado @BUG-03
  Cenário: Adicionar nova aula ou sessão de frequência com data válida
    Quando o professor adiciona uma nova aula informando uma data válida
    E confirma o cadastro da aula
    Então a nova sessão de frequência deve ser criada e exibida na turma

  @CT-19 @negativo @bloqueado @BUG-03
  Cenário: Impedir cadastro de aula com data inválida
    Quando o professor adiciona uma nova aula informando uma data inválida
    E confirma o cadastro da aula
    Então o sistema deve impedir o cadastro da aula e exibir uma mensagem de validação