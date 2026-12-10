# language: pt
@aulas @frequencia
Funcionalidade: Cadastro de aulas e sessões de frequência

  Contexto:
    Dado que o usuário está autenticado na plataforma com perfil "Professor"
    E está na área de gestão de frequência de uma turma vinculada

  @CT-18
  Cenário: Adicionar aula ou sessão de frequência com dados válidos
    Quando o professor aciona a opção de adicionar uma nova aula informando uma data válida
    E confirma o cadastro da sessão
    Então a nova sessão de frequência deve ser criada e disponibilizada na turma

  @CT-19
  Cenário: Tentar adicionar aula com data inválida
    Quando o professor tenta cadastrar uma nova aula informando uma data inválida
    Então o sistema deve impedir o cadastro da sessão e exibir uma mensagem de validação