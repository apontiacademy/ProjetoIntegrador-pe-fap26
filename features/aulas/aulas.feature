# language: pt
@aulas @frequencia
Funcionalidade: Cadastro de aulas e sessões de frequência
  Como gestor da unidade
  Quero criar novas sessões de aula com datas válidas
  Para habilitar o lançamento da chamada correspondente

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Gestor da Unidade"
    E abriu o cadastro de aula de uma turma com estudantes matriculados

  @CT-18 @regressao
  Cenário: Adicionar nova aula ou sessão de frequência com data válida
    Quando o gestor adiciona uma nova aula informando uma data válida
    E confirma o cadastro da aula
    Então a nova sessão de frequência deve ser criada e exibida na turma

  @CT-19 @negativo
  Cenário: Impedir cadastro de aula com data inválida
    Quando o gestor adiciona uma nova aula informando uma data inválida
    E confirma o cadastro da aula
    Então o sistema deve impedir o cadastro da aula e exibir uma mensagem de validação
